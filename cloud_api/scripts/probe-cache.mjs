// The phone's real order: a careful reading, then "save" of the same words in
// the same line. Prints both answers and the time each took.
//   node scripts/probe-cache.mjs [base-url]
import { execFileSync } from 'node:child_process';

const [, , base = 'http://127.0.0.1:8799'] = process.argv;
const script = new URL('./local-token.mjs', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const token = execFileSync(process.execPath, [script, 'local-user', 'you@example.com']).toString().trim();
const call = async (path, body) => {
  const started = Date.now();
  const response = await fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  const json = await response.json();
  return { ms: Date.now() - started, json };
};
const text = 'cold feet';
const context = 'He got cold feet the night before the wedding.';
const reading = await call('/v1/reading', { text, context });
console.log('reading', reading.ms, 'ms ->', reading.json.translation, '|', reading.json.focus_translation);
const saved = await call('/v1/captures', {
  client_key: 'cache-' + Date.now(), media_title: 'Netflix', season: null, episode: null,
  timecode_ms: null, selected_text: text, context,
});
console.log('capture', saved.ms, 'ms ->', saved.json.translation, '|', saved.json.focus_translation, '| id', saved.json.id);
