/**
 * Real sentences for a card, from Tatoeba (tatoeba.org, CC BY 2.0 FR).
 *
 * The model's own examples are invented to fit; these were written by people
 * and translated by people. They are found by the words of the expression,
 * which is exactly why they cannot be shown as they come: "record" finds an
 * album as readily as a criminal record, and a sentence's translation on
 * Tatoeba is now and then literal ("cold feet" as cold feet) or simply
 * someone else's ("¿Me tomas el pelo?" as "Isn't that terrific?"). So the
 * model sorts each sentence against the scene - the same sense as here,
 * another sense (named), or not really the expression - and picks, among its
 * translations, one that renders it correctly; a sentence with no correct
 * translation is not shown at all. Each kept sentence links back to Tatoeba.
 */

/** Tatoeba's language codes (ISO 639-3) for the languages a card can be in. */
export const TATOEBA_CODES: Record<string, string> = {
  en: 'eng', ru: 'rus', et: 'est', uk: 'ukr', de: 'deu', fr: 'fra', es: 'spa', it: 'ita',
  pt: 'por', pl: 'pol', nl: 'nld', tr: 'tur', sv: 'swe', fi: 'fin', ja: 'jpn', ko: 'kor',
  zh: 'cmn', ar: 'ara', he: 'heb', hi: 'hin', cs: 'ces', hu: 'hun', ro: 'ron', el: 'ell',
  da: 'dan', no: 'nob', nb: 'nob', lt: 'lit', lv: 'lvs', bg: 'bul', hr: 'hrv', sr: 'srp',
  sk: 'slk', sl: 'slv', vi: 'vie', id: 'ind', th: 'tha',
};

/** What the card shows. */
export interface LifeExample {
  /** Tatoeba's sentence id: the card links to tatoeba.org/sentences/show/<id>. */
  id: number;
  text: string;
  translation: string;
  /** For a sentence that uses the words in another sense: that sense, short. */
  sense?: string;
}

export interface Life {
  same: LifeExample[];
  other: LifeExample[];
}

/** A sentence as found, with up to three of its human translations. */
export interface Candidate {
  id: number;
  text: string;
  translations: string[];
}

const MAX_SAME = 3;
const MAX_OTHER = 2;
const MAX_LENGTH = 140;
const LETTERS = 'abc';

const words = (text: string) => text.split(/\s+/).filter(Boolean);
/** Two sentences differing only in punctuation or case are one sentence. */
const sameText = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** Sentences containing the expression, each with human translations into
 *  the reader's language. Sentences of a natural length first: "Run!" shows
 *  nothing, and a paragraph buries the expression. Empty when either language
 *  is not on Tatoeba, nothing matches, or Tatoeba does not answer in time. */
