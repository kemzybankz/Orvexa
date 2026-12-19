-- DO NOT RUN until secret is configured in Vault and Vercel and endpoint is deployed.
-- In Supabase Vault create a secret named orvexa_newsletter_cron_secret with the same random value as NEWSLETTER_CRON_SECRET.
-- Enable pg_net in Database Extensions first. This job checks every 5 minutes; actual delivery depends on application flags.
select cron.schedule('orvexa-newsletter-automation','*/5 * * * *',$job$
 select net.http_post(url := 'https://orvexa-umber.vercel.app/api/cron/newsletter',headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||(select decrypted_secret from vault.decrypted_secrets where name='orvexa_newsletter_cron_secret' limit 1)),body := '{}'::jsonb,timeout_milliseconds := 55000)
 where exists(select 1 from vault.decrypted_secrets where name='orvexa_newsletter_cron_secret');
$job$);
-- Pause cloud calls: select cron.unschedule('orvexa-newsletter-automation');
