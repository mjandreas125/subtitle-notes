// The only place that talks to the server.
//
// Content scripts run inside whatever page you are reading, and a page can read
// anything its scripts can reach. So the pairing token lives here, in the
// extension's own world, and pages only ever receive the finished translation.

// A Chromium service worker loads its helpers here; Firefox's background page
// lists them in its manifest instead and has no importScripts.
if (typeof importScripts === 'function') importScripts('compat.js', 'settings.js', 'speech.js');

// The product's own domain first, and the Workers subdomain behind it. The
// second one is not a spare server: it is the same Worker under the name that
// every already-installed copy was built with, and it also answers when a
// network filter takes a dislike to the shared workers.dev domain.
const API_HOSTS = [
  'https://subtitlenotes.com/v1',
  'https://app.subtitlenotes.workers.dev/v1',
];
let apiBase = API_HOSTS[0];

async function pickHost() {
  // Only the first host is taken on trust. A copy that remembered the old
  // address would otherwise keep it for ever, and the whole point of the move
  // is that the product answers on a name of its own.
  const remembered = (await chrome.storage.local.get('apiBase')).apiBase;
  if (remembered && remembered === API_HOSTS[0]) {
    apiBase = remembered;
    return;
  }
  for (const host of API_HOSTS) {
    try {
      const answer = await fetch(host.replace('/v1', '/desktop/latest'));
      if (!answer.ok) continue;
      apiBase = host;
      await chrome.storage.local.set({ apiBase: host });
      return;
    } catch (_) {
      // try the next one
    }
  }
}
pickHost();
const MENU_ID = 'subtitle-notes-save';

// Banking pages must be completely left alone. Content scripts are excluded
// in manifest.json; this guard also prevents saving from the right-click menu.
function isProtectedSite(url) {
  try {
    const host = new URL(url || '').hostname.toLowerCase().replace(/^www\./, '');
    return host === 'bank.ee' || host.endsWith('.bank.ee');
  } catch (_) {
    return false;
  }
}

async function session() {
  const stored = await chrome.storage.local.get(['token', 'email']);
  return stored.token ? stored : null;
}