export async function tatoebaCandidates(expression: string, source: string, target: string): Promise<Candidate[]> {
  const from = TATOEBA_CODES[source];
  const to = TATOEBA_CODES[target];
  const parts = words(expression.trim());
  if (!from || !to || from === to || !parts.length || parts.length > 7) return [];
  const query = new URLSearchParams({
    lang: from,
    // A phrase is searched as a phrase; Tatoeba still matches its inflected
    // forms ("spilled the beans" for "spill the beans").
    q: parts.length > 1 ? `"${parts.join(' ')}"` : parts[0],
    'trans:lang': to,
    is_unapproved: 'no',
    sort: 'relevance',
    limit: '40',
  });
  try {
    const response = await fetch(`https://api.tatoeba.org/v1/sentences?${query}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return [];
    const body = await response.json<any>();
    const seen = new Set<string>();
    const found: Candidate[] = [];
    for (const sentence of Array.isArray(body?.data) ? body.data : []) {
      const text = String(sentence?.text ?? '').trim();
      const key = sameText(text);
      if (!text || text.length > MAX_LENGTH || seen.has(key)) continue;
      const translations = (Array.isArray(sentence.translations) ? sentence.translations : [])
        .flat()
        .filter((item: any) => item?.lang === to && String(item?.text ?? '').trim())
        // A direct translation was made from this very sentence.
        .sort((a: any, b: any) => Number(Boolean(b?.is_direct)) - Number(Boolean(a?.is_direct)))
        .map((item: any) => String(item.text).trim())
        .filter((value: string, index: number, all: string[]) => all.indexOf(value) === index)
        .slice(0, LETTERS.length);
      if (!translations.length) continue;
      seen.add(key);
      found.push({ id: Number(sentence.id), text, translations });
    }
    // Closest to about nine words first; under three words is a last resort.
    const score = (item: Candidate) => {
      const count = words(item.text).length;
      return Math.abs(count - 9) + (count < 3 ? 20 : 0);
    };
    return found.sort((a, b) => score(a) - score(b)).slice(0, 12);
  } catch {
    return [];
  }
}

/** The question put to the model: sort these sentences against the scene,
 *  and vouch for a translation of each one it keeps. */
export function lifePrompt(expression: string, meaning: string, line: string, readerLanguage: string, candidates: Candidate[]): string {
  const list = candidates.map((item, index) => [
    `${index + 1}. ${item.text}`,
    ...item.translations.map((translation, t) => `   ${LETTERS[t]}) ${translation}`),
  ].join('\n')).join('\n');
  return `You check example sentences for a language learner.

In this line from a film: "${line}"
the expression "${expression}" means: "${meaning}".

Each numbered sentence below contains the same words. Under it are its human translations into ${readerLanguage}, lettered.

For each sentence decide "use", comparing it with that meaning, not with the word itself: a word with several senses is "same" only in this one sense, never in a related or neighbouring one.
- "same": the expression is used in exactly the sense it has in the film line;
- "other": the words are there but mean something different; give that other sense in at most 4 ${readerLanguage} words as "sense";
- "none": the expression is not really in the sentence (only a similar word, or a word form with another meaning).
Judge the sense, not the grammar: another tense, person or word order is still "same".

Then check the translations. For "same" and "other", give "t": the letter of a translation that renders this sentence correctly in that sense. A translation that keeps the same image is correct when ${readerLanguage} uses that image in the same way (an idiom both languages share). If no translation is correct - it is literal where the sentence is figurative and ${readerLanguage} has no such idiom, it says something else, or it is about another sentence - answer "use": "none" for that sentence. A learner must never be shown a wrong translation.

Reply with one JSON object and nothing else:
{"items":[{"n":1,"use":"same","t":"a"},{"n":2,"use":"other","t":"b","sense":"..."},{"n":3,"use":"none"}]}

${list}`;
}

/** The model's answer, kept to what can be trusted: known numbers and
 *  letters only, at most three of the same sense and two of another, each
 *  "other" named. */
export function pickLife(reply: string, candidates: Candidate[]): Life | null {
  const body = reply.match(/\{[\s\S]*\}/)?.[0];
  if (!body) return null;
  let parsed: any;
  try {
    parsed = JSON.parse(body);
  } catch {
    return null;
  }
  const items = Array.isArray(parsed?.items) ? parsed.items : null;
  if (!items) return null;
  const same: LifeExample[] = [];
  const other: LifeExample[] = [];
  const used = new Set<number>();
  for (const item of items) {
    const index = Number(item?.n) - 1;
    const candidate = candidates[index];
    if (!candidate || used.has(index)) continue;
    used.add(index);
    const translation = candidate.translations[LETTERS.indexOf(String(item?.t ?? '').trim().toLowerCase())];
    if (!translation) continue;
    const example = { id: candidate.id, text: candidate.text, translation };
    const use = String(item?.use ?? '').toLowerCase();
    if (use === 'same' && same.length < MAX_SAME) same.push(example);
    if (use === 'other' && other.length < MAX_OTHER) {
      const sense = String(item?.sense ?? '').trim().replace(/^["«„“]|["»“”]$/g, '');
      if (sense && sense.length <= 60) other.push({ ...example, sense });
    }
  }
  return { same, other };
}
