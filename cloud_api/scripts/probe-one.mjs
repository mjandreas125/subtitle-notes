// Re-reads one local card by its text and prints the result or the error.
//   node scripts/probe-one.mjs "<text contains>" [user] [base-url]
import { execFileSync } from 'node:child_process';

const [, , needle, user = 'local-user', base = 'http://127.0.0.1:8799'] = process.argv;
const script = new URL('./local-token.mjs', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const token = execFileSync(process.execPath, [script, user, `${user}@example.com`]).toString().trim();
const headers = { Authorization: `Bearer ${token}` };
const list = await (await fetch(`${base}/v1/selections`, { headers })).json();
const items = Array.isArray(list) ? list : list.items ?? list.selections ?? [];
const card = items.find((item) => (item.selected_text ?? '').includes(needle));
if (!card) { console.log('not found'); process.exit(1); }
const started = Date.now();
const response = await fetch(`${base}/v1/selections/${card.id}/reenrich`, { method: 'POST', headers });
const body = await response.json();
console.log(`${response.status} in ${((Date.now() - started) / 1000).toFixed(1)} s`);
for (const k of ['detail', 'translation', 'focus_phrase', 'focus_translation', 'synonyms', 'sense_note', 'explain', 'context_translation', 'examples']) {
  if (body[k] !== undefined) console.log(`${k}: ${typeof body[k] === 'string' ? body[k] : JSON.stringify(body[k])}`);
}
