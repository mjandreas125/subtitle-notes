// Prints one local card the way the app receives it.
//   node scripts/probe-get.mjs <id> [user] [base-url]
import { execFileSync } from 'node:child_process';

const [, , id, user = 'local-user', base = 'http://127.0.0.1:8799'] = process.argv;
const script = new URL('./local-token.mjs', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const token = execFileSync(process.execPath, [script, user, `${user}@example.com`]).toString().trim();
const card = await (await fetch(`${base}/v1/selections/${id}`, { headers: { Authorization: `Bearer ${token}` } })).json();
for (const k of ['selected_text', 'translation', 'focus_phrase', 'focus_translation', 'synonyms', 'sense_note', 'explain', 'context_translation', 'examples', 'refining']) {
  const v = card[k];
  console.log(`${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`);
}
