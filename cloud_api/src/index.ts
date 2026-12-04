interface Env {
  DB: D1Database;
  TOKEN_SECRET: string;
  AI: { run(model: string, input: unknown): Promise<any> };
  /// Master key for sealing the API keys people bring. A Worker secret, never
  /// in the repository and never in the database beside what it protects.
  KEY_SECRET?: string;
  /// Lemon Squeezy. Absent in development, which is why every use is guarded.
  LEMONSQUEEZY_API_KEY?: string;
  LEMONSQUEEZY_STORE_ID?: string;
  LEMONSQUEEZY_VARIANT_M?: string;
  LEMONSQUEEZY_VARIANT_Y?: string;
  LEMONSQUEEZY_WEBHOOK_SECRET?: string;
  /// Cerebras and Groq serve the same gpt-oss-120b, faster than Cloudflare.
  /// Either absent means that host is skipped.
  CEREBRAS_API_KEY?: string;
  GROQ_API_KEY?: string;
  /// Opens /stats. Absent means the page does not exist.
  STATS_KEY?: string;
  /// Google Play purchases (see play.ts). Absent means none are sold.
  GOOGLE_PLAY_SERVICE_ACCOUNT?: string;
  PLAY_TOKEN_URL?: string;
  PLAY_API_BASE?: string;
  /// Azure Speech for Pro's natural voices (see speech.ts). Absent means off.
  AZURE_SPEECH_KEY?: string;
  AZURE_SPEECH_REGION?: string;
}

import { libraryPage } from './library';
import {
  AI_PROVIDERS, FREE_SMART_PER_DAY, FREE_DEEP_PER_DAY,
  entitlementOf, countUse, usageOf, seal, hintOf, sameSecret,
} from './billing';
import { checkoutUrl, portalUrl, verify, applyEvent } from './stripe';
import { proPage } from './pro';
import { localizeError, requestLanguage } from './errors';
import { confirmPlay, paysThroughPlay, playAccountId, refreshPlay } from './play';
import { GUIDE_LANGUAGES, guidePage, guideSitemapEntries, guidesIndexPage } from './guides';
import {
  CARD_LIFE_VERSION, type Life, type LifeInput, type LifeState, languageCode, languagePrompt, lifeAskableButSource,
  lifeCacheRaw, lifeDone, lifeEligible, lifePrompt, lifeRetryAt, lifeRunning, pickLife, shownLife, sourceKnown,
  tatoebaCandidates, trustCached,
} from './life';
import { homePage, HOME_LANGUAGES } from './home';
import { speak, SPEECH_DAY_FULL, SPEECH_NEEDS_PRO, SPEECH_NO_VOICE, SPEECH_OFF } from './speech';

/// The landing page lets a visitor try one reading without an account. It
/// spends the same model as the real thing, so it has its own ceiling: a few
/// a day per address, and a total for everybody, after which the page says to
/// install the extension instead.
const DEMO_PER_VISITOR = 12;
const DEMO_PER_DAY = 2000;
import { brandFavicon, brandIcon } from './brand';

const CLIENT_ID = '151185018789-tjda40ks4kb2vo8s30f9359n2b9o4dlb.apps.googleusercontent.com';
const encoder = new TextEncoder();

/// What the Windows program should be running, and where to get it.
///
/// The program has no store to update it, so it asks here on startup and says
/// when it is behind. Bump the version when a new installer is published.
const DESKTOP_LATEST = {
  version: '1.9.2',
  // Straight to the file: the button should start a download, not land
  // somebody on a page of assets to choose from.
  url: 'https://github.com/mjandreas125/subtitle-notes/releases/latest/download/SubtitleNotesSetup-1.9.2.exe',
  notes: '',
};
/// The other two ways in, kept here for the same reason as the installer: a
/// link that lives on the server can be moved without rebuilding anything that
/// points at it. When the app reaches Google Play, this one line changes and
/// every button in the extension and on the site follows.
const ANDROID_LATEST = {
  // The Play-signed build currently in the internal test track.  An Android
  // App Bundle cannot be installed from GitHub, and a sideloaded old APK has
  // a different signing path, so never send people to that stale file.
  version: '1.10.2',
  url: 'https://play.google.com/store/apps/details?id=com.subtitlenotes',
  source: 'google-play',
};

const BROWSER_LATEST = {
  version: '2.9.8',
  url: 'https://chromewebstore.google.com/detail/subtitle-notes/lkajlfbpeinegffgmmmiemknkhbklmca',
  source: 'chrome-web-store',
};

const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status, headers: { ...cors, 'content-type': 'application/json; charset=utf-8' } });
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, PATCH, DELETE, OPTIONS' };
const now = () => new Date().toISOString();
const uid = () => crypto.randomUUID();
const clean = (value: unknown) => String(value ?? '').trim();
const focusKey = (phrase: string, word: string, text: string) => (phrase || word || text).trim().toLowerCase().replace(/\s+/g, ' ');

function b64(bytes: Uint8Array) { return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''); }
function fromB64(value: string) { return Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); }
async function sign(value: string, secret: string) { const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return b64(new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(value)))); }
/// A session lasts a year. Thirty days sounded prudent and meant that every
/// phone, browser and computer quietly stopped working a month after it was
/// set up - for a vocabulary notebook that is not prudence, it is a fault.
async function token(user: { id: string; email: string }, secret: string, device?: string) { const head = b64(encoder.encode('{"alg":"HS256","typ":"JWT"}')); const body = b64(encoder.encode(JSON.stringify({ sub: user.id, email: user.email, ...(device ? { did: device } : {}), exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 365 }))); return `${head}.${body}.${await sign(`${head}.${body}`, secret)}`; }
async function userFrom(request: Request, env: Env) { const value = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? ''; const [head, body, signature] = value.split('.'); if (!head || !body || !signature || signature !== await sign(`${head}.${body}`, env.TOKEN_SECRET)) throw new Error('Unauthorized'); const claims = JSON.parse(new TextDecoder().decode(fromB64(body))); if (claims.exp * 1000 < Date.now()) throw new Error('Session expired'); const user = await env.DB.prepare('SELECT id, email, display_name, language, social_unlock_at FROM users WHERE id = ?').bind(claims.sub).first<any>(); if (!user) throw new Error('Unauthorized');
  // A session names its device; a device disconnected from the account ends
  // the session with it. Sessions from before devices were counted have no
  // name and are given one here, keyed by their signature, on first use.
  const device = typeof claims.did === 'string' ? claims.did : `legacy-${signature.slice(0, 24)}`;
  const known = await env.DB.prepare('SELECT last_seen_at, revoked_at FROM devices WHERE id = ? AND user_id = ?').bind(device, user.id).first<any>();
  if (known?.revoked_at) throw new Error(DEVICE_GONE);
  if (!known) {
    if (typeof claims.did === 'string') throw new Error(DEVICE_GONE);
    await env.DB.prepare('INSERT OR IGNORE INTO devices (id, user_id, name, created_at, last_seen_at) VALUES (?, ?, ?, ?, ?)').bind(device, user.id, deviceName(request, 'Earlier sign-in'), now(), now()).run();
  } else if (Date.parse(known.last_seen_at) < Date.now() - DEVICE_SEEN_EVERY_MS) {
    await env.DB.prepare('UPDATE devices SET last_seen_at = ? WHERE id = ?').bind(now(), device).run();
  }
  return { ...user, device_id: device } as { id: string; email: string; display_name: string; language: string; social_unlock_at: string | null; device_id: string }; }

/// How many devices a free account may have signed in at once. Pro has no
/// ceiling. A device unseen for [DEVICE_STALE_DAYS] no longer takes a place,
/// so a phone lost in a drawer cannot lock anybody out for good.
const FREE_DEVICE_LIMIT = 2;
/// Said instead of a bare 'Unauthorized' so a client knows not to sign itself
/// straight back in: the person chose to disconnect this device.
const DEVICE_GONE = 'Unauthorized: this device was disconnected from the account';
const DEVICE_STALE_DAYS = 90;
const DEVICE_SEEN_EVERY_MS = 6 * 60 * 60 * 1000;

/// Refusing a third device is not a failure of the request, and the clients
/// need to tell it apart from one: it carries its own code and status.
class DeviceLimitError extends Error {
  constructor() {
    super(`A free account can be signed in on ${FREE_DEVICE_LIMIT} devices at once. Disconnect one under Settings → Connected devices, or get Director’s Cut for any number of devices.`);
  }
}

/// A name a person can recognise in the list: what the device said it was,
/// else what its browser says about itself.
function deviceName(request: Request, fallback: string) {
  const agent = request.headers.get('user-agent') ?? '';
  const system = /Android/i.test(agent) ? 'Android'
    : /iPhone|iPad/i.test(agent) ? 'iPhone'
    : /Windows/i.test(agent) ? 'Windows'
    : /Macintosh|Mac OS/i.test(agent) ? 'Mac'
    : /Linux/i.test(agent) ? 'Linux' : '';
  const browser = /Edg\//.test(agent) ? 'Edge' : /Firefox\//.test(agent) ? 'Firefox'
    : /Chrome\//.test(agent) ? 'Chrome' : /Safari\//.test(agent) ? 'Safari' : '';
  if (browser && system) return `${browser} on ${system}`;
  return system || fallback;
}

/// Opens a device for a sign-in and returns the session for it. A free
/// account already using its two is refused, unless the person asked for the
/// device used longest ago to be disconnected to make room.
async function openDevice(env: Env, user: { id: string; email: string }, name: string, replaceOldest = false) {
  const account = await env.DB.prepare('SELECT plan, plan_until FROM users WHERE id = ?').bind(user.id).first<any>();
  if (!paid(account ?? {})) {
    const since = new Date(Date.now() - DEVICE_STALE_DAYS * 86400000).toISOString();
    const active = (await env.DB.prepare('SELECT id FROM devices WHERE user_id = ? AND revoked_at IS NULL AND last_seen_at >= ? ORDER BY last_seen_at ASC').bind(user.id, since).all<any>()).results ?? [];
    if (active.length >= FREE_DEVICE_LIMIT) {
      if (!replaceOldest) throw new DeviceLimitError();
      const drop = active.slice(0, active.length - FREE_DEVICE_LIMIT + 1);
      await env.DB.batch(drop.map((row: any) => closeDevice(env, row.id, user.id)));
    }
  }
  const id = uid();
  await env.DB.prepare('INSERT INTO devices (id, user_id, name, created_at, last_seen_at) VALUES (?, ?, ?, ?, ?)').bind(id, user.id, clean(name).slice(0, 60) || 'Device', now(), now()).run();
  return token(user, env.TOKEN_SECRET, id);
}

/// Ends a device's session. A session from before devices were counted has
/// no device of its own to lose, so its row is kept and marked instead.
function closeDevice(env: Env, id: string, userId: string) {
  return id.startsWith('legacy-')
    ? env.DB.prepare('UPDATE devices SET revoked_at = ? WHERE id = ? AND user_id = ?').bind(now(), id, userId)
    : env.DB.prepare('DELETE FROM devices WHERE id = ? AND user_id = ?').bind(id, userId);
}

/// What the device list and the plan both need to know about devices.
async function deviceUse(env: Env, userId: string) {
  const account = await env.DB.prepare('SELECT plan, plan_until FROM users WHERE id = ?').bind(userId).first<any>();
  const since = new Date(Date.now() - DEVICE_STALE_DAYS * 86400000).toISOString();
  const used = await env.DB.prepare('SELECT COUNT(*) AS total FROM devices WHERE user_id = ? AND revoked_at IS NULL AND last_seen_at >= ?').bind(userId, since).first<any>();
  return { devices_used: Number(used?.total ?? 0), device_limit: paid(account ?? {}) ? null : FREE_DEVICE_LIMIT };
}
/// Every refusal leaves here, in the language of whoever asked. The words are
/// for people; `code` is for clients, which must never match on the words.
function failure(error: unknown, request?: Request) {
  const message = error instanceof Error ? error.message : 'Server error';
  const detail = localizeError(message, requestLanguage(request));
  if (error instanceof DeviceLimitError) return json({ detail, code: 'device_limit', device_limit: FREE_DEVICE_LIMIT }, 403);
  // Natural voices: each refusal tells the client which voice to fall back to.
  const voice = {
    [SPEECH_NEEDS_PRO]: ['pro_required', 402], [SPEECH_OFF]: ['speech_unavailable', 503],
    [SPEECH_DAY_FULL]: ['speech_day_full', 429], [SPEECH_NO_VOICE]: ['no_voice', 404],
  }[message] as [string, number] | undefined;
  if (voice) return json({ detail, code: voice[0] }, voice[1]);
  const code = message === DEVICE_GONE ? 'device_disconnected'
    : message === 'Unauthorized' ? 'unauthorized'
    : message === 'Session expired' ? 'session_expired'
    : message === 'Pairing code expired' || message.startsWith('That code has expired') ? 'code_expired'
    : '';
  // An expired pairing code is a wrong code, not a lost session: 400, so no
  // client mistakes it for a reason to sign itself in again.
  const status = code === 'code_expired' ? 400 : /Unauthorized|expired/.test(message) ? 401 : 400;
  return json({ detail, ...(code ? { code } : {}) }, status);
}

// Words that are never the thing someone stopped the film to look up. Light
// verbs ("keeps", "got") are included: without them a sentence like "He keeps
// bragging about his car" picks "keeps" as the lesson.
const stop = new Set(['a','an','and','are','as','at','be','been','but','by','for','from','had','has','have','he','her','him','his','i','if','in','is','it','its','me','my','of','on','or','our','she','that','the','their','them','there','they','this','to','was','we','were','what','when','where','who','will','with','you','your',
  'am','being','can','could','did','do','does','doing','done','get','gets','getting','go','goes','going','gone','got','just','keep','keeps','kept','let','lets','make','makes','making','may','might','must','not','now','really','said','say','says','shall','should','so','some','still','such','than','then','too','very','want','wants','well','went','would']);

// A highlighted run of up to this many words is one expression. Seven, not
// five: "by the skin of my teeth" and "let the cat out of the bag" are one
// thing to learn, and at five the first was cut down to "teeth".
const PHRASE_MAX_WORDS = 7;
const subjectPronouns = new Set(['i','you','he','she','it','we','they','there','here']);
const sentenceAuxiliaries = new Set(['am','is','are','was','were','do','does','did','have','has','had','will','would','can','could','should']);

/// Whether a short selection is a clause rather than an expression. A pronoun
/// only counts in front, so the "it" inside "take it for granted" does not
/// disqualify the idiom.
function looksLikeSentence(text: string, words: string[]) {
  // One word is one word, whatever it is. Reading "it", "was", "don't" or a
  // "static." picked off the end of a subtitle as a clause is how highlighting
  // a single word came back with the whole line translated - the one answer
  // the person who highlighted one word did not ask for.
  if (words.length <= 1) return false;
  if (/[.!?]\s*$/.test(text)) return true;
  // "She's" is still a subject: compare on the part before the contraction.
  if (words.length && subjectPronouns.has(words[0].split("'")[0])) return true;
  if (words.some((word) => word.includes("'"))) return true;
  return words.some((word) => sentenceAuxiliaries.has(word));
}

