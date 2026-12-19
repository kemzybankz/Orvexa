-- Run once as database owner. Existing campaigns remain manual. No cron is registered here.
begin;
alter table public.newsletter_campaigns add column if not exists delivery_not_before timestamptz;
alter table public.newsletter_campaigns add column if not exists auto_delivery boolean not null default false;
alter table public.newsletter_campaigns add column if not exists digest_key text;
create unique index if not exists orvexa_digest_key_unique on public.newsletter_campaigns(digest_key) where digest_key is not null;
create index if not exists orvexa_campaign_due_idx on public.newsletter_campaigns(delivery_not_before) where auto_delivery;
-- Browser clients cannot alter queued content or bypass the approved scheduling path.
create or replace function public.orvexa_protect_campaign() returns trigger language plpgsql set search_path='' as $$
begin
 if current_user in ('anon','authenticated') then
  if tg_op='DELETE' then
   if old.status <> 'draft' then raise exception 'Only drafts may be deleted'; end if;
   return old;
  end if;
  if tg_op='INSERT' then
   if new.status <> 'draft' or new.auto_delivery or new.delivery_not_before is not null or new.digest_key is not null then raise exception 'Invalid draft'; end if;
  else
   if old.status <> 'draft' or new.status <> 'draft' or new.auto_delivery is distinct from old.auto_delivery or new.delivery_not_before is distinct from old.delivery_not_before or new.digest_key is distinct from old.digest_key then raise exception 'Use approved campaign controls'; end if;
  end if;
 end if;
 return new;
end; $$;
drop trigger if exists orvexa_protect_campaign on public.newsletter_campaigns;
create trigger orvexa_protect_campaign before insert or update or delete on public.newsletter_campaigns for each row execute function public.orvexa_protect_campaign();
-- Existing queue RPC performs administrator and eligibility checks. Wrapper runs in one transaction.
create or replace function public.orvexa_queue_scheduled_campaign(p_campaign_id uuid,p_due_at timestamptz default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 if p_due_at is not null and p_due_at <= now()+interval '1 minute' then raise exception 'Schedule must be in the future'; end if;
 -- Existing RPC validates auth.uid() even when invoked by this definer wrapper.
 perform public.queue_newsletter_campaign(p_campaign_id);
 update public.newsletter_campaigns as c set delivery_not_before=p_due_at,auto_delivery=(p_due_at is not null) where c.id=p_campaign_id and c.status='queued' returning to_jsonb(c) into result;
 if result is null then raise exception 'Campaign not queued'; end if;
 return result;
end; $$;
revoke all on function public.orvexa_queue_scheduled_campaign(uuid,timestamptz) from public,anon;
grant execute on function public.orvexa_queue_scheduled_campaign(uuid,timestamptz) to authenticated;
-- Digest drafts only; no subscriber records or delivery rows are created.
create or replace function public.orvexa_escape_html(t text) returns text language sql immutable set search_path='' as $$ select replace(replace(replace(replace(coalesce(t,''),'&','&amp;'),'<','&lt;'),'>','&gt;'),'"','&quot;') $$;
create or replace function public.orvexa_create_weekly_digest(p_site_url text) returns boolean language plpgsql security definer set search_path='' as $$
declare week_key text; digest_html text; local_day date; label text;
begin
 if p_site_url !~ '^https://[A-Za-z0-9.-]+(:[0-9]+)?$' then raise exception 'Invalid site URL'; end if;
 local_day := (now() at time zone 'Africa/Lagos')::date;
 if extract(dow from local_day) <> 0 then return false; end if;
 week_key := 'weekly-' || local_day::text;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(week_key));
 if exists(select 1 from public.newsletter_campaigns where digest_key=week_key) then return false; end if;
 if not exists(select 1 from public.site_settings where id=1 and newsletter_enabled) then return false; end if;
 select string_agg('<h2>'||public.orvexa_escape_html(a.title)||'</h2><p>'||public.orvexa_escape_html(a.excerpt)||'</p><p><a href="'||p_site_url||'/articles/'||a.slug||'">Read the article</a></p>','' order by a.published_at desc) into digest_html
 from (select title,excerpt,slug,published_at from public.articles where status='published' and published_at > now()-interval '7 days' and published_at <= now() and slug ~ '^[a-z0-9-]+$' order by published_at desc limit 8) a;
 if digest_html is null then return false; end if;
 label := 'Kloptic Weekly — '||to_char(local_day,'DD Mon YYYY');
 insert into public.newsletter_campaigns(title,subject,preview_text,content,status,digest_key)
 values(label,label,'Explore this week’s latest stories.','<p>Here are the latest articles from Kloptic. Know more. See further.</p>'||digest_html,'draft',week_key);
 return true;
end; $$;
revoke all on function public.orvexa_create_weekly_digest(text) from public,anon,authenticated;
grant execute on function public.orvexa_create_weekly_digest(text) to service_role;
commit;
