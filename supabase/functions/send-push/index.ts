// Supabase Edge Function: 通知を push 送信する
// pg_cron で 1 分ごとに呼ばれる想定

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const vapidPublicKey = Deno.env.get('VAPID_PUBLIC_KEY')!;
const vapidPrivateKey = Deno.env.get('VAPID_PRIVATE_KEY')!;
const vapidSubject = Deno.env.get('VAPID_SUBJECT')!;

Deno.serve(async () => {
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  const { data: notifications, error } = await supabase
    .from('notifications')
    .select(`
      id, user_id, category, title, body, link_url,
      profiles!inner(id)
    `)
    .eq('status', 'pending')
    .limit(50);

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }

  let sent = 0;
  let failed = 0;

  for (const notif of notifications ?? []) {
    const { data: subs } = await supabase
      .from('push_subscriptions')
      .select('endpoint, p256dh_key, auth_key')
      .eq('user_id', notif.user_id)
      .eq('is_active', true);

    const { data: pref } = await supabase
      .from('notification_preferences')
      .select('push_enabled')
      .eq('user_id', notif.user_id)
      .eq('category', notif.category)
      .maybeSingle();

    if (pref && !pref.push_enabled) {
      await supabase.from('notifications').update({ status: 'sent', push_sent_at: new Date().toISOString() })
        .eq('id', notif.id);
      continue;
    }

    for (const sub of subs ?? []) {
      try {
        const { sendWebPush } = await import('./web-push.ts');
        await sendWebPush(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh_key, auth: sub.auth_key } },
          { title: notif.title, body: notif.body, data: { url: notif.link_url } },
          { publicKey: vapidPublicKey, privateKey: vapidPrivateKey, subject: vapidSubject }
        );
        sent++;
      } catch (err: unknown) {
        const statusCode = (err as { statusCode?: number }).statusCode;
        if (statusCode === 410 || statusCode === 404) {
          await supabase.from('push_subscriptions')
            .update({ is_active: false, updated_at: new Date().toISOString() })
            .eq('endpoint', sub.endpoint);
        }
        failed++;
      }
    }

    await supabase.from('notifications')
      .update({ status: 'sent', push_sent_at: new Date().toISOString() })
      .eq('id', notif.id);
  }

  return new Response(JSON.stringify({ sent, failed, total: notifications?.length ?? 0 }));
});
