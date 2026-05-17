-- pg_cron ジョブ設定
create extension if not exists pg_cron;

select cron.schedule(
  'event-reminder-daily',
  '0 9 * * *',
  $$select public.send_event_reminders()$$
);
