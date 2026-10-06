// A real run of cards the way a reader makes them - a careful popup, then
// save - against a local Worker (wrangler dev --port 8799) with the real
// models. For each card: what it says, how long it took, and how many model
// calls and tokens it cost (from the local model_calls counts).
//   node scripts/probe-quality.mjs [out.json] [first] [count]
// Seed the readers first (Pro, so every card gets the full model):
//   flow-a (ru) and flow-en (en) - see local-token.mjs.
// About two calls a card and a pause between cards: Cerebras allows five
// requests a minute.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const [, , out = '', first = '0', count = '99'] = process.argv;
const base = 'http://127.0.0.1:8799';
const script = new URL('./local-token.mjs', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const tokens = {
  ru: execFileSync(process.execPath, [script, 'flow-a', 'flow-a@example.com']).toString().trim(),
  en: execFileSync(process.execPath, [script, 'flow-en', 'flow-en@example.com']).toString().trim(),
};
const CASES = [
  ['ru', 'ghosted', 'He ghosted me after the second date.'],
  ['ru', 'pulling my leg', "Come on, you're pulling my leg."],
  ['ru', 'the last straw', "That was the last straw. I'm leaving."],
  ['ru', 'figure it out', "Don't worry, we'll figure it out."],
  ['ru', 'broke', "I can't go out tonight, I'm broke."],
  ['ru', 'hit the sack', "I'm exhausted, I'm going to hit the sack."],
  ['ru', 'Cut it out', 'Cut it out, both of you!'],
  ['ru', 'pitch', 'He made a pitch to the investors.'],
  ['ru', "You've got some nerve showing up here.", "You've got some nerve showing up here."],
  ['ru', 'cheap shot', 'That was a cheap shot and you know it.'],
  ['ru', 'posé un lapin', "Elle m'a posé un lapin hier soir."],
  ['ru', 'hecho polvo', 'Después del viaje estoy hecho polvo.'],
  ['ru', 'auf dem Schlauch', 'Sorry, ich stehe gerade auf dem Schlauch.'],
  ['en', 'coup de foudre', "Pour moi, c'était le coup de foudre."],
  ['en', 'Me da igual', '¿Pizza o pasta? Me da igual.'],
  ['en', 'Feierabend', 'Endlich Feierabend!'],
].slice(Number(first), Number(first) + Number(count));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const call = async (lang, method, path, body) => {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokens[lang]}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  return response.json();
};
// The Worker's own counts (/stats?format=json), summed over the days: wrangler
// d1 on the same local database as a running wrangler dev hangs on Windows.
const statsKey = (readFileSync(new URL('../.dev.vars', import.meta.url), 'utf8').match(/^STATS_KEY=(.*)$/m)?.[1] ?? '').trim();
const counts = async () => {
  const rows = await (await fetch(`${base}/stats?format=json&key=${encodeURIComponent(statsKey)}`)).json();
  const all = {};
  for (const r of rows) {
    const key = `${r.route} ${r.outcome}`;
    all[key] ??= { calls: 0, tokens_in: 0, tokens_out: 0 };
    all[key].calls += r.calls; all[key].tokens_in += r.tokens_in ?? 0; all[key].tokens_out += r.tokens_out ?? 0;
  }
  return all;
};
const delta = (before, after) => Object.entries(after).map(([key, row]) => {
  const was = before[key] ?? { calls: 0, tokens_in: 0, tokens_out: 0 };
  return { key, calls: row.calls - was.calls, in: row.tokens_in - was.tokens_in, out: row.tokens_out - was.tokens_out };
}).filter((row) => row.calls > 0);

const results = [];
const stamp = Date.now();
for (const [i, [lang, text, context]] of CASES.entries()) {
  const before = await counts();
  const t0 = Date.now();
  const popup = await call(lang, 'POST', '/v1/reading', { text, context });
  const popupMs = Date.now() - t0;
  const t1 = Date.now();
  const saved = await call(lang, 'POST', '/v1/captures', {
    client_key: `q-${stamp}-${i}`, media_title: 'Probe', selected_text: text, context,
  });
  const saveMs = Date.now() - t1;
  let card = null, readMs = null, examplesMs = null;
  for (let look = 0; look < 40; look++) {
    card = await call(lang, 'GET', `/v1/selections/${saved.id}`);
    if (!card.refining && readMs === null) readMs = Date.now() - t1;
    if (!card.refining && !card.examples_pending) { examplesMs = Date.now() - t1; break; }
    await sleep(1500);
  }
  await sleep(1500);
  const used = delta(before, await counts());
  const total = used.reduce((sum, row) => ({ calls: sum.calls + row.calls, in: sum.in + row.in, out: sum.out + row.out }), { calls: 0, in: 0, out: 0 });
  const result = {
    lang, text, context, popup: { translation: popup.translation, focus: popup.focus_translation, source: popup.source_language, ms: popupMs },
    card: {
      meaning: card.focus_translation, translation: card.translation, source: card.source_lang, explain: card.explain,
      scene: card.context_translation, synonyms: card.synonyms, note: card.sense_note,
      examples: card.examples, life: card.life,
    },
    ms: { popup: popupMs, save: saveMs, read: readMs, examples: examplesMs },
    calls: used, total,
  };
  results.push(result);
  console.log(`\n=== [${lang}] ${text}   «${context}»`);
  console.log(`  popup ${popupMs} ms: ${popup.focus_translation} | ${popup.translation}  (source ${popup.source_language})`);
  console.log(`  card: ${card.focus_translation} | ${card.translation}  (source ${card.source_lang})`);
  if (card.explain) console.log(`  why: ${card.explain}`);
  if (card.context_translation) console.log(`  scene: ${card.context_translation}`);
  for (const e of card.examples ?? []) console.log(`  model ex: ${e.text ?? e} = ${e.translation ?? ''}`);
  for (const s of card.life?.same ?? []) console.log(`  REAL same: ${s.text} = ${s.translation}`);
  for (const s of card.life?.other ?? []) console.log(`  REAL other [${s.sense}]: ${s.text} = ${s.translation}`);
  console.log(`  times: save ${saveMs} ms, read ${readMs} ms, examples ready ${examplesMs} ms`);
  console.log(`  calls: ${used.map((r) => `${r.key}×${r.calls} (${r.in}+${r.out})`).join(', ') || 'none'}`);
  console.log(`  total: ${total.calls} calls, ${total.in} in + ${total.out} out tokens`);
  if (out) writeFileSync(out, JSON.stringify(results, null, 2));
  if (i < CASES.length - 1) await sleep(15000);
}
const sum = results.reduce((s, r) => ({ calls: s.calls + r.total.calls, in: s.in + r.total.in, out: s.out + r.total.out }), { calls: 0, in: 0, out: 0 });
console.log(`\nALL ${results.length} cards: ${sum.calls} calls, ${sum.in} in + ${sum.out} out tokens; per card ${(sum.calls / results.length).toFixed(1)} calls, ${Math.round((sum.in + sum.out) / results.length)} tokens`);
