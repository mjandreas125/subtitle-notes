/**
 * Pro bought inside the Android app, through Google Play.
 *
 * The phone hands over the purchase token Google gave it; the server asks
 * Google what that token is (never trusting the phone's word for it), binds
 * it to the account that bought it, and writes the plan the same way a
 * website subscription is written - so the browser and the computer see Pro
 * at their next request, exactly as they do for one bought on the site.
 *
 * Renewals and cancellations need no message from Google: when a Play
 * subscriber's paid-up date passes, the next request asks Google again and
 * either moves the date on or lets the plan lapse.
 */

export interface PlayEnv {
  DB: D1Database;
  /** The Google Cloud service account's JSON key, granted access to the app's
   *  orders in Play Console. Absent means purchases are not set up yet. */
  GOOGLE_PLAY_SERVICE_ACCOUNT?: string;
  /** Local testing only: where the token and the Play API answer. */
  PLAY_TOKEN_URL?: string;
  PLAY_API_BASE?: string;
}

export const PLAY_PACKAGE = 'com.subtitlenotes';
export const PLAY_PRODUCT = 'pro';

const enc = new TextEncoder();

const b64url = (bytes: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/** The id Google keeps with the purchase in place of the account itself:
 *  the phone passes it when buying, so a token cannot be claimed by another
 *  account. SHA-256 is 64 hex characters, exactly Play's limit. */
export async function playAccountId(userId: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(`subtitle-notes:${userId}`));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

let cached: { token: string; until: number } | null = null;

/** An OAuth token for the Play Developer API, signed with the service
 *  account's own key (RS256) and kept until shortly before it expires. */
async function accessToken(env: PlayEnv): Promise<string> {
  if (cached && cached.until > Date.now() + 60_000) return cached.token;
  const account = JSON.parse(env.GOOGLE_PLAY_SERVICE_ACCOUNT ?? '{}');
  if (!account.client_email || !account.private_key) throw new Error('Purchases are not set up yet');
  const pem = String(account.private_key).replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey(
    'pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign'],
  );
  const now = Math.floor(Date.now() / 1000);
  const tokenUrl = env.PLAY_TOKEN_URL || 'https://oauth2.googleapis.com/token';
  const head = b64url(enc.encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
  const claims = b64url(enc.encode(JSON.stringify({
    iss: account.client_email,
    scope: 'https://www.googleapis.com/auth/androidpublisher',
    aud: account.token_uri || 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  })));
  const signature = b64url(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, enc.encode(`${head}.${claims}`)));
  const response = await fetch(tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${head}.${claims}.${signature}`,
    }),
  });
  const body = await response.json<any>().catch(() => ({}));
  if (!response.ok || !body.access_token) throw new Error('Google did not confirm this purchase');
  cached = { token: body.access_token, until: Date.now() + Number(body.expires_in ?? 3600) * 1000 };
  return cached.token;
}

const apiBase = (env: PlayEnv) =>
  (env.PLAY_API_BASE || 'https://androidpublisher.googleapis.com') +
  `/androidpublisher/v3/applications/${PLAY_PACKAGE}`;

/** What Google says the subscription behind a token is. */
async function subscriptionOf(env: PlayEnv, token: string): Promise<any> {
  const response = await fetch(`${apiBase(env)}/purchases/subscriptionsv2/tokens/${encodeURIComponent(token)}`, {
    headers: { Authorization: `Bearer ${await accessToken(env)}` },
  });
  if (!response.ok) throw new Error('Google did not confirm this purchase');
  return response.json<any>();
}

/** Google forgets an unacknowledged purchase after three days and refunds
 *  it. The phone acknowledges too; whichever is first, the other is a no-op. */
async function acknowledge(env: PlayEnv, product: string, token: string) {
  try {
    await fetch(`${apiBase(env)}/purchases/subscriptions/${encodeURIComponent(product)}/tokens/${encodeURIComponent(token)}:acknowledge`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${await accessToken(env)}`, 'Content-Type': 'application/json' },
      body: '{}',
    });
  } catch {
    // The phone's own acknowledgement covers it.
  }
}

/** States in which the subscriber is owed Pro until the paid-up date. A
 *  cancelled subscription still runs to the end of what was paid for. */
const OWED = new Set([
  'SUBSCRIPTION_STATE_ACTIVE',
  'SUBSCRIPTION_STATE_IN_GRACE_PERIOD',
  'SUBSCRIPTION_STATE_CANCELED',
]);

function reading(sub: any) {
  const items: any[] = Array.isArray(sub?.lineItems) ? sub.lineItems : [];
  const line = items
    .filter((item) => item?.productId === PLAY_PRODUCT)
    .sort((a, b) => String(b.expiryTime ?? '').localeCompare(String(a.expiryTime ?? '')))[0];
  const expiry = line?.expiryTime ? new Date(line.expiryTime).toISOString() : null;
  const owed = OWED.has(String(sub?.subscriptionState)) && !!expiry && expiry > new Date().toISOString();
  return {
    owed,
    expiry,
    state: String(sub?.subscriptionState ?? ''),
    basePlan: String(line?.offerDetails?.basePlanId ?? ''),
    account: String(sub?.externalAccountIdentifiers?.obfuscatedExternalAccountId ?? ''),
    acknowledged: sub?.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED',
    linked: String(sub?.linkedPurchaseToken ?? ''),
  };
}

