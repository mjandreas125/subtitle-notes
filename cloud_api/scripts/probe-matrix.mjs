// Real-shaped captures from every client, followed the way the phone app
// follows a card: save, look, look again, then finish the reading if needed.
//
//   node scripts/probe-matrix.mjs [base-url] [out.json]
// Needs local users `local-user` (ru) and `local-en` (en), both on pro.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const [, , base = 'http://127.0.0.1:8799', out = 'matrix.json'] = process.argv;
const script = new URL('./local-token.mjs', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const tokens = {
  ru: execFileSync(process.execPath, [script, 'local-user', 'you@example.com']).toString().trim(),
  en: execFileSync(process.execPath, [script, 'local-en', 'en@example.com']).toString().trim(),
};
const call = async (lang, method, path, body) => {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokens[lang]}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  try { return JSON.parse(text); } catch { return { status: response.status, text }; }
};
const pause = (s) => new Promise((r) => setTimeout(r, s * 1000));

// client: edge = phone player, top = phone portrait OCR, share = Android share
// sheet (no context), ext = Chrome extension, vlc = Windows VLC helper.
const CASES = [
  ['edge', 'ru', 'spill the beans', 'Come on, spill the beans. What happened at the party?', 'Netflix'],
  ['edge', 'ru', 'ghosted', 'She totally ghosted me after the second date.', 'YouTube'],
  ['edge', 'ru', 'bail', "I have to bail, my mom's calling.", 'YouTube'],
  ['edge', 'ru', 'Break a leg tonight', "Break a leg tonight, you'll be amazing.", 'Netflix'],
  ['edge', 'ru', 'on thin ice', "You're on thin ice, mister.", 'Netflix'],
  ['edge', 'ru', "I'm not saying you're wrong. I'm saying you're not right.", "I'm not saying you're wrong. I'm saying you're not right.", 'Netflix'],
  ['edge', 'ru', 'Walter', 'Walter, we need to talk about Jesse.', 'Netflix'],
  ['edge', 'ru', 'le cafard', "Depuis qu'elle est partie, j'ai le cafard.", 'YouTube'],
  ['edge', 'ru', 'me importa un pepino', 'La verdad, me importa un pepino lo que diga.', 'YouTube'],
  ['edge', 'ru', 'drück dir die Daumen', 'Ich drück dir die Daumen für morgen!', 'YouTube'],
  ['top', 'ru', 'no cap', 'this is the best pizza in town no cap #foodtok', 'TikTok'],
  ['top', 'ru', 'It’s giving main character energy', 'It’s giving main character energy', 'TikTok'],
  ['share', 'ru', 'a blessing in disguise', null, 'Android selection'],
  ['share', 'ru', 'The study followed 2,000 adults for a decade. Those who slept less than six hours a night were far more likely to develop heart problems, even after accounting for diet and exercise. Researchers say the findings add to growing evidence that sleep matters as much as food.', null, 'Chrome'],
  ['ext', 'ru', "I'm all ears", "Okay, I'm all ears. Tell me everything.", 'Friends', 'S2', 'E5'],
  ['vlc', 'ru', "Bob's your uncle", "Turn left, then right, and Bob's your uncle.", 'Sherlock', 'S1', 'E2'],
  ['edge', 'en', 'pas dans son assiette', "Il n'est pas dans son assiette ce soir.", 'YouTube'],
  ['edge', 'en', 'tomar el pelo', '¿Me estás tomando el pelo?', 'YouTube'],
];

const results = [];
for (const [client, lang, selected, context, title, season, episode] of CASES) {
  const started = Date.now();
  const saved = await call(lang, 'POST', '/v1/captures', {
    client_key: `matrix-${client}-${Date.now()}`, media_title: title, season: season ?? null,
    episode: episode ?? null, timecode_ms: null, selected_text: selected, context,
  });
  if (!saved.id) { results.push({ client, selected, error: JSON.stringify(saved).slice(0, 300) }); continue; }
  const quick = { translation: saved.translation, focus: saved.focus_phrase || saved.focus_word, meaning: saved.focus_translation };
  // Exactly what the app does: look every 6 s for up to ~45 s, and only then
  // finish the reading in the request - never both at once.
  let card = null;
  let path = 'background';
  for (let look = 0; look < 8; look++) {
    await pause(6);
    card = await call(lang, 'GET', `/v1/selections/${saved.id}`);
    if (!card.refining) break;
  }
  if (card.refining) {
    path = 'reenrich';
    const done = await call(lang, 'POST', `/v1/selections/${saved.id}/reenrich`);
    card = done.id ? done : { ...card, reenrich_error: JSON.stringify(done).slice(0, 200) };
  }
  const row = {
    client, lang, selected, context, seconds: Math.round((Date.now() - started) / 1000), path, quick,
    translation: card.translation, focus_word: card.focus_word, focus_phrase: card.focus_phrase,
    focus_translation: card.focus_translation, synonyms: card.synonyms, sense_note: card.sense_note,
    explain: card.explain, context_translation: card.context_translation, examples: card.examples,
    pending: card.pending_translation, refining_left: card.refining, error: card.reenrich_error,
  };
  results.push(row);
  console.log(`\n=== [${client}/${lang}] ${selected.slice(0, 60)}  (${row.seconds}s via ${path})`);
  for (const k of ['translation', 'focus_phrase', 'focus_translation', 'synonyms', 'sense_note', 'explain', 'context_translation', 'examples', 'error']) {
    const v = row[k];
    if (v == null || (Array.isArray(v) && !v.length)) { console.log(`  ${k}: -`); continue; }
    console.log(`  ${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`);
  }
}
writeFileSync(out, JSON.stringify(results, null, 1));
