// Checks a Google Play service account key the way the Worker uses it: signs
// a token request, then asks the Play API about a made-up purchase token.
//   node scripts/check-play-key.mjs <key.json>
// "token: ok" means Google accepts the key. The Play API answer then says
// whether Play Console has granted the account access yet: 400/404/410 for
// the made-up token is the good answer; 401/403 means no access (yet).
import { readFileSync } from 'node:fs';
import { createSign } from 'node:crypto';

const account = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const b64 = (value) => Buffer.from(value).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const head = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
const claims = b64(JSON.stringify({
  iss: account.client_email,
  scope: 'https://www.googleapis.com/auth/androidpublisher',
  aud: 'https://oauth2.googleapis.com/token',
  iat: now,
  exp: now + 3600,
}));
const signature = createSign('RSA-SHA256').update(`${head}.${claims}`).sign(account.private_key, 'base64url');
const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${claims}.${signature}` }),
});
const token = await tokenResponse.json();
console.log('token:', tokenResponse.ok ? 'ok' : `${tokenResponse.status} ${JSON.stringify(token)}`);
if (!tokenResponse.ok) process.exit(1);
const api = await fetch('https://androidpublisher.googleapis.com/androidpublisher/v3/applications/com.subtitlenotes/purchases/subscriptionsv2/tokens/made-up-token', {
  headers: { Authorization: `Bearer ${token.access_token}` },
});
const body = await api.json().catch(() => ({}));
console.log('play api:', api.status, body?.error?.status ?? '', (body?.error?.message ?? '').slice(0, 160));