const wordsIn = (text: string) => text.match(/[\p{L}]+(?:[-'][\p{L}]+)?/gu) ?? [];

/// The word in a line a learner is least likely to already know.
///
/// The first content word is the wrong guess: in "The kid doesn't need any
/// more static." it is "kid", and the lesson is "static". Length is a crude
/// stand-in for rarity, and crude is enough here - the model names the
/// expression whenever it answers, and this only has to be sensible when it
/// does not. Contractions are grammar rather than vocabulary, and a name in
/// the middle of a line is not a word anybody looks up, so both step aside
/// while another candidate is left.
function hardestIndex(words: string[], allowed: (index: number) => boolean) {
  const pick = (extra: (index: number) => boolean) => {
    let best = -1;
    for (let index = 0; index < words.length; index += 1) {
      if (!allowed(index) || !extra(index)) continue;
      if (best < 0 || words[index].length > words[best].length) best = index;
    }
    return best;
  };
  const shouted = words.every((word) => word === word.toUpperCase());
  const plain = pick((index) =>
    !words[index].includes("'") &&
    (shouted || index === 0 || words[index][0] === words[index][0].toLowerCase()));
  return plain >= 0 ? plain : pick(() => true);
}

function focus(text: string, sourceLanguage = 'en') {
  const words = wordsIn(text);
  const lowered = words.map((word) => word.toLowerCase());
  // The stop-word and phrasal-verb rules below are English-specific. A short
  // selection in another language is already the expression its reader chose;
  // whole lines are narrowed by the language model before they arrive here.
  // An unknown source language is read as English: the stop list can only ever
  // take a word out of the running, and skipping it is how a whole line came
  // back with "The" as the thing to learn.
  // Provider language detection can mislabel a short subtitle fragment. The
  // literal English conjunction "and" is decisive here: treating that line
  // as another language made its first word the learning keyword.
  const englishConjunction = lowered.includes('and');
  if (sourceLanguage && sourceLanguage !== 'en' && !englishConjunction) {
    if (words.length <= PHRASE_MAX_WORDS) {
      const phrase = text.trim().replace(/^\P{L}+|\P{L}+$/gu, '') || words[0] || '';
      return { word: words[0] ?? '', phrase };
    }
    // A whole line with no stop list to lean on still has to yield a word
    // worth a card, and the first one never is.
    const pick = Math.max(0, hardestIndex(words, () => true));
    return { word: words[pick] ?? '', phrase: words[pick] ?? '' };
  }
  // "She's" and "I'm" carry a subject the stop list only knows as "she"/"i".
  const stems = lowered.map((word) => word.split("'")[0]);

  // Someone who highlights two or three words has already chosen what they
  // want to learn: "employment record" means a work history, and cutting it
  // down to "employment" loses the thing they looked up.
  if (words.length > 1 && words.length <= PHRASE_MAX_WORDS && !looksLikeSentence(text, lowered)) {
    const head = words[Math.max(0, stems.findIndex((word) => !stop.has(word)))] ?? words[0];
    const phrase = text.trim().replace(/^\P{L}+|\P{L}+$/gu, '') || head;
    return { word: head, phrase };
  }

  const index = Math.max(0, hardestIndex(words, (at) => !stop.has(stems[at])));
  const word = words[index] ?? '';
  const next = lowered[index + 1];
  const phrase = next && ['about','for','from','into','off','on','out','over','through','to','up','with'].includes(next) ? `${word} ${words[index + 1]}` : word;
  return { word, phrase };
}

/// A reader who deliberately selected a compact phrase already told us what the
/// learning target is. We keep that target literal and ask the model to use a
/// supplied subtitle only to resolve its sense; a contextual `cane` must not
/// degenerate into a bare dictionary entry or into the entire dialogue.
function isDeliberatePhrase(text: string) {
  const words = wordsIn(text);
  return (
    words.length > 0 &&
    words.length <= PHRASE_MAX_WORDS &&
    !looksLikeSentence(text, words.map((word) => word.toLowerCase()))
  );
}

/// Context is the complete subtitle currently on screen. It is input for
/// choosing the sense of a selected word, never text that replaces that word
/// in the translation returned to the learner.
function hasSubtitleContext(text: string, context: unknown) {
  const around = clean(context).replace(/\s+/g, ' ').toLowerCase();
  const highlighted = clean(text).replace(/\s+/g, ' ').toLowerCase();
  return Boolean(around && around !== highlighted);
}

/// The dictionary only carries examples for headwords: "brag" has them,
/// "bragging" and "brag about" do not. These are the spellings worth trying
/// before giving up on finding any.
function headwords(word: string): string[] {
  const value = word.toLowerCase();
  const forms = [value];
  if (value.endsWith('ing') && value.length > 5) {
    const base = value.slice(0, -3);
    const undoubled = base.length > 2 && base.at(-1) === base.at(-2) ? base.slice(0, -1) : base;
    forms.push(undoubled, `${base}e`);
  } else if (value.endsWith('ied') && value.length > 4) {
    forms.push(`${value.slice(0, -3)}y`);
  } else if (value.endsWith('ed') && value.length > 4) {
    const base = value.slice(0, -2);
    forms.push(base, `${base}e`);
  } else if (value.endsWith('ies') && value.length > 4) {
    forms.push(`${value.slice(0, -3)}y`);
  } else if (value.endsWith('s') && !value.endsWith('ss') && value.length > 3) {
    forms.push(value.slice(0, -1));
  }
  return [...new Set(forms)];
}
// `dt=ex` asks the same endpoint for usage examples of the queried term. They
// come back as English sentences with the term wrapped in <b> tags.
const UNAVAILABLE = 'Translation unavailable';

/// Whether a card was left without a translation.
///
/// Three shapes of the same failure: nothing at all, the English marker an
/// older build stored as if it were a result, and the selected words handed
/// back unchanged because every provider was down when they were saved. None
/// of them is a translation, and all three used to be permanent.
function missingTranslation(value: unknown, selected = ''): boolean {
  const text = clean(value).toLowerCase();
  if (!text || text === UNAVAILABLE.toLowerCase()) return true;
  return Boolean(selected) && text === clean(selected).toLowerCase();
}

type Translation = {
  text: string;
  variants: string[];
  examples: string[];
  /// Google returns the ISO code it detected.  Keeping it with the result is
  /// important: the sentence reader and browser voice must use the language
  /// the viewer selected, not the language we used to assume every film had.
  source: string;
};

/// Translate from whatever language the highlighted subtitle actually uses.
///
/// Google is deliberately only the first provider here. Its undocumented
/// `gtx` endpoint intermittently returns 429/5xx responses, especially when a
/// viewer selects several words in one subtitle. Returning its English error
/// text as if it were a translation made a temporary provider hiccup look like
/// a broken player. A different Google host, MyMemory and Workers AI form a
/// real fallback chain, so one provider cannot blank the VLC popup or a card.
const GOOGLE_TRANSLATE_HOSTS = [
  'https://translate.googleapis.com',
  'https://translate.google.com',
];

const pause = (milliseconds: number) => new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

function translationFromGoogle(payload: any, sourceLanguage: string): Translation | null {
  if (!payload || typeof payload !== 'object') return null;
  const text = (payload.sentences ?? []).map((item: any) => item?.trans ?? '').join('').trim();
  if (!text) return null;
  const variants = (payload.dict ?? [])
    .flatMap((item: any) => item?.terms?.length ? [`${item.pos ?? 'meaning'}: ${item.terms.slice(0, 8).join(', ')}`] : [])
    .slice(0, 6);
  const examples = (payload.examples?.example ?? [])
    .map((item: any) => String(item.text ?? '').replace(/<\/?b>/g, '').trim())
    .filter((value: string) => value.length > 0)
    .slice(0, 4);
  return {
    text,
    variants,
    examples,
    source: clean(payload.src).toLowerCase().split('-')[0] || sourceLanguage || 'auto',
  };
}

async function googleTranslation(text: string, withExamples: boolean, language: string, sourceLanguage: string, hurry = false): Promise<Translation | null> {
  const fields = hurry ? [['dt','t']] : [['dt','t'],['dt','bd']];
  const query = new URLSearchParams([['client','gtx'],['sl',sourceLanguage || 'auto'],['tl',language],...fields,['dj','1'],['q',text]] as [string, string][]);
  if (withExamples) query.append('dt', 'ex');
  if (hurry) {
    // This is the Alt path: a viewer has paused on one word and needs the
    // first healthy Google edge, not a serial wait for one slow edge to time
    // out before the other is tried. The requests contain no account data.
    const controllers = GOOGLE_TRANSLATE_HOSTS.map(() => new AbortController());
    try {
      return await Promise.any(GOOGLE_TRANSLATE_HOSTS.map(async (host, index) => {
        const response = await fetch(`${host}/translate_a/single?${query}`, {
          signal: controllers[index].signal,
        });
        if (!response.ok) throw new Error(`Google Translate ${response.status}`);
        const answer = translationFromGoogle(await response.json(), sourceLanguage);
        if (!answer) throw new Error('Google Translate returned no translation');
        return answer;
      }));
    } catch {
      return null;
    } finally {
      // The losing edge has no reason to continue after the first translation
      // arrived; cancelling it keeps the fast route fast under load.
      controllers.forEach((controller) => controller.abort());
    }
  }
  for (const host of GOOGLE_TRANSLATE_HOSTS) {
    const url = `${host}/translate_a/single?${query}`;
    // A short retry clears a transient rate limit. The second host is useful
    // when one edge is sick, not just when the first response is slow.
    // Somebody is watching a paused film wait for this, so the hurried path
    // moves straight on to the next host rather than sitting out the pause.
    const attempts = 2;
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      try {
        const response = await fetch(url);
        if (response.ok) {
          const answer = translationFromGoogle(await response.json(), sourceLanguage);
          if (answer) return answer;
        }
      } catch {
        // Try the next attempt/provider. This function is intentionally a
        // provider probe; the caller owns the final fallback.
      }
      if (attempt === 0 && attempts > 1) await pause(350);
    }
  }
  return null;
}

function usefulFallback(text: string, language: string): string {
  const value = clean(text)
    .replace(/^```(?:text)?\s*/i, '')
    .replace(/```$/i, '')
    .replace(/^['"«]\s*|\s*['"»]$/g, '')
    .trim();
  if (!value || value.length > 1_000 || !/\p{L}/u.test(value)) return '';
  // A Russian/Ukrainian reader must not receive the original English phrase
  // when the fallback model failed to follow its one-line instruction.
  if (CYRILLIC_LANGUAGES.has(language) && !/\p{Script=Cyrillic}/u.test(value)) return '';
  return value;
}

async function memoryTranslation(text: string, language: string, sourceLanguage: string): Promise<string> {
  // MyMemory accepts at most 500 UTF-8 bytes. Subtitle selections are normally
  // tiny, but skipping a too-long request avoids turning a malformed selection
  // into another provider error.
  if (new TextEncoder().encode(text).byteLength > 500) return '';
  const source = sourceLanguage && sourceLanguage !== 'auto' ? sourceLanguage : 'autodetect';
  const query = new URLSearchParams({ q: text, langpair: `${source}|${language}`, mt: '1' });
  try {
    const response = await fetch(`https://api.mymemory.translated.net/get?${query}`);
    if (!response.ok) return '';
    const payload: any = await response.json();
    return usefulFallback(String(payload?.responseData?.translatedText ?? '').replace(/<[^>]*>/g, ''), language);
  } catch {
    return '';
  }
}

async function aiTranslation(env: Env, text: string, language: string, sourceLanguage: string): Promise<string> {
  try {
    const reply = await runCloudflare(env, 'cloudflare-translate', SMART_MODEL_FAST, {
      messages: [
        {
          role: 'system',
          content: `Translate subtitle text ${LANGUAGE_NAMES[sourceLanguage] ? `from ${LANGUAGE_NAMES[sourceLanguage]} ` : '(whatever language it is in) '}to ${languageName(language)}. Reply with only the natural ${languageName(language)} translation, without labels, quotes, explanations, or Markdown.`,
        },
        { role: 'user', content: text },
      ],
      max_tokens: 600,
      temperature: 0,
    });
    return usefulFallback(smartText(reply), language);
  } catch {
    return '';
  }
}

async function translate(env: Env, text: string, withExamples = false, language = 'ru', sourceLanguage = 'auto', hurry = false): Promise<Translation> {
  const google = await googleTranslation(text, withExamples, language, sourceLanguage, hurry);
  if (google) return google;

  const memory = await memoryTranslation(text, language, sourceLanguage);
  if (memory) return { text: memory, variants: [], examples: [], source: sourceLanguage || 'auto' };

  const ai = await aiTranslation(env, text, language, sourceLanguage);
  if (ai) return { text: ai, variants: [], examples: [], source: sourceLanguage || 'auto' };

  // Empty means "no answer" to callers; it is deliberately never the English
  // phrase `Translation unavailable`, which old desktop builds displayed as a
  // genuine translation.
  return { text: '', variants: [], examples: [], source: sourceLanguage || 'auto' };
}

/// Translates each example sentence so the card can show both halves. The
/// requests run together: four short sentences should not add four round trips
/// to a capture that the player is waiting on.
async function translateExamples(env: Env, sentences: string[], language = 'ru', sourceLanguage = 'auto') {
  // Three short sentences, asked for at once rather than one after the other:
  // a card should not cost three round trips in a row.
  return Promise.all(
    sentences.slice(0, 3).map(async (sentence) => {
      try {
        const result = await translate(env, sentence, false, language, sourceLanguage);
        return {
          text: sentence,
          translation: !result.text || result.text === UNAVAILABLE ? null : result.text,
        };
      } catch {
        return { text: sentence, translation: null };
      }
    }),
  );
}
/// Asks a language model what the highlighted expression means in its line.
///
/// A dictionary translates a word on its own, which is how "The kid doesn't
/// need any more static." became "не нужно больше статики" and how "exclusive"
/// becomes "эксклюзивный" - true, and of no use to someone learning. A model
/// reading the whole line answers with the sense a dubbing translator would
/// pick, plus ordinary Russian synonyms for it. It runs on Cloudflare next to
/// this worker, so it costs one call and no second account.
/// Two models, chosen by who is waiting. The player's popup appears while the
/// film is paused, so it takes the one that answers in about a second. A saved
/// card is written once and read for weeks, and nobody is watching the clock,
/// so it takes the slower model that reads idioms better: "Seize the day" as
/// "лови момент" rather than "хватить момент".
const SMART_MODEL_FAST = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const SMART_MODEL_DEEP = '@cf/openai/gpt-oss-120b';

/// The languages a card can be written in. English names, because that is what
/// the prompt is written in and what the model recognises.
const LANGUAGE_NAMES: Record<string, string> = {
  ru: 'Russian', en: 'English', et: 'Estonian', de: 'German', fr: 'French',
  es: 'Spanish', it: 'Italian', pt: 'Portuguese', pl: 'Polish', uk: 'Ukrainian',
  nl: 'Dutch', tr: 'Turkish', sv: 'Swedish', fi: 'Finnish',
};

const languageName = (code: string) => LANGUAGE_NAMES[code] ?? 'Russian';
/// The language of the highlighted text. 'auto' used to fall through to
/// languageName and become "Russian", so the model was told a French line was
/// Russian - and answered "ассиетта" for "assiette", or explained that the
/// text "is not in Russian". Unknown means unknown, never the reader's language.
const sourceName = (code: string) => LANGUAGE_NAMES[code] ?? 'foreign-language';

/// Scripts decide two checks below: what a valid answer looks like, and
/// whether a word can be an English one spelled in the reader's alphabet.
const CYRILLIC_LANGUAGES = new Set(['ru', 'uk']);

/// The worked examples below are Russian, and they are what taught the model
/// to answer with a sense rather than a dictionary entry. They are only shown
/// when the reader's language is Russian: examples in the wrong language teach
/// the wrong thing. Every other language gets the same instructions without
/// them.
const RUSSIAN_EXAMPLES = `

Examples:
Highlighted: They threw him under the bus.
{"source_language":"en","term_source":"threw him under the bus","line":"Они его подставили.","term":"подставили","synonyms":["предали","сдали","бросили на растерзание"],"note":"буквально: бросили под автобус"}

Highlighted: to be exclusive
{"source_language":"en","term_source":"to be exclusive","line":"Быть доступным не для всех.","term":"быть исключительным","synonyms":["быть особым","быть только для избранных","быть эксклюзивным"],"note":""}

Highlighted: The kid doesn't need any more static.
{"source_language":"en","term_source":"static","line":"Парню и без того хватает нотаций.","term":"нотации","synonyms":["придирки","нравоучения","упрёки"],"note":"буквально: помехи в эфире"}`;

const CONTEXTUAL_RUSSIAN_EXAMPLES = `

Context: How did you get that out of Ms. Douglas? It's the cane, dude.
Highlighted: cane
{"source_language":"en","term_source":"cane","line":"трость","term":"трость","synonyms":["палка для ходьбы","опора"],"note":""}`;

/// What a card kept for study needs on top of the reading: why the meaning is
/// the right one here, two fresh sentences using it the same way, and the
/// scene line itself in translation. Only the slow pass asks for this - the
/// paused player never waits on it.
const studyRules = (code: string) => `

This card is kept for study, so the JSON object must also contain three more fields:
"explain" - one short ${languageName(code)} sentence, at most 18 words, naming the clue in THIS line that decides the meaning: the situation, who speaks to whom, a word nearby, the grammar. Never a general dictionary definition, never a restatement such as "here X means Y", never a repeat of term or line.
"examples" - exactly 2 new everyday sentences in the same language as the Highlighted text, at most 12 words each, each one using term_source in the same sense as here, each with its natural ${languageName(code)} translation: [{"source": "...", "translation": "..."}]. Never copy the line or the Context.
"context_line" - the natural ${languageName(code)} translation of the whole Context line, or "" when no Context was given.`;

const smartPrompt = (code: string, sourceCode = 'auto', rich = false) => `You are a $LANG$ dubbing translator. A $LANG$ learner highlighted $SOURCE$ text in a line of film dialogue and wants to learn from it.

Render the line as a $LANG$ dub would speak it: a grammatical, natural sentence a person would really say. Never translate word for word.
Dialogue leans on figurative language. When the literal reading would puzzle a $LANG$ viewer, give the sense the speaker actually means.
Preserve every meaningful part of the highlighted text, especially its main verb or action. A fragment such as "and basically goes like this" still says that something happens or looks a certain way; translating it as only "and basically this" drops the point. If the context is incomplete, translate the visible fragment faithfully instead of inventing a missing earlier sentence.

Reply with one JSON object and nothing else:
{"source_language": "..", "term_source": "...", "line": "...", "term": "...", "synonyms": ["...", "..."], "note": "..."}

A Context line may come first. It is the complete subtitle currently on screen and can contain more than one sentence or speaker turn. Context is evidence for choosing the sense only; it is never part of the answer. Translate only the exact Highlighted text in both line and term. Never repeat, translate, summarize, or add words from Context to line. Thus if Context says "It's the cane, dude" and Highlighted is "cane", line must be only the contextual Russian word "трость", not the surrounding reply. If Highlighted itself is a whole sentence, translate that selected sentence only. Use Context to decide the sense: "No one wants a record." is about a criminal record when the scene is a police station.

source_language - the ISO 639-1 code (two lowercase letters) of the language the Highlighted text is written in: "en", "fr", "es", "de" and so on.
term_source - the expression to learn, copied exactly from the highlighted $SOURCE$ text.
  If the highlighted text is a whole sentence, choose the one expression in it a $LANG$ learner would gain most from: the idiom, the phrasal verb, or the least predictable word. Never choose a name, a pronoun, possessive grammar such as "its", or an everyday word such as "kid", "need", "go", "want".
  Never cut an idiom down to one of its words: in "I'm all ears" the expression is "all ears", not "ears"; in "Bob's your uncle" it is the whole saying. term then means that whole expression, not the word.
  If the highlighted text is shorter than a sentence, repeat it unchanged - the learner chose it deliberately.
line - translate ONLY the exact Highlighted text. Context is there solely to choose the right meaning and must never be translated, repeated, summarized, or completed in line. Preserve every word of a deliberately highlighted phrase. Return a full sentence only when the Highlighted text itself is a full sentence.
  A terse answer such as "It's the X" often names the cause, tool, or trick asked about in the preceding sentence. Translate that relationship naturally ("Дело в X", "Всё из-за X", "С помощью X" when appropriate), never as a flat and ungrammatical "Это X".
  Brand names are not translated and never turned into a $LANG$ pet name: a Coke machine is "автомат с газировкой", never "автомат с Кокой". Either keep the brand as it is written, or use the ordinary $LANG$ word for the thing itself.
term - what term_source means in THIS line: 1-4 words, the words a $LANG$ speaker would use here, in the same part of speech. No explanation, no quotes.
  Give it as a dictionary entry, not as it would be inflected in the sentence: a noun in its base form ("судимость", not "судимая"), an adjective in the masculine nominative, a verb in the aspect and tense the line uses.
  Never answer with the English word merely respelled in $LANG$ - эксклюзивный, статика, имидж, локация, контент teach a learner nothing. Lead with a genuinely $LANG$ word and leave the borrowing for synonyms.
synonyms - 2 to 4 other $LANG$ words for that same sense, in the same part of speech, commonest first. Not repetitions of term, not near-spellings of the English word.
note - up to 8 $LANG$ words naming the literal image behind a figurative expression, e.g. "буквально: бросили под автобус". Leave it "" unless the expression really is figurative. Never write a label such as "идиома", "игра слов" or "фигуральное выражение" - name the image or say nothing.

`.replace(/\$LANG\$/g, languageName(code)).replace(/\$SOURCE\$/g, sourceName(sourceCode)) + (code === 'ru'
  ? `${RUSSIAN_EXAMPLES}${CONTEXTUAL_RUSSIAN_EXAMPLES}`
  // The rules above were written with Russian examples, and a model reading
  // them for an English or German reader would sometimes answer in Russian.
  : `Write line, term, synonyms and note in ${languageName(code)} only. The Russian words quoted above illustrate the style of an answer, never its language. A note starts with the ${languageName(code)} word for "literally", never with "буквально" or "bukvalno".`) + (rich ? studyRules(code) : '');

/// Labels rather than meanings: the prompt forbids them, and a model that
/// slips one in has said nothing worth showing.
const EMPTY_NOTES = ['идиома', 'идиоматическое выражение', 'игра слов', 'фигуральное выражение', 'переносный смысл', 'метафора'];

function smartText(reply: any): string {
  if (typeof reply?.response === 'string') return reply.response;
  if (reply?.response && typeof reply.response === 'object') return JSON.stringify(reply.response);
  const choice = reply?.choices?.[0]?.message?.content;
  return typeof choice === 'string' ? choice : '';
}

/// The reader's language only, and never the headword repeated back. Models occasionally
/// emit a half-transliterated word ("кollision"); it is not a Russian word and
/// would only confuse the reader.
function synonymsFor(values: any, term: string, language: string): string[] {
  if (!Array.isArray(values)) return [];
  const cyrillic = CYRILLIC_LANGUAGES.has(language);
  // Written in the reader's alphabet and nothing else. A German answer must
  // not carry Cyrillic, and a Russian one must not carry Latin - either way it
  // means the model drifted mid-sentence.
  const shape = cyrillic ? /^[\p{Script=Cyrillic}\s'’-]+$/u : /^[^\p{Script=Cyrillic}]+$/u;
  const seen = new Set([term.toLowerCase()]);
  const kept: string[] = [];
  for (const value of values) {
    const word = clean(String(value ?? '')).replace(/^[«"']|[»"'.]$/g, '');
    if (!word || word.length > 40 || !/\p{L}/u.test(word)) continue;
    if (!shape.test(word)) continue;
    if (seen.has(word.toLowerCase())) continue;
    seen.add(word.toLowerCase());
    kept.push(word);
  }
  return kept.slice(0, 4);
}

const CYRILLIC_TO_LATIN: Record<string, string> = {
  а:'a', б:'b', в:'v', г:'g', д:'d', е:'e', ё:'e', ж:'zh', з:'z', и:'i', й:'y',
  к:'k', л:'l', м:'m', н:'n', о:'o', п:'p', р:'r', с:'s', т:'t', у:'u', ф:'f',
  х:'h', ц:'ts', ч:'ch', ш:'sh', щ:'sch', ъ:'', ы:'y', ь:'', э:'e', ю:'yu', я:'ya',
};

/// Strips a word down to the consonants that survive being borrowed, so that
/// "exclusive" and "эксклюзивный" can be recognised as the same word: x and ks
/// spell one sound, c and k another, and the vowels shift freely.
function skeleton(word: string): string {
  const latin = [...word.toLowerCase()]
    .map((letter) => CYRILLIC_TO_LATIN[letter] ?? letter)
    .join('')
    .replace(/x/g, 'ks')
    .replace(/ph/g, 'f')
    .replace(/[cq]/g, 'k');
  return latin.replace(/[^a-z]/g, '').replace(/[aeiouy]/g, '').replace(/(.)\1+/g, '$1');
}

function longestWord(text: string): string {
  return (text.match(/[\p{L}]+/gu) ?? []).sort((left, right) => right.length - left.length)[0] ?? '';
}

/// True when the Russian is really the English word in Russian letters.
/// "Эксклюзивный" tells a learner nothing they did not already know from
/// "exclusive"; "исключительный" does.
function isBorrowing(russian: string, english: string): boolean {
  const from = skeleton(longestWord(russian));
  const to = skeleton(longestWord(english));
  if (from.length < 4 || to.length < 4) return false;
  let shared = 0;
  while (shared < from.length && shared < to.length && from[shared] === to[shared]) shared += 1;
  return shared >= 4;
}

/// Readings shared by everyone. The same words in the same line, read by the
/// same model with the same instructions, get the same answer - so they are
/// worked out once. A careful reading on the phone followed by "save" used to
/// ask the model twice for the very same line, and every reader of a popular
/// episode paid again for the line the last one had already read.
///
/// Only the text and its reading are stored, under a hash; nothing says who
/// asked. Bump READING_PROMPT_VERSION whenever the prompt changes, so an old
/// answer is never served for new instructions.
/// 5: the reading names the source language itself (source_language) -
/// Google, which used to name it, does not answer this Worker's addresses.
const READING_PROMPT_VERSION = 5;
const READING_CACHE_DAYS = 60;

/// How hard the slow model thinks before it answers. Its reasoning is most of
/// what a card costs. null keeps the model's own default (medium).
const DEEP_REASONING: 'low' | 'medium' | 'high' | null = null;

async function readingKey(model: string, rich: boolean, language: string, sourceLanguage: string, line: string, context: string) {
  const flat = (value: string) => clean(value).toLowerCase().replace(/\s+/g, ' ');
  const reasoning = model === SMART_MODEL_DEEP ? DEEP_REASONING ?? 'default' : '-';
  const raw = [READING_PROMPT_VERSION, model, reasoning, rich ? 'rich' : 'plain', language, sourceLanguage, flat(line), flat(context)].join('\u0001');
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function cachedReading(env: Env, key: string) {
  try {
    const row = await env.DB.prepare('SELECT value FROM reading_cache WHERE key = ?').bind(key).first<any>();
    return row ? JSON.parse(String(row.value)) : null;
  } catch {
    return null;
  }
}

async function storeReading(env: Env, key: string, value: unknown) {
  try {
    await env.DB.prepare('INSERT OR REPLACE INTO reading_cache (key, value, created_at) VALUES (?, ?, ?)')
      .bind(key, JSON.stringify(value), now()).run();
    // Old entries go now and then, not on every write.
    if (Math.random() < 0.02) {
      const before = new Date(Date.now() - READING_CACHE_DAYS * 86_400_000).toISOString();
      await env.DB.prepare('DELETE FROM reading_cache WHERE created_at < ?').bind(before).run();
    }
  } catch {
    // A reading that could not be remembered is still a reading.
  }
}

/// True when an example sentence really uses the expression it illustrates:
/// some content word of the expression, or its stem, is in the sentence.
function usesExpression(sentence: string, expression: string): boolean {
  const said = wordsIn(sentence.toLowerCase());
  const wanted = wordsIn(expression.toLowerCase()).filter((word) => word.length >= 3 && !stop.has(word));
  const pool = wanted.length ? wanted : wordsIn(expression.toLowerCase());
  return pool.some((word) => {
    const stem = word.slice(0, Math.max(3, Math.min(word.length - 1, 5)));
    return said.some((other) => other.startsWith(stem));
  });
}

/// Where the deep model runs, fastest first. All of them serve the same
/// gpt-oss-120b, so the reader gets the model they chose whichever answers.
/// Cerebras writes a card in about a second, Groq in two or three; each has
/// a free daily share, and Cloudflare (15-30 s) comes after both.
const DEEP_HOSTS: { route: string; url: string; model: string; key: (env: Env) => string | undefined }[] = [
  { route: 'cerebras', url: 'https://api.cerebras.ai/v1/chat/completions', model: 'gpt-oss-120b', key: (env) => env.CEREBRAS_API_KEY },
  { route: 'groq', url: 'https://api.groq.com/openai/v1/chat/completions', model: 'openai/gpt-oss-120b', key: (env) => env.GROQ_API_KEY },
];

/// One call to one host: the reply, or how many seconds it asked us to wait
/// (Infinity when it did not ask, or asked for longer than a minute's share).
async function callHost(env: Env, host: (typeof DEEP_HOSTS)[number], key: string, input: ModelInput) {
  let outcome = 'fail';
  let wait = Infinity;
  const { effort, purpose, ...request } = input;
  const reasoning = effort ?? DEEP_REASONING;
  const route = purpose ? `${host.route}:${purpose}` : host.route;
  try {
    const response = await fetch(host.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: host.model,
        ...request,
        // Now and then the model thinks a long while about an ordinary word
        // ("ghosted" ran past 2,700) and the answer is cut off. Both bill
        // what is used, not the ceiling, so the ceiling can be generous.
        max_tokens: Math.min(14_000, input.max_tokens + 2000),
        ...(reasoning ? { reasoning_effort: reasoning } : {}),
      }),
      signal: AbortSignal.timeout(30_000),
    });
    // 429 is the host's allowance (per minute, hour or day) being used up.
    outcome = response.status === 429 ? 'fail-limit' : `fail-${response.status}`;
    if (response.status === 429) wait = Number(response.headers.get('retry-after') ?? 'Infinity');
    if (response.ok) {
      const reply = await response.json<any>();
      // An answer cut off at the token budget is no answer.
      if (smartText(reply) && reply?.choices?.[0]?.finish_reason !== 'length') {
        await recordCall(env, route, 'ok', reply?.usage);
        return { reply, wait };
      }
      outcome = 'fail-cut';
    }
  } catch {
    outcome = 'fail-network';
  }
  await recordCall(env, route, outcome);
  return { reply: null, wait: Number.isFinite(wait) ? wait : Infinity };
}

async function runDeep(env: Env, input: ModelInput, popup = false) {
  // Every host is tried once, fastest first. When all of them refused only
  // for the minute, the one that comes back soonest is waited for - a card
  // in the background can afford that, a popup only briefly.
  const patience = popup ? 3 : 20;
  let soonest: { host: (typeof DEEP_HOSTS)[number]; key: string; wait: number } | null = null;
  for (const host of DEEP_HOSTS) {
    const key = host.key(env);
    if (!key) continue;
    const { reply, wait } = await callHost(env, host, key, input);
    if (reply) return reply;
    if (wait <= patience && (!soonest || wait < soonest.wait)) soonest = { host, key, wait };
  }
  if (soonest) {
    await pause(soonest.wait * 1000 + 250);
    const { reply } = await callHost(env, soonest.host, soonest.key, input);
    if (reply) return reply;
  }
  // Cloudflare reads a card in 15-30 s: fine for a card that improves itself
  // in the background, not for a popup over a paused film.
  if (popup) return null;
  const { effort, purpose, ...request } = input;
  const reasoning = effort ?? DEEP_REASONING;
  return runCloudflare(env, purpose ? `cloudflare-deep:${purpose}` : 'cloudflare-deep', SMART_MODEL_DEEP, {
    ...request,
    ...(reasoning ? { reasoning: { effort: reasoning } } : {}),
  });
}

/// A Workers AI call, counted. Its failures still throw, as before.
async function runCloudflare(env: Env, route: string, model: string, input: unknown) {
  // What a call is for is ours to count, never a field to send.
  const { purpose, ...request } = (input ?? {}) as Record<string, unknown>;
  if (purpose && !route.includes(':')) route = `${route}:${String(purpose)}`;
  try {
    const reply = await env.AI.run(model as any, request as any);
    await recordCall(env, route, 'ok', (reply as any)?.usage);
    return reply;
  } catch (error) {
    // 4006: the account's daily neurons are spent.
    await recordCall(env, route, /4006|daily/i.test(String(error)) ? 'fail-limit' : 'fail');
    throw error;
  }
}

type ModelInput = {
  messages: { role: string; content: string }[];
  max_tokens: number;
  temperature: number;
  /** How hard the deep model thinks; DEEP_REASONING when absent. */
  effort?: 'low' | 'medium' | 'high';
  /** What the call is for (reading, examples, language), for the counts. */
  purpose?: string;
};

/// Who may answer one reading. The reader's own key comes first when they
/// brought one; ours after it, each only within the ordinary daily ceiling,
/// so a key that fails - or a string that was never a key - cannot turn
/// into unlimited use of our models. `popup` keeps a slow deep answer from
/// holding a paused film: Groq or nothing, then the fast model.
interface Brain {
  ownKey?: { provider: string; key: string } | null;
  oursDeep?: boolean;
  oursSmart?: boolean;
  popup?: boolean;
}

function brainOf(allow: { ownKey: Brain['ownKey']; oursDeep: boolean; oursSmart: boolean }): Brain {
  return { ownKey: allow.ownKey, oursDeep: allow.oursDeep, oursSmart: allow.oursSmart };
}

async function askModel(env: Env, model: string, input: ModelInput, brain: Brain = {}) {
  if (brain.ownKey) {
    const reply = await runOwnKey(brain.ownKey, input);
    await recordCall(env, `own-${brain.ownKey.provider}`, reply ? 'ok' : 'fail');
    if (reply) return { reply, via: `own:${brain.ownKey.provider}` };
  }
  if (model === SMART_MODEL_DEEP && brain.oursDeep !== false) {
    const reply = await runDeep(env, input, brain.popup);
    if (reply) return { reply, via: SMART_MODEL_DEEP };
    if (!brain.popup) return null;
  }
  if (brain.oursSmart === false) return null;
  return { reply: await runCloudflare(env, 'cloudflare-fast', SMART_MODEL_FAST, input), via: SMART_MODEL_FAST };
}

/// The model each brought key is spent on: a capable one at a modest price,
/// named so that it does not go out of date (Gemini's alias follows the
/// current Flash).
const OWN_MODELS: Record<string, string> = {
  openai: 'gpt-5-mini',
  anthropic: 'claude-haiku-4-5',
  gemini: 'gemini-flash-latest',
  openrouter: 'openai/gpt-oss-120b',
};

const OWN_ENDPOINTS: Record<string, string> = {
  openai: 'https://api.openai.com/v1/chat/completions',
  gemini: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
  openrouter: 'https://openrouter.ai/api/v1/chat/completions',
};

/// One reading on the reader's own key, in the shape the rest of the code
/// reads. Null for any failure - a wrong key, no credit, a model the account
/// cannot use - and the caller moves on to ours.
async function runOwnKey(own: { provider: string; key: string }, input: ModelInput) {
  const model = OWN_MODELS[own.provider];
  if (!model) return null;
  // Their money, their budget: room for a reasoning model to think.
  const budget = Math.max(input.max_tokens, 4000);
  try {
    if (own.provider === 'anthropic') {
      const [system, ...rest] = input.messages;
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': own.key, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model, max_tokens: budget, temperature: 0, system: system.content, messages: rest }),
        signal: AbortSignal.timeout(45_000),
      });
      if (!response.ok) return null;
      const body = await response.json<any>();
      if (body?.stop_reason === 'max_tokens') return null;
      const text = (body?.content ?? []).filter((part: any) => part?.type === 'text').map((part: any) => part.text).join('');
      return text ? { choices: [{ message: { content: text } }] } : null;
    }
    const body = own.provider === 'openai'
      // Reasoning models take no temperature and count their thinking in
      // max_completion_tokens.
      ? { model, messages: input.messages, max_completion_tokens: budget, reasoning_effort: 'low' }
      : own.provider === 'gemini'
        ? { model, messages: input.messages, max_tokens: budget, temperature: 0, reasoning_effort: 'low' }
        // Only providers that keep nothing, on the reader's behalf as on ours.
        : { model, messages: input.messages, max_tokens: budget, temperature: 0, provider: { data_collection: 'deny' } };
    const response = await fetch(OWN_ENDPOINTS[own.provider], {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${own.key}` },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(45_000),
    });
    if (!response.ok) return null;
    const reply = await response.json<any>();
    return smartText(reply) && reply?.choices?.[0]?.finish_reason !== 'length' ? reply : null;
  } catch {
    return null;
  }
}

/// Asks the provider whether it knows this key, with a request that costs
/// nothing (listing models or the key itself). Only a clear "no" refuses the
/// key: a provider that is down for a minute must not make a good key
/// impossible to save.
async function keyRejected(provider: string, key: string): Promise<boolean> {
  const probe: Record<string, [string, Record<string, string>]> = {
    openai: ['https://api.openai.com/v1/models', { Authorization: `Bearer ${key}` }],
    anthropic: ['https://api.anthropic.com/v1/models', { 'x-api-key': key, 'anthropic-version': '2023-06-01' }],
    gemini: ['https://generativelanguage.googleapis.com/v1beta/models', { 'x-goog-api-key': key }],
    openrouter: ['https://openrouter.ai/api/v1/key', { Authorization: `Bearer ${key}` }],
  };
  const [url, headers] = probe[provider] ?? [];
  if (!url) return true;
  try {
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(10_000) });
    return response.status === 400 || response.status === 401 || response.status === 403;
  } catch {
    return false;
  }
}

/// A reading, and whether a model was asked for it just now (`fresh`) or it
/// came from the shared cache and cost nothing.
type Reading = NonNullable<Awaited<ReturnType<typeof readSmart>>> & { fresh: boolean };

/// True when the study reading of exactly these words in exactly this line
/// is already known - by the deep model, or by the fast one when it stood in
/// for a popup - so a card built from it costs no model call and no reading.
async function deepReadingKnown(env: Env, line: string, context: string, language: string) {
  for (const model of [SMART_MODEL_DEEP, SMART_MODEL_FAST]) {
    if (await cachedReading(env, await readingKey(model, true, language, 'auto', line, context))) return true;
  }
  return false;
}

/// Real sentences for a card: Tatoeba's, with the expression, sorted by the
/// model against this scene's sense.
///
/// They are not part of the reading. A reading is what the card means; the
/// sentences are a second, slower look (Tatoeba up to 6 s, a sorting that may
/// wait out a rate limit) and used to hold the whole card back - in a
/// background pass that can be cut off, taking the reading with it. Now the
/// reading is written first and the sentences fill in after it, on their own
/// clock: saved with the card, or when it is opened, or not at all on a day
/// the model cannot be asked.
///
/// The sorting is shared by everybody (lifeCacheRaw), so a cached one costs a
/// database read and is given to anyone, a free reader past the day's readings
/// included. Only a new sorting needs the full model, and that only for a
/// reader entitled to it today.

async function lifeKey(input: LifeInput) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(lifeCacheRaw(input)));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

/// What a card's sorting asks about. A card read since the sentences exist
/// carries it in its reading; an older one is asked about its key and meaning.
function lifeInputOf(row: any, reading: LifeState, language: string): LifeInput | null {
  if (reading.life_for !== undefined) return reading.life_for ? { ...reading.life_for, language } : null;
  const selected = clean(row.selected_text);
  return {
    expression: clean(row.focus_phrase) || clean(row.focus_word) || selected,
    meaning: clean(row.focus_translation),
    line: clean(row.context) || selected,
    source: clean(row.source_lang),
    language,
  };
}

/// Writes a finished sorting onto the card, without touching the reading.
async function writeLife(env: Env, id: string, life: Life) {
  try {
    await env.DB.prepare(`UPDATE selections SET reading_json = json_set(reading_json, '$.life', json(?), '$.lv', ?) WHERE id = ?`)
      .bind(JSON.stringify(shownLife(life)), CARD_LIFE_VERSION, id).run();
  } catch {
    // The card is a card without its sentences; the next opening tries again.
  }
}

/// The language of a card saved while nobody could tell it, asked once and
/// written to the card, so it is never asked again. A few dozen tokens with
/// little thought: naming a language is not a hard question.
async function detectSource(env: Env, id: string, text: string) {
  try {
    const reply = await runDeep(env, {
      messages: [{ role: 'user', content: languagePrompt(text.slice(0, 300)) }],
      max_tokens: 400,
      temperature: 0,
      effort: 'low',
      purpose: 'language',
    });
    const code = languageCode(smartText(reply).match(/\b[a-zA-Z]{2}\b/)?.[0]);
    if (!code) return '';
    await env.DB.prepare(
      `UPDATE selections SET source_lang = ?,
              reading_json = CASE WHEN json_type(reading_json, '$.life_for') = 'object'
                THEN json_set(reading_json, '$.life_for.source', ?) ELSE reading_json END
        WHERE id = ?`
    ).bind(code, code, id).run();
    return code;
  } catch {
    return '';
  }
}

/// The sorting that needs the model, for one card that has claimed it -
/// after finding the card's language, when nobody recorded it.
async function sortLife(env: Env, id: string, input: LifeInput, key: string | null) {
  if (!key) {
    const source = await detectSource(env, id, input.line || input.expression);
    if (!source) return;
    input = { ...input, source };
    if (!lifeEligible(input)) {
      await writeLife(env, id, { same: [], other: [] });
      return;
    }
    key = await lifeKey(input);
    const known = trustCached(await cachedReading(env, key));
    if (known) {
      await writeLife(env, id, known);
      return;
    }
  }
  const candidates = await tatoebaCandidates(input.expression, input.source, input.language);
  // Tatoeba did not answer: nothing is cached, the claim's count keeps the
  // next try from coming too soon.
  if (!candidates) return;
  if (!candidates.length) {
    const nothing: Life = { same: [], other: [], found: 0 };
    await storeReading(env, key, nothing);
    await writeLife(env, id, nothing);
    return;
  }
  try {
    // The model thinks as long as for a reading: with little thought it put
    // a sports record beside a criminal record (tested).
    const reply = await runDeep(env, {
      messages: [{ role: 'user', content: lifePrompt(input.expression, input.meaning, input.line, languageName(input.language), candidates) }],
      max_tokens: 2600,
      temperature: 0,
      purpose: 'examples',
    });
    const life = reply ? pickLife(smartText(reply), candidates) : null;
    if (!life) return;
    await storeReading(env, key, life);
    await writeLife(env, id, life);
  } catch {
    // Counted by the claim; tried again later.
  }
}

/// One step towards a card's sentences, as far as can be gone right now.
///
/// Settles at once whatever needs no model - nothing to ask, or a sorting
/// somebody already paid for - and returns the card's reading with it. A new
/// sorting is claimed on the card first, so the app looking again every few
/// seconds and the background pass never sort the same card twice, and then
/// handed back as `task` for the caller to await or leave to waitUntil.
/// `pending` tells the app that sentences are on their way.
async function lifeStep(env: Env, row: any, language: string, allowModel: boolean | (() => Promise<boolean>)): Promise<{
  reading: (LifeState & Record<string, unknown>) | null; pending: boolean; task?: Promise<void>;
}> {
  const reading = readingOf(row) as (LifeState & Record<string, unknown> & { v?: number }) | null;
  // The reading comes first; until it is there, there is nothing to sort.
  if (!reading || (reading.v ?? 0) < READING_VERSION || lifeDone(reading)) return { reading, pending: false };
  const input = lifeInputOf(row, reading, language);
  // A card whose language nobody recorded is not "nothing to find": its
  // language is asked first, in the background task (key null), like a
  // sorting - claimed, counted and paced the same way.
  const unknownSource = lifeAskableButSource(input) && !sourceKnown(input.source);
  if (!unknownSource && !lifeEligible(input)) {
    const nothing: Life = { same: [], other: [] };
    await writeLife(env, row.id, nothing);
    return { reading: { ...reading, life: nothing, lv: CARD_LIFE_VERSION }, pending: false };
  }
  const key = unknownSource ? null : await lifeKey(input as LifeInput);
  const known = key ? trustCached(await cachedReading(env, key)) : null;
  if (known) {
    await writeLife(env, row.id, known);
    return { reading: { ...reading, life: shownLife(known), lv: CARD_LIFE_VERSION }, pending: false };
  }
  if (lifeRunning(reading)) return { reading, pending: true };
  if (Date.now() < lifeRetryAt(reading)) return { reading, pending: false };
  if (!(typeof allowModel === 'function' ? await allowModel() : allowModel)) return { reading, pending: false };
  // The claim: only the first of two simultaneous openings finds life_try
  // still as it read it.
  const claimed = await env.DB.prepare(
    `UPDATE selections SET reading_json = json_set(reading_json, '$.life_try', ?, '$.life_tries', ?)
      WHERE id = ? AND COALESCE(json_extract(reading_json, '$.life_try'), '') = ?`
  ).bind(now(), (reading.life_tries ?? 0) + 1, row.id, reading.life_try ?? '').run().then(
    (result) => Number(result.meta?.changes ?? 0) > 0,
    () => false,
  );
  if (!claimed) return { reading, pending: true };
  return { reading, pending: true, task: sortLife(env, row.id, input as LifeInput, key) };
}

/// The sentences of a card that was just read, in the same background pass.
async function fillLife(env: Env, id: string, language: string, allowModel: boolean) {
  const row = await env.DB.prepare('SELECT * FROM selections WHERE id = ?').bind(id).first<any>();
  if (!row) return;
  const step = await lifeStep(env, row, language, allowModel);
  await step.task;
}

async function smartReading(
  env: Env, line: string, context = '', model = SMART_MODEL_FAST, language = 'ru', sourceLanguage = 'auto',
  rich = false, brain: Brain = {},
): Promise<Reading | null> {
  const keyOf = (who: string) => readingKey(who, who === SMART_MODEL_DEEP ? true : rich, language, sourceLanguage, line, context);
  // The full study reading of the same words answers any request: it is the
  // best answer there is, and it is already paid for. After it, the answer of
  // whoever would be asked now - never a cheaper one than they would give.
  const candidates = [SMART_MODEL_DEEP];
  if (brain.ownKey) candidates.push(`own:${brain.ownKey.provider}`);
  else if (model !== SMART_MODEL_DEEP) candidates.push(model);
  // Past the deep ceiling the fast model answers a deep request.
  else if (brain.oursDeep === false) candidates.push(SMART_MODEL_FAST);
  for (const who of candidates) {
    const known = await cachedReading(env, await keyOf(who));
    if (known) return { ...known, fresh: false };
  }
  const fresh = await readSmart(env, line, context, model, language, sourceLanguage, rich, brain);
  if (!fresh) return null;
  // Kept under whoever really answered: a deep request that the fast model
  // answered must not later pass for the deep reading.
  if (fresh.via !== SMART_MODEL_DEEP || rich) await storeReading(env, await keyOf(fresh.via), fresh);
  return { ...fresh, fresh: true };
}

async function readSmart(
  env: Env, line: string, context = '', model = SMART_MODEL_FAST, language = 'ru', sourceLanguage = 'auto',
  rich = false, brain: Brain = {},
) {
  const around = clean(context);
  const question = hasSubtitleContext(line, around)
    ? `Context: ${around}\nHighlighted: ${line}`
    : `Highlighted: ${line}`;
  try {
    const input: ModelInput = {
      messages: [
        { role: 'system', content: smartPrompt(language, sourceLanguage, rich) },
        { role: 'user', content: question },
      ],
      // The deeper model reasons before it answers, and that reasoning is
      // charged against the same budget: too small a budget cuts the JSON off
      // mid-object. The study fields need room of their own.
      // A long selection needs room for its translation (and the scene's)
      // on top of that, or the answer is cut off and silently replaced by
      // the dictionary - exactly what must not happen to a long text.
      max_tokens: Math.min(
        12000,
        (rich ? 2600 : model === SMART_MODEL_DEEP ? 1600 : 600) +
          12 * (wordsIn(line).length + (rich ? wordsIn(around).length : 0)),
      ),
      temperature: 0,
      purpose: rich ? 'card' : 'reading',
    };
    const answer = await askModel(env, model, input, brain);
    if (!answer) return null;
    const { reply, via } = answer;
    // Models sometimes wrap the object in prose or a code fence.
    const body = smartText(reply).match(/\{[\s\S]*\}/)?.[0];
    if (!body) return null;
    const parsed = JSON.parse(body);
    const meaning = clean(String(parsed.term ?? parsed.term_ru ?? ''));
    const sentence = clean(String(parsed.line ?? parsed.line_ru ?? ''));
    // A model that answers "скуру himself" has lost the thread; the dictionary
    // reading is then the honest one to keep. The check has to know the script
    // it is expecting: demanding Cyrillic would reject every correct German
    // answer, and demanding no Latin letters would reject all of them.
    if (!meaning || meaning.length > 60) return null;
    if (!/\p{L}/u.test(meaning)) return null;
    if (CYRILLIC_LANGUAGES.has(language) && !/\p{Script=Cyrillic}/u.test(meaning)) return null;
    if (CYRILLIC_LANGUAGES.has(language) && /[A-Za-z]/.test(meaning)) return null;
    // And the other way round: a Latin-script reader is never answered in Cyrillic.
    if (!CYRILLIC_LANGUAGES.has(language) && /\p{Script=Cyrillic}/u.test(meaning + sentence)) return null;
    const note = clean(String(parsed.note ?? parsed.note_ru ?? ''));
    // `term_en` keeps older cloud responses readable.  New responses call it
    // what it is: a term in the subtitle's source language.
    const english = clean(String(parsed.term_source ?? parsed.term_en ?? '')) || line;
    let term = meaning;
    let synonyms = synonymsFor(parsed.synonyms ?? parsed.synonyms_ru, meaning, language);
    // The model is told to lead with a Russian word and still answers
    // "быть эксклюзивным" now and then. When it does, the first synonym that
    // is a real Russian word takes the front, and the borrowing joins the rest.
    if (CYRILLIC_LANGUAGES.has(language) && isBorrowing(term, english)) {
      const native = synonyms.find((word) => !isBorrowing(word, english));
      if (native) {
        synonyms = [term, ...synonyms.filter((word) => word !== native)].slice(0, 4);
        term = native;
      }
    }
    // The study fields, each kept only when it is in the reader's script and
    // says something: a wrong-language or padded field is worse than none.
    const inScript = (text: string) => (CYRILLIC_LANGUAGES.has(language)
      ? /\p{Script=Cyrillic}/u.test(text)
      : !/\p{Script=Cyrillic}/u.test(text));
    const explain = rich ? clean(String(parsed.explain ?? '')) : '';
    const contextLine = rich ? clean(String(parsed.context_line ?? '')) : '';
    const examples = rich && Array.isArray(parsed.examples)
      ? parsed.examples
        .map((item: any) => ({
          source: clean(String(item?.source ?? item?.text ?? '')),
          translation: clean(String(item?.translation ?? '')),
        }))
        .filter((item: { source: string; translation: string }) =>
          item.source.length >= 4 && item.source.length <= 160 &&
          item.translation.length >= 2 && item.translation.length <= 220 &&
          inScript(item.translation) && termKey(item.source) !== termKey(line) &&
          termKey(item.source) !== termKey(around) && usesExpression(item.source, english))
        .slice(0, 2)
      : [];
    return {
      via,
      english,
      // The language of the highlighted text, as the model read it: the only
      // source of it while Google refuses this Worker's addresses.
      source: languageCode(parsed.source_language),
      // Bounded by the selection, not by a fixed size: a long passage has a
      // long translation, and a fixed cap threw the model's away.
      line: sentence && sentence.length <= 400 + clean(line).length * 4 ? sentence : '',
      explain: explain && explain.length <= 160 && inScript(explain) && termKey(explain) !== termKey(meaning) ? explain : '',
      contextLine: contextLine && contextLine.length <= 500 + around.length * 4 && inScript(contextLine) ? contextLine : '',
      examples,
      term,
      synonyms,
      note: note && note.length <= 80 && !EMPTY_NOTES.includes(note.toLowerCase()) &&
        (CYRILLIC_LANGUAGES.has(language) || !/\p{Script=Cyrillic}|bukval/iu.test(note)) ? note : null,
    };
  } catch {
    // A card built from the dictionary alone is still a usable card.
    return null;
  }
}

/// Finds or creates the account behind a Google credential.
///
/// Every way into the account ends here - the phone's own sign-in button, and
/// the page a browser or the Windows program opens - so there is one notion of
/// who you are and the same library everywhere.
async function googleAccount(env: Env, idToken: string) {
  const verified: any = await (await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`)).json();
  if (verified.aud !== CLIENT_ID || !verified.email) throw new Error('Google sign-in could not be verified');
  const email = String(verified.email).toLowerCase();
  const found = await env.DB.prepare('SELECT id, email, display_name FROM users WHERE email = ?').bind(email).first<any>();
  if (found) return found as { id: string; email: string; display_name: string };
  const user = { id: uid(), email, display_name: verified.name || email.split('@')[0] };
  // A library is private until its owner deliberately enables sharing.
  await env.DB.prepare('INSERT INTO users (id, email, display_name, share_feed, created_at) VALUES (?, ?, ?, 0, ?)').bind(user.id, user.email, user.display_name, now()).run();
  return user;
}


/// The personalised Google button rides on FedCM, which browsers can switch
/// off - and when it is off, the button simply does nothing when clicked. The
/// plain popup flow returns an access token instead, so this turns one into an
/// account the same way the id token path does.
async function googleAccountFromAccess(env: Env, accessToken: string) {
  const who: any = await (await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { authorization: `Bearer ${accessToken}` },
  })).json();
  if (!who?.email) throw new Error('Google sign-in could not be verified');
  const email = String(who.email).toLowerCase();
  const found = await env.DB.prepare('SELECT id, email, display_name FROM users WHERE email = ?').bind(email).first<any>();
  if (found) return found as { id: string; email: string; display_name: string };
  const user = { id: uid(), email, display_name: who.name || email.split('@')[0] };
  // The browser and mobile sign-in paths must make the same private-by-default account.
  await env.DB.prepare('INSERT INTO users (id, email, display_name, share_feed, created_at) VALUES (?, ?, ?, 0, ?)').bind(user.id, user.email, user.display_name, now()).run();
  return user;
}

/// The sign-in page in the reader's own language. It is opened from a browser
/// whose interface is already translated and from a Windows program that
/// follows the system language, so arriving at an English page is a jolt.
const LINK_TEXT: Record<string, Record<string, string>> = {
  en: { replaceAsk: 'This account is already signed in on two devices, the most a free account allows. Disconnect the one used longest ago and connect this one?', title: 'Connect this device', intro: 'Sign in with the same Google account you use on your phone, and everything you save here lands in the same library.', type: 'Type the eight-character code shown on the device:', note: 'Nothing else is asked for - only your name and e-mail, so the library knows whose it is.', connecting: 'Connecting…', needCode: 'Type the code from the device first.', failed: 'Could not connect', blocked: 'Google sign-in could not load here. Approve the code in the phone app instead.', done: 'Connected. You can close this page and go back.' , button: 'Continue with Google' , sync: 'Sync with the app' },
  ru: { replaceAsk: 'Аккаунт уже подключён к двум устройствам — это максимум для бесплатного аккаунта. Отключить то, которым пользовались давнее всего, и подключить это?', title: 'Подключить это устройство', intro: 'Войдите тем же аккаунтом Google, что и на телефоне: всё сохранённое здесь попадёт в ту же библиотеку.', type: 'Введите восьмизначный код, показанный на устройстве:', note: 'Больше ничего не спрашивается - только имя и почта, чтобы библиотека знала, чья она.', connecting: 'Подключаю…', needCode: 'Сначала введите код с устройства.', failed: 'Не удалось подключить', blocked: 'Вход через Google здесь не загрузился. Подтвердите код в приложении на телефоне.', done: 'Готово. Можно закрыть эту страницу и вернуться назад.' , button: 'Войти через Google' , sync: 'Синхронизация с приложением' },
  et: { replaceAsk: 'See konto on juba kahes seadmes sisse logitud – rohkem tasuta konto ei luba. Kas ühendada lahti kõige kauem kasutamata seade ja ühendada see?', title: 'Ühenda see seade', intro: 'Logi sisse sama Google’i kontoga, mida kasutad telefonis - kõik siin salvestatu jõuab samasse kogusse.', type: 'Sisesta seadmes näidatud kaheksakohaline kood:', note: 'Rohkem midagi ei küsita - ainult nimi ja e-post, et kogu teaks, kelle oma see on.', connecting: 'Ühendan…', needCode: 'Sisesta esmalt seadme kood.', failed: 'Ühendamine ebaõnnestus', blocked: 'Google’i sisselogimine ei laadinud siin. Kinnita kood telefonirakenduses.', done: 'Valmis. Selle lehe võib sulgeda ja tagasi minna.' , button: 'Jätka Google’iga' , sync: 'Sünkroonimine rakendusega' },
  de: { replaceAsk: 'Dieses Konto ist schon auf zwei Geräten angemeldet, mehr erlaubt ein kostenloses Konto nicht. Das am längsten nicht benutzte trennen und dieses verbinden?', title: 'Dieses Gerät verbinden', intro: 'Melden Sie sich mit demselben Google-Konto an wie auf dem Telefon - alles Gespeicherte landet in derselben Sammlung.', type: 'Geben Sie den achtstelligen Code vom Gerät ein:', note: 'Mehr wird nicht abgefragt - nur Name und E-Mail, damit die Sammlung weiß, wem sie gehört.', connecting: 'Verbinde…', needCode: 'Geben Sie zuerst den Code vom Gerät ein.', failed: 'Verbindung fehlgeschlagen', blocked: 'Die Google-Anmeldung konnte hier nicht geladen werden. Bestätigen Sie den Code in der Telefon-App.', done: 'Verbunden. Sie können diese Seite schließen.' , button: 'Mit Google fortfahren' , sync: 'Mit der App synchronisieren' },
  fr: { replaceAsk: 'Ce compte est déjà connecté sur deux appareils, le maximum pour un compte gratuit. Déconnecter celui utilisé il y a le plus longtemps et connecter celui-ci ?', title: 'Connecter cet appareil', intro: 'Connectez-vous avec le compte Google de votre téléphone : tout ce que vous enregistrez ici rejoint la même bibliothèque.', type: 'Saisissez le code à huit caractères affiché sur l’appareil :', note: 'Rien d’autre n’est demandé - seulement votre nom et votre e-mail, pour savoir à qui appartient la bibliothèque.', connecting: 'Connexion…', needCode: 'Saisissez d’abord le code de l’appareil.', failed: 'Connexion impossible', blocked: 'La connexion Google n’a pas pu se charger ici. Validez le code dans l’application du téléphone.', done: 'Connecté. Vous pouvez fermer cette page.' , button: 'Continuer avec Google' , sync: 'Synchroniser avec l’application' },
  es: { replaceAsk: 'Esta cuenta ya tiene la sesión iniciada en dos dispositivos, el máximo de una cuenta gratuita. ¿Desconectar el que lleva más tiempo sin usarse y conectar este?', title: 'Conectar este dispositivo', intro: 'Inicia sesión con la misma cuenta de Google que en el teléfono: todo lo que guardes aquí irá a la misma biblioteca.', type: 'Escribe el código de ocho caracteres que muestra el dispositivo:', note: 'No se pide nada más: solo tu nombre y tu correo, para saber de quién es la biblioteca.', connecting: 'Conectando…', needCode: 'Escribe primero el código del dispositivo.', failed: 'No se pudo conectar', blocked: 'El inicio de sesión de Google no se cargó aquí. Aprueba el código en la app del teléfono.', done: 'Conectado. Ya puedes cerrar esta página.' , button: 'Continuar con Google' , sync: 'Sincronizar con la aplicación' },
  it: { replaceAsk: 'Questo account è già connesso su due dispositivi, il massimo per un account gratuito. Scollegare quello usato meno di recente e collegare questo?', title: 'Collega questo dispositivo', intro: 'Accedi con lo stesso account Google del telefono: tutto ciò che salvi qui finisce nella stessa raccolta.', type: 'Digita il codice di otto caratteri mostrato sul dispositivo:', note: 'Non viene chiesto altro: solo nome ed e-mail, perché la raccolta sappia di chi è.', connecting: 'Collegamento…', needCode: 'Digita prima il codice del dispositivo.', failed: 'Impossibile collegare', blocked: 'L’accesso Google non si è caricato qui. Approva il codice nell’app del telefono.', done: 'Collegato. Puoi chiudere questa pagina.' , button: 'Continua con Google' , sync: 'Sincronizza con l’app' },
  pt: { replaceAsk: 'Esta conta já tem sessão iniciada em dois dispositivos, o máximo de uma conta gratuita. Terminar a sessão no que não é usado há mais tempo e ligar este?', title: 'Ligar este dispositivo', intro: 'Inicie sessão com a mesma conta Google do telemóvel - tudo o que guardar aqui vai para a mesma biblioteca.', type: 'Escreva o código de oito caracteres mostrado no dispositivo:', note: 'Não se pede mais nada - só o nome e o e-mail, para a biblioteca saber de quem é.', connecting: 'A ligar…', needCode: 'Escreva primeiro o código do dispositivo.', failed: 'Não foi possível ligar', blocked: 'O início de sessão com o Google não carregou aqui. Aprove o código na aplicação do telemóvel.', done: 'Ligado. Já pode fechar esta página.' , button: 'Continuar com o Google' , sync: 'Sincronizar com a aplicação' },
  pl: { replaceAsk: 'To konto jest już zalogowane na dwóch urządzeniach — to maksimum dla darmowego konta. Odłączyć to, którego nie używano najdłużej, i połączyć to?', title: 'Połącz to urządzenie', intro: 'Zaloguj się tym samym kontem Google co w telefonie - wszystko, co tu zapiszesz, trafi do tej samej biblioteki.', type: 'Wpisz ośmioznakowy kod pokazany na urządzeniu:', note: 'O nic więcej nie pytamy - tylko imię i e-mail, żeby biblioteka wiedziała, czyja jest.', connecting: 'Łączę…', needCode: 'Najpierw wpisz kod z urządzenia.', failed: 'Nie udało się połączyć', blocked: 'Logowanie Google nie wczytało się tutaj. Zatwierdź kod w aplikacji na telefonie.', done: 'Połączono. Możesz zamknąć tę stronę.' , button: 'Kontynuuj z Google' , sync: 'Synchronizacja z aplikacją' },
  uk: { replaceAsk: 'Акаунт уже підключено до двох пристроїв — це максимум для безкоштовного акаунта. Відключити той, яким користувалися найдавніше, і підключити цей?', title: 'Підключити цей пристрій', intro: 'Увійдіть тим самим обліковим записом Google, що й на телефоні: усе збережене потрапить до тієї самої бібліотеки.', type: 'Введіть восьмизначний код, показаний на пристрої:', note: 'Більше нічого не запитується - лише ім’я та пошта, щоб бібліотека знала, чия вона.', connecting: 'Підключаю…', needCode: 'Спершу введіть код із пристрою.', failed: 'Не вдалося підключити', blocked: 'Вхід через Google тут не завантажився. Підтвердіть код у застосунку на телефоні.', done: 'Готово. Цю сторінку можна закрити.' , button: 'Увійти через Google' , sync: 'Синхронізація із застосунком' },
  nl: { replaceAsk: 'Dit account is al op twee apparaten ingelogd, het maximum voor een gratis account. Het langst niet gebruikte loskoppelen en dit koppelen?', title: 'Dit apparaat verbinden', intro: 'Meld je aan met hetzelfde Google-account als op je telefoon - alles wat je hier bewaart, komt in dezelfde bibliotheek.', type: 'Typ de code van acht tekens die op het apparaat staat:', note: 'Meer wordt niet gevraagd - alleen je naam en e-mail, zodat de bibliotheek weet van wie die is.', connecting: 'Verbinden…', needCode: 'Typ eerst de code van het apparaat.', failed: 'Verbinden lukte niet', blocked: 'Google-aanmelding kon hier niet laden. Keur de code goed in de telefoon-app.', done: 'Verbonden. Je kunt deze pagina sluiten.' , button: 'Doorgaan met Google' , sync: 'Synchroniseren met de app' },
  tr: { replaceAsk: 'Bu hesap zaten iki cihazda açık; ücretsiz hesap için sınır bu. En uzun süredir kullanılmayanın bağlantısı kesilip bu cihaz bağlansın mı?', title: 'Bu cihazı bağla', intro: 'Telefonunuzdaki Google hesabıyla giriş yapın; burada kaydettiğiniz her şey aynı kütüphaneye gider.', type: 'Cihazda görünen sekiz karakterli kodu yazın:', note: 'Başka bir şey istenmez - yalnızca adınız ve e-postanız, kütüphanenin kime ait olduğu bilinsin diye.', connecting: 'Bağlanıyor…', needCode: 'Önce cihazdaki kodu yazın.', failed: 'Bağlanılamadı', blocked: 'Google girişi burada yüklenemedi. Kodu telefon uygulamasında onaylayın.', done: 'Bağlandı. Bu sayfayı kapatabilirsiniz.' , button: 'Google ile devam et' , sync: 'Uygulamayla eşitle' },
  sv: { replaceAsk: 'Kontot är redan inloggat på två enheter, det mesta ett gratiskonto tillåter. Koppla från den som använts för längst sedan och anslut den här?', title: 'Anslut den här enheten', intro: 'Logga in med samma Google-konto som i telefonen - allt du sparar hamnar i samma bibliotek.', type: 'Skriv den åttatecken långa koden som visas på enheten:', note: 'Inget annat efterfrågas - bara namn och e-post, så att biblioteket vet vems det är.', connecting: 'Ansluter…', needCode: 'Skriv först koden från enheten.', failed: 'Kunde inte ansluta', blocked: 'Google-inloggningen kunde inte laddas här. Godkänn koden i telefonappen i stället.', done: 'Ansluten. Du kan stänga sidan.' , button: 'Fortsätt med Google' , sync: 'Synkronisera med appen' },
  fi: { replaceAsk: 'Tili on jo kirjautuneena kahdella laitteella, mikä on ilmaisen tilin enimmäismäärä. Poistetaanko pisimpään käyttämätön laite ja yhdistetään tämä?', title: 'Yhdistä tämä laite', intro: 'Kirjaudu samalla Google-tilillä kuin puhelimessa - kaikki tallentamasi päätyy samaan kirjastoon.', type: 'Kirjoita laitteessa näkyvä kahdeksanmerkkinen koodi:', note: 'Muuta ei kysytä - vain nimi ja sähköposti, jotta kirjasto tietää kenen se on.', connecting: 'Yhdistetään…', needCode: 'Kirjoita ensin laitteen koodi.', failed: 'Yhdistäminen ei onnistunut', blocked: 'Google-kirjautuminen ei latautunut tässä. Hyväksy koodi puhelimen sovelluksessa.', done: 'Yhdistetty. Voit sulkea tämän sivun.' , button: 'Jatka Google-tilillä' , sync: 'Synkronoi sovelluksen kanssa' },
};

/// The language asked for, or the best of the ones the browser says it reads.
function linkLanguage(url: URL, request: Request): string {
  const asked = clean(url.searchParams.get('lang')).toLowerCase().split('-')[0];
  if (LINK_TEXT[asked]) return asked;
  for (const part of (request.headers.get('accept-language') ?? '').split(',')) {
    const code = part.split(';')[0].trim().toLowerCase().split('-')[0];
    if (LINK_TEXT[code]) return code;
  }
  return 'en';
}

/// The page a browser or the Windows program sends you to in order to sign in.
///
/// Neither of them can show a Google sign-in dialog itself: an extension has no
/// registered Google client, and a desktop program has no browser. Both can
/// open a web page, so the page does the signing in and hands the finished
/// session back through the pairing code they already hold. Scanning the same
/// link with a phone works too - the camera opens this page, and the phone's
/// own scanner reads the code out of the address.
///
/// It is opened from a program that has just said "Continue with Google", so
/// with `straight=1` it does not draw at all: the redirect happens in the head,
/// before the first paint, and the only part of this page the reader ever sees
/// is the line saying they are connected.
const linkPage = (code: string, lang: string) => {
  const say = LINK_TEXT[lang] ?? LINK_TEXT.en;
  const authorise = `'https://accounts.google.com/o/oauth2/v2/auth' +
        '?client_id=' + encodeURIComponent(${JSON.stringify(CLIENT_ID)}) +
        '&redirect_uri=' + encodeURIComponent(location.origin + '/link') +
        '&response_type=token&scope=' + encodeURIComponent('openid email profile') +
        '&include_granted_scopes=true&prompt=select_account&state=' +
        encodeURIComponent(code + '.' + lang)`;
  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Subtitle Notes</title>
<link rel="icon" href="${brandFavicon}">
<script>
  // Sent here by a button that already said "Continue with Google". Going
  // through a page with a single button on it is one click too many, and a
  // page that flashes past on the way is worse than one that never draws.
  (function () {
    var params = new URLSearchParams(location.search);
    if (params.get('straight') !== '1' || location.hash) return;
    var code = (params.get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    var lang = ${JSON.stringify(lang)};
    if (!code) return;
    location.replace(${authorise});
  })();
</script>
<style>
  :root {
    --paper:#f7f5f0; --card:#ffffff; --ink:#14201c; --soft:#6b7a74; --faint:#93a49c;
    --hair:#e6e1d7; --accent:#1e7a4c; --accentInk:#ffffff; --wash:#e8f3ec; --shade:12 32 24;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --paper:#0f1513; --card:#171f1c; --ink:#eaf1ed; --soft:#93a49c; --faint:#6d7f78;
      --hair:#27332f; --accent:#4bb87f; --accentInk:#06170f; --wash:#18241f; --shade:0 0 0;
    }
  }
  * { box-sizing:border-box; }
  html, body { height:100%; }
  body { margin:0; display:grid; place-items:center; padding:24px;
         background:var(--paper); color:var(--ink);
         font:16px/1.55 ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
         -webkit-font-smoothing:antialiased; }
  /* The window this opens in can be a tall narrow strip - a browser told to
     show one page and nothing else - or a full screen. A card of its own size,
     centred, reads as deliberate in both, where a page-wide column looked
     abandoned in one and stretched in the other. */
  main { width:100%; max-width:23.5rem; padding:30px 28px 26px; border-radius:20px;
         background:var(--card); border:1px solid var(--hair);
         box-shadow:0 1px 2px rgb(var(--shade)/.06), 0 22px 48px -26px rgb(var(--shade)/.35); }
  .mark { width:46px; height:46px; margin-bottom:18px; }
  .mark svg { width:100%; height:100%; display:block; }
  h1 { margin:0 0 7px; font-size:1.4rem; line-height:1.22; letter-spacing:-.021em;
       font-weight:650; text-wrap:balance; }
  .lede { margin:0 0 22px; color:var(--soft); font-size:14.5px; line-height:1.5; text-wrap:pretty; }
  .enter { display:flex; align-items:center; justify-content:center; gap:10px;
           width:100%; border:0; border-radius:13px; padding:14px 20px;
           font:inherit; font-size:15px; font-weight:670; letter-spacing:-.008em;
           color:var(--accentInk); background:var(--accent); cursor:pointer;
           transition:filter .16s ease, box-shadow .16s ease, transform .1s ease; }
  .enter:hover { filter:brightness(1.06); box-shadow:0 12px 26px -12px rgb(20 90 60/.6); }
  .enter:active { transform:translateY(1px); }
  .enter:focus-visible { outline:2px solid var(--accent); outline-offset:3px; }
  .enter svg { width:18px; height:18px; flex:0 0 auto; }
  /* The way to the eight-character code: a quiet line of text, not a grey
     system button sitting in the middle of the page. */
  .asCode { display:block; width:100%; margin:14px 0 0; padding:0; border:0; background:none;
            color:var(--faint); font:inherit; font-size:13px; text-align:center; cursor:pointer;
            text-decoration:underline; text-underline-offset:3px; text-decoration-color:var(--hair);
            transition:color .15s ease, text-decoration-color .15s ease; }
  .asCode:hover { color:var(--ink); text-decoration-color:var(--accent); }
  .code { margin:16px 0 0; padding:13px; border:1px solid var(--hair); border-radius:13px;
          background:var(--wash); text-align:center;
          font:660 24px/1.1 ui-monospace, Consolas, monospace;
          letter-spacing:.22em; text-indent:.22em; }
  .field { margin:0 0 4px; font-size:13px; color:var(--soft); }
  input { width:100%; margin:8px 0 16px; padding:13px; border:1px solid var(--hair);
          border-radius:13px; background:var(--paper); color:var(--ink); text-align:center;
          text-transform:uppercase; font:660 20px ui-monospace, Consolas, monospace;
          letter-spacing:.18em; }
  input:focus { outline:2px solid var(--accent); outline-offset:1px; }
  .note { margin:14px 0 0; font-size:13px; text-align:center; color:var(--soft); min-height:1.2em; }
  .note.fail { color:#c0453f; font-weight:600; }
  .fine { margin:20px 0 0; padding-top:16px; border-top:1px solid var(--hair);
          font-size:12.5px; line-height:1.5; color:var(--faint); }
  .done { display:flex; align-items:flex-start; gap:12px; }
  .tick { flex:0 0 auto; width:30px; height:30px; border-radius:50%; display:grid; place-items:center;
          background:var(--wash); color:var(--accent); }
  .tick svg { width:17px; height:17px; }
  .done p { margin:3px 0 0; font-size:15px; font-weight:600; line-height:1.45; }
  .spin { width:16px; height:16px; border-radius:50%; border:2px solid rgb(255 255 255/.35);
          border-top-color:currentColor; animation:turn .7s linear infinite; }
  @keyframes turn { to { transform:rotate(360deg); } }
  @media (prefers-reduced-motion:reduce) { .spin { animation-duration:2.4s; } }
  [hidden] { display:none !important; }
</style></head><body><main>
  <div id="ask">
    <div class="mark">${brandIcon()}</div>
    <h1>${say.title}</h1>
    <p class="lede">${say.intro}</p>
    ${code
      // The code belongs to the other way in. This page was opened by a
      // button that already carries it, so it stays out of sight unless
      // the reader asks for it.
      ? `<div id="button"></div>
         <button class="asCode" id="showCode">${say.type}</button>
         <div class="code" id="codeBox" hidden>${code}</div>`
      : `<p class="field">${say.type}</p>
         <input id="typed" maxlength="8" autocomplete="off" spellcheck="false" placeholder="ABCD2345">
         <div id="button"></div>`}
    <p class="note" id="note"></p>
    <p class="fine">${say.note}</p>
  </div>
  <div id="ok" hidden>
    <div class="done">
      <span class="tick"><svg viewBox="0 0 20 20" fill="none"><path d="M4.5 10.5l3.5 3.5 7.5-8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
      <p>${say.done}</p>
    </div>
  </div>
</main>
<script>
  const CODE = ${JSON.stringify(code)};
  const SAY = ${JSON.stringify(LINK_TEXT[lang] ?? LINK_TEXT.en)};
  const LANG = ${JSON.stringify(lang)};
  const GOOGLE_MARK = '<svg viewBox="0 0 18 18" aria-hidden="true"><path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"/><path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33z"/><path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.9 11.43 0 9 0A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z"/></svg>';
  const note = document.getElementById('note');
  const codeNow = () => (CODE || (document.getElementById('typed')?.value ?? '')).trim().toUpperCase();

  function tell(message, failed) {
    note.className = failed ? 'note fail' : 'note';
    note.textContent = message;
  }

  async function connect(credential) {
    const code = codeNow();
    if (!code) return tell(SAY.needCode, true);
    tell(SAY.connecting);
    const approve = (replace) => fetch('/v1/pairings/approve-google', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code, access_token: credential, replace_oldest: replace }),
    });
    let reply = await approve(false);
    let body = await reply.json().catch(() => ({}));
    // A free account at its two devices: say so, and offer to free the one
    // used longest ago rather than leave the person stuck on this page.
    if (!reply.ok && body.code === 'device_limit') {
      if (confirm(SAY.replaceAsk)) {
        reply = await approve(true);
        body = await reply.json().catch(() => ({}));
      }
    }
    if (!reply.ok) return tell(body.detail || SAY.failed, true);
    document.getElementById('ask').hidden = true;
    document.getElementById('ok').hidden = false;
  }

  document.getElementById('showCode')?.addEventListener('click', (event) => {
    document.getElementById('codeBox').hidden = false;
    event.target.hidden = true;
  });

  // Straight to Google and back, carrying the pairing code in the state:
  // popups get blocked, and Google's own rendered button rides on FedCM, which
  // a browser may perfectly well have switched off - and then it does nothing
  // at all when clicked, without so much as an error.
  const holder = document.getElementById('button');
  holder.innerHTML = '<button class="enter" id="enter"></button>';
  const enter = document.getElementById('enter');
  enter.innerHTML = GOOGLE_MARK + '<span>' + SAY.button + '</span>';
  enter.addEventListener('click', () => {
    const code = codeNow();
    if (!code) return tell(SAY.needCode, true);
    tell(SAY.connecting);
    enter.innerHTML = '<span class="spin"></span><span>' + SAY.connecting + '</span>';
    const lang = LANG;
    location.href = ${authorise};
  });
  document.getElementById('typed')?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') enter.click();
  });

  const back = location.hash.match(/access_token=([^&]+)/);
  const state = location.hash.match(/state=([^&]+)/);
  if (back && state) {
    const [code, lang] = decodeURIComponent(state[1]).split('.');
    if (lang && lang !== document.documentElement.lang) {
      // Google hands the page back without the query, so it arrives in the
      // browser's language; load the asked-for one, token and all.
      location.replace(location.pathname + '?code=' + code + '&lang=' + lang + location.hash);
    } else {
      history.replaceState(null, '', location.pathname + '?code=' + code);
      const field = document.getElementById('typed');
      if (field) field.value = code;
      connect(decodeURIComponent(back[1]));
    }
  }
