-- Kloptic rebrand. Run once in the EXISTING Supabase SQL Editor after deploying new assets.
-- Existing API keys, table names, RPCs, cron jobs and historical delivery records are unchanged.
begin;
update public.site_settings set
 site_name = 'Kloptic',
 default_author = case when default_author = 'Orvexa Editorial' then 'Kloptic Editorial' else default_author end,
 meta_title = replace(replace(meta_title,'Orvexa','Kloptic'),'ORVEXA','KLOPTIC'),
 meta_description = replace(replace(meta_description,'Orvexa','Kloptic'),'ORVEXA','KLOPTIC'),
 site_description = replace(replace(site_description,'Orvexa','Kloptic'),'ORVEXA','KLOPTIC'),
 logo_url = 'https://orvexa-umber.vercel.app/brand/kloptic-logo.webp',
 favicon_url = 'https://orvexa-umber.vercel.app/brand/kloptic-icon.png'
where id=1;
update public.articles set author='Kloptic Editorial' where author='Orvexa Editorial';
update public.orvexa_social_drafts set caption=replace(replace(caption,'Orvexa','Kloptic'),'ORVEXA','KLOPTIC')
where status='draft' and (caption like '%Orvexa%' or caption like '%ORVEXA%');
update public.newsletter_campaigns set
 title=replace(replace(title,'Orvexa','Kloptic'),'ORVEXA','KLOPTIC'),
 subject=replace(replace(subject,'Orvexa','Kloptic'),'ORVEXA','KLOPTIC'),
 preview_text=replace(replace(preview_text,'Orvexa','Kloptic'),'ORVEXA','KLOPTIC'),
 content=replace(replace(content,'Orvexa','Kloptic'),'ORVEXA','KLOPTIC')
where status='draft' and (title like '%Orvexa%' or subject like '%Orvexa%' or preview_text like '%Orvexa%' or content like '%Orvexa%' or title like '%ORVEXA%' or subject like '%ORVEXA%' or preview_text like '%ORVEXA%' or content like '%ORVEXA%');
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

select site_name, default_author, logo_url, favicon_url from public.site_settings where id=1;
select status, count(*) from public.articles group by status;
select count(*) as scheduled_articles from public.articles where status='draft' and scheduled_at is not null;
