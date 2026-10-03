// Saves a few real selections against a local `wrangler dev` and prints the
// finished cards, so the card logic can be checked without a deploy.
//
//   node scripts/probe-cards.mjs [base-url] [wait-seconds]
import { execFileSync } from 'node:child_process';

const [, , base = 'http://127.0.0.1:8799', wait = '30'] = process.argv;
const token = execFileSync(process.execPath, [new URL('./local-token.mjs', import.meta.url).pathname.replace(/^\/(\w:)/, '$1')]).toString().trim();
const call = async (method, path, body) => {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  try { return JSON.parse(text); } catch { return { status: response.status, text }; }
};

const CASES = [
  {
    name: 'page block',
    selected_text: 'Contributions “No reason why everyone should have an identical Claude experience”: Anthropic’s mods let you change Claude Code’s look and behavior PROGRAMMING C++ Developer tools Go Claude Code users can now ask it to redesign',
    context: 'Contributions “No reason why everyone should have an identical Claude experience”: Anthropic’s mods let you change Claude Code’s look and behavior PROGRAMMING C++ Developer tools Go Claude Code users can now ask it to redesign',
  },
  {
    name: 'sentence with a key word',
    selected_text: "can't believe my husband and I live in",
    context: "can't believe my husband and I live in the millennial optimism loft I've dreamt of my whole life",
  },
  { name: 'listed phrase', selected_text: 'Trigger, behavior, reward', context: 'Trigger, behavior, reward. That is the loop every habit runs on.' },
  { name: 'word in a scene', selected_text: 'record', context: 'Just take the deal. No one wants a record.' },
  { name: 'idiom', selected_text: 'under the weather', context: "I'm a bit under the weather today, so I'll stay home." },
];

const only = process.env.ONLY ? CASES.filter((c) => c.name.includes(process.env.ONLY)) : CASES;
const ids = [];
for (const c of only) {
  const saved = await call('POST', '/v1/captures', {
    client_key: 'probe-' + Date.now() + '-' + c.name, media_title: 'Probe',
    season: null, episode: null, timecode_ms: null, selected_text: c.selected_text, context: c.context,
  });
  if (!saved.id) { console.log(c.name, 'SAVE FAILED', JSON.stringify(saved).slice(0, 300)); continue; }
  ids.push([c.name, saved.id]);
}
await new Promise((r) => setTimeout(r, Number(wait) * 1000));
for (const [name, id] of ids) {
  const d = await call('GET', `/v1/selections/${id}`);
  console.log('\n=== ' + name);
  const show = {
    selected: d.selected_text?.slice(0, 80), translation: d.translation, focus_word: d.focus_word,
    focus_phrase: d.focus_phrase, focus_translation: d.focus_translation, synonyms: d.synonyms,
    sense_note: d.sense_note, explain: d.explain, context_translation: d.context_translation,
    examples: d.examples, pending: d.pending_translation,
  };
  for (const [k, v] of Object.entries(show)) if (v !== undefined) console.log(`  ${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`);
}
