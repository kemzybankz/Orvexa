-- Run as project database owner in Supabase SQL Editor. No existing articles are scheduled.
begin;
alter table public.articles add column if not exists scheduled_at timestamptz;
create index if not exists orvexa_articles_schedule_idx on public.articles (scheduled_at) where status = 'draft' and scheduled_at is not null;
-- Clear the schedule whenever a draft is manually published, or a published article is reverted.
create or replace function public.orvexa_clear_article_schedule() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status is distinct from old.status or new.status <> 'draft' then
    new.scheduled_at := null;
  end if;
  return new;
end;
$$;
drop trigger if exists orvexa_clear_article_schedule on public.articles;
create trigger orvexa_clear_article_schedule before update on public.articles
for each row execute function public.orvexa_clear_article_schedule();
-- Database owner schedules a single atomic update. No public callable publishing function.
select cron.schedule('orvexa-publish-due-articles', '* * * * *', $job$
  update public.articles a
  set status = 'published', published_at = now(), updated_at = now(), scheduled_at = null
  where a.status = 'draft' and a.scheduled_at <= now()
    and nullif(btrim(a.title), '') is not null
    and nullif(btrim(a.slug), '') is not null
    and nullif(btrim(a.content), '') is not null
    and exists (select 1 from public.categories c where c.name = a.category and c.active = true);
$job$);
commit;