</script></body></html>`;
};

/// A real library for the computer, not the twelve-item "recent" list in the
/// extension popup.  It deliberately has no build step or separate hosting:
/// opening `/library` on the same Worker gives it the same Google account and
/// API origin as the phone, even on a borrowed computer.
const PAGE_STYLE = `
  :root { color-scheme: light dark; --paper:#faf8f4; --card:#fff; --ink:#14201c; --soft:#65746e; --hair:#e4dfd5; --accent:#1e7a4c; --wash:#e7f2ea; --danger:#a53f3a; }
  @media (prefers-color-scheme: dark) { :root { --paper:#101614; --card:#151d1a; --ink:#eaf1ed; --soft:#9aa9a1; --hair:#293630; --accent:#64c795; --wash:#17241f; --danger:#ef8b83; } }
  * { box-sizing:border-box; }
  body { margin:0; background:var(--paper); color:var(--ink); font:16px/1.68 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; -webkit-font-smoothing:antialiased; }
  .site-header { display:flex; align-items:center; justify-content:space-between; gap:1rem; max-width:58rem; margin:0 auto; padding:1.2rem 1.25rem; border-bottom:1px solid var(--hair); }
  .site-brand { display:inline-flex; align-items:center; gap:.65rem; color:inherit; text-decoration:none; font-weight:720; letter-spacing:-.02em; }
  .site-brand svg { display:block; width:31px; height:31px; }
  .site-nav { display:flex; flex-wrap:wrap; justify-content:flex-end; gap:.9rem; font-size:.88rem; }
  .site-nav a, footer a { color:var(--soft); text-decoration:none; }
  .site-nav a:hover, footer a:hover { color:var(--accent); text-decoration:underline; text-underline-offset:3px; }
  main { width:min(100% - 2.5rem, 46rem); margin:0 auto; padding:clamp(2.5rem,8vw,5rem) 0 4rem; }
  h1 { max-width:18ch; margin:0; font-size:clamp(2rem,5vw,3.15rem); line-height:1.08; letter-spacing:-.045em; text-wrap:balance; }
  .updated { margin:.85rem 0 2.8rem; color:var(--soft); font-size:.9rem; }
  h2 { margin:2.65rem 0 .7rem; padding-top:1.35rem; border-top:1px solid var(--hair); font-size:1.08rem; letter-spacing:-.018em; }
  p { max-width:66ch; margin:.8rem 0 1.05rem; }
  ul, ol { max-width:64ch; margin:1rem 0; padding-left:1.25rem; }
  li + li { margin-top:.62rem; }
  strong { font-weight:730; }
  a { color:var(--accent); }
  .notice { max-width:66ch; margin:2rem 0; padding:1rem 1.15rem; border-left:4px solid var(--accent); background:var(--wash); border-radius:0 12px 12px 0; }
  .notice.danger { border-left-color:var(--danger); }
  footer { max-width:58rem; margin:0 auto; padding:1.5rem 1.25rem 2.5rem; border-top:1px solid var(--hair); color:var(--soft); font-size:.9rem; }
  footer nav { display:flex; flex-wrap:wrap; gap:1rem; }
  @media (max-width:34rem) { .site-header { align-items:flex-start; flex-direction:column; } .site-nav { justify-content:flex-start; } }`;

const LEGAL_HEADER = `<header class="site-header"><a class="site-brand" href="/">${brandIcon()}<span>Subtitle Notes</span></a><nav class="site-nav"><a href="/library">Library</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav></header>`;
const LEGAL_FOOTER = `<footer><nav><a href="/">Subtitle Notes</a><a href="/guides">Guides</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/delete-account">Delete account</a><a href="mailto:solutionalgorithms@gmail.com">Contact</a></nav></footer>`;

/// Google Play will not publish an app that collects an email address without
/// a policy that says so. It is served from the worker for the same reason as
/// the deletion page: one less thing that can quietly go offline.
/// What search engines may read: the public pages. The API, the library and
/// the sign-in steps answer only with a session, and a crawler asking for
/// them only collects errors.
const ROBOTS_TXT = `User-agent: *
Allow: /
Disallow: /v1/
Disallow: /library
Disallow: /link
Disallow: /auth/
Disallow: /stats
Sitemap: https://subtitlenotes.com/sitemap.xml
`;

/// The public pages, the home page with its fourteen languages side by side.
const SITEMAP_XML = (() => {
  const site = 'https://subtitlenotes.com';
  const homeOf = (code: string) => (code === 'en' ? `${site}/` : `${site}/?lang=${code}`);
  const alternates = HOME_LANGUAGES.map((code) =>
    `<xhtml:link rel="alternate" hreflang="${code}" href="${homeOf(code)}"/>`).join('') +
    `<xhtml:link rel="alternate" hreflang="x-default" href="${site}/"/>`;
  const homes = HOME_LANGUAGES.map((code) => `<url><loc>${homeOf(code).replace(/&/g, '&amp;')}</loc>${alternates}</url>`);
  const pages = ['/pro', '/privacy', '/terms', '/delete-account', '/delete-data'].map((path) => `<url><loc>${site}${path}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[...homes, ...guideSitemapEntries(), ...pages].join('\n')}
</urlset>
`;
})();

const PRIVACY_PAGE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<link rel="canonical" href="https://subtitlenotes.com/privacy">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Subtitle Notes - Privacy Policy</title>
<link rel="icon" href="${brandFavicon}"><style>${PAGE_STYLE}</style></head><body>${LEGAL_HEADER}<main>
<h1>Privacy Policy</h1>
<p class="updated">Subtitle Notes &middot; last updated 12 October 2026</p>

<p>Subtitle Notes saves words you highlight while watching something, translates
them, and keeps them so you can study them later. This page says exactly what is
stored, who can see it, and how the friends feature stays safe.</p>

<h2>What is collected</h2>
<ul>
  <li><strong>Your Google account email and display name.</strong> Used only to
      recognise you when you sign in and to keep your words separate from
      everyone else's. No password is ever seen or stored.</li>
  <li><strong>The text you highlight</strong>, its translation, and the title,
      season, episode and timecode of what you were watching.</li>
  <li><strong>A nickname, your friend list, likes and safety reports</strong>, if
      you choose to use the social part of the app. Sharing is off by default.
      If you turn it on, your nickname and saved words can be visible only to
      people who add you in Subtitle Notes. A report records the item or person
      reported and the reason so we can investigate it.</li>
  <li><strong>An age-eligibility date</strong>, after you complete the neutral
      date-of-birth screen. We use the date of birth only to calculate when
      social features may become available, then retain that eligibility date
      rather than your birth date. For a child account, a guardian confirmation
      is also recorded.</li>
</ul>
<p>There is no advertising, no analytics, no tracking across other apps or
sites, and nothing is sold or shared for marketing.</p>

<h2>Android subtitle reader and screen access</h2>
<p>If you enable translation over other apps, Subtitle Notes uses Android
Accessibility access when you hold the left edge of the screen over a video,
or, with the phone upright, the middle of the top edge by the camera in any
app. Only then does it read visible text or take a screenshot to recognise the
words on your phone. The screenshot is processed on your phone and is not
uploaded. The service also checks which app is in front so the edge works only
where it should; this check happens on the phone and is not sent anywhere.</p>
<p>For a translation, the words you select are sent from your phone to Google
Translate and to the Subtitle Notes server. In Careful mode, the surrounding
subtitle line is sent to the Subtitle Notes server as context too. Translation
providers may process this text as described below. To pause some players
without their controls appearing, Subtitle Notes may tap the paused video once,
the same tap you would make yourself; it does not tap anything else.</p>
<p>If you choose to save a selection, its selected text, subtitle context,
translation and source app name are stored in your account. Depending on your
setting, you review the selection first or it is saved automatically. This
screen access is not used for advertising or analytics. The Android
Accessibility feature is optional; declining it does not prevent you from
using your library.</p>

<h2>Who else sees the text</h2>
<p>To translate a highlighted line, the text of that line can be sent to Google
Translate, MyMemory, Cerebras, Groq or Cloudflare Workers AI. For a saved card,
the selected expression alone is also searched on Tatoeba, an open collection
of sentences, to show real example sentences. If you choose to connect your own
AI key, it can also be sent to the provider you selected. Only the line and its
context are sent - never your email, your name, or anything identifying you.
These services return the translation or explanation.</p>
<p>On Android, the words you select over another app also go to Google
Translate directly from your phone, without your account details. Like any
request made over the internet, it reaches Google from your phone's IP
address.</p>

<h2>Browser extension: dictionary and pronunciation</h2>
<p>When you look up a single word that has no sentence around it, the browser
extension asks Google's dictionary for its meanings directly from your browser,
without your account details. When you press the speaker on a card, or turn on
reading aloud, the selected words are spoken by a voice built into your browser
or operating system, or by the Google Translate speaker, which receives only
the words to be spoken. Like any request over the internet, these reach Google
from your browser's IP address.</p>
<p><strong>Natural voices (Subtitle Notes Director’s Cut only).</strong> If your account
has Director’s Cut, the words you ask to hear can instead be sent from the Subtitle Notes
server to Microsoft Azure AI Speech, which turns them into audio with a natural
voice. Only the words and the language are sent - never your email, your name
or anything identifying you. Microsoft processes them to produce the audio and,
under its terms for this service, does not keep the text. The resulting audio
is kept in Cloudflare's cache for up to 30 days without any link to an account,
so the same words are not sent again; the number of characters spoken per
account per day is counted to keep a fair-use limit. Free accounts never use
this service.</p>

<h2>Payments</h2>
<p>Subtitle Notes Director’s Cut can be bought on this website, where the payment is
handled by Stripe, or inside the Android app, where it is handled by Google
Play. Card and payment details go to Stripe or Google and never reach
Subtitle Notes. What we keep is whether the account has Director’s Cut and until when, a
reference to the subscription, and for Google Play the purchase token Google
issues, used only to check the subscription with Google.</p>

<h2>Friends, blocking and reports</h2>
<p>You can remove a friend at any time. Blocking someone immediately hides both
of you from each other's search results and feeds, and removes the connection.
You can report a person or a shared word from the three-dot menu. Reports are
reviewed for safety and are retained only while needed to handle the report.</p>

<h2>Where it is stored</h2>
<p>In a Cloudflare D1 database, reachable only through this application's
interface. Your words are kept until you delete them or delete your account.</p>
<p>So that the same line is not processed twice, the reading of a selected text
in a given line (the text, the line and their translation) is also kept for up
to 60 days without any link to an account. It is used only when exactly the
same text in exactly the same line is selected again.</p>

<h2>Deleting your data</h2>
<p>Delete a single word by swiping it away in the app; detailed instructions
are at <a href="/delete-data">/delete-data</a>. To remove everything, open
<strong>Settings &rarr; Delete account</strong>, or follow the steps at
<a href="/delete-account">/delete-account</a>. Deletion is immediate and cannot
be undone.</p>

<h2>Children</h2>
<p>Subtitle Notes can be used for private language learning by children. Social
features, including finding people, sharing words and likes, stay unavailable
until the account reaches the age set out in the app. A parent or guardian must
confirm child learning mode before it is enabled. We do not store a child’s
birth date; we retain only the derived date when social features may unlock.</p>

<h2>Contact</h2>
<p><a href="mailto:solutionalgorithms@gmail.com">solutionalgorithms@gmail.com</a></p>
</main>${LEGAL_FOOTER}</body></html>`;

const DELETE_ACCOUNT_PAGE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<link rel="canonical" href="https://subtitlenotes.com/delete-account">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Delete your Subtitle Notes account</title>
<link rel="icon" href="${brandFavicon}"><style>${PAGE_STYLE}</style></head><body>${LEGAL_HEADER}<main>
<h1>Delete your Subtitle Notes account</h1>
<p class="notice danger">Deleting the account removes everything it holds: your saved words and their
translations, your likes, friend connections, blocks, safety reports, any paired
computers, and the age-eligibility/guardian-confirmation record. Nothing is kept
afterwards, and the deletion cannot be undone.</p>
<h2>From the app</h2>
<ol>
  <li>Open <strong>Subtitle Notes</strong> on your phone.</li>
  <li>Go to <strong>Settings</strong>.</li>
  <li>Choose <strong>Delete account</strong> and confirm.</li>
</ol>
<h2>Without the app</h2>
<p>Write to <a href="mailto:solutionalgorithms@gmail.com?subject=Delete%20my%20Subtitle%20Notes%20account">solutionalgorithms@gmail.com</a>
from the email address you signed in with. The account is deleted within 30 days
of the request, and usually the same week.</p>
</main>${LEGAL_FOOTER}</body></html>`;

const DELETE_DATA_PAGE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<link rel="canonical" href="https://subtitlenotes.com/delete-data">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Delete Subtitle Notes data</title>
<link rel="icon" href="${brandFavicon}"><style>${PAGE_STYLE}</style></head><body>${LEGAL_HEADER}<main>
<h1>Delete Subtitle Notes data</h1>
<p class="updated">Subtitle Notes &middot; last updated 14 September 2026</p>
<h2>Delete a saved word without deleting your account</h2>
<ol>
  <li>Open <strong>Library</strong> in the Subtitle Notes app.</li>
  <li>Open a saved word and choose <strong>Delete</strong> (or use the delete
      gesture shown in the library).</li>
</ol>
<p>This permanently removes that saved text, translation, context, subtitle
metadata and its review progress from your account. You can also remove a
friend, unlike a shared word, or unblock a person in the Friends section.</p>
<h2>Request help</h2>
<p>If you cannot access the app, write to
<a href="mailto:solutionalgorithms@gmail.com?subject=Delete%20my%20Subtitle%20Notes%20data">solutionalgorithms@gmail.com</a>
from the email address used to sign in. Tell us which saved data you want
deleted. Requests are handled within 30 days, usually within one week.</p>
<h2>Delete everything</h2>
<p>To delete the account and all associated data, follow
<a href="/delete-account">these account deletion instructions</a>.</p>
</main>${LEGAL_FOOTER}</body></html>`;

const TERMS_PAGE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<link rel="canonical" href="https://subtitlenotes.com/terms">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Subtitle Notes - Terms of Service</title>
<link rel="icon" href="${brandFavicon}"><style>${PAGE_STYLE}</style></head><body>${LEGAL_HEADER}<main>
<h1>Terms of Service</h1>
<p class="updated">Subtitle Notes &middot; last updated 14 September 2026</p>
<p>These terms apply to the Subtitle Notes browser extension, Windows companion
app, Android app and website.</p>
<h2>Using Subtitle Notes</h2>
<p>You may use Subtitle Notes to translate and save subtitle text for your own
language learning. You are responsible for the content you choose to save or
share and for having the rights needed to use it.</p>
<h2>Shared words and safety</h2>
<p>Sharing is optional and off by default. Do not post spam, scams, harassment,
sexual or explicit material, threats, violent material, or content that violates
someone else's rights. We may remove shared material, restrict an account, or
take other action when needed to keep the service safe. You can report a person
or word and block a person directly in the Friends section of the app.</p>
<h2>Children and social features</h2>
<p>Children may use the private learning mode. Friends, shared words, likes and
people search are unavailable until the account reaches the age shown by the
neutral age screen. A parent or guardian must confirm child learning mode.</p>
<h2>Your account and data</h2>
<p>Keep access to your Google account secure. You can delete your account in
the app at any time. See our <a href="/privacy">Privacy Policy</a> and
<a href="/delete-account">account deletion instructions</a> for details.</p>
<h2>Service changes</h2>
<p>Subtitle Notes is provided as available. Features can change or be suspended
to improve security, comply with law, or maintain the service.</p>
<h2>Contact</h2>
<p><a href="mailto:solutionalgorithms@gmail.com">solutionalgorithms@gmail.com</a></p>
</main>${LEGAL_FOOTER}</body></html>`;

/// Cards saved before phrases were answered whole carry a one-word meaning
/// for a phrase of several words ("disputed functionality" -> "спорный").
/// Their full reading is already stored as 	ranslation, so it is shown
/// instead - for every card, without having to read them all again.
function phraseMeaning(row: any) {
  const selected = clean(row.selected_text);
  const whole = clean(row.translation);
  // The whole translation stands in only when the expression IS what was
  // highlighted. For a key word picked out of a sentence ("believe" in "can't
  // believe my husband and I live in") it showed the whole sentence's
  // translation as that word's meaning.
  const key = clean(row.focus_phrase || row.focus_word);
  const keyIsSelection = !key || termKey(key) === termKey(selected);
  return wordsIn(selected).length > 1 && whole && (keyIsSelection || !clean(row.focus_translation))
    ? whole
    : row.focus_translation ?? null;
}

async function card(row: any) {
  const selected = clean(row.selected_text);
  const oldFocus = clean(row.focus_word || row.focus_phrase);
  const focusWords = wordsIn(oldFocus.toLowerCase());
  // A few older model responses promoted grammatical glue such as "its" to
  // the title of a card. Do not keep showing that as a lesson: derive a real
  // content word from the original subtitle until the background refinement
  // writes the card again. Its previous one-word meaning is deliberately
  // hidden as well, because it belongs to the discarded focus.
  const badEnglishFocus =
    (clean(row.source_lang) === 'en' || wordsIn(selected.toLowerCase()).includes('and')) &&
    focusWords.length > 0 &&
    focusWords.every((word) => stop.has(word.split("'")[0]));
  const repaired = badEnglishFocus ? focus(selected, 'en') : null;
  return {
    ...row,
    focus_translation: phraseMeaning(row),    ...(repaired
      ? { focus_word: repaired.word, focus_phrase: repaired.phrase, focus_translation: null }
      : {}),
    archived: Boolean(row.archived),
    pending_translation: Boolean(row.needs_translation),
    synonyms: JSON.parse(row.synonyms_json ?? '[]'),
    sense_note: row.sense_note ?? null,
    variants: undefined,
    examples: undefined,
    // The study fields are the detail's. In a list they were the whole
    // reading_json of every card, sentences and all, on every library load.
    reading_json: undefined,
    created_at: row.created_at,
  };
}

/// Days until a word is shown again, by how many times in a row it has been
/// remembered. The last rung is nearly half a year, which is the point at which
/// a word is simply known.
const REVIEW_LADDER = [0, 1, 3, 7, 16, 35, 75, 160];

/// Nicknames are public, so they are kept short, unambiguous and free of
/// characters that would let one name imitate another.
function nicknameProblem(value: string): string | null {
  if (value.length < 3) return 'A nickname needs at least 3 characters';
  if (value.length > 20) return 'A nickname can be at most 20 characters';
  if (!/^[A-Za-z0-9_.]+$/.test(value)) return 'Use letters, numbers, dots and underscores only';
  if (!/[A-Za-z0-9]/.test(value)) return 'A nickname needs at least one letter or number';
  return null;
}

function person(row: any) {
  return {
    id: row.id,
    nickname: row.nickname ?? null,
    display_name: row.display_name ?? '',
    word_count: Number(row.word_count ?? 0),
    following: Number(row.following ?? 0) > 0,
  };
}

const SOCIAL_ACCESS_AGE = 13;

function utcDay(value = new Date()) {
  return value.toISOString().slice(0, 10);
}

/// Social features are intentionally unavailable until the neutral age gate
/// has been completed and the derived eligibility date has arrived. This is
/// checked by the Worker, not merely hidden by a client UI, so a paired browser
/// or a modified app cannot bypass the child-safe mode.
function socialAllowed(unlockAt: unknown) {
  return typeof unlockAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(unlockAt) && unlockAt <= utcDay();
}

function requireSocialAccess(user: { social_unlock_at: string | null }) {
  if (!user.social_unlock_at) throw new Error('Finish the age check before using Friends');
  if (!socialAllowed(user.social_unlock_at)) {
    throw new Error(`Friends unlock automatically on ${user.social_unlock_at}`);
  }
}

function socialUnlockDate(birthDate: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate);
  if (!match) throw new Error('Enter a valid date of birth');
  const year = Number(match[1]); const month = Number(match[2]); const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day || parsed > new Date()) {
    throw new Error('Enter a valid date of birth');
  }
  if (year < 1900 || year > new Date().getUTCFullYear()) throw new Error('Enter a valid date of birth');
  // `Date.UTC` intentionally handles 29 February as 1 March in a non-leap
  // eligibility year, rather than producing an impossible date.
  return utcDay(new Date(Date.UTC(year + SOCIAL_ACCESS_AGE, month - 1, day)));
}

async function profile(env: Env, id: string) {
  // A Play subscriber whose paid-up date has just passed may have renewed:
  // ask Google before telling the phone the plan is over.
  const held = await env.DB.prepare('SELECT plan, plan_until FROM users WHERE id = ?').bind(id).first<any>();
  if (held?.plan === 'pro' && held.plan_until && held.plan_until < new Date().toISOString()) await refreshPlay(env, id);
  const row = await env.DB.prepare(
    `SELECT u.id, u.email, u.display_name, u.nickname, u.share_feed, u.language, u.social_unlock_at,
            u.plan, u.plan_until, u.ai_provider, u.ai_hint,
            (SELECT COUNT(*) FROM friendships f WHERE f.follower_id = u.id) AS friend_count,
            (SELECT COUNT(*) FROM friendships f WHERE f.friend_id = u.id) AS follower_count
       FROM users u WHERE u.id = ?`
  ).bind(id).first<any>();
  if (!row) throw new Error('Unauthorized');
  const ageGateRequired = !row.social_unlock_at;
  const hasSocialAccess = socialAllowed(row.social_unlock_at);
  return {
    id: row.id,
    email: row.email,
    display_name: row.display_name ?? '',
    nickname: row.nickname ?? null,
    share_feed: hasSocialAccess && Number(row.share_feed ?? 0) > 0,
    age_gate_required: ageGateRequired,
    child_mode: !ageGateRequired && !hasSocialAccess,
    social_available: hasSocialAccess,
    social_unlock_at: row.social_unlock_at ?? null,
    language: row.language || 'ru',
    friend_count: Number(row.friend_count ?? 0),
    follower_count: Number(row.follower_count ?? 0),
    // What this account may spend, and what it has spent today. Every client
    // already reads this endpoint, so nothing else has to be taught about
    // plans - the line about what is left can be drawn from here alone.
    plan: paid(row) ? 'pro' : 'free',
    plan_until: row.plan_until ?? null,
    // Never the key. The provider and four characters, so a person can see
    // which key is in place without anybody being able to use it.
    own_key: row.ai_provider ? { provider: row.ai_provider, hint: row.ai_hint ?? '' } : null,
    limits: { smart_per_day: FREE_SMART_PER_DAY, deep_per_day: FREE_DEEP_PER_DAY },
    // For buying inside the Android app: the id Google keeps with the
    // purchase instead of the account, and whether this account already pays
    // there (then the phone offers to manage it, not to buy it again).
    play_account: await playAccountId(row.id),
    pays_through_play: await paysThroughPlay(env, row.id),
  };
}

/// A plan that has not run out. Written here rather than inline so that the
/// endpoint and the page cannot drift apart on what "paid" means.
function paid(row: { plan?: string; plan_until?: string | null }): boolean {
  if (row.plan !== 'pro') return false;
  return !row.plan_until || row.plan_until >= new Date().toISOString();
}
/// Picks the dictionary sense that the sentence actually used.
///
/// Translated on its own, "chanting" comes back as "пение", while the line it
/// came from says "повторяю". The sentence translation already contains the
/// right sense, so the variant whose stem appears there wins.
function contextualSense(variants: string[], sentence: string): string | null {
  const sentenceWords = (sentence.toLowerCase().match(/[\p{L}]+/gu) ?? []);
  if (!sentenceWords.length) return null;
  for (const variant of variants) {
    const terms = variant.replace(/^[^:]*:\s*/, '').split(/,\s*/);
    for (const term of terms) {
      const word = term.trim().toLowerCase();
      // Match on a four-letter stem against whole words, so the infinitive
      // "копить" recognises "копили" without "про" matching everything.
      const stem = word.slice(0, 4);
      if (stem.length < 4) continue;
      if (sentenceWords.some((candidate) => candidate.startsWith(stem))) {
        return term.trim();
      }
    }
  }
  return null;
}

function mergeVariants(...groups: string[][]): string[] {
  const seen = new Set<string>();
  const merged: string[] = [];
  for (const group of groups) {
    for (const variant of group) {
      const key = variant.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(variant);
    }
  }
  return merged.slice(0, 8);
}

/// A deliberate two- or three-word selection is kept whole, and the model is
/// never allowed to break one up. A whole sentence is different: the rule there
/// can only guess, and it guesses the first content word - which is how "The
/// kid doesn't need any more static." became a card about "kid". The model may
/// narrow a sentence, and only that: its answer has to be words that really
/// appear in the line, and fewer of them than were highlighted.
function narrowed(selected: string, suggestion: string | undefined): string | null {
  if (!suggestion) return null;
  const count = (text: string) => wordsIn(text).length;
  const size = count(suggestion);
  if (!size || size > PHRASE_MAX_WORDS || size >= count(selected)) return null;
  // "They made her out to be a hero" is worth learning as "made her out to
  // be". Narrowed to "made" - or to "out to" - it is a card about nothing.
  const words = wordsIn(suggestion.toLowerCase());
  // The check is useful for English (it prevents an AI from answering "to"),
  // but other language stop lists would only invent a new source-language
  // restriction. Their model-picked phrase is therefore trusted as long as
  // it is actually part of the highlighted line.
  if (/[A-Za-z]/.test(suggestion) && !words.some((word) => !stop.has(word))) return null;
  return selected.toLowerCase().includes(suggestion.toLowerCase()) ? suggestion : null;
}

/// The expression as a key: the same words, however they were capitalised or
/// punctuated, are the same correction.
const termKey = (value: string) => value.trim().toLowerCase().replace(/[^\p{L}\p{N}\s'-]/gu, '').replace(/\s+/g, ' ');

/// The same spelling can carry different lessons. "Made" in "made her out"
/// and "made a cake" must therefore stay as two cards, each with the line
/// that supplied its meaning. A bare selection has no scene to distinguish it,
/// so it falls back to the selected expression itself.
function contextKey(context: unknown, selected: string) {
  const line = clean(context);
  return termKey(line && termKey(line) !== termKey(selected) ? line : selected);
}

function hasUsefulContext(context: unknown, selected: string) {
  const line = clean(context);
  return Boolean(line && termKey(line) !== termKey(selected));
}

function senseKey(phrase: string, word: string, selected: string, context: unknown) {
  return `${focusKey(phrase, word, selected)}|${contextKey(context, selected)}`;
}

/// How many different people have to write the same correction before it
/// becomes the answer everybody gets. Two is a coincidence; three is a
/// dictionary.
const CORRECTION_QUORUM = 3;

/// The reading the readers themselves settled on, if they settled on one.
async function agreedCorrection(env: Env, term: string, language: string) {
  if (!term) return null;
  const row = await env.DB.prepare(
    `SELECT suggestion, COUNT(*) AS votes FROM corrections
      WHERE term = ? AND language = ?
      GROUP BY lower(suggestion) ORDER BY votes DESC, MAX(created_at) DESC LIMIT 1`
  ).bind(termKey(term), language).first<any>();
  return row && Number(row.votes) >= CORRECTION_QUORUM ? String(row.suggestion) : null;
}

/// How thoroughly a card is worked out, and who is waiting for it.
///
/// `quick` is what the browser waits on while the film is paused: detect the
/// language, read the line with the fast model, stop. `full` is the version
/// worth keeping - the slower model that reads idioms properly, plus the
/// dictionary's base form, its usage examples and their translations. The
/// browser gets the first and the card is quietly replaced by the second, so
/// nobody waits four seconds for examples they are not looking at yet.
type Depth = 'quick' | 'full';

async function enrich(
  env: Env, selected: string, context = '', language = 'ru', depth: Depth = 'full',
  allow: { deep?: boolean; smart?: boolean; brain?: Brain; quickDeep?: boolean } = {},
) {
  // Over the day's ceiling the card is still made - it is just read by the
  // fast model instead of the deep one, and past the outer ceiling by the
  // dictionary alone. A ceiling that returns an error would put a paywall in
  // the middle of a scene, which is the one thing this must never do.
  const full = depth === 'full' && allow.deep !== false;
  // A quick pass for someone entitled to the deep model asks it straight
  // away, the way the popup does: Cerebras answers in about a second, the
  // card is then read already, and the background pass finds it in the
  // cache - one model call instead of a fast one and then a deep one.
  const quickDeep = depth === 'quick' && allow.quickDeep === true;
  // A card kept for study always asks for the study fields; over the deep
  // ceiling the fast model writes them instead of the slow one.
  const rich = depth === 'full' || quickDeep;
  const mayModel = allow.smart !== false;
  // Detect first.  The old order treated a Spanish line as English in both
  // the model prompt and the dictionary, so neither answer was trustworthy.
  // Language detection and the contextual reading do not depend on each
  // other.  They used to run one after the other, which made a careful
  // browser reading feel like two network waits.  The model is explicitly
  // told that the source can be automatic, so doing both at once is just as
  // accurate and noticeably quicker.
  const [main, smart] = await Promise.all([
    translate(env, selected, false, language),
    !mayModel ? Promise.resolve(null) : smartReading(
      env,
      selected,
      context,
      full || quickDeep ? SMART_MODEL_DEEP : SMART_MODEL_FAST,
      language,
      'auto',
      rich,
      quickDeep ? { ...allow.brain, popup: true } : allow.brain,
    ),
  ]);
  // The dictionary's detection when it has one; otherwise the model's. From
  // this Worker Google answers rarely, and every card was being saved with
  // the source 'auto' - which, among other things, kept every card away from
  // real sentences (they are looked up by language) and from base forms.
  const sourceLanguage = sourceKnown(main.source) ? main.source : (smart?.source || 'auto');
  // A reading many times shorter than what was highlighted read something
  // else: given a block of page text, a model translated its heading alone
  // ("Contributions ..." -> "Вклад") and the card kept that as the meaning
  // of the whole block. The provider's full translation is the honest one.
  const selectedCount = wordsIn(selected).length;
  // Finnish, Estonian or Turkish can say in three words what English says
  // in seven, so the bar is a third, not a half.
  // Only for a run of text, never for an expression: an idiom is often one
  // word in another language ("by the skin of my teeth" is "едва").
  const modelLine = smart?.line && !(!isDeliberatePhrase(selected) && selectedCount >= 8 &&
      wordsIn(smart.line).length < selectedCount * 0.34)
    ? smart.line
    : '';
  const deliberatePhrase = isDeliberatePhrase(selected);
  const learning = deliberatePhrase ? null : narrowed(selected, smart?.english);
  const item = focus(learning ?? selected, sourceLanguage);
  // Dictionary entries live under the base form. Asked about "hoarding" the
  // dictionary answers with a noun meaning a fence; asked about "hoard" it
  // gives the verb the sentence actually used. The same lookup carries the
  // usage examples, so this costs no extra requests.
  const phraseTerm = item.phrase || learning || selected;
  // The base form is always consulted as well, and both entries are kept: a
  // word can be a noun in the dictionary and a verb in the line, and the
  // reader deserves to see both. Neither lookup depends on the other, so they
  // go out together rather than one after the other.
  const baseForm = (full && sourceLanguage === 'en' ? headwords(item.word) : [])
    .slice(1)
    .find((form) => form !== phraseTerm.toLowerCase());
  // The dictionary is the fallback for a model that did not answer, and the
  // source of the examples. When the model did answer and nobody is waiting on
  // examples, that round trip buys nothing, so it is not made.
  const needDictionary = full || !smart?.term;
  const [inflected, base] = await Promise.all([
    needDictionary
      ? translate(env, phraseTerm, full, language, sourceLanguage)
      : Promise.resolve(null),
    baseForm ? translate(env, baseForm, true, language, sourceLanguage) : Promise.resolve(null),
  ]);
  const focusResult = {
    text: inflected?.text ?? '',
    variants: mergeVariants(inflected?.variants ?? [], base?.variants ?? []),
    examples: inflected?.examples.length ? inflected.examples : (base?.examples ?? []),
  };
  // The model's examples use the expression in the sense of this line. The
  // dictionary's are about the headword in whatever sense it likes ("can't
  // believe" came with sentences about Christians believing), so they are
  // only the fallback, and only for a single word.
  const modelExamples = (smart?.examples ?? []).map((item: { source: string; translation: string }) => ({
    text: item.source, translation: item.translation as string | null,
  }));
  const examples: { text: string; translation: string | null }[] = modelExamples.length
    ? modelExamples
    : full && wordsIn(selected).length === 1
      ? await translateExamples(env, focusResult.examples, language, sourceLanguage)
      : [];
  let contextTranslation = rich ? smart?.contextLine ?? '' : '';
  if (rich && !contextTranslation && hasSubtitleContext(selected, context)) {
    contextTranslation = (await translate(env, clean(context), false, language, sourceLanguage)).text;
  }
  // The original subtitle already has its own, clearly named place on the
  // card. Repeating it as an "example" made the examples section say the
  // same thing twice and hid the actual usage examples.
  const isSentence = wordsIn(selected).length > 1;
  // Alternatives for the whole line are alternatives for the line, never for
  // the word picked out of it. Reading a headword's meaning out of them is how
  // a card came back claiming that "The" means "встретил"; when the focus
  // lookup has nothing, a sentence card is better off with nothing.
  const variants = focusResult.variants.length
    ? focusResult.variants
    : (isSentence ? [] : main.variants);
  const isSingleWord = wordsIn(selected).length === 1;
  const chosenPhrase = deliberatePhrase && !isSingleWord;
  // What enough readers have already agreed this expression means, if they
  // have. Their wording wins over the model's.
  const agreed = await agreedCorrection(env, item.phrase || item.word || selected, language);
  // What the card's real sentences will be sorted against (lifeStep): the
  // expression as looked up, in the sense the model gave it here. They are
  // not fetched here - the reading must never wait for them.
  const lifeFor: LifeInput | null = smart?.term
    ? { expression: phraseTerm, meaning: smart.term, line: clean(context) || selected, source: sourceLanguage, language }
    : null;
  return {
    source_lang: sourceKnown(sourceLanguage) ? sourceLanguage : '',
    corrected: Boolean(agreed),
    // Context chooses the sense, while the answer always stays scoped to the
    // exact selected word or phrase.
    // `term` is a compact learning headword and can legitimately collapse a
    // phrase to one word. It must never replace what the reader highlighted:
    // selecting “Disputed functionality” means seeing both words translated.
    // ...unless readers agreed on the meaning of exactly what was highlighted:
    // then theirs is the translation the card shows.
    translation: (agreed && termKey(item.phrase || item.word || selected) === termKey(selected) ? agreed : '') ||
      modelLine || main.text,
    focus_word: item.word,
    focus_phrase: item.phrase,
    // The reading of the line wins; the dictionary is what is left when the
    // model could not be reached. For a word picked out of a sentence, the
    // sense used in that sentence still beats the dictionary's first entry.
    // A phrase the reader chose word by word is the thing to learn, whole.
    // The model's 	erm is a compact headword and may legitimately shrink it
    // - "disputed functionality" came back as the card's meaning "спорный" -
    // so for such a phrase the meaning is its own reading, both words of it.
    focus_translation:
      agreed ||
      (chosenPhrase
        ? (modelLine || focusResult.text || main.text)
        : (smart?.term ||
          ((isSingleWord ? null : contextualSense(focusResult.variants, main.text)) ??
              focusResult.text))),
    // Synonyms are other words for this sense, and only the model gives
    // those. The dictionary's list is "noun: ухо, слух, колос, ..." - every
    // sense of the headword - and it has its own place as variants.
    synonyms: smart?.synonyms ?? [],
    sense_note: smart?.note ?? null,
    variants,
    examples: examples.slice(0, 5),
    source_language: sourceLanguage,
    model_answered: Boolean(smart),
    // What the study card adds. Only the slow pass writes it; its version
    // tells an old card that it still has to be read again.
    // Marked as read only when a model really read it. With the models out
    // (the day's allowance spent, a timeout) the card stays unread, so the
    // next opening reads it then instead of keeping it empty for good.
    reading: rich && smart
      ? { v: READING_VERSION, explain: smart.explain || null, context_translation: contextTranslation || null, life: null, life_for: lifeFor }
      : null,
  };
}

/// Cards whose reading_json is older than this are read again the next time
/// they are opened. 3: cards opened while the models were out on 02.10 were
/// marked as read with nothing in them; this reads them once more.
/// Not raised for the real sentences (03.10 it briefly was, 4): they have
/// their own version, CARD_LIFE_VERSION, and fill in without reading the card
/// again. Raising this re-reads every card in every library on its next
/// opening, at a model call each, so it is for changes to the reading itself.
const READING_VERSION = 3;


/// The column for the study fields. Added by the Worker itself, once: the
/// migrations cannot be applied from this machine, and ADD COLUMN on a column
/// that exists only fails, which is exactly the no-op wanted.
let readingColumn: Promise<void> | null = null;
function ensureReadingColumn(env: Env) {
  const quietly = (sql: string) => env.DB.prepare(sql).run().then(() => undefined, () => undefined);
  readingColumn ??= Promise.all([
    quietly('ALTER TABLE selections ADD COLUMN reading_json TEXT'),
    quietly('CREATE TABLE IF NOT EXISTS reading_cache (key TEXT PRIMARY KEY, value TEXT NOT NULL, created_at TEXT NOT NULL)'),
    quietly(`CREATE TABLE IF NOT EXISTS model_calls (day TEXT NOT NULL, route TEXT NOT NULL, outcome TEXT NOT NULL,
      calls INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, route, outcome))`)
      // Tokens as the host billed them, once the table is there.
      .then(() => Promise.all([
        quietly('ALTER TABLE model_calls ADD COLUMN tokens_in INTEGER NOT NULL DEFAULT 0'),
        quietly('ALTER TABLE model_calls ADD COLUMN tokens_out INTEGER NOT NULL DEFAULT 0'),
      ])),
  ]).then(() => undefined);
  return readingColumn;
}

/// One model call, counted by where it went and how it ended - no text, no
/// account. The only way to see that a free allowance ran out is to count:
/// the cards themselves fall back to the dictionary without a word.
async function recordCall(env: Env, route: string, outcome: string, usage?: any) {
  // The tokens the host says it billed: what the free allowances are counted in.
  const tokensIn = Number(usage?.prompt_tokens ?? usage?.input_tokens ?? 0) || 0;
  const tokensOut = Number(usage?.completion_tokens ?? usage?.output_tokens ?? 0) || 0;
  try {
    await ensureReadingColumn(env);
    await env.DB.prepare(
      `INSERT INTO model_calls (day, route, outcome, calls, tokens_in, tokens_out) VALUES (?, ?, ?, 1, ?, ?)
       ON CONFLICT(day, route, outcome) DO UPDATE SET calls = calls + 1,
         tokens_in = tokens_in + excluded.tokens_in, tokens_out = tokens_out + excluded.tokens_out`
    ).bind(now().slice(0, 10), route, outcome, tokensIn, tokensOut).run();
  } catch {
    // Without the token columns (not added yet) the call is still counted.
    try {
      await env.DB.prepare(
        `INSERT INTO model_calls (day, route, outcome, calls) VALUES (?, ?, ?, 1)
         ON CONFLICT(day, route, outcome) DO UPDATE SET calls = calls + 1`
      ).bind(now().slice(0, 10), route, outcome).run();
    } catch {
      // A count that could not be written changes nothing for the reader.
    }
  }
}

/// The last fortnight of model calls, for whoever holds STATS_KEY.
async function statsPage(env: Env) {
  await ensureReadingColumn(env);
  const since = new Date(Date.now() - 14 * 86_400_000).toISOString().slice(0, 10);
  const rows = (await env.DB.prepare(
    'SELECT day, route, outcome, calls, tokens_in, tokens_out FROM model_calls WHERE day >= ? ORDER BY day DESC, route, outcome'
  ).bind(since).all<any>()).results;
  const days = [...new Set(rows.map((row) => String(row.day)))];
  const routes = [...new Set(rows.map((row) => `${row.route} ${row.outcome}`))].sort();
  const thousands = (value: number) => value >= 10_000 ? `${Math.round(value / 1000)}k` : value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(value);
  const cell = (day: string, column: string) => {
    const row = rows.find((item) => item.day === day && `${item.route} ${item.outcome}` === column);
    if (!row) return '';
    const tokens = Number(row.tokens_in ?? 0) + Number(row.tokens_out ?? 0);
    return tokens ? `${row.calls}<small> · ${thousands(Number(row.tokens_in))}+${thousands(Number(row.tokens_out))}</small>` : String(row.calls);
  };
  const esc = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Model calls</title>
<style>body{font:15px/1.4 system-ui,sans-serif;margin:16px;background:#fff;color:#111}
table{border-collapse:collapse}td,th{padding:4px 10px;border-bottom:1px solid #ddd;text-align:right}
th:first-child,td:first-child{text-align:left}.fail{color:#b00020}
@media (prefers-color-scheme:dark){body{background:#111;color:#eee}td,th{border-color:#333}.fail{color:#ff8a80}}</style>
<h1>Model calls, UTC days</h1>
<p>cerebras / groq / cloudflare-deep: the full model. cloudflare-fast: the quick one. own: readers' own keys.
After the colon, what the call was for: card (a reading kept for study), reading (a popup), examples
(sorting real sentences), language (naming an unknown source language).
"fail" means that route said no and the next one was tried. A cell is calls · tokens in+out.</p>
<div style="overflow-x:auto"><table><tr><th>Day</th>${routes.map((r) => `<th class="${r.endsWith('ok') ? '' : 'fail'}">${esc(r)}</th>`).join('')}</tr>
${days.map((day) => `<tr><td>${esc(day)}</td>${routes.map((r) => `<td>${cell(day, r)}</td>`).join('')}</tr>`).join('\n')}
</table></div>${days.length ? '' : '<p>No calls yet.</p>'}`;
}

function readingOf(row: any): { v: number; explain: string | null; context_translation: string | null } | null {
  try {
    const value = JSON.parse(row?.reading_json ?? 'null');
    return value && typeof value === 'object' ? value : null;
  } catch {
    return null;
  }
}
/// Names a capture carries when it has nothing better to say.
const PLACEHOLDER_TITLES = new Set(['web', 'video', 'unknown title']);

async function upsertSelection(env: Env, owner: string, input: any, enriched?: any) {
  const selected = clean(input.selected_text); const data = enriched ?? input; const word = clean(data.focus_word); const phrase = clean(data.focus_phrase);
  const incomingContext = clean(input.context);
  // A line that repeats the highlighted word tells the model nothing new. A
  // longer line is what disambiguates "made" (created, forced, presented,
  // etc.), and is also the prompt that practice must show beside the word.
  const usefulContext = incomingContext && termKey(incomingContext) !== termKey(selected)
    ? incomingContext
    : '';
  const selectedSense = senseKey(phrase, word, selected, usefulContext);
  // Only the columns the three tests below read. Matching has to happen in
  // JavaScript - the keys are normalised in ways SQL does not share - but
  // there is no reason to drag every card's synonyms, examples and variants
  // across the wire to decide whether one of them is this one. A library of a
  // few thousand words is a few thousand rows on every single capture.
  const rows = await env.DB.prepare(
    'SELECT id, client_key, focus_word, focus_phrase, selected_text, translation, context FROM selections WHERE owner_id = ?'
  ).bind(owner).all<any>();
  const clientKey = clean(input.client_key);
  const existing = rows.results.find((row) =>
    (clientKey && row.client_key === clientKey) ||
    senseKey(row.focus_phrase, row.focus_word, row.selected_text, row.context) === selectedSense ||
    // A card saved by an old extension contains no scene at all, so it cannot
    // represent a distinct sense yet. The next contextual capture repairs it
    // in place; cards that already have lines are never merged this way.
    (!hasUsefulContext(row.context, row.selected_text) &&
      focusKey(row.focus_phrase, row.focus_word, row.selected_text) === focusKey(phrase, word, selected)),
  );
  // Nothing usable came back from any provider. The card is still worth
  // keeping - the words were deliberately selected - but it is marked as owing
  // a translation, so the server can come back to it once the providers answer
  // again instead of leaving English text sitting where the meaning belongs.
  const pending = missingTranslation(data.translation, selected) ? 1 : 0;
  // Where the line was met. A card remembers the first place it was seen, so
  // meeting the same line again never rewrites its origin - but a card saved
  // before the browser knew how to read the episode has blanks, and those get
  // filled in. `Web` and `Unknown title` are placeholders, not titles, and
  // count as blank for the same reason.
  const season = clean(input.season) || null;
  const episode = clean(input.episode) || null;
  const incomingTitle = clean(input.media_title);
  const title = incomingTitle && !PLACEHOLDER_TITLES.has(incomingTitle.toLowerCase()) ? incomingTitle : null;
  if (existing) {
    const repairable = missingTranslation(existing.translation, existing.selected_text) && !pending;
    const contextChanged = Boolean(usefulContext && usefulContext !== clean(existing.context));
    if (repairable || contextChanged) {
      // Re-selecting an older one-word card with its subtitle line repairs
      // both its stored sense and the practice prompt. This is deliberately
      // not limited to a matching client key: an old capture made before the
      // browser supplied context must be repairable from the library itself.
      await env.DB.prepare('UPDATE selections SET archived = 0, created_at = ?, seen_count = seen_count + 1, translation = ?, focus_word = ?, focus_phrase = ?, focus_translation = ?, synonyms_json = ?, sense_note = ?, variants_json = ?, examples_json = ?, context = ?, media_title = COALESCE(NULLIF(NULLIF(NULLIF(NULLIF(media_title, \'\'), \'Web\'), \'Video\'), \'Unknown title\'), ?, media_title), season = COALESCE(season, ?), episode = COALESCE(episode, ?), needs_translation = ? WHERE id = ?')
        .bind(now(), clean(data.translation) || existing.translation, word || null, phrase || null, clean(data.focus_translation) || null, JSON.stringify(data.synonyms ?? []), clean(data.sense_note) || null, JSON.stringify(data.variants ?? []), JSON.stringify(data.examples ?? []), usefulContext || existing.context, title, season, episode, pending, existing.id).run();
    } else if (clean(input.client_key) && existing.client_key === clean(input.client_key) && selected && selected !== existing.selected_text) {
      // The same save, refined: a selection caught in two goes arrives under
      // the key of the first attempt, and the wider phrase is the one meant.
      await env.DB.prepare('UPDATE selections SET archived = 0, created_at = ?, selected_text = ?, translation = ?, focus_word = ?, focus_phrase = ?, focus_translation = ?, synonyms_json = ?, sense_note = ?, variants_json = ?, examples_json = ?, context = ?, media_title = COALESCE(NULLIF(NULLIF(NULLIF(NULLIF(media_title, \'\'), \'Web\'), \'Video\'), \'Unknown title\'), ?, media_title), season = COALESCE(season, ?), episode = COALESCE(episode, ?), needs_translation = ? WHERE id = ?')
        .bind(now(), selected, clean(data.translation) || existing.translation, word || null, phrase || null, clean(data.focus_translation) || null, JSON.stringify(data.synonyms ?? []), clean(data.sense_note) || null, JSON.stringify(data.variants ?? []), JSON.stringify(data.examples ?? []), usefulContext || existing.context, title, season, episode, pending, existing.id).run();
    } else {
      await env.DB.prepare('UPDATE selections SET archived = 0, created_at = ?, seen_count = seen_count + 1, media_title = COALESCE(NULLIF(NULLIF(NULLIF(NULLIF(media_title, \'\'), \'Web\'), \'Video\'), \'Unknown title\'), ?, media_title), season = COALESCE(season, ?), episode = COALESCE(episode, ?) WHERE id = ?').bind(now(), title, season, episode, existing.id).run();
    }
    // Marked so a caller that saved without asking - the browser extension's
    // instant capture - can offer to undo a card it created without offering
    // to delete one the library already had.
    const row = await env.DB.prepare('SELECT * FROM selections WHERE id = ?').bind(existing.id).first<any>();
    return { ...row, reused: true };
  }
  const id = uid();
  await env.DB.prepare(`INSERT INTO selections (id, owner_id, client_key, media_title, season, episode, timecode_ms, selected_text, translation, focus_word, focus_phrase, focus_translation, synonyms_json, sense_note, variants_json, examples_json, context, created_at, source_lang, needs_translation) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(id, owner, clean(input.client_key), incomingTitle || 'Unknown title', season, episode, input.timecode_ms ?? null, selected, clean(data.translation) || selected, word || null, phrase || null, clean(data.focus_translation) || null, JSON.stringify(data.synonyms ?? []), clean(data.sense_note) || null, JSON.stringify(data.variants ?? []), JSON.stringify(data.examples ?? []), usefulContext || null, now(), clean(data.source_lang) || null, pending).run();
  return env.DB.prepare('SELECT * FROM selections WHERE id = ?').bind(id).first();
}

/// Writes a finished reading over a card that already exists.
///
/// Used twice: by the slow second pass that follows every capture, and by the
/// repair run that goes back to cards saved while the providers were down.
async function applyReading(env: Env, row: any, data: any) {
  if (missingTranslation(data.translation, row.selected_text)) return false;
  // A second pass without a model would replace the model's reading the card
  // already has with the dictionary's. Only a card still owed a translation
  // takes the dictionary.
  if (data.model_answered === false && !row.needs_translation) return false;
  await env.DB.prepare(
    `UPDATE selections SET translation = ?, focus_word = ?, focus_phrase = ?, focus_translation = ?,
            synonyms_json = ?, sense_note = ?, variants_json = ?, examples_json = ?,
            source_lang = COALESCE(?, source_lang), needs_translation = 0
      WHERE id = ?`
  ).bind(
    clean(data.translation),
    clean(data.focus_word) || null,
    clean(data.focus_phrase) || null,
    clean(data.focus_translation) || null,
    JSON.stringify(data.synonyms ?? []),
    clean(data.sense_note) || null,
    JSON.stringify(data.variants ?? []),
    JSON.stringify(data.examples ?? []),
    clean(data.source_lang) || null,
    row.id,
  ).run();
  if (data.reading) {
    try {
      await env.DB.prepare('UPDATE selections SET reading_json = ? WHERE id = ?')
        .bind(JSON.stringify(data.reading), row.id).run();
    } catch {
      // Without the column the card is still a good card.
    }
  }
  return true;
}

/// The second look at a card that was just saved.
///
/// The browser is answered by the fast model so that a paused film does not
/// wait four seconds. The card, though, is read for weeks: this runs after the
/// reply has already gone out and quietly replaces it with the slower model's
/// reading, the dictionary's base form and its examples.
async function refineCapture(env: Env, id: string, language: string, allowDeep = true, brain: Brain = {}) {
  try {
    const row = await env.DB.prepare('SELECT * FROM selections WHERE id = ?').bind(id).first<any>();
    if (!row) return;
    const data = await enrich(env, clean(row.selected_text), String(row.context ?? ''), language, 'full', { deep: allowDeep, brain });
    // The reading is on the card before the sentences are looked for: if
    // this pass runs out of time, it is only the sentences that wait.
    if (await applyReading(env, row, data)) await fillLife(env, id, language, allowDeep);
  } catch {
    // The card the reader already has is fine. A failed second opinion is not
    // worth an error anybody sees, and the pending flag keeps whatever still
    // needs fixing on the repair list.
  }
}

/// Cards that never got a translation, tried again.
///
/// Every provider goes down sometimes, and a card saved in that minute used to
/// stay broken forever. Opening the library is the natural moment to retry: it
/// costs the reader nothing, because it happens after the answer has been sent
/// and only for a couple of cards at a time.
const REPAIR_BATCH = 3;

/// The column doubles as a count of how many times the retry has been tried,
/// so a card that no provider will ever manage - a whole Wikipedia paragraph
/// caught by a stray drag - stops costing a translation on every library load.
/// Re-selecting it in a player sets the flag back to one and starts again.
const REPAIR_TRIES = 8;

async function repairPending(env: Env, owner: string, language: string) {
  try {
    const rows = await env.DB.prepare(
      `SELECT * FROM selections WHERE owner_id = ? AND needs_translation BETWEEN 1 AND ?
        ORDER BY needs_translation ASC, created_at DESC LIMIT ?`
    ).bind(owner, REPAIR_TRIES, REPAIR_BATCH).all<any>();
    let repaired = 0;
    if (!rows.results.length) return 0;
    // The models the reader is entitled to, like any other reading: a repair
    // used to read with the full model whatever the plan or the day's count.
    const allow = await entitlementOf(env, owner);
    for (const row of rows.results) {
      const data = await enrich(env, clean(row.selected_text), String(row.context ?? ''), language, 'full',
        { deep: allow.deepAllowed, smart: allow.smartAllowed, brain: brainOf(allow) });
      if (await applyReading(env, row, data)) {
        repaired += 1;
      } else {
        await env.DB.prepare('UPDATE selections SET needs_translation = needs_translation + 1 WHERE id = ?').bind(row.id).run();
      }
    }
    return repaired;
  } catch {
    return 0;
  }
}

export default { async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
  const url = new URL(request.url); const path = url.pathname;
  // A workers.dev address used to appear in an old store description and in
  // some installed copies. It is the same Worker, but it must not be the
  // public identity shown during Google sign-in or in a browser's address bar.
  // Old installations continue to work through this canonical redirect.
  if (url.hostname.endsWith('.workers.dev')) {
    url.hostname = 'subtitlenotes.com';
    return Response.redirect(url.toString(), 301);
  }
  // www is a habit, not a second site: it answers so that nobody typing it
  // lands on an error, and then hands the reader the one real address.
  if (url.hostname.startsWith('www.')) {
    url.hostname = url.hostname.slice(4);
    return Response.redirect(url.toString(), 301);
  }
  try {
    if (path === '/health') return json({ status: 'ok' });
    if (path === '/desktop/latest') return json(DESKTOP_LATEST);
    if (path === '/android/latest') return json(ANDROID_LATEST);
    if (path === '/browser/latest') return json(BROWSER_LATEST);
    // Google Play asks for a page that explains how to delete the account and
    // is reachable without installing anything, so it is served here rather
    // than depending on a separate site staying up.
    if (path === '/delete-account') return new Response(DELETE_ACCOUNT_PAGE, { headers: { ...cors, 'Content-Type': 'text/html; charset=utf-8' } });
    if (path === '/delete-data') return new Response(DELETE_DATA_PAGE, { headers: { ...cors, 'Content-Type': 'text/html; charset=utf-8' } });
    if (path === '/' || path === '/index.html') {
      return new Response(
        homePage(linkLanguage(url, request), {
          browser: BROWSER_LATEST.url,
          android: ANDROID_LATEST.url,
          desktop: DESKTOP_LATEST.url,
        }),
        { headers: { ...cors, 'Content-Type': 'text/html; charset=utf-8', Vary: 'Accept-Language' } },
      );
    }
    // The address is never stored: the counter's key is an HMAC of it, which
    // is enough to count with and useless for anything else.
    if (path === '/v1/demo/reading' && request.method === 'POST') {
      const input: any = await request.json().catch(() => ({}));
      const text = clean(input.text).replace(/\s+/g, ' ').slice(0, 80);
      const around = clean(input.context).replace(/\s+/g, ' ').slice(0, 200);
      const language = HOME_LANGUAGES.includes(clean(input.language)) ? clean(input.language) : 'en';
      // The page knows what language its sample lines are in; a pasted line
      // is 'auto'. Telling the model is what keeps "assiette" French.
      const source = LANGUAGE_NAMES[clean(input.source)] ? clean(input.source) : 'auto';
      if (!text || !around.toLowerCase().includes(text.toLowerCase())) return json({ code: 'demo_bad_input' }, 400);
      const visitor = 'demo:' + (await sign(request.headers.get('cf-connecting-ip') || 'unknown', env.TOKEN_SECRET)).slice(0, 22);
      const [mine, everyone] = await Promise.all([usageOf(env, visitor), usageOf(env, 'demo:all')]);
      if (mine.smart >= DEMO_PER_VISITOR || everyone.smart >= DEMO_PER_DAY) return json({ code: 'demo_limit' }, 429);
      // The dictionary column is a dictionary: Google, or MyMemory when Google
      // is rate-limiting this Worker. Never the model fallback - that one
      // answers in prose, which is not what the column is there to show.
      const dictionaryOf = async () => {
        const google = await googleTranslation(text, false, language, source, true);
        if (google?.text) return google.text;
        // MyMemory's own language guess answers with warnings in capitals.
        if (source !== 'auto' && source !== language) {
          const memory = await memoryTranslation(text, language, source);
          if (memory && !/MYMEMORY|PLEASE SELECT|INVALID/i.test(memory)) return memory;
        }
        // Both are often refused from Cloudflare's shared addresses. Then the
        // model stands in - told to be a dictionary: word for word, no context.
        try {
          const reply = await runCloudflare(env, 'cloudflare-demo', SMART_MODEL_FAST, {
            messages: [
              { role: 'system', content: `You are a bilingual dictionary. Give the literal, word-for-word ${languageName(language)} translation of the ${sourceName(source)} text, exactly as a dictionary would, ignoring any idiomatic meaning. Reply with the translation only, no quotes, no explanation.` },
              { role: 'user', content: text },
            ],
            max_tokens: 60,
            temperature: 0,
          });
          const literal = usefulFallback(smartText(reply), language).split('\n')[0];
          if (!CYRILLIC_LANGUAGES.has(language) && /\p{Script=Cyrillic}/u.test(literal)) return '';
          return literal.length <= 80 ? literal : '';
        } catch {
          return '';
        }
      };
      const [dictionary, smart] = await Promise.all([
        dictionaryOf().catch(() => ''),
        smartReading(env, text, around, SMART_MODEL_FAST, language, source),
      ]);
      await Promise.all([countUse(env, visitor, 'smart', false), countUse(env, 'demo:all', 'smart', false)]);
      return json({
        dictionary: dictionary || '',
        term: smart?.term || '',
        line: smart?.line || '',
        synonyms: smart?.synonyms || [],
        note: smart?.note || null,
        left: Math.max(0, DEMO_PER_VISITOR - mine.smart - 1),
      });
    }
    if (path === '/pro') {
      return new Response(proPage(linkLanguage(url, request), {
        done: url.searchParams.has('done'),
        cancelled: url.searchParams.has('cancelled'),
        smartPerDay: FREE_SMART_PER_DAY,
      }), { headers: { ...cors, 'Content-Type': 'text/html; charset=utf-8' } });
    }
    // The guides: public, in fourteen languages, each naming its own address.
    if (path === '/guides' || path.startsWith('/guides/')) {
      const asked = clean(url.searchParams.get('lang')).toLowerCase();
      const lang = GUIDE_LANGUAGES.includes(asked) ? asked : (GUIDE_LANGUAGES.includes(linkLanguage(url, request)) ? linkLanguage(url, request) : 'en');
      const shell = { style: PAGE_STYLE, header: LEGAL_HEADER, footer: LEGAL_FOOTER, favicon: brandFavicon };
      const slug = path.slice('/guides/'.length).replace(/\/+$/, '');
      const html = path === '/guides' || !slug ? guidesIndexPage(lang, shell) : guidePage(slug, lang, shell);
      if (!html) return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', Vary: 'Accept-Language', 'Cache-Control': 'public, max-age=3600' } });
    }
    if (path === '/robots.txt') {
      return new Response(ROBOTS_TXT, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=86400' } });
    }
    if (path === '/sitemap.xml') {
      return new Response(SITEMAP_XML, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=86400' } });
    }
    if (path === '/privacy') return new Response(PRIVACY_PAGE, { headers: { ...cors, 'Content-Type': 'text/html; charset=utf-8' } });
    if (path === '/stats') {
      const given = url.searchParams.get('key') ?? '';
      if (!env.STATS_KEY || !sameSecret(given, env.STATS_KEY)) return new Response('Not found', { status: 404 });
      // The same counts as data, for scripts that measure what a run cost.
      if (url.searchParams.get('format') === 'json') {
        await ensureReadingColumn(env);
        const rows = (await env.DB.prepare(
          'SELECT day, route, outcome, calls, tokens_in, tokens_out FROM model_calls ORDER BY day DESC, route, outcome LIMIT 2000'
        ).all<any>()).results;
        return new Response(JSON.stringify(rows), {
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
        });
      }
      return new Response(await statsPage(env), {
        headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
      });
    }
    if (path === '/terms') return new Response(TERMS_PAGE, { headers: { ...cors, 'Content-Type': 'text/html; charset=utf-8' } });
    // Opened by the browser extension and by the Windows program, and by a
    // phone camera pointed at the code they show.
    if (path === '/link') {
      const code = clean(url.searchParams.get('code')).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      return new Response(linkPage(code, linkLanguage(url, request)), { headers: { ...cors, 'Content-Type': 'text/html; charset=utf-8' } });
    }
    // `/library` is kept for people who bookmarked it during development;
    // `/web-library` avoids a legacy route name that was already claimed by
    // an older worker deployment on this account.
    if (path === '/library' || path === '/web-library') {
      return new Response(libraryPage(linkLanguage(url, request), CLIENT_ID), {
        headers: { ...cors, 'Content-Type': 'text/html; charset=utf-8' },
      });
    }
    if (path === '/v1/auth/google-access' && request.method === 'POST') {
      const body: any = await request.json();
      const user = await googleAccountFromAccess(env, clean(body.access_token));
      const session = await openDevice(env, user, clean(body.device_name) || `Web library (${deviceName(request, 'browser')})`, body.replace_oldest === true);
      return json({ token: session, user });
    }
    if (path === '/v1/auth/google' && request.method === 'POST') { const body: any = await request.json(); const user = await googleAccount(env, clean(body.id_token)); const session = await openDevice(env, user, clean(body.device_name) || deviceName(request, 'Device'), body.replace_oldest === true); return json({ token: session, user }); }
    // Approving from the sign-in page rather than from the phone. The pairing
    // code is what proves the request came from the device that is waiting:
    // it was issued seconds ago, expires in ten minutes, and is used once.
    if (path === '/v1/pairings/approve-google' && request.method === 'POST') {
      const body: any = await request.json();
      const row = await env.DB.prepare('SELECT * FROM device_pairings WHERE code = ?').bind(clean(body.code).toUpperCase()).first<any>();
      if (!row || row.expires_at < Date.now() || row.user_id) throw new Error('That code has expired - ask the device for a new one');
      const account = body.access_token
        ? await googleAccountFromAccess(env, clean(body.access_token))
        : await googleAccount(env, clean(body.id_token));
      await env.DB.prepare('UPDATE device_pairings SET user_id = ?, token = ? WHERE id = ?').bind(account.id, await openDevice(env, account, row.device_name, body.replace_oldest === true), row.id).run();
      return json({ status: 'approved', device_name: row.device_name, email: account.email });
    }
    if (path === '/v1/pairings/start' && request.method === 'POST') { const body: any = await request.json(); const code = Array.from(crypto.getRandomValues(new Uint8Array(8))).map(value => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[value % 32]).join(''); const secret = b64(crypto.getRandomValues(new Uint8Array(24))); const hash = await sign(secret, env.TOKEN_SECRET); const id = uid(); await env.DB.prepare('INSERT INTO device_pairings (id, code, request_hash, device_name, expires_at) VALUES (?, ?, ?, ?, ?)').bind(id, code, hash, clean(body.device_name) || 'New device', Date.now() + 600000).run(); return json({ pairing_id: id, code, request_secret: secret, expires_at: new Date(Date.now() + 600000).toISOString() }, 201); }
    if (path === '/v1/pairings/poll' && request.method === 'POST') { const body: any = await request.json(); const row = await env.DB.prepare('SELECT * FROM device_pairings WHERE id = ?').bind(clean(body.pairing_id)).first<any>(); if (!row || row.expires_at < Date.now() || row.request_hash !== await sign(clean(body.request_secret), env.TOKEN_SECRET)) throw new Error('Pairing code expired'); if (!row.user_id) return json({ status: 'waiting' }); await env.DB.prepare('DELETE FROM device_pairings WHERE id = ?').bind(row.id).run(); const user = await env.DB.prepare('SELECT email FROM users WHERE id = ?').bind(row.user_id).first<any>(); return json({ status: 'connected', token: row.token, user: { email: user?.email ?? '' } }); }
    /// Stripe's own signed message, and the only thing in this service that
    /// may move an account to paid. It arrives without a session, so it is
    /// answered here, before anything asks for one.
    ///
    /// A body that does not verify gets 400 and changes nothing. A body that
    /// does gets 200 even if it means nothing to us: an unknown event is not
    /// an error, and refusing it only makes Stripe redeliver it forever.
    if (path === '/v1/billing/hook' && request.method === 'POST') {
      const body = await request.text();
      if (!await verify(env, body, request.headers.get('stripe-signature'))) {
        return json({ detail: 'Bad signature' }, 400);
      }
      await applyEvent(env, JSON.parse(body));
      return json({ received: true });
    }

    const user = await userFrom(request, env);
    await ensureReadingColumn(env);

    // Anki imports plain tab-separated text: front, back, then the line the
    // word came from. Tabs and newlines inside a field would split it into the
    // wrong columns, so they are flattened out.
    if (path === '/v1/export/anki' && request.method === 'GET') {
      const rows = await env.DB.prepare('SELECT * FROM selections WHERE owner_id = ? ORDER BY created_at DESC').bind(user.id).all<any>();
      const field = (value: unknown) => String(value ?? '').replace(/[\t\r\n]+/g, ' ').trim();
      const lines = rows.results.map((row) => {
        const front = field(row.focus_phrase || row.focus_word || row.selected_text);
        const synonyms = JSON.parse(row.synonyms_json ?? '[]');
        const back = [field(phraseMeaning(row) || row.translation), synonyms.length ? `(${synonyms.map(field).join(', ')})` : '']
          .filter(Boolean)
          .join(' ');
        return [front, back, field(row.context || row.selected_text), field(row.media_title)].join('\t');
      });
      return new Response(`#separator:tab\n#html:false\n${lines.join('\n')}\n`, {
        headers: { ...cors, 'content-type': 'text/tab-separated-values; charset=utf-8', 'content-disposition': 'attachment; filename="subtitle-notes.txt"' },
      });
    }

    // ---- revision ----------------------------------------------------------
    // Cards that have never been reviewed come first, oldest save first; after
    // that, whatever is overdue by the longest. Twenty is about five minutes of
    // work, which is the most anyone does in one sitting.
    if (path === '/v1/review' && request.method === 'GET') {
      const rows = await env.DB.prepare(
        `SELECT s.*, r.step AS review_step, r.due_at AS review_due
           FROM selections s LEFT JOIN reviews r ON r.selection_id = s.id
          WHERE s.owner_id = ? AND s.archived = 0
            AND (r.due_at IS NULL OR r.due_at <= ?)
          ORDER BY (r.due_at IS NULL) DESC, r.due_at ASC, s.created_at ASC
          LIMIT 20`
      ).bind(user.id, now()).all<any>();
      // Practising a card that never got its translation is practising
      // nothing, so this is the other good moment to go back to them.
      ctx.waitUntil(repairPending(env, user.id, user.language || 'ru'));
      // Each card with the real sentences in its sense: practice shows the
      // expression in one of them instead of the scene, so remembering it is
      // tested in a sentence never seen before. Sentences somebody already
      // sorted are picked up here for free; a new sorting is never started
      // from practice - that is the save's and the card's job.
      const language = user.language || 'ru';
      return json(await Promise.all(rows.results.map(async (row) => {
        const step = await lifeStep(env, row, language, false);
        const life = shownLife((step.reading as LifeState | null)?.life);
        return { ...(await card(row)), review_step: Number(row.review_step ?? 0), practice: life?.same ?? [] };
      })));
    }

    const review = path.match(/^\/v1\/selections\/([^/]+)\/review$/);
    if (review && request.method === 'POST') {
      const body: any = await request.json();
      const row = await env.DB.prepare('SELECT id FROM selections WHERE id = ? AND owner_id = ?').bind(review[1], user.id).first();
      if (!row) throw new Error('Selection not found');
      const previous = await env.DB.prepare('SELECT step FROM reviews WHERE selection_id = ?').bind(review[1]).first<any>();
      const step = Number(previous?.step ?? 0);
      const result = clean(body.result);
      // Forgetting sends a word back to the beginning of the ladder rather than
      // out of the rotation; an easy one skips a rung.
      const next = result === 'again' ? 0 : result === 'easy' ? step + 2 : step + 1;
      const days = REVIEW_LADDER[Math.min(next, REVIEW_LADDER.length - 1)];
      const due = new Date(Date.now() + days * 86400000).toISOString();
      await env.DB.prepare(
        `INSERT INTO reviews (selection_id, owner_id, step, due_at, last_result, reviewed_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(selection_id) DO UPDATE SET step = excluded.step, due_at = excluded.due_at,
           last_result = excluded.last_result, reviewed_at = excluded.reviewed_at`
      ).bind(review[1], user.id, next, due, result || 'good', now()).run();
      return json({ step: next, due_at: due });
    }

    // ---- profile -----------------------------------------------------------
    if (path === '/v1/me' && request.method === 'GET') return json({ ...(await profile(env, user.id)), ...(await deviceUse(env, user.id)) });

    // A neutral date screen is the source of the age-appropriate experience.
    // The Worker receives the date only to derive the 13th-birthday threshold,
    // then persists that threshold rather than the birth date itself.
    if (path === '/v1/me/age-gate' && request.method === 'POST') {
      const body: any = await request.json();
      const unlockAt = socialUnlockDate(clean(body.birth_date));
      const childMode = unlockAt > utcDay();
      if (childMode && body.guardian_acknowledged !== true) {
        throw new Error('A parent or guardian must confirm the child learning mode');
      }
      await env.DB.prepare(
        `UPDATE users
            SET social_unlock_at = ?, age_gate_completed_at = ?,
                guardian_acknowledged_at = ?
          WHERE id = ?`
      ).bind(
        unlockAt,
        now(),
        childMode ? now() : null,
        user.id,
      ).run();
      return json(await profile(env, user.id));
    }
    // Deleting the account takes everything with it: the saved words, the
    // likes given and received, both directions of every friendship, and the
    // paired computers. Nothing is kept for later, because a deletion that
    // leaves a copy behind is not a deletion.
    /// The key a person brought with them.
    ///
    /// Set on the account it works everywhere, because every client asks this
    /// same server. Set with `scope=device` it belongs to the machine that is
    /// asking and wins there only - which is what makes "a different key on
    /// the work laptop" possible without two accounts.
    ///
    /// The key is sealed before it is stored and is never returned by
    /// anything, including this endpoint. What comes back is the provider and
    /// four characters.
    if (path === '/v1/ai-key' && request.method === 'PUT') {
      const input: any = await request.json();
      const provider = String(input.provider ?? '').toLowerCase();
      const key = String(input.key ?? '').trim();
      if (!(AI_PROVIDERS as readonly string[]).includes(provider)) throw new Error('Unknown provider');
      // Long enough to be a key and short enough not to be a paste of a file.
      if (key.length < 16 || key.length > 400) throw new Error('That does not look like a key');
      if (await keyRejected(provider, key)) throw new Error('The provider did not accept this key');
      const sealed = await seal(env, key);
      const hint = hintOf(key);
      if (input.scope === 'device') {
        const device = String(input.device_id ?? '');
        if (!device) throw new Error('No device');
        await env.DB.prepare(
          'UPDATE device_pairings SET ai_provider = ?, ai_key_enc = ?, ai_hint = ? WHERE id = ? AND user_id = ?'
        ).bind(provider, sealed, hint, device, user.id).run();
      } else {
        await env.DB.prepare(
          'UPDATE users SET ai_provider = ?, ai_key_enc = ?, ai_hint = ? WHERE id = ?'
        ).bind(provider, sealed, hint, user.id).run();
      }
      return json({ provider, hint });
    }

    if (path === '/v1/ai-key' && request.method === 'DELETE') {
      const device = url.searchParams.get('device_id');
      if (device) {
        await env.DB.prepare(
          'UPDATE device_pairings SET ai_provider = NULL, ai_key_enc = NULL, ai_hint = NULL WHERE id = ? AND user_id = ?'
        ).bind(device, user.id).run();
      } else {
        await env.DB.prepare(
          'UPDATE users SET ai_provider = NULL, ai_key_enc = NULL, ai_hint = NULL WHERE id = ?'
        ).bind(user.id).run();
      }
      return new Response(null, { status: 204, headers: cors });
    }

    /// What has been spent today, for the one thin line a client draws about
    /// it. Deliberately its own endpoint: a client that only wants the number
    /// should not have to fetch the whole profile for it.
    /// Where to send somebody who wants to pay. The URL is made by Stripe
    /// for this account and this price; nothing about the amount or the plan
    /// is decided in the browser.
    if (path === '/v1/billing/checkout' && request.method === 'POST') {
      // An account that is already paying is sent to manage what it has, not
      // to buy a second one. The page knows this too, but the page is not what
      // decides it: a client that asks the wrong question gets the right
      // answer anyway.
      const held = await env.DB.prepare('SELECT plan, plan_until, billing_ref FROM users WHERE id = ?')
        .bind(user.id).first<any>();
      if (paid(held || {}) && held?.billing_ref) {
        return json({ url: await portalUrl(env, String(held.billing_ref), url.origin), managing: true });
      }
      const input: any = await request.json().catch(() => ({}));
      const period = input.period === 'monthly' ? 'monthly' : 'yearly';
      return json({ url: await checkoutUrl(env, user.id, user.email, period, url.origin) });
    }

    /// Changing or cancelling happens on Stripe's own pages. Card details
    /// should never pass through a screen of ours.
    if (path === '/v1/billing/portal' && request.method === 'POST') {
      const row = await env.DB.prepare('SELECT billing_ref FROM users WHERE id = ?')
        .bind(user.id).first<any>();
      if (!row?.billing_ref) throw new Error('Nothing to manage yet');
      return json({ url: await portalUrl(env, String(row.billing_ref), url.origin) });
    }

    // A purchase made inside the Android app. Google is asked what the token
    // is; the phone's word for it is never enough.
    if (path === '/v1/billing/play' && request.method === 'POST') {
      const input: any = await request.json();
      const { until } = await confirmPlay(env, user.id, String(input.purchase_token ?? ''));
      return json({ plan: 'pro', plan_until: until });
    }

    if (path === '/v1/usage' && request.method === 'GET') {
      const spent = await usageOf(env, user.id);
      const allowance = await entitlementOf(env, user.id);
      return json({
        plan: allowance.plan,
        smart: spent.smart,
        deep: spent.deep,
        left: allowance.left,
        smart_per_day: FREE_SMART_PER_DAY,
        deep_per_day: FREE_DEEP_PER_DAY,
        own_key: allowance.ownKey ? allowance.ownKey.provider : null,
      });
    }

    if (path === '/v1/me' && request.method === 'DELETE') {
      await env.DB.batch([
        env.DB.prepare('DELETE FROM selection_likes WHERE user_id = ?').bind(user.id),
        env.DB.prepare('DELETE FROM selection_likes WHERE selection_id IN (SELECT id FROM selections WHERE owner_id = ?)').bind(user.id),
        env.DB.prepare('DELETE FROM friendships WHERE follower_id = ? OR friend_id = ?').bind(user.id, user.id),
        env.DB.prepare('DELETE FROM user_blocks WHERE blocker_id = ? OR blocked_id = ?').bind(user.id, user.id),
        env.DB.prepare('DELETE FROM safety_reports WHERE reporter_id = ? OR target_user_id = ?').bind(user.id, user.id),
        env.DB.prepare('DELETE FROM device_pairings WHERE user_id = ?').bind(user.id),
      env.DB.prepare('DELETE FROM devices WHERE user_id = ?').bind(user.id),
        env.DB.prepare('DELETE FROM selections WHERE owner_id = ?').bind(user.id),
        env.DB.prepare('DELETE FROM users WHERE id = ?').bind(user.id),
      ]);
      return new Response(null, { status: 204, headers: cors });
    }
    if (path === '/v1/me' && request.method === 'PATCH') {
      const body: any = await request.json();
      const updates: string[] = [];
      const values: unknown[] = [];
      if (body.nickname !== undefined) {
        requireSocialAccess(user);
        const nickname = clean(body.nickname);
        const problem = nicknameProblem(nickname);
        if (problem) throw new Error(problem);
        const taken = await env.DB.prepare('SELECT id FROM users WHERE lower(nickname) = ? AND id != ?').bind(nickname.toLowerCase(), user.id).first();
        if (taken) throw new Error('That nickname is already taken');
        updates.push('nickname = ?'); values.push(nickname);
      }
      if (body.share_feed !== undefined) {
        if (body.share_feed) {
          requireSocialAccess(user);
          const accepted = await env.DB.prepare(
            'SELECT ugc_terms_accepted_at FROM users WHERE id = ?'
          ).bind(user.id).first<any>();
          if (!accepted?.ugc_terms_accepted_at && body.accept_ugc_terms !== true) {
            throw new Error('Accept the community rules before sharing words');
          }
          if (!accepted?.ugc_terms_accepted_at && body.accept_ugc_terms === true) {
            updates.push('ugc_terms_accepted_at = ?'); values.push(now());
          }
        }
        updates.push('share_feed = ?'); values.push(body.share_feed ? 1 : 0);
      }
      // Changing it only affects cards saved from now on: rewriting a library
      // into another language is a different, deliberate act.
      if (body.language !== undefined) {
        const code = clean(body.language).toLowerCase();
        if (!LANGUAGE_NAMES[code]) throw new Error('That language is not supported yet');
        updates.push('language = ?'); values.push(code);
      }
      if (updates.length) await env.DB.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).bind(...values, user.id).run();
      return json(await profile(env, user.id));
    }

    // ---- people ------------------------------------------------------------
    // These checks live at the API boundary so a child account cannot reach
    // social content from the extension, website or a modified phone client.
    if (
      path === '/v1/users/search' || path === '/v1/friends' || path === '/v1/blocks' ||
      path === '/v1/feed' || path === '/v1/reports' ||
      /^\/v1\/friends\/[^/]+$/.test(path) || /^\/v1\/users\/[^/]+\/block$/.test(path) ||
      /^\/v1\/selections\/[^/]+\/like$/.test(path)
    ) requireSocialAccess(user);
    if (path === '/v1/users/search' && request.method === 'GET') {
      const query = clean(url.searchParams.get('q')).toLowerCase();
      if (query.length < 2) return json([]);
      // Nickname only. Searching by e-mail would let anyone confirm which
      // addresses have an account here.
      const rows = await env.DB.prepare(
        `SELECT u.id, u.nickname, u.display_name,
                (SELECT COUNT(*) FROM friendships f WHERE f.follower_id = ? AND f.friend_id = u.id) AS following,
                (SELECT COUNT(*) FROM selections s WHERE s.owner_id = u.id) AS word_count
           FROM users u
          WHERE u.id != ? AND u.nickname IS NOT NULL AND lower(u.nickname) LIKE ?
            AND NOT EXISTS (
              SELECT 1 FROM user_blocks b
               WHERE (b.blocker_id = ? AND b.blocked_id = u.id)
                  OR (b.blocker_id = u.id AND b.blocked_id = ?)
            )
          ORDER BY (lower(u.nickname) = ?) DESC, length(u.nickname) LIMIT 25`
      ).bind(user.id, user.id, `%${query}%`, user.id, user.id, query).all<any>();
      return json(rows.results.map(person));
    }

    if (path === '/v1/friends' && request.method === 'GET') {
      const rows = await env.DB.prepare(
        `SELECT u.id, u.nickname, u.display_name, 1 AS following,
                (SELECT COUNT(*) FROM selections s WHERE s.owner_id = u.id) AS word_count
           FROM friendships f JOIN users u ON u.id = f.friend_id
          WHERE f.follower_id = ?
            AND NOT EXISTS (
              SELECT 1 FROM user_blocks b
               WHERE (b.blocker_id = ? AND b.blocked_id = u.id)
                  OR (b.blocker_id = u.id AND b.blocked_id = ?)
            )
          ORDER BY f.created_at DESC`
      ).bind(user.id, user.id, user.id).all<any>();
      return json(rows.results.map(person));
    }

    // A block is deliberately reversible. This private list is the only place
    // a blocked person is returned to the blocker; blocks remain invisible in
    // normal search, friends and the shared feed.
    if (path === '/v1/blocks' && request.method === 'GET') {
      const rows = await env.DB.prepare(
        `SELECT u.id, u.nickname, u.display_name, 0 AS following,
                (SELECT COUNT(*) FROM selections s WHERE s.owner_id = u.id) AS word_count
           FROM user_blocks b JOIN users u ON u.id = b.blocked_id
          WHERE b.blocker_id = ?
          ORDER BY b.created_at DESC`
      ).bind(user.id).all<any>();
      return json(rows.results.map(person));
    }

    const friendMatch = path.match(/^\/v1\/friends\/([^/]+)$/);
    if (friendMatch && (request.method === 'POST' || request.method === 'DELETE')) {
      const otherId = friendMatch[1];
      if (otherId === user.id) throw new Error('You are already yourself');
      const other = await env.DB.prepare('SELECT id FROM users WHERE id = ?').bind(otherId).first();
      if (!other) throw new Error('That person no longer has an account');
      if (request.method === 'POST') {
        const blocked = await env.DB.prepare(
          'SELECT 1 FROM user_blocks WHERE (blocker_id = ? AND blocked_id = ?) OR (blocker_id = ? AND blocked_id = ?)'
        ).bind(user.id, otherId, otherId, user.id).first();
        if (blocked) throw new Error('This person is unavailable');
        await env.DB.prepare('INSERT OR IGNORE INTO friendships (follower_id, friend_id, created_at) VALUES (?, ?, ?)').bind(user.id, otherId, now()).run();
      } else {
        await env.DB.prepare('DELETE FROM friendships WHERE follower_id = ? AND friend_id = ?').bind(user.id, otherId).run();
      }
      return json({ status: request.method === 'POST' ? 'added' : 'removed' });
    }

    const blockMatch = path.match(/^\/v1\/users\/([^/]+)\/block$/);
    if (blockMatch && (request.method === 'POST' || request.method === 'DELETE')) {
      const otherId = blockMatch[1];
      if (otherId === user.id) throw new Error('You cannot block yourself');
      const other = await env.DB.prepare('SELECT id FROM users WHERE id = ?').bind(otherId).first();
      if (!other) throw new Error('That person no longer has an account');
      if (request.method === 'POST') {
        await env.DB.batch([
          env.DB.prepare('INSERT OR IGNORE INTO user_blocks (blocker_id, blocked_id, created_at) VALUES (?, ?, ?)').bind(user.id, otherId, now()),
          env.DB.prepare('DELETE FROM friendships WHERE (follower_id = ? AND friend_id = ?) OR (follower_id = ? AND friend_id = ?)').bind(user.id, otherId, otherId, user.id),
        ]);
      } else {
        await env.DB.prepare('DELETE FROM user_blocks WHERE blocker_id = ? AND blocked_id = ?').bind(user.id, otherId).run();
      }
      return json({ status: request.method === 'POST' ? 'blocked' : 'unblocked' });
    }

    if (path === '/v1/reports' && request.method === 'POST') {
      const body: any = await request.json();
      const reason = clean(body.reason).toLowerCase();
      if (!['spam', 'harassment', 'explicit', 'violence', 'other'].includes(reason)) {
        throw new Error('Choose a report reason');
      }
      let targetUserId = clean(body.user_id);
      const selectionId = clean(body.selection_id) || null;
      if (selectionId) {
        const selection = await env.DB.prepare('SELECT owner_id FROM selections WHERE id = ?').bind(selectionId).first<any>();
        if (!selection) throw new Error('That word is no longer available');
        targetUserId = String(selection.owner_id);
      }
      if (!targetUserId || targetUserId === user.id) throw new Error('That report is not available');
      const target = await env.DB.prepare('SELECT id FROM users WHERE id = ?').bind(targetUserId).first();
      if (!target) throw new Error('That person no longer has an account');
      await env.DB.prepare(
        'INSERT INTO safety_reports (id, reporter_id, target_user_id, selection_id, reason, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      ).bind(uid(), user.id, targetUserId, selectionId, reason, now()).run();
      return json({ status: 'reported' }, 201);
    }

    // ---- feed --------------------------------------------------------------
    if (path === '/v1/feed' && request.method === 'GET') {
      const rows = await env.DB.prepare(
        `SELECT s.id, s.media_title, s.season, s.episode, s.timecode_ms, s.selected_text,
                s.translation, s.focus_word, s.focus_phrase, s.focus_translation, s.created_at,
                u.id AS author_id, u.nickname AS author_nickname, u.display_name AS author_name,
                (SELECT COUNT(*) FROM selection_likes l WHERE l.selection_id = s.id) AS like_count,
                (SELECT COUNT(*) FROM selection_likes l WHERE l.selection_id = s.id AND l.user_id = ?) AS liked
           FROM selections s
           JOIN users u ON u.id = s.owner_id
          WHERE u.share_feed = 1
            AND NOT EXISTS (
              SELECT 1 FROM user_blocks b
               WHERE (b.blocker_id = ? AND b.blocked_id = s.owner_id)
                  OR (b.blocker_id = s.owner_id AND b.blocked_id = ?)
            )
            AND (s.owner_id = ? OR s.owner_id IN (SELECT friend_id FROM friendships WHERE follower_id = ?))
          ORDER BY s.created_at DESC LIMIT 60`
      ).bind(user.id, user.id, user.id, user.id, user.id).all<any>();
      return json(rows.results.map((row: any) => ({
        ...row,
        like_count: Number(row.like_count ?? 0),
        liked: Number(row.liked ?? 0) > 0,
        mine: row.author_id === user.id,
      })));
    }

    const likeMatch = path.match(/^\/v1\/selections\/([^/]+)\/like$/);
    if (likeMatch && (request.method === 'POST' || request.method === 'DELETE')) {
      const id = likeMatch[1];
      // Only things the reader can actually see may be liked.
      const visible = await env.DB.prepare(
        `SELECT s.id FROM selections s JOIN users u ON u.id = s.owner_id
          WHERE s.id = ? AND u.share_feed = 1
            AND NOT EXISTS (
              SELECT 1 FROM user_blocks b
               WHERE (b.blocker_id = ? AND b.blocked_id = s.owner_id)
                  OR (b.blocker_id = s.owner_id AND b.blocked_id = ?)
            )
            AND (s.owner_id = ? OR s.owner_id IN (SELECT friend_id FROM friendships WHERE follower_id = ?))`
      ).bind(id, user.id, user.id, user.id, user.id).first();
      if (!visible) throw new Error('That word is not in your feed');
      if (request.method === 'POST') {
        await env.DB.prepare('INSERT OR IGNORE INTO selection_likes (selection_id, user_id, created_at) VALUES (?, ?, ?)').bind(id, user.id, now()).run();
      } else {
        await env.DB.prepare('DELETE FROM selection_likes WHERE selection_id = ? AND user_id = ?').bind(id, user.id).run();
      }
      const count = await env.DB.prepare('SELECT COUNT(*) AS total FROM selection_likes WHERE selection_id = ?').bind(id).first<any>();
      return json({ like_count: Number(count?.total ?? 0), liked: request.method === 'POST' });
    }
    if (path === '/v1/pairings/approve' && request.method === 'POST') { const body: any = await request.json(); const row = await env.DB.prepare('SELECT * FROM device_pairings WHERE code = ?').bind(clean(body.code).toUpperCase()).first<any>(); if (!row || row.expires_at < Date.now() || row.user_id) throw new Error('Pairing code expired'); await env.DB.prepare('UPDATE device_pairings SET user_id = ?, token = ? WHERE id = ?').bind(user.id, await openDevice(env, user, row.device_name, body.replace_oldest === true), row.id).run(); return json({ status: 'approved', device_name: row.device_name }); }
    // The devices this account is signed in on, the one asking marked, so a
    // person can free a place without guessing which row is the phone in hand.
    if (path === '/v1/devices' && request.method === 'GET') {
      const rows = (await env.DB.prepare('SELECT id, name, created_at, last_seen_at FROM devices WHERE user_id = ? AND revoked_at IS NULL ORDER BY last_seen_at DESC').bind(user.id).all<any>()).results ?? [];
      return json({ ...(await deviceUse(env, user.id)), devices: rows.map((row: any) => ({ ...row, current: row.id === user.device_id })) });
    }
    // Signing out gives the place back; without this, signing out and in
    // again on the same phone would use up a free account's two.
    if (path === '/v1/devices/leave' && request.method === 'POST') {
      await closeDevice(env, user.device_id, user.id).run();
      return json({ status: 'left' });
    }
    if (path.startsWith('/v1/devices/') && request.method === 'DELETE') {
      const id = decodeURIComponent(path.slice('/v1/devices/'.length));
      await closeDevice(env, id, user.id).run();
      return json({ status: 'removed' });
    }
    if (path === '/v1/selections' && request.method === 'GET') {
      const archived = url.searchParams.get('archived') === 'true' ? 1 : 0;
      const rows = await env.DB.prepare('SELECT * FROM selections WHERE owner_id = ? AND archived = ? ORDER BY created_at DESC LIMIT 100').bind(user.id, archived).all<any>();
      // Opening the library retries whatever is still owed a translation. It
      // runs after this reply has gone, so the list is no slower for it.
      ctx.waitUntil(repairPending(env, user.id, user.language || 'ru'));
      return json(await Promise.all(rows.results.map(card)));
    }
    if (path === '/v1/selections' && request.method === 'POST') { const input: any = await request.json(); const row = await upsertSelection(env, user.id, input); return json(await detail(row), 201); }
    // Saving is also what the browser waits on to show the meaning, so it
    // answers with the fast model and then improves itself. Waiting for the
    // slow one here is what made a capture feel like it had hung.
    if (path === '/v1/captures' && request.method === 'POST') {
      const input: any = await request.json();
      const language = user.language || 'ru';
      const allow = await entitlementOf(env, user.id);
      const brain = brainOf(allow);
      const selected = clean(input.selected_text);
      const context = String(input.context ?? '');
      // Read before the card is made: the quick pass below may itself find
      // the deep reading the popup left in the cache.
      const alreadyRead = await deepReadingKnown(env, selected, context, language);
      const row: any = await upsertSelection(env, user.id, input,
        await enrich(env, selected, context, language, 'quick',
          { smart: allow.smartAllowed, brain, quickDeep: allow.deepAllowed }));
      // A saved card is a careful reading, and counts as one - unless the
      // popup already read these words in this line: the card made from that
      // reading is not a second one, and nobody is charged twice.
      if (allow.smartAllowed && !alreadyRead) {
        await countUse(env, user.id, 'smart', !!allow.ownKey);
        await countUse(env, user.id, 'deep', !!allow.ownKey);
      }
      ctx.waitUntil(refineCapture(env, String(row.id), language, allow.deepAllowed, brain));
      return json(await detail(row), 201);
    }
    // The dictionary alone, as fast as the network allows. The model reads the
    // line better, but it takes a second or two, and a person who paused a film
    // wants something on screen now. The card shows this first and replaces it
    // when the better answer arrives - which is why the desktop overlay, which
    // only ever asked the dictionary, always felt quicker.
    // Pro's natural voices: the selected words spoken by a Microsoft neural
    // voice, as MP3. Everyone else is answered with a code, and the browser
    // speaks with its own voices instead.
    if (path === '/v1/speech' && request.method === 'POST') {
      const input: any = await request.json();
      const account = await env.DB.prepare('SELECT plan, plan_until FROM users WHERE id = ?').bind(user.id).first<any>();
      return await speak(env, ctx, user.id, paid(account ?? {}), input);
    }
    if (path === '/v1/quick' && request.method === 'POST') {
      const input: any = await request.json();
      const text = clean(input.text);
      if (!text) throw new Error('Nothing to read');
      const answer = await translate(env, text, false, user.language || 'ru', 'auto', true);
      return json({ translation: answer.text, source_lang: answer.source });
    }

    // The player asks for the same reading to put in its popup, without saving
    // anything: what it shows on screen should not be worse than the card.
    if (path === '/v1/reading' && request.method === 'POST') {
      const input: any = await request.json();
      const text = clean(input.text);
      if (!text) throw new Error('Nothing to read');
      // A small dictionary pass gives us the actual source language before we
      // ask the model to read the line.  It also makes the panel useful when
      // Workers AI is temporarily unavailable instead of returning an error.
      const deliberatePhrase = isDeliberatePhrase(text);
      const allowance = await entitlementOf(env, user.id);
      // Start the inexpensive dictionary lookup and the contextual model
      // together. The old serial path is the main reason a precise reading
      // could take around four seconds.
      const dictionaryLookup = translate(env, text, false, user.language || 'ru');
      // Whoever may have the deep model gets it here too, and as the full
      // study reading: the card saved from this popup is then already read,
      // and costs no second call. Cerebras or Groq answer in a few seconds; when
      // it cannot, the fast model does, as before.
      const deepPopup = allowance.deepAllowed;
      const smart = !allowance.smartAllowed ? null : await smartReading(
        env,
        text,
        String(input.context ?? ''),
        deepPopup ? SMART_MODEL_DEEP : SMART_MODEL_FAST,
        user.language || 'ru',
        'auto',
        deepPopup,
        { ...brainOf(allowance), popup: true },
      );
      // Once the model has answered, the dictionary is only a fallback; all
      // it still adds is the source language for the extension's "listen".
      // Waiting for it made a careful reading as slow as the slower of the
      // two - and Google, rate-limiting this Worker's shared addresses, is
      // often the slower, retrying with pauses. It gets a moment, never more.
      const answered = Boolean(smart?.line && smart?.term);
      const dictionary: Translation = answered
        ? (await Promise.race([dictionaryLookup, pause(150).then(() => null)])) ??
          { text: '', variants: [], examples: [], source: 'auto' }
        : await dictionaryLookup;
      if (answered) ctx.waitUntil(dictionaryLookup.then(() => undefined, () => undefined));
      // One careful reading, counted when a model gave one; a dictionary
      // answer because every model was out is not a reading.
      if (smart) await countUse(env, user.id, 'smart', !!allowance.ownKey);
      if (smart?.fresh && smart.via !== SMART_MODEL_FAST) await countUse(env, user.id, 'deep', !!allowance.ownKey);
      return json({
        term_en: smart?.english || text,
        // The subtitle is context only. Return the selected compact phrase in
        // its contextual sense; return a full sentence only when it was itself
        // selected.
        // The card's primary answer always mirrors the complete selected text.
        // `term` remains available as supporting learning metadata, but using
        // it here made a two-word selection such as “Disputed functionality”
        // collapse to the one-word abstraction “спорность”.
        translation: smart?.line || dictionary.text,
        // The dictionary read the whole selection. That is a meaning for the
        // expression only when the expression is what was selected; for a line
        // it is the line again, and the player would print it under the
        // headword as if it were that word's meaning.
        // A phrase of several words is answered whole, never by the one-word
        // headword the model may compress it to.
        focus_translation: deliberatePhrase && wordsIn(text).length > 1
          ? (smart?.line || dictionary.text)
          : (smart?.term || (deliberatePhrase ? dictionary.text : '')),
        synonyms: smart?.synonyms || dictionary.variants,
        sense_note: smart?.note || null,
        // For the extension's "listen": the dictionary's detection, or the
        // model's when the dictionary did not get one (it usually does not).
        source_language: sourceKnown(dictionary.source) ? dictionary.source : (smart?.source || 'auto'),
      });
    }
    // Re-runs the current word logic over a card that was saved by an older
    // build. The saved subtitle text is the source of truth and is never
    // touched; only what was derived from it is replaced.
    // Someone read the card and knew better. Their own card changes at once;
    // the suggestion is also counted, and once enough people have written the
    // same thing it becomes what everybody gets for that expression.
    const suggest = path.match(/^\/v1\/selections\/([^/]+)\/suggest$/);
    if (suggest && request.method === 'POST') {
      const body: any = await request.json();
      const text = clean(body.text);
      if (!text || text.length > 120) throw new Error('Write the meaning you would use, up to 120 characters');
      const row = await env.DB.prepare('SELECT * FROM selections WHERE id = ? AND owner_id = ?').bind(suggest[1], user.id).first<any>();
      if (!row) throw new Error('Selection not found');
      const term = termKey(row.focus_phrase || row.focus_word || row.selected_text);
      const language = user.language || 'ru';
      await env.DB.prepare(
        `INSERT INTO corrections (term, language, suggestion, user_id, created_at) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(term, language, user_id) DO UPDATE SET suggestion = excluded.suggestion, created_at = excluded.created_at`
      ).bind(term, language, text, user.id, now()).run();
      // When the expression is everything that was highlighted, its meaning is
      // what the card shows as the translation too (see phraseMeaning), so
      // the reader's wording goes there as well or they would never see it.
      const wholeSelection = term === termKey(row.selected_text);
      await env.DB.prepare(wholeSelection
        ? 'UPDATE selections SET focus_translation = ?1, translation = ?1 WHERE id = ?2'
        : 'UPDATE selections SET focus_translation = ?1 WHERE id = ?2').bind(text, row.id).run();
      const agreed = await env.DB.prepare(
        `SELECT COUNT(*) AS votes FROM corrections WHERE term = ? AND language = ? AND lower(suggestion) = lower(?)`
      ).bind(term, language, text).first<any>();
      const updated = await env.DB.prepare('SELECT * FROM selections WHERE id = ?').bind(row.id).first<any>();
      return json({ ...(await detail(updated)), votes: Number(agreed?.votes ?? 1), quorum: CORRECTION_QUORUM });
    }

    // The same retry, asked for out loud. The app calls it when it notices a
    // card that is still waiting, and reports how many are left.
    if (path === '/v1/repair' && request.method === 'POST') {
      const done = await repairPending(env, user.id, user.language || 'ru');
      const left = await env.DB.prepare('SELECT COUNT(*) AS waiting FROM selections WHERE owner_id = ? AND needs_translation BETWEEN 1 AND ?').bind(user.id, REPAIR_TRIES).first<any>();
      return json({ repaired: done, waiting: Number(left?.waiting ?? 0) });
    }

    const reenrich = path.match(/^\/v1\/selections\/([^/]+)\/reenrich$/);
    if (reenrich && request.method === 'POST') {
      const row = await env.DB.prepare('SELECT * FROM selections WHERE id = ? AND owner_id = ?').bind(reenrich[1], user.id).first<any>();
      if (!row) throw new Error('Selection not found');
      // The model the reader is entitled to: the slow one with a plan or
      // within the free daily readings, the fast one past them - never a
      // cheaper one for a long text.
      const allow = await entitlementOf(env, user.id);
      const data = await enrich(env, clean(row.selected_text), String(row.context ?? ''), user.language || 'ru', 'full',
        { deep: allow.deepAllowed, smart: allow.smartAllowed, brain: brainOf(allow) });
      if (!(await applyReading(env, row, data))) throw new Error('No translation answer yet, card was not changed');
      const updated = await env.DB.prepare('SELECT * FROM selections WHERE id = ?').bind(row.id).first<any>();
      // The reading goes back now; sentences somebody already sorted come with
      // it, a new sorting follows in the background and the app looks again.
      const life = await lifeStep(env, updated, user.language || 'ru', allow.deepAllowed);
      if (life.task) ctx.waitUntil(life.task);
      return json({ ...(await detail(withReading(updated, life.reading))), examples_pending: life.pending });
    }

    const match = path.match(/^\/v1\/selections\/([^/]+)(\/archive)?$/);
    if (match) { const id = match[1]; const row = await env.DB.prepare('SELECT * FROM selections WHERE id = ? AND owner_id = ?').bind(id, user.id).first<any>(); if (!row) throw new Error('Selection not found'); if (match[2] && request.method === 'PATCH') { const body: any = await request.json(); await env.DB.prepare('UPDATE selections SET archived = ? WHERE id = ?').bind(body.archived ? 1 : 0, id).run(); return json(await card({ ...row, archived: body.archived ? 1 : 0 })); } if (!match[2] && request.method === 'DELETE') { await env.DB.prepare('DELETE FROM selections WHERE id = ?').bind(id).run(); return new Response(null, { status: 204, headers: cors }); } if (!match[2] && request.method === 'GET') {
        // Not yet read for study: either the background pass is still running
        // or it ran out of the time a background task gets (a long passage
        // with the slow model). The app then asks /reenrich, which reads it in
        // the request itself, where no such limit applies.
        const fresh = (readingOf(row)?.v ?? 0) >= READING_VERSION;
        // A read card still without its real sentences gets them now: at
        // once when somebody already sorted them, otherwise sorted in the
        // background while the app looks again (examples_pending).
        let examplesPending = false;
        let shown = row;
        if (fresh && !lifeDone(readingOf(row) as LifeState | null)) {
          // The plan is looked up only for a sorting nobody has paid for yet.
          const life = await lifeStep(env, row, user.language || 'ru',
            async () => (await entitlementOf(env, user.id)).deepAllowed);
          if (life.task) ctx.waitUntil(life.task);
          examplesPending = life.pending;
          shown = withReading(row, life.reading);
        }
        return json({ ...(await detail(shown)), refining: !fresh && !row.needs_translation, examples_pending: examplesPending });
      } }
    return json({ detail: 'Not found' }, 404);
  } catch (error) { return failure(error, request); }
} };

async function detail(row: any) {
  // Cards saved by the older build can still carry the selected subtitle as
  // their first "example".  Filter it at the boundary as well as when new
  // cards are written, so existing libraries become readable immediately
  // without asking every person to re-save or re-read each card.
  const selected = termKey(row.selected_text ?? '');
  const phrase = termKey(row.focus_phrase ?? '');
  const examples = JSON.parse(row.examples_json ?? '[]').filter((example: any) => {
    // Older cards stored examples as strings, not { text, translation }.
    // Filtering through example?.text discarded every one of those examples.
    const text = termKey(typeof example === 'string' ? example : example?.text ?? '');
    return Boolean(text) && text !== selected && text !== phrase;
  });
  const reading = readingOf(row);
  return {
    ...(await card(row)),
    variants: JSON.parse(row.variants_json ?? '[]'),
    examples,
    context: row.context ?? null,
    explain: reading?.explain ?? null,
    context_translation: reading?.context_translation ?? null,
    // Sentences people wrote, from Tatoeba: the same sense as in this scene,
    // and the same words meaning something else.
    life: shownLife((reading as LifeState | null)?.life),
  };
}

/// The row as it is now that lifeStep has moved its reading on, so the
/// answer carries sentences that were settled during this very request.
function withReading(row: any, reading: unknown) {
  return reading ? { ...row, reading_json: JSON.stringify(reading) } : row;
}
