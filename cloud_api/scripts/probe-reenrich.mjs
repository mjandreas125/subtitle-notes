// Re-reads the newest local cards synchronously and prints what came back.
//   node scripts/probe-reenrich.mjs [base-url] [how-many]
import { execFileSync } from 'node:child_process';

const [, , base = 'http://127.0.0.1:8799', many = '5'] = process.argv;
const token = execFileSync(process.execPath, [new URL('./local-token.mjs', import.meta.url).pathname.replace(/^\/(\w:)/, '$1')]).toString().trim();
const call = async (method, path) => {
  const response = await fetch(base + path, { method, headers: { Authorization: `Bearer ${token}` } });
  const text = await response.text();
  try { return JSON.parse(text); } catch { return { status: response.status, text }; }
};
const list = await call('GET', '/v1/selections');
const items = (Array.isArray(list) ? list : list.items ?? list.selections ?? []).slice(0, Number(many));
for (const item of items) {
  const started = Date.now();
  const d = await call('POST', `/v1/selections/${item.id}/reenrich`);
  console.log(`\n=== ${(item.selected_text ?? '').slice(0, 50)}  (${((Date.now() - started) / 1000).toFixed(1)} s)`);
  if (d.detail || d.text) { console.log('  ERROR', JSON.stringify(d).slice(0, 400)); continue; }
  for (const k of ['translation', 'focus_phrase', 'focus_translation', 'synonyms', 'sense_note', 'explain', 'context_translation', 'examples']) {
    const v = d[k];
    console.log(`  ${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`);
  }
}
