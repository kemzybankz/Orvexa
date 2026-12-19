# Orvexa newsletter automation — staged release

## What this update does
- Adds an optional WAT date/time to the existing Queue campaign dialog. Blank = manual queue. Selecting a future time opts that campaign into automation; the queue snapshots eligible recipients at approval time. Future campaigns cannot be manually processed early. Pause automatic delivery from the delivery page; an already in-flight email may finish. Pausing does not unsend, cancel queued rows, or reschedule a campaign. Manual processing is available once due and paused.
- Reuses existing atomic delivery claim, unsubscribe links, Resend idempotency keys, delivery statistics and subscriber eligibility checks. An automatic batch pauses on failed/interrupted deliveries; do not blindly retry ambiguous sends. Provider acceptance is not guaranteed inbox delivery. Existing manual campaigns are not opted in.
- Optional Sunday 09:00 WAT weekly digest draft (up to eight articles from previous seven days, once per Sunday while retained; if no articles, nothing created). Never queues or sends this draft automatically. Review and approve each digest yourself.
- Protects non-draft campaign content against browser mutation. Existing confirmation modal remains; if saving/review confirmation still fails, send its exact error rather than bypassing the check.
- Welcome-email automation and webhook reconciliation for unmatched events are intentionally deferred. They require a separate tested delivery/outbox flow; existing confirmation emails remain unchanged. No automatic retry of failed sends is added.

## Install with sending OFF
1. Extract the update into your existing Orvexa folder. Keep `.env.local`, `.git`, other updates and your current deployment.
2. In Supabase SQL Editor run all of `supabase/newsletter-automation.sql` as database owner. It depends on your existing newsletter tables, queue RPC, RLS and delivery functions. It does not register a new cron or send email. Verify the transaction succeeds before deploying. Do not run `newsletter-cron-optional.sql` yet.
3. Add to `.env.local` and Vercel Production: `NEWSLETTER_AUTOMATION_ENABLED=false`, `NEWSLETTER_WEEKLY_DRAFT_ENABLED=false`. Keep `NEWSLETTER_SENDING_ENABLED=false`. None of these are public variables. No new dependencies.
4. Run `npx tsc --noEmit` then `npm run build`. These must pass on your machine; only syntax was checked here. If they fail, stop and send the output.
5. Stage only the files in this update:

```powershell
git add app/api/admin/campaigns/process/route.ts app/api/admin/campaigns/queue/route.ts app/api/admin/campaigns/pause/route.ts app/api/cron/newsletter/route.ts app/admin/campaigns/delivery/page.tsx components/admin/SendCampaign.tsx components/admin/PauseNewsletterAutomation.tsx lib/process-newsletter.ts supabase/newsletter-automation.sql supabase/newsletter-cron-optional.sql NEWSLETTER-AUTOMATION.md
git commit -m "Prepare scheduled newsletter delivery and weekly drafts"
git push origin main
```

6. Confirm Vercel deployment is Ready. Open `/admin/campaigns`, edit a draft, save it, and open Queue campaign. Verify the date selector and the review checkbox. Do NOT queue a real audience yet. Test with your own confirmed subscriber in an isolated/test database or a deliberately controlled recipient list. A scheduled queue cannot currently be cancelled/rescheduled; pause it and use manual controls after its due time. Inspect the delivery page.

## Optional scheduler setup (later, separate from sending)
- Supabase Cron is already enabled. Enable pg_net, and use Vault to create a secret called `orvexa_newsletter_cron_secret`. Generate a random 32-byte hex secret locally with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Do not send it in chat, commit it, or insert it into cron SQL. Add the same value to Vercel Production as `NEWSLETTER_CRON_SECRET` (server-only).
- Keep `NEWSLETTER_SENDING_ENABLED=false`. Enable `NEWSLETTER_AUTOMATION_ENABLED=true` and optionally `NEWSLETTER_WEEKLY_DRAFT_ENABLED=true` only when ready to test weekly draft generation. Redeploy.
- Run the entire `supabase/newsletter-cron-optional.sql` in Supabase SQL Editor. It uses the live temporary domain, so change the endpoint when migrating domains. The job calls the authenticated endpoint every five minutes. Inspect cron runs and Vercel function logs; a successful SQL job means the HTTP call was queued, not necessarily successful. Never expose Vault values or request auth headers when sharing logs. To stop calls: `select cron.unschedule('orvexa-newsletter-automation');`.
- Weekly digest runs on Sunday at or after 09:00 WAT and skips empty weeks. If deleted on the same Sunday, it may be generated again. No automatic welcome or digest sending. Confirm URL, titles, excerpts, and subscriber expectations before approval.

## Before any real sending
- Verify a permanent sender domain with Resend; update NEWSLETTER_FROM and SITE_URL; review privacy, subscription consent, sender identification and contact details; set webhook signing secret; verify one-click unsubscribe and suppression of bounced/complaining recipients; check provider quotas and account/hosting plan limits.
- Fix any remaining campaign confirmation or unmatched webhook issues. Test a controlled recipient with the exact same production code, confirm provider acceptance and webhook statistics, reject unsubscribed/suppressed recipients, test an interrupted delivery and confirm it pauses. Existing rate-limit RPC and atomic claim must work. Verify that preview/other environments cannot send. Only then enable `NEWSLETTER_SENDING_ENABLED=true` explicitly and redeploy. Do not treat this package as a completed live-delivery test.
- To stop automation, pause individual campaigns or disable the automation flag and redeploy; to stop all campaign sending disable the sending flag and redeploy. An in-flight send may finish. Unschedule the cron to stop future calls immediately. Do not enable any flag just to fix a UI error.