async function call(path, payload) {
  const auth = await session();
  if (!auth) throw new Error('not-paired');
  const response = await fetch(apiBase + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` },
    body: JSON.stringify(payload),
  });
  if (response.status === 401) {
    // The session was revoked or the account deleted; stop pretending we have one.
    await chrome.storage.local.remove(['token', 'email']);
    throw new Error('not-paired');
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.detail || `Server error ${response.status}`);
  return body;
}

/// Two clips of the same subtitle should not become two cards, so the key is
/// built from what was selected and where, exactly as the desktop does it.
async function clientKey(parts) {
  const data = new TextEncoder().encode(parts.filter(Boolean).join('|'));
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/// Answers already given, kept for as long as the browser keeps this worker
/// alive. Reading a subtitle twice is normal - you rewind, or the same word
/// turns up two lines later - and the second time should cost nothing.
///
/// Keyed by the words and the line they were in, because that pair is what the
/// answer depends on. Small on purpose: this is a speed-up, not storage.
const answers = new Map();
const ANSWER_LIMIT = 120;

function remember(key, value) {
  answers.delete(key);
  answers.set(key, value);
  while (answers.size > ANSWER_LIMIT) answers.delete(answers.keys().next().value);
  return value;
}

async function cached(key, produce) {
  if (answers.has(key)) return answers.get(key);
  const value = await produce();
  return remember(key, value);
}

const flatKey = (value) => String(value ?? '').replace(/\s+/g, ' ').trim().toLowerCase();

// ---- the dictionary, straight from the browser -------------------------------
//
// A word on its own - nothing around it, or a line that is only that word -
// gives a reading model nothing to read. What such a word can mean is a
// dictionary's question, and the dictionary answers it better: every sense,
// grouped by part of speech, in a tenth of a second, without spending one of
// the day's readings. It is asked from this browser rather than through the
// server, because Google turns away the server's shared addresses and the
// server then falls back to slower sources.

const CARD_LANGUAGES = ['ru', 'en', 'et', 'de', 'fr', 'es', 'it', 'pt', 'pl', 'uk', 'nl', 'tr', 'sv', 'fi'];

/// The language cards are explained in. It belongs to the account on the
/// server; a copy is kept here for a day so a lookup never waits on it.
/// The account's language and plan, from the server at most once an hour.
async function accountInfo() {
  const stored = await chrome.storage.local.get(['cardLanguage', 'cardLanguageAt', 'plan']);
  if (stored.cardLanguage && Date.now() - (stored.cardLanguageAt || 0) < 3_600_000) {
    return { language: stored.cardLanguage, plan: stored.plan || 'free' };
  }
  try {
    const auth = await session();
    if (auth) {
      const response = await fetch(`${apiBase}/me`, { headers: { Authorization: `Bearer ${auth.token}` } });
      const profile = response.ok ? await response.json() : null;
      if (profile?.language) {
        await chrome.storage.local.set({ cardLanguage: profile.language, cardLanguageAt: Date.now(), plan: profile.plan || 'free' });
        return { language: profile.language, plan: profile.plan || 'free' };
      }
    }
  } catch (_) {
    // Offline: the last known language, or the browser's own.
  }
  const ui = chrome.i18n.getUILanguage().split('-')[0];
  return { language: stored.cardLanguage || (CARD_LANGUAGES.includes(ui) ? ui : 'en'), plan: stored.plan || 'free' };
}

async function cardLanguage() {
  return (await accountInfo()).language;
}

async function googleDictionary(text) {
  const target = await cardLanguage();
  const address = 'https://clients5.google.com/translate_a/single?client=dict-chrome-ex&sl=auto'
    + `&tl=${encodeURIComponent(target)}&dt=t&dt=bd&dj=1&q=${encodeURIComponent(text)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const response = await fetch(address, { signal: controller.signal });
    if (!response.ok) throw new Error(`dictionary ${response.status}`);
    const body = await response.json();
    const translation = (body.sentences || []).map((part) => part.trans || '').join('').trim();
    if (!translation) throw new Error('dictionary empty');
    const main = translation.toLowerCase();
    // Every other sense, the commonest first, without repeating the answer.
    const variants = [];
    for (const group of body.dict || []) {
      for (const term of group.terms || []) {
        const word = String(term).trim();
        if (word && word.toLowerCase() !== main && !variants.some((other) => other.toLowerCase() === word.toLowerCase())) variants.push(word);
      }
    }
    return { translation, source_lang: body.src || '', variants: variants.slice(0, 6), via: 'dictionary' };
  } finally {
    clearTimeout(timer);
  }
}

/// The dictionary answer: Google from here, the server's own route when that
/// does not answer.
async function dictionary(text) {
  try {
    return await googleDictionary(text);
  } catch (_) {
    const answer = await call('/quick', { text });
    return { ...answer, variants: [], via: 'server' };
  }
}

async function reading({ text, context }) {
  return cached(`r2|${flatKey(text)}|${flatKey(context)}`, () =>
    call('/reading', { text, context: context || '' }));
}

/// Saving does not send a translation with it. The server reads the line again
/// with its slower, better model while it stores the card, so anything sent
/// from here would be thrown away - and waiting for it first would double how
/// long an instant capture takes.
/// A phrase is usually caught in two or three goes - a word, then the words
/// around it. Sending each attempt under its own key left the library holding
/// three pieces of one line, so an attempt that reaches for the same words
/// within this window is sent under the first one's key and replaces it.
const SETTLE_MS = 90000;
let lastCapture = null;

function sameThought(first, second) {
  const flat = (value) => String(value || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const left = flat(first.text);
  const right = flat(second.text);
  const firstLine = flat(first.context);
  const secondLine = flat(second.context);
  // A word and a wider phrase from the same subtitle are one selection. The
  // same word from the next subtitle is a different sense until proven
  // otherwise, even when the two clicks happen within the settling window.
  if (firstLine && secondLine && firstLine !== left && secondLine !== right) {
    return firstLine === secondLine;
  }
  return Boolean(left) && Boolean(right) && (left.includes(right) || right.includes(left));
}

async function capture({ text, context, title, season, episode, timecodeMs }) {
  // The episode belongs in the key as well: the same word in the same minute
  // of two different episodes is two cards, not one seen twice.
  const fresh = await clientKey([title, season, episode, String(timecodeMs ?? ''), text]);
  const settling = lastCapture && Date.now() - lastCapture.at < SETTLE_MS
    && sameThought(lastCapture, { text, context }) ? lastCapture.key : null;
  const key = settling ?? fresh;
  lastCapture = { key, text, context, at: Date.now() };
  const saved = await call('/captures', {
    client_key: key,
    media_title: title || 'Web',
    // Which episode the line came from, as the page on screen has it. It used
    // to be sent as null from here whatever the player showed, so every
    // series arrived in the library as one undifferentiated pile.
    season: season || null,
    episode: episode || null,
    timecode_ms: timecodeMs ?? null,
    selected_text: text,
    context: context || null,
  });
  await badge('ok');
  remember(`r2|${flatKey(text)}|${flatKey(context)}`, {
    translation: saved.translation,
    focus_translation: saved.focus_translation,
    focus_word: saved.focus_word,
    focus_phrase: saved.focus_phrase,
    source_lang: saved.source_lang,
  });
  return saved;
}

/// Instant capture saves without asking, so taking it back has to be as cheap
/// as making it. Only ever called for a card this browser just created.
async function undo(id) {
  const auth = await session();
  if (!auth) throw new Error('not-paired');
  const response = await fetch(`${apiBase}/selections/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${auth.token}` },
  });
  if (!response.ok && response.status !== 404) throw new Error(`Server error ${response.status}`);
  return {};
}

