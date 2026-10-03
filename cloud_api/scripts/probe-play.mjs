// Walks a Google Play purchase through the local Worker and the mock Play
// API (scripts/mock-play.mjs serve): a purchase, the same token on another
// account, a token bought for somebody else, a renewal Google did not
// announce, and a subscription that ran out.
//   node scripts/probe-play.mjs [base-url]
import { execFileSync, execSync } from 'node:child_process';

const [, , base = 'http://127.0.0.1:8799'] = process.argv;
const mock = 'http://127.0.0.1:8811';
const script = new URL('./local-token.mjs', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const tokenOf = (user) => execFileSync(process.execPath, [script, user, `${user}@example.com`]).toString().trim();
const stamp = Date.now();
let failures = 0;

const call = async (user, path, method = 'GET', body) => {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenOf(user)}`, 'Accept-Language': 'ru' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, body: await response.json().catch(() => null) };
};
const control = (body) => fetch(`${mock}/control`, { method: 'POST', body: JSON.stringify(body) });
// One quoted string, so Windows' shell does not split the SQL on spaces.
const d1 = (sql) => execSync(`npx --yes wrangler@4 d1 execute subtitle-notes-production --local --command "${sql}"`, { stdio: 'pipe' });
const check = (name, ok, detail = '') => {
  if (!ok) failures += 1;
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${name}${detail ? `  - ${detail}` : ''}`);
};

// Fresh start for the two buyers.
d1("CREATE TABLE IF NOT EXISTS play_purchases (token TEXT PRIMARY KEY, user_id TEXT NOT NULL, base_plan TEXT, state TEXT, expiry TEXT, checked_at TEXT NOT NULL, created_at TEXT NOT NULL); UPDATE users SET plan = 'free', plan_until = NULL WHERE id IN ('local-buyer', 'local-buyer2'); DELETE FROM play_purchases WHERE user_id IN ('local-buyer', 'local-buyer2')");

const before = await call('local-buyer', '/v1/me');
check('a free account starts free', before.body?.plan === 'free', before.body?.plan);
check('the profile carries the Play account id', /^[0-9a-f]{64}$/.test(before.body?.play_account ?? ''), before.body?.play_account);
check('and says it does not pay through Play', before.body?.pays_through_play === false);

const good = `tok-good-${stamp}`;
await control({ token: good, account: 'local-buyer', expiryDays: 30 });
const bought = await call('local-buyer', '/v1/billing/play', 'POST', { purchase_token: good });
check('a real purchase turns Pro on', bought.status === 200 && bought.body?.plan === 'pro', `${bought.status} ${JSON.stringify(bought.body)}`);
const after = await call('local-buyer', '/v1/me');
check('the profile now says Pro, until the paid-up date', after.body?.plan === 'pro' && Boolean(after.body?.plan_until), after.body?.plan_until);
check('and that it pays through Play', after.body?.pays_through_play === true);
const usage = await call('local-buyer', '/v1/usage');
check('readings are no longer counted down', usage.body?.left === -1, JSON.stringify(usage.body));
const acks = await (await fetch(`${mock}/acks`)).json();
check('the purchase was acknowledged with Google', acks.includes(good));

const again = await call('local-buyer', '/v1/billing/play', 'POST', { purchase_token: good });
check('sending the same purchase again is harmless', again.status === 200, String(again.status));

const stolen = await call('local-buyer2', '/v1/billing/play', 'POST', { purchase_token: good });
check('the same token on another account is refused', stolen.status === 400, `${stolen.status} ${stolen.body?.detail}`);

const foreign = `tok-foreign-${stamp}`;
await control({ token: foreign, account: 'somebody-else', expiryDays: 30 });
const notMine = await call('local-buyer2', '/v1/billing/play', 'POST', { purchase_token: foreign });
check('a purchase made for another account is refused', notMine.status === 400, `${notMine.status} ${notMine.body?.detail}`);
const still = await call('local-buyer2', '/v1/me');
check('and that account stays free', still.body?.plan === 'free');

const unknown = await call('local-buyer2', '/v1/billing/play', 'POST', { purchase_token: `tok-made-up-${stamp}` });
check('a made-up token is refused', unknown.status === 400, `${unknown.status} ${unknown.body?.detail}`);

// Renewal Google did not announce: the paid-up date passes, Google says the
// subscription runs on.
d1(`UPDATE users SET plan_until = '2026-01-01T00:00:00.000Z' WHERE id = 'local-buyer'; UPDATE play_purchases SET checked_at = '2026-01-01T00:00:00.000Z' WHERE token = '${good}'`);
await control({ token: good, account: 'local-buyer', expiryDays: 60, acknowledged: true });
const renewed = await call('local-buyer', '/v1/me');
check('a renewal is found when the date passes', renewed.body?.plan === 'pro' && renewed.body?.plan_until > new Date(Date.now() + 40 * 86_400_000).toISOString(), renewed.body?.plan_until);

// Ran out: cancelled and past its date.
d1(`UPDATE users SET plan_until = '2026-01-01T00:00:00.000Z' WHERE id = 'local-buyer'; UPDATE play_purchases SET checked_at = '2026-01-01T00:00:00.000Z' WHERE token = '${good}'`);
await control({ token: good, account: 'local-buyer', state: 'SUBSCRIPTION_STATE_EXPIRED', expiryDays: -1, acknowledged: true });
const lapsed = await call('local-buyer', '/v1/usage');
check('an expired subscription lets the plan lapse', lapsed.body?.plan === 'free' && lapsed.body?.left >= 0, JSON.stringify(lapsed.body));

console.log(failures ? `\n${failures} failed` : '\nall passed');
process.exit(failures ? 1 : 0);
