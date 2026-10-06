// Saves cards whose words have more than one sense and prints the real
// sentences each one got from Tatoeba, sorted against its scene, so a person
// can check the sorting by eye.
//   node scripts/probe-life.mjs [base-url] [out.json]
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const [, , base = 'http://127.0.0.1:8799', out = '', set = 'main'] = process.argv;
const script = new URL('./local-token.mjs', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const tokens = {
  ru: execFileSync(process.execPath, [script, 'local-user', 'you@example.com']).toString().trim(),
  en: execFileSync(process.execPath, [script, 'local-en', 'en@example.com']).toString().trim(),
};
const MAIN = [
  ['ru', 'record', 'No one wants a record.'],
  ['ru', 'bail', "I have to bail, my mom's calling."],
  ['ru', 'fired', "You're fired. Pack your things."],
  ['ru', 'runs', 'She runs a small bakery downtown.'],
  ['ru', 'light', 'Excuse me, could you give me a light?'],
  ['ru', 'spill the beans', 'Come on, spill the beans. What happened at the party?'],
  ['ru', 'on thin ice', "You're on thin ice, mister."],
  ['ru', 'break a leg', "Break a leg tonight, you'll be amazing."],
  ['ru', 'cold feet', 'He got cold feet the night before the wedding.'],
  ['ru', 'under the weather', "I'm feeling a bit under the weather today."],
  ['ru', 'le cafard', "Depuis qu'elle est partie, j'ai le cafard."],
  ['ru', 'Daumen', 'Ich drück dir die Daumen für morgen!'],
  ['en', 'pas dans son assiette', "Il n'est pas dans son assiette ce soir."],
  ['en', 'tomando el pelo', '¿Me estás tomando el pelo?'],
];
// A second set, to check the sorting is not tuned to the first.
const MORE = [
  ['ru', 'get over', 'It took her years to get over him.'],
  ['ru', 'hang out', 'Do you want to hang out tonight?'],
  ['ru', 'sick', 'Dude, that skateboard trick was sick!'],
  ['ru', 'kill', 'We have an hour to kill before the train.'],
  ['en', 'Schwein gehabt', 'Da hast du aber Schwein gehabt!'],
  ['en', 'estoy en las nubes', 'Perdona, hoy estoy en las nubes.'],
];
const CASES = set === 'more' ? MORE : MAIN;
const call = async (lang, method, path, body) => {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokens[lang]}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  return response.json();
};
const results = [];
const stamp = Date.now();
for (const [i, [lang, text, context]] of CASES.entries()) {
  const saved = await call(lang, 'POST', '/v1/captures', { client_key: `life-${stamp}-${i}`, media_title: 'Netflix', selected_text: text, context });
  // Read the card again in the request itself, so an earlier run's result
  // (the same line is the same card) is replaced, not shown.
  await new Promise((r) => setTimeout(r, 3000));
  let card = await call(lang, 'POST', `/v1/selections/${saved.id}/reenrich`);
  // The reading comes back at once; a sentence sorting nobody has paid for
  // yet follows in the background (examples_pending) - look again for it.
  for (let look = 0; card?.examples_pending && look < 15; look++) {
    await new Promise((r) => setTimeout(r, 2000));
    card = await call(lang, 'GET', `/v1/selections/${saved.id}`);
  }
  const life = card?.life ?? null;
  results.push({ text, context, meaning: card?.focus_translation, life });
  console.log(`\n=== ${text}  [${context}]  -> ${card?.focus_translation}`);
  if (!life) { console.log('   (no life examples)'); continue; }
  for (const s of life.same) console.log(`   SAME  #${s.id} ${s.text}  =  ${s.translation}`);
  for (const s of life.other) console.log(`   OTHER #${s.id} ${s.text}  =  ${s.translation}   [${s.sense}]`);
  if (!life.same.length && !life.other.length) console.log('   (Tatoeba had nothing usable)');
  await new Promise((r) => setTimeout(r, 8000));
}
if (out) writeFileSync(out, JSON.stringify(results, null, 2));