async function badge(state) {
  const marks = { ok: ['✓', '#2fbf6b'], busy: ['…', '#4a90d9'], fail: ['!', '#d94a4a'] };
  const [text, colour] = marks[state] ?? ['', '#000000'];
  await chrome.action.setBadgeText({ text });
  if (text) await chrome.action.setBadgeBackgroundColor({ color: colour });
  if (state === 'ok' || state === 'fail') {
    setTimeout(() => chrome.action.setBadgeText({ text: '' }), 2500);
  }
}

/// Space used to translate on every page, in every browser, whether or not
/// there was a film on it. In VLC space is the pause key and nothing else; in a
/// browser it scrolls, plays, presses whatever is under the cursor and goes
/// into every comment box, and a translation window on all of those is an
/// interruption. The new default is off - but a browser that has already saved
/// its settings carries the old value, so it is turned off once here.
///
/// The mark is what makes it once. Anybody who turns it back on keeps it: the
/// next update finds the mark and leaves the setting alone.
async function quietenSpaceOnce() {
  try {
    const done = await chrome.storage.local.get('spaceDefaultMoved');
    if (done.spaceDefaultMoved) return;
    const stored = (await chrome.storage.sync.get('settings')).settings;
    if (stored && stored.spaceLine === true) {
      await chrome.storage.sync.set({ settings: { ...stored, spaceLine: false } });
    }
    await chrome.storage.local.set({ spaceDefaultMoved: 1 });
  } catch (_) {
    // Settings that cannot be read are settings that cannot be wrong yet.
  }
}

chrome.runtime.onInstalled.addListener((details) => {
  // The popup no longer has a local "recent" list. Clear the old cache once
  // so an update also removes this data from existing browsers.
  if (details.reason === 'update') chrome.storage.local.remove('recent');
  if (details.reason === 'update' || details.reason === 'install') quietenSpaceOnce();
  // Shown once, when the extension is first added. An update must not reopen
  // it: nobody wants a tutorial for something they already use.
  if (details.reason === 'install') {
    chrome.tabs.create({ url: chrome.runtime.getURL('welcome.html') });
  }
  // The right-click route is the one that survives everywhere: it still gives
  // us the selected text inside Chrome's built-in PDF viewer, where an ordinary
  // content script cannot reach the page at all.
  // Chrome keeps the item across updates, and creating it again fails with
  // "duplicate id" - which is only ever seen as an unchecked runtime error.
  Promise.resolve(chrome.contextMenus.removeAll()).then(() => chrome.contextMenus.create({
    id: MENU_ID,
    // %s is the context menu's own placeholder for the selected text, filled
    // in by Chrome - it survives translation untouched.
    title: chrome.i18n.getMessage('menuSave'),
    contexts: ['selection'],
  }));
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== MENU_ID) return;
  if (isProtectedSite(info.pageUrl || tab?.url)) return;
  const text = (info.selectionText || '').trim();
  if (!text) return;
  await badge('busy');
  try {
    await capture({ text, context: '', title: titleFor(tab, info) });
  } catch (error) {
    await badge('fail');
    if (String(error.message) === 'not-paired') chrome.runtime.openOptionsPage();
  }
});

