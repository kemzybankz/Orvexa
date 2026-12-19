-- Run as database owner. Creates local drafts only; never calls Buffer.
begin;
create table if not exists public.orvexa_social_drafts (
 id uuid primary key default gen_random_uuid(),
 article_id uuid not null references public.articles(id) on delete cascade,
 platform text not null check (platform in ('x','linkedin')),
 caption text,
 status text not null default 'draft' check (status in ('draft','submitting','submitted','review_required')),
 channel_id text,
 channel_name text,
 buffer_post_id text unique,
 due_at timestamptz,
 submitted_at timestamptz,
 created_at timestamptz not null default now(),
 unique(article_id,platform)
);
alter table public.orvexa_social_drafts enable row level security;
revoke all on public.orvexa_social_drafts from public, anon, authenticated;
grant select,insert,update on public.orvexa_social_drafts to service_role;
create index if not exists orvexa_social_status_idx on public.orvexa_social_drafts(status,created_at desc);
create or replace function public.orvexa_create_social_drafts() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
 if new.status = 'published' then
  insert into public.orvexa_social_drafts(article_id,platform)
  values (new.id,'x'),(new.id,'linkedin') on conflict(article_id,platform) do nothing;
 end if;
 return new;
end; $$;
revoke all on function public.orvexa_create_social_drafts() from public, anon, authenticated;
drop trigger if exists orvexa_create_social_drafts on public.articles;
create trigger orvexa_create_social_drafts after insert or update of status on public.articles
for each row execute function public.orvexa_create_social_drafts();
insert into public.orvexa_social_drafts(article_id,platform)
select a.id,p.platform from public.articles a cross join (values ('x'),('linkedin')) p(platform)
where a.status='published' on conflict(article_id,platform) do nothing;
commit;
