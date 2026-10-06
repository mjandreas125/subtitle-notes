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
  /** How many sentences Tatoeba gave to sort; kept in the cache only. An
   *  empty sorting with this number is a real "nothing", not an outage. */
  found?: number;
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
 *  is not on Tatoeba or nothing matches; null when Tatoeba could not be asked
 *  (an error, a timeout, an answer of the wrong shape). The two must never be
 *  confused: "nothing" is cached for everybody, a failure is tried again. */
export async function tatoebaCandidates(
  expression: string, source: string, target: string, fetcher: typeof fetch = fetch,
): Promise<Candidate[] | null> {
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
    const response = await fetcher(`https://api.tatoeba.org/v1/sentences?${query}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return null;
    const body: any = await response.json();
    if (!Array.isArray(body?.data)) return null;
    const seen = new Set<string>();
    const found: Candidate[] = [];
    for (const sentence of body.data) {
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
    return null;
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
    // Exactly one known letter. 'abc'.indexOf('') is 0, so a missing "t"
    // used to stand for "a" - a translation nobody had vouched for.
    const letter = String(item?.t ?? '').trim().toLowerCase();
    if (!/^[a-z]$/.test(letter)) continue;
    const translation = candidate.translations[LETTERS.indexOf(letter)];
    if (!translation) continue;
    const example = { id: candidate.id, text: candidate.text, translation };
    const use = String(item?.use ?? '').toLowerCase();
    if (use === 'same' && same.length < MAX_SAME) same.push(example);
    if (use === 'other' && other.length < MAX_OTHER) {
      const sense = String(item?.sense ?? '').trim().replace(/^["«„“]|["»“”]$/g, '');
      if (sense && sense.length <= 60) other.push({ ...example, sense });
    }
  }
  return { same, other, found: candidates.length };
}

// ---- the cache -------------------------------------------------------------

/** Version of the cache key. Kept at 5 so the sortings already paid for stay
 *  valid; an entry without `found` is checked once more (see trustCached). */
export const LIFE_VERSION = 5;

const lettersOf = (text: string) => text.match(/[\p{L}]+(?:[-'][\p{L}]+)?/gu) ?? [];

/** What a sorting is kept under: the expression and the stems of its sense,
 *  not the line. "spill the beans" meaning "to blab" sorts the same for
 *  everybody; "нездоров" and "нездорова" are one sense, "судимость" and
 *  "пластинка" two. */
export function lifeCacheRaw(input: LifeInput): string {
  const sense = lettersOf(input.meaning.trim().toLowerCase()).map((word) => word.slice(0, 5)).join(' ');
  return ['life', LIFE_VERSION, input.language, input.source, input.expression.trim().toLowerCase(), sense].join('\u0001');
}

/** A cached sorting that can be shown. An empty one written before `found`
 *  existed may be a Tatoeba outage that was stored as "nothing found", so it
 *  is not trusted: the card asks Tatoeba again. */
export function trustCached(value: unknown): Life | null {
  const life = value as Life | null;
  if (!life || !Array.isArray(life.same) || !Array.isArray(life.other)) return null;
  if (!life.same.length && !life.other.length && typeof life.found !== 'number') return null;
  return life;
}

// ---- one card's sentences ---------------------------------------------------

/** A language code as a model writes it - "en", "EN", "en-US", " fr " -
 *  made into the two letters used everywhere here; '' for anything else. */
export function languageCode(value: unknown): string {
  const code = String(value ?? '').trim().toLowerCase().split(/[-_\s]/)[0];
  return /^[a-z]{2}$/.test(code) ? code : '';
}

/** A source language that was really found; 'auto' and '' mean nobody knew. */
export const sourceKnown = (code: string | null | undefined) => Boolean(code && code !== 'auto');

/** Whether a card could have sentences once its source language is known:
 *  everything lifeEligible asks except the source itself. A card saved while
 *  the language could not be found (all of them, for a while: Google does not
 *  answer the Worker) must wait for it, not be written off as "nothing". */
export function lifeAskableButSource(input: LifeInput | null): input is LifeInput {
  if (!input) return false;
  const count = input.expression.trim().split(/\s+/).filter(Boolean).length;
  return count > 0 && count <= 7 && Boolean(input.meaning.trim()) && Boolean(TATOEBA_CODES[input.language]);
}

/** The question for a source language nobody recorded. */
export const languagePrompt = (text: string) =>
  `What language is this text written in? Reply with its ISO 639-1 code - two lowercase letters - and nothing else.\n\n${text}`;

/** What the sorting of one card is asked about. */
export interface LifeInput {
  expression: string;
  meaning: string;
  /** The scene line: it tells the model which sense the meaning names. */
  line: string;
  /** The language of the expression, and the reader's. */
  source: string;
  language: string;
}

/** Whether Tatoeba can be asked at all: an expression of up to seven words
 *  with a meaning, in a known language other than the reader's. */
export function lifeEligible(input: LifeInput | null): input is LifeInput {
  if (!input) return false;
  const count = input.expression.trim().split(/\s+/).filter(Boolean).length;
  return count > 0 && count <= 7 && Boolean(input.meaning.trim()) &&
    input.source !== input.language && Boolean(TATOEBA_CODES[input.source]) && Boolean(TATOEBA_CODES[input.language]);
}

/** The part of a card's reading_json that tracks its sentences. */
export interface LifeState {
  life?: Life | null;
  /** Version of the card's sentences; a bump fills every card once more. */
  lv?: number;
  /** When the last sorting started, and how many have started. */
  life_try?: string;
  life_tries?: number;
  /** What the sorting is asked about, written by the reading itself. Absent on
   *  cards read before it existed, null when there is nothing to ask. */
  life_for?: LifeInput | null;
}

export const CARD_LIFE_VERSION = 1;

/** A sorting that has not finished in this long died with its Worker. */
export const LIFE_RUNNING_MS = 90_000;

export function lifeDone(state: LifeState | null): boolean {
  const life = state?.life;
  return Boolean(life && Array.isArray(life.same) && Array.isArray(life.other)) &&
    (state?.lv ?? 1) >= CARD_LIFE_VERSION;
}

/** A sorting started less than LIFE_RUNNING_MS ago is still running. */
export function lifeRunning(state: LifeState | null, now = Date.now()): boolean {
  const started = Date.parse(state?.life_try ?? '');
  return Number.isFinite(started) && now - started < LIFE_RUNNING_MS;
}

/** When the next sorting may start. Every start is counted when it starts,
 *  so a Worker cut off mid-way counts as a failure too: after the first try
 *  the next waits the running time, then 10 min, 20, 40 ... up to six hours.
 *  Opening a card whose sorting keeps failing costs nothing after that. */
export function lifeRetryAt(state: LifeState | null): number {
  const started = Date.parse(state?.life_try ?? '');
  if (!Number.isFinite(started)) return 0;
  const tries = state?.life_tries ?? 1;
  const wait = tries <= 1 ? LIFE_RUNNING_MS : Math.min(6 * 3_600_000, 600_000 * 2 ** (tries - 2));
  return started + wait;
}

/** What a card shows: the sorting without its bookkeeping. */
export function shownLife(life: Life | null | undefined): Life | null {
  if (!life || !Array.isArray(life.same) || !Array.isArray(life.other)) return null;
  return { same: life.same, other: life.other };
}
