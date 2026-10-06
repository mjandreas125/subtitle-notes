// End-to-end check of how a card gets its real sentences, against a local
// Worker (wrangler dev --port 8799) - about three model calls in all.
//   node scripts/probe-life-flow.mjs [base-url] [expression] [line]
// 1. A saved card is read first; its sentences fill in after the reading.
// 2. The same expression in the same sense for another reader: the sentences
//    come with the first opening, sorted by nobody new.
// 3. Practice carries them; no list carries reading_json.
import { execFileSync } from 'node:child_process';

const [, , base = 'http://127.0.0.1:8799', expression = 'under the weather',
  line = "I'm feeling a bit under the weather today, so I'll stay home."] = process.argv;
const script = new URL('./local-token.mjs', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const token = (id) => execFileSync(process.execPath, [script, id, `${id}@example.com`]).toString().trim();
const call = async (who, method, path, body) => {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${who}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  try { return JSON.parse(text); } catch { return { status: response.status, text }; }
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };

const stamp = Date.now();
// Seeded as Pro readers (see local-token.mjs): flow-a and flow-b.
const first = token('flow-a');
const second = token('flow-b');

// 1 ---------------------------------------------------------------------------
const started = Date.now();
const saved = await call(first, 'POST', '/v1/captures', {
  client_key: `flow-${stamp}`, media_title: 'Netflix', selected_text: expression, context: line,
});
check(Boolean(saved.id), `card saved (${saved.id ?? JSON.stringify(saved).slice(0, 200)})`);
let card = null;
let sawReadingWithoutLife = false;
for (let look = 0; look < 30; look++) {
  card = await call(first, 'GET', `/v1/selections/${saved.id}`);
  if (!card.refining && !card.life && card.examples_pending) sawReadingWithoutLife = true;
  if (!card.refining && card.life && !card.examples_pending) break;
  await sleep(2000);
}
console.log(`     meaning: ${card.focus_translation}; after ${((Date.now() - started) / 1000).toFixed(1)} s`);
check(card.life && Array.isArray(card.life.same), 'card got its sentences');
check(card.examples_pending === false, 'nothing pending once they are there');
check(!('found' in (card.life ?? {})) && !('life_try' in card) && card.reading_json === undefined, 'no bookkeeping in the answer');
for (const s of card.life?.same ?? []) console.log(`     SAME  ${s.text} = ${s.translation}`);
for (const s of card.life?.other ?? []) console.log(`     OTHER ${s.text} = ${s.translation} [${s.sense}]`);
console.log(`     (reading first, sentences after: ${sawReadingWithoutLife ? 'seen' : 'not caught between looks'})`);

// 2 ---------------------------------------------------------------------------
const again = await call(second, 'POST', '/v1/captures', {
  client_key: `flow2-${stamp}`, media_title: 'Netflix', selected_text: expression, context: line,
});
let other = null;
for (let look = 0; look < 30; look++) {
  other = await call(second, 'GET', `/v1/selections/${again.id}`);
  if (!other.refining) break;
  await sleep(2000);
}
if (other.focus_translation === card.focus_translation) {
  // Read: the sentences either came in the background pass already or with
  // this opening, from the shared cache - never as a new sorting.
  check(other.life && other.examples_pending === false, `same sense, sentences at the first look after reading (${other.focus_translation})`);
  check(JSON.stringify(other.life) === JSON.stringify(card.life), 'the same sentences for both readers');
} else {
  console.log(`     (the second reading said "${other.focus_translation}", another sense: no cache to share)`);
}

// 3 ---------------------------------------------------------------------------
const list = await call(first, 'GET', '/v1/selections');
check(Array.isArray(list) && list.every((row) => row.reading_json === undefined), 'the list carries no reading_json');
const due = await call(first, 'GET', '/v1/review');
const inPractice = Array.isArray(due) ? due.find((row) => row.id === saved.id) : null;
check(Boolean(inPractice), 'the card is due');
check(JSON.stringify(inPractice?.practice ?? null) === JSON.stringify(card.life?.same ?? []), 'practice carries its same-sense sentences');
check(inPractice?.review_step === 0, 'a new card is at step 0');

console.log(failed ? `\n${failed} FAILED` : '\nall ok');
console.log(`card ids: ${saved.id} ${again.id}`);
process.exit(failed ? 1 : 0);
