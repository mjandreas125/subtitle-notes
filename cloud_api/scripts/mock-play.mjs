// A stand-in for Google's OAuth and Play Developer API, for testing purchases
// against `wrangler dev` without a Play Console.
//
//   node scripts/mock-play.mjs keys     writes a throwaway service account to
//                                       scripts/.mock-play-account.json
//   node scripts/mock-play.mjs serve    answers on http://127.0.0.1:8811
//
// Then, in .dev.vars:
//   GOOGLE_PLAY_SERVICE_ACCOUNT='<the JSON on one line>'
//   PLAY_TOKEN_URL=http://127.0.0.1:8811/token
//   PLAY_API_BASE=http://127.0.0.1:8811
//
// The token endpoint checks the RS256 signature, so the Worker's signing is
// tested too. POST /control {token, state, expiryDays, account} sets what a
// purchase token is; GET /acks lists the acknowledgements received.
import { createServer } from 'node:http';
import { generateKeyPairSync, createVerify, createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL('./.mock-play-account.json', import.meta.url);
const mode = process.argv[2] ?? 'serve';

if (mode === 'keys') {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const account = {
    type: 'service_account',
    client_email: 'play-test@example.iam.gserviceaccount.com',
    private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
    token_uri: 'https://oauth2.googleapis.com/token',
  };
  writeFileSync(file, JSON.stringify({ account, publicKey: publicKey.export({ type: 'spki', format: 'pem' }) }));
  console.log(JSON.stringify(account));
  process.exit(0);
}

const { publicKey } = JSON.parse(readFileSync(file, 'utf8'));
const subs = new Map();
const acks = [];
const accountOf = (userId) => createHash('sha256').update(`subtitle-notes:${userId}`).digest('hex');

function verifyJwt(jwt) {
  const [head, claims, signature] = String(jwt).split('.');
  const verifier = createVerify('RSA-SHA256');
  verifier.update(`${head}.${claims}`);
  return verifier.verify(publicKey, Buffer.from(signature, 'base64url'));
}

const read = (req) => new Promise((resolve) => {
  let body = '';
  req.on('data', (chunk) => { body += chunk; });
  req.on('end', () => resolve(body));
});

createServer(async (req, res) => {
  const send = (status, body) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };
  const url = new URL(req.url, 'http://x');
  if (req.method === 'POST' && url.pathname === '/token') {
    const form = new URLSearchParams(await read(req));
    return verifyJwt(form.get('assertion'))
      ? send(200, { access_token: 'mock-access', expires_in: 3600 })
      : send(401, { error: 'invalid_grant' });
  }
  if (req.method === 'POST' && url.pathname === '/control') {
    const c = JSON.parse(await read(req));
    subs.set(c.token, {
      subscriptionState: c.state ?? 'SUBSCRIPTION_STATE_ACTIVE',
      acknowledgementState: c.acknowledged ? 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED' : 'ACKNOWLEDGEMENT_STATE_PENDING',
      lineItems: [{ productId: 'pro', expiryTime: new Date(Date.now() + (c.expiryDays ?? 30) * 86_400_000).toISOString(), offerDetails: { basePlanId: c.basePlan ?? 'monthly' } }],
      externalAccountIdentifiers: c.account ? { obfuscatedExternalAccountId: accountOf(c.account) } : undefined,
    });
    return send(200, { ok: true });
  }
  if (req.method === 'GET' && url.pathname === '/acks') return send(200, acks);
  if (req.headers.authorization !== 'Bearer mock-access') return send(401, { error: 'unauthenticated' });
  const sub = url.pathname.match(/\/purchases\/subscriptionsv2\/tokens\/(.+)$/);
  if (req.method === 'GET' && sub) {
    const found = subs.get(decodeURIComponent(sub[1]));
    return found ? send(200, found) : send(404, { error: 'not found' });
  }
  const ack = url.pathname.match(/\/purchases\/subscriptions\/([^/]+)\/tokens\/(.+):acknowledge$/);
  if (req.method === 'POST' && ack) {
    acks.push(decodeURIComponent(ack[2]));
    return send(200, {});
  }
  send(404, { error: 'no such route' });
}).listen(8811, '127.0.0.1', () => console.log('mock Play on http://127.0.0.1:8811'));