let tableReady: Promise<void> | null = null;
function ensureTable(env: PlayEnv) {
  tableReady ??= env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS play_purchases (
       token TEXT PRIMARY KEY, user_id TEXT NOT NULL, base_plan TEXT, state TEXT,
       expiry TEXT, checked_at TEXT NOT NULL, created_at TEXT NOT NULL)`
  ).run().then(() => undefined, () => { tableReady = null; });
  return tableReady;
}

/** Writes what a Play subscription is owed onto the account, only ever
 *  moving the paid-up date forward. Pro that is already open-ended (a website
 *  subscription that is running, or one granted by hand) is left alone: it
 *  already gives everything, and a date would only shorten it. */
async function writePlan(env: PlayEnv, userId: string, expiry: string) {
  await env.DB.prepare(
    `UPDATE users SET plan = 'pro', plan_until = ?
      WHERE id = ? AND NOT (plan = 'pro' AND plan_until IS NULL)
        AND (plan <> 'pro' OR plan_until < ?)`
  ).bind(expiry, userId, expiry).run();
}

/** A purchase the phone just made, or one it found again on this Google
 *  account. Returns the paid-up date. */
export async function confirmPlay(env: PlayEnv, userId: string, token: string): Promise<{ until: string }> {
  if (!env.GOOGLE_PLAY_SERVICE_ACCOUNT) throw new Error('Purchases are not set up yet');
  if (!token || token.length > 2000) throw new Error('Google did not confirm this purchase');
  await ensureTable(env);
  const owner = await env.DB.prepare('SELECT user_id FROM play_purchases WHERE token = ?').bind(token).first<any>();
  if (owner && owner.user_id !== userId) throw new Error('This purchase belongs to another account');
  const sub = await subscriptionOf(env, token);
  const seen = reading(sub);
  // Bought by somebody else's account: the phone passes the account's id at
  // purchase time, and Google keeps it with the subscription.
  if (seen.account && seen.account !== await playAccountId(userId)) {
    throw new Error('This purchase belongs to another account');
  }
  if (!seen.owed || !seen.expiry) throw new Error('Google did not confirm this purchase');
  const stamp = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO play_purchases (token, user_id, base_plan, state, expiry, checked_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(token) DO UPDATE SET base_plan = excluded.base_plan, state = excluded.state,
       expiry = excluded.expiry, checked_at = excluded.checked_at`
  ).bind(token, userId, seen.basePlan, seen.state, seen.expiry, stamp, stamp).run();
  // An upgrade or a resubscription replaces the older token; the old one
  // stops counting so it cannot also be claimed.
  if (seen.linked) await env.DB.prepare('DELETE FROM play_purchases WHERE token = ? AND user_id = ?').bind(seen.linked, userId).run();
  await writePlan(env, userId, seen.expiry);
  if (!seen.acknowledged) await acknowledge(env, PLAY_PRODUCT, token);
  return { until: seen.expiry };
}

/** Whether this account pays through Google Play, so the phone can offer to
 *  manage the subscription there instead of offering to buy it. */
export async function paysThroughPlay(env: PlayEnv, userId: string): Promise<boolean> {
  try {
    await ensureTable(env);
    const row = await env.DB.prepare(
      'SELECT 1 AS yes FROM play_purchases WHERE user_id = ? AND expiry > ? LIMIT 1'
    ).bind(userId, new Date().toISOString()).first<any>();
    return Boolean(row);
  } catch {
    return false;
  }
}

/** Called when an account's paid-up date has passed: a Play subscription
 *  that renewed moves the date on. At most one question to Google per
 *  account an hour, whatever the traffic. True when the plan was extended. */
export async function refreshPlay(env: PlayEnv, userId: string): Promise<boolean> {
  if (!env.GOOGLE_PLAY_SERVICE_ACCOUNT) return false;
  try {
    await ensureTable(env);
    const hourAgo = new Date(Date.now() - 3_600_000).toISOString();
    const rows = (await env.DB.prepare(
      'SELECT token FROM play_purchases WHERE user_id = ? AND checked_at < ? ORDER BY expiry DESC LIMIT 2'
    ).bind(userId, hourAgo).all<any>()).results;
    let extended = false;
    for (const row of rows) {
      const seen = reading(await subscriptionOf(env, String(row.token)));
      await env.DB.prepare('UPDATE play_purchases SET state = ?, expiry = ?, checked_at = ? WHERE token = ?')
        .bind(seen.state, seen.expiry, new Date().toISOString(), row.token).run();
      if (seen.owed && seen.expiry) {
        await writePlan(env, userId, seen.expiry);
        extended = true;
      }
    }
    return extended;
  } catch {
    return false;
  }
}