/// A PDF opened from disk has no useful tab title, so the file name is a better
/// answer than "chrome-extension://…".
function titleFor(tab, info) {
  const url = info?.pageUrl || tab?.url || '';
  if (/\.pdf(\?|#|$)/i.test(url)) {
    try {
      const name = decodeURIComponent(new URL(url).pathname.split('/').pop() || '');
      if (name) return name.replace(/\.pdf$/i, '');
    } catch (_) {
      // Not a URL we can parse; fall through to the tab title.
    }
  }
  return (tab?.title || 'Web').replace(/\s*[-–—|]\s*(YouTube|Netflix).*$/i, '').trim() || 'Web';
}

// ---- saying the words out loud ----------------------------------------------

/// The language to speak in. The server names it while translating, but a
/// dictionary lookup can come back with "auto", and one word on its own is
/// what language detectors are worst at - so the letters are trusted first,
/// then the server, then the page's own declaration, then the sentence around
/// the word, which gives a detector something to work with.
async function speechLanguage({ text, lang, pageLang, context }) {
  const byScript = snScriptLanguage(text);
  if (byScript) return byScript;
  const said = snLangTag(lang);
  if (said && !['auto', 'und', 'xx'].includes(said)) return said;
  const page = snLangTag(pageLang);
  try {
    const sample = String(context || '').length > String(text || '').length ? context : text;
    const found = await chrome.i18n.detectLanguage(sample);
    const best = (found?.languages || []).sort((a, b) => b.percentage - a.percentage)[0];
    const detected = snLangTag(best?.language);
    // A page that says what language it is in is believed over a guess,
    // unless the guess is confident and disagrees.
    if (detected && detected !== 'und' && (found.isReliable || !page)) return detected;
  } catch (_) {
    // No detector in this browser; the page's word is the next best thing.
  }
  // Firefox's detector often gives up on a word or two. Cyrillic letters are
  // then far more likely Russian than the English default would be.
  return page || snScriptFallback(text) || 'en';
}

// Which way this browser can make a sound. Chromium has an engine for voices
// (chrome.tts) and plays audio only from an offscreen document; Firefox has
// neither, but its background is a real page that can play audio and speak
// through the Web Speech voices itself.
const HAS_TTS = Boolean(globalThis.chrome?.tts?.getVoices);
const HAS_OFFSCREEN = Boolean(globalThis.chrome?.offscreen?.createDocument);
const PAGE_SPEECH = !HAS_TTS && typeof speechSynthesis !== 'undefined';

/// The voices to choose from, in chrome.tts's shape whichever engine has them.
async function browserVoices() {
  if (HAS_TTS) return chrome.tts.getVoices();
  if (!PAGE_SPEECH) return [];
  let voices = speechSynthesis.getVoices();
  // The list fills in shortly after it is first asked for.
  if (!voices.length) {
    await new Promise((resolve) => {
      speechSynthesis.addEventListener('voiceschanged', resolve, { once: true });
      setTimeout(resolve, 1200);
    });
    voices = speechSynthesis.getVoices();
  }
  return voices.map((voice) => ({ voiceName: voice.name, lang: voice.lang, remote: !voice.localService }));
}

let offscreenReady = null;

async function offscreen() {
  if (await chrome.offscreen.hasDocument?.()) return;
  // Two words clicked in quick succession must not both try to create it.
  offscreenReady ??= chrome.offscreen.createDocument({
    url: 'offscreen.html',
    reasons: ['AUDIO_PLAYBACK'],
    justification: 'Plays the pronunciation of the words the reader selected.',
  }).finally(() => { offscreenReady = null; });
  await offscreenReady;
}

async function playGoogle(text, lang, slow) {
  await playUrls(snGoogleSpeechUrls(text, lang, slow));
}

/// Pro's natural voice: the server speaks, this browser plays the MP3.
async function playPremium(text, lang, slow) {
  const auth = await session();
  if (!auth) throw new Error('not-paired');
  const response = await fetch(`${apiBase}/speech`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` },
    body: JSON.stringify({ text, lang, slow: Boolean(slow) }),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    // The plan ran out since it was last read: stop asking until it is read again.
    if (body.code === 'pro_required') await chrome.storage.local.set({ plan: 'free' });
    throw new Error(body.code || 'premium');
  }
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  await playUrls([`data:audio/mpeg;base64,${btoa(binary)}`]);
}

/// Plays audio addresses one after another, wherever this browser can.
async function playUrls(urls) {
  let reply;
  if (HAS_OFFSCREEN) {
    await offscreen();
    reply = await chrome.runtime.sendMessage({ target: 'sn-offscreen', type: 'play', urls });
  } else if (typeof snAudioPlay === 'function') {
    // Firefox: offscreen.js is loaded into this page and plays here.
    reply = await new Promise((resolve) => snAudioPlay(urls, resolve));
  }
  if (!reply?.ok) throw new Error(reply?.error || 'audio');
}

/// A Web Speech voice, for a browser without chrome.tts.
function playPageVoice(text, voice, slow) {
  return new Promise((resolve, reject) => {
    const match = speechSynthesis.getVoices().find((item) => item.name === voice.id);
    if (!match) return reject(new Error('voice'));
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = match;
    utterance.lang = match.lang;
    utterance.rate = slow ? 0.6 : 0.95;
    let settled = false;
    const done = (error) => {
      if (settled) return;
      settled = true;
      error ? reject(error) : resolve();
    };
    utterance.onstart = () => done();
    utterance.onend = () => done();
    utterance.onerror = (event) => done(new Error(event.error || 'voice'));
    speechSynthesis.speak(utterance);
    setTimeout(() => {
      if (settled) return;
      speechSynthesis.cancel();
      done(new Error('timeout'));
    }, 4000);
  });
}

/// One of the browser's own voices. Resolves when it starts talking, and fails
/// when it cannot - a network voice offline, a voice uninstalled since the
/// list was read - so the next voice can be tried at once.
function playVoice(text, voice, slow) {
  if (!HAS_TTS) return playPageVoice(text, voice, slow);
  return new Promise((resolve, reject) => {
    let settled = false;
    const done = (error) => {
      if (settled) return;
      settled = true;
      error ? reject(error) : resolve();
    };
    chrome.tts.speak(text, {
      voiceName: voice.id,
      lang: voice.lang,
      rate: slow ? 0.6 : 0.95,
      onEvent: (event) => {
        if (event.type === 'start' || event.type === 'end') done();
        if (event.type === 'error') done(new Error(event.errorMessage || 'voice'));
      },
    }, () => {
      if (chrome.runtime.lastError) done(new Error(chrome.runtime.lastError.message));
    });
    // Silence this long means the voice is not coming. It is stopped, so it
    // cannot start late on top of the next one.
    setTimeout(() => {
      if (settled) return;
      chrome.tts.stop();
      done(new Error('timeout'));
    }, 4000);
  });
}

function stopSpeaking() {
  if (HAS_TTS) chrome.tts.stop();
  if (PAGE_SPEECH) speechSynthesis.cancel();
  if (HAS_OFFSCREEN) chrome.runtime.sendMessage({ target: 'sn-offscreen', type: 'stop' }).catch(() => {});
  else if (typeof snAudioStop === 'function') snAudioStop();
}

/// Says the words with the best voice this browser has for their language, or
/// the one chosen for it in the settings. When a voice fails the next best one
/// is tried; the answer says which one spoke, so a card can say so.
async function speakWords({ text, lang, pageLang, context, slow, voice: forced }) {
  const words = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 600);
  if (!words) throw new Error('empty');
  const language = await speechLanguage({ text: words, lang, pageLang, context });
  const settings = await snLoadSettings();
  const pro = (await accountInfo()).plan === 'pro';
  const ranked = snRankVoices(await browserVoices(), language, pro);
  const chosen = forced ?? settings.voices?.[snLangBase(language)];
  if (chosen && chosen !== 'auto') {
    const index = ranked.findIndex((voice) => voice.id === chosen);
    if (index > 0) ranked.unshift(...ranked.splice(index, 1));
  }
  // The settings page opens its voice list on the language last listened to.
  chrome.storage.local.set({ lastSpeechLang: snLangBase(language) }).catch(() => {});
  if (!ranked.length) throw new Error('no-voice');
  stopSpeaking();
  // One try per engine: the best voice of each, in order. A failed engine is
  // also skipped for a while afterwards, so the next word does not wait for
  // the same failure again.
  const tried = new Set();
  // Why Director's Cut's natural voice did not speak, when it was meant to:
  // the card says so, rather than a different voice simply answering.
  let notice = null;
  for (const voice of ranked) {
    const resting = voice.id !== chosen && brokenEngines.get(voice.engine) > Date.now();
    if (tried.has(voice.engine) || resting) {
      if (voice.id === SN_PREMIUM_VOICE && premiumRest.code) notice ??= premiumRest.code;
      continue;
    }
    tried.add(voice.engine);
    try {
      if (voice.id === SN_GOOGLE_VOICE) await playGoogle(words, language, slow);
      else if (voice.id === SN_PREMIUM_VOICE) await playPremium(words, language, slow);
      else await playVoice(words, voice, slow);
      brokenEngines.delete(voice.engine);
      return { lang: language, voice: voice.id, notice };
    } catch (error) {
      // A day's allowance used up waits until the server's midnight; any
      // other failure is retried in ten minutes.
      const code = String(error?.message || '');
      const until = code === 'speech_day_full' ? nextUtcMidnight() : Date.now() + 10 * 60 * 1000;
      brokenEngines.set(voice.engine, until);
      if (voice.id === SN_PREMIUM_VOICE) {
        notice = ['speech_day_full', 'speech_unavailable', 'no_voice', 'pro_required'].includes(code) ? code : 'speech_unavailable';
        premiumRest.code = notice;
      }
    }
  }
  // Everything was marked broken: try once more rather than stay silent until
  // the marks run out - the network may simply be back.
  if (!tried.size && brokenEngines.size) {
    brokenEngines.clear();
    return speakWords({ text, lang, pageLang, context, slow, voice: forced });
  }
  throw new Error('no-voice');
}

/// Engines that failed recently, with when to trust them again.
const brokenEngines = new Map();
/// Why the natural voice is resting, for as long as it rests.
const premiumRest = { code: null };
const nextUtcMidnight = () => {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
};

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  const handlers = {
    reading: () => reading(message),
    // A standalone fast lookup. Careful readings never display this result
    // while their contextual answer is still being worked out.
    quick: () => cached(`q|${flatKey(message.text)}`, () => dictionary(message.text)),
    capture: () => capture({ ...message, title: message.title || titleFor(sender.tab) }),
    status: async () => ({ paired: Boolean(await session()) }),
    undo: () => undo(message.id),
    // The server re-reads the saved line with its slower model, which is a
    // different answer from the fast one the card first showed.
    rerun: () => call(`/selections/${message.id}/reenrich`, {}),
    // The reader's own wording. It replaces the meaning on their card at once,
    // and counts as a vote: when enough people write the same thing for the
    // same expression, everybody starts getting it.
    suggest: () => call(`/selections/${message.id}/suggest`, { text: message.text }),
    speak: () => speakWords(message),
    options: async () => {
      await chrome.runtime.openOptionsPage();
      return {};
    },
  };
  const handler = handlers[message?.type];
  if (!handler) return false;
  handler()
    .then((data) => respond({ ok: true, data }))
    .catch((error) => respond({ ok: false, error: String(error.message || error) }));
  return true; // keeps the message channel open for the async reply
});
