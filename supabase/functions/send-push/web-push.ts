// Web Push 送信ヘルパー (Deno 環境)

interface PushSubscription {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

interface PushPayload {
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

interface VapidKeys {
  publicKey: string;
  privateKey: string;
  subject: string;
}

export async function sendWebPush(
  subscription: PushSubscription,
  payload: PushPayload,
  vapid: VapidKeys
): Promise<void> {
  const payloadStr = JSON.stringify(payload);

  // VAPID JWT 生成
  const vapidHeaders = await buildVapidHeaders(subscription.endpoint, vapid);

  const response = await fetch(subscription.endpoint, {
    method: 'POST',
    headers: {
      ...vapidHeaders,
      'Content-Type': 'application/json',
      'Content-Length': String(new TextEncoder().encode(payloadStr).length),
      'TTL': '86400',
    },
    body: payloadStr,
  });

  if (!response.ok) {
    const err = new Error(`Push failed: ${response.status}`);
    (err as unknown as { statusCode: number }).statusCode = response.status;
    throw err;
  }
}

async function buildVapidHeaders(endpoint: string, vapid: VapidKeys) {
  const url = new URL(endpoint);
  const audience = `${url.protocol}//${url.host}`;

  const header = btoa(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const payload = btoa(JSON.stringify({
    aud: audience,
    exp: Math.floor(Date.now() / 1000) + 12 * 60 * 60,
    sub: vapid.subject,
  }));

  const key = await importPrivateKey(vapid.privateKey);
  const data = new TextEncoder().encode(`${header}.${payload}`);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, data);
  const token = `${header}.${payload}.${btoa(String.fromCharCode(...new Uint8Array(sig)))}`;

  return {
    Authorization: `vapid t=${token}, k=${vapid.publicKey}`,
  };
}

async function importPrivateKey(privateKey: string): Promise<CryptoKey> {
  const binaryKey = Uint8Array.from(atob(privateKey), c => c.charCodeAt(0));
  return crypto.subtle.importKey(
    'pkcs8',
    binaryKey,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );
}
