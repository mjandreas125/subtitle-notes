// Re-reads a fixed set of local cards and records each answer with its time
// and the model's token use, to compare two settings side by side.
//   node scripts/probe-compare.mjs <out.json> [base-url]
// Token use is read from the local Worker's TEMP-GROQ log lines.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const [, , out = 'compare.json', base = 'http://127.0.0.1:8799'] = process.argv;
const script = new URL('./local-token.mjs', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const tokens = {
  'local-user': execFileSync(process.execPath, [script, 'local-user', 'you@example.com']).toString().trim(),
  'local-en': execFileSync(process.execPath, [script, 'local-en', 'en@example.com']).toString().trim(),
};
const CASES = [
  ['spill the beans', 'local-user'], ['ghosted', 'local-user'], ['bail', 'local-user'],
  ['Break a leg', 'local-user'], ['thin ice', 'local-user'], ["not saying you're wrong", 'local-user'],
  ['le cafard', 'local-user'], ['pepino', 'local-user'], ['Daumen', 'local-user'],
  ['no cap', 'local-user'], ['giving', 'local-user'], ['blessing', 'local-user'],
  ['The study followed', 'local-user'], ['all ears', 'local-user'], ['assiette', 'local-en'],
];
const lastUsage = async () => {
  const response = await fetch(`${base}/cdn-cgi/local/explorer/api/local/observability/query`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sql: "SELECT message FROM logs WHERE message LIKE '%TEMP-GROQ finish%' ORDER BY rowid DESC LIMIT 1" }),
  });
  const row = (await response.json())?.result?.rows?.[0]?.[0];
  try { return JSON.parse(JSON.parse(row)[2]); } catch { return null; }
};
const results = [];
for (const [needle, user] of CASES) {
  const headers = { Authorization: `Bearer ${tokens[user]}` };
  const list = await (await fetch(`${base}/v1/selections`, { headers })).json();
  const items = Array.isArray(list) ? list : list.items ?? list.selections ?? [];
  const card = items.find((item) => (item.selected_text ?? '').includes(needle));
  if (!card) { console.log(`${needle}: not found`); continue; }
  const started = Date.now();
  const response = await fetch(`${base}/v1/selections/${card.id}/reenrich`, { method: 'POST', headers });
  const body = await response.json();
  const seconds = (Date.now() - started) / 1000;
  const usage = await lastUsage();
  const row = {
    needle, status: response.status, seconds,
    prompt: usage?.prompt_tokens, completion: usage?.completion_tokens, reasoning: usage?.completion_tokens_details?.reasoning_tokens,
    translation: body.translation, focus: `${body.focus_phrase} = ${body.focus_translation}`,
    synonyms: body.synonyms, note: body.sense_note, explain: body.explain,
    scene: body.context_translation, examples: (body.examples ?? []).map((e) => `${e.text} -> ${e.translation}`),
    detail: body.detail,
  };
  results.push(row);
  console.log(`${needle}: ${response.status} ${seconds.toFixed(1)}s out=${row.completion} (reasoning ${row.reasoning}) | ${row.translation} | ${row.focus} | ${row.explain ?? ''}`);
  writeFileSync(out, JSON.stringify(results, null, 2));
  await new Promise((r) => setTimeout(r, 25_000));
}
