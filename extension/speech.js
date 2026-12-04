// Hearing the words: which language they are in, and which voice says them best.
//
// Loaded by the worker (which does the speaking) and by the settings page
// (which lists the voices). Nothing here plays sound by itself.
//
// There is no single good voice for every language. What a browser has differs
// wildly: Edge carries Microsoft's natural voices for almost every language,
// Chrome carries Google's network voices for about twenty, and Windows adds
// whatever language packs happen to be installed - old, flat voices for the most
// part. Google Translate's own speaker covers nearly everything Chrome lacks,
// Arabic included. So every candidate is scored, and the best one available on
// this machine for this language wins; the settings page can overrule it per
// language.

/// The Google Translate speaker, offered as a voice beside the browser's own.
const SN_GOOGLE_VOICE = 'google-translate';

/// Languages Google Translate will speak, checked against the endpoint itself
/// (12.10.2026). It answers 400 for Kazakh, Uzbek, Azerbaijani, Belarusian,
/// Mongolian, Georgian, Armenian, Persian, Pashto, Kurdish, Yiddish, Irish,
/// Maltese, Luxembourgish, Macedonian, Slovenian, Lao, Esperanto, Zulu, Xhosa,
/// Yoruba, Igbo and Somali - those are left to the browser's own voices.
const SN_GOOGLE_LANGS = new Set([
  'af', 'am', 'ar', 'bg', 'bn', 'bs', 'ca', 'cs', 'cy', 'da', 'de', 'el', 'en', 'es', 'et', 'eu',
  'fi', 'fil', 'fr', 'gl', 'gu', 'ha', 'he', 'hi', 'hr', 'hu', 'id', 'is', 'it', 'ja', 'jv', 'km',
  'kn', 'ko', 'la', 'lt', 'lv', 'ml', 'mr', 'ms', 'my', 'ne', 'nl', 'no', 'pa', 'pl', 'pt', 'ro',
  'ru', 'si', 'sk', 'sq', 'sr', 'su', 'sv', 'sw', 'ta', 'te', 'th', 'tr', 'uk', 'ur', 'vi', 'zh',
]);

/// Pro's natural voices: Microsoft's neural voices through the Subtitle Notes
/// server, the same in every browser. The languages it has a voice for (kept
/// in step with cloud_api/src/speech.ts).
const SN_PREMIUM_VOICE = 'premium';
const SN_PREMIUM_LANGS = new Set([
  'af', 'am', 'ar', 'az', 'bg', 'bn', 'bs', 'ca', 'cs', 'cy', 'da', 'de', 'el', 'en', 'es', 'et', 'eu', 'fa',
  'fi', 'fil', 'fr', 'ga', 'gl', 'gu', 'he', 'hi', 'hr', 'hu', 'hy', 'id', 'is', 'it', 'ja', 'jv', 'ka', 'kk',
  'km', 'kn', 'ko', 'lo', 'lt', 'lv', 'mk', 'ml', 'mn', 'mr', 'ms', 'mt', 'my', 'nb', 'no', 'ne', 'nl', 'pl',
  'ps', 'pt', 'ro', 'ru', 'si', 'sk', 'sl', 'so', 'sq', 'sr', 'su', 'sv', 'sw', 'ta', 'te', 'th', 'tr', 'uk',
  'ur', 'uz', 'vi', 'zh', 'zu',
]);

/// The accent a learner most likely wants when only the language is known.
/// Arabic is the standard written language, which Saudi voices read closest to;
/// Portuguese is Brazilian because that is what most courses and films use.
const SN_PREFERRED_REGION = {
  en: 'en-US', es: 'es-ES', pt: 'pt-BR', fr: 'fr-FR', de: 'de-DE', it: 'it-IT', nl: 'nl-NL',
  ar: 'ar-SA', zh: 'zh-CN', sv: 'sv-SE', ru: 'ru-RU', uk: 'uk-UA', tr: 'tr-TR', pl: 'pl-PL',
  fi: 'fi-FI', et: 'et-EE', ja: 'ja-JP', ko: 'ko-KR', he: 'he-IL', el: 'el-GR',
};

/// "pt_BR", "PT-br" and "iw" are all spellings a voice list may use.
function snLangTag(value) {
  const parts = String(value || '').trim().replace(/_/g, '-').split('-').filter(Boolean);
  if (!parts.length) return '';
  let base = parts[0].toLowerCase();
  if (base === 'iw') base = 'he';
  if (base === 'in') base = 'id';
  if (base === 'nb' || base === 'nn') base = 'no';
  if (base === 'tl') base = 'fil';
  if (!/^[a-z]{2,3}$/.test(base)) return '';
  const region = parts.slice(1).find((part) => /^[a-z]{2}$|^\d{3}$/i.test(part));
  return region ? `${base}-${region.toUpperCase()}` : base;
}

const snLangBase = (value) => snLangTag(value).split('-')[0];

/// The language a piece of text must be in, judged by its letters alone.
///
/// Only writing systems that belong to one language - or one language that
/// dominates them - answer here. Latin and plain Cyrillic say little on their
/// own and are left to the context.
function snScriptLanguage(text) {
  const value = String(text || '');
  const count = (pattern) => (value.match(pattern) || []).length;
  const letters = count(/\p{L}/gu) || 1;
  const share = (pattern) => count(pattern) / letters;
  if (share(/[؀-ۿݐ-ݿࢠ-ࣿ]/g) > 0.5) {
    // Persian and Urdu borrow the alphabet and add their own letters.
    if (/[پچژگی]/.test(value)) return /[ٹڈڑںھہے]/.test(value) ? 'ur' : 'fa';
    return 'ar';
  }
  if (share(/[֐-׿]/g) > 0.5) return 'he';
  if (share(/[぀-ヿ]/g) > 0) return 'ja';
  if (share(/[가-힯ᄀ-ᇿ]/g) > 0.3) return 'ko';
  if (share(/[一-鿿㐀-䶿]/g) > 0.5) return 'zh';
  if (share(/[Ͱ-Ͽἀ-῿]/g) > 0.5) return 'el';
  if (share(/[฀-๿]/g) > 0.5) return 'th';
  if (share(/[Ⴀ-ჿ]/g) > 0.5) return 'ka';
  if (share(/[԰-֏]/g) > 0.5) return 'hy';
  if (share(/[ऀ-ॿ]/g) > 0.5) return 'hi';
  if (share(/[Ѐ-ӿ]/g) > 0.5) {
    if (/[іїєґІЇЄҐ]/.test(value)) return 'uk';
    if (/[ўЎ]/.test(value)) return 'be';
    return '';
  }
  return '';
}

/// The likeliest language for a script that several languages share, used
/// only when nothing better is known: plain Cyrillic is most often Russian.
function snScriptFallback(text) {
  const value = String(text || '');
  const letters = (value.match(/\p{L}/gu) || []).length || 1;
  return (value.match(/[Ѐ-ӿ]/g) || []).length / letters > 0.5 ? 'ru' : '';
}

/// How good a voice is, or -1 when it cannot speak this language at all.
///
/// The tiers follow what a listener hears: Microsoft's natural voices are
/// close to a person; Google's network voices are clear; the Google Translate
/// speaker is the same family, a little flatter; Apple's enhanced voices are
/// good; everything else installed locally is the robotic kind.
function snVoiceScore(voice, wanted) {
  const target = snLangTag(wanted);
  const base = target.split('-')[0];
  const name = String(voice.voiceName || voice.name || '');
  const lang = snLangTag(voice.lang);
  if (!base || !lang || lang.split('-')[0] !== base) return -1;
  let score;
  if (/\b(Natural|Neural)\b|\bOnline\b/i.test(name)) score = 100;
  else if (/^Google\b/i.test(name) && voice.remote !== false) score = 80;
  else if (/\((Premium|Enhanced)\)|Siri/i.test(name)) score = 70;
  else if (/espeak/i.test(name)) score = 5;
  else score = 20;
  // The accent that was asked for, or the one most courses teach.
  const region = target.includes('-') ? target : SN_PREFERRED_REGION[base];
  if (region && lang === region) score += 8;
  return score;
}

/// The Google Translate speaker's place in the same ranking.
function snGoogleScore(wanted) {
  return SN_GOOGLE_LANGS.has(snLangBase(wanted)) ? 60 : -1;
}

/// Every voice that can say this language, best first, with the Google
/// Translate speaker slotted in where it belongs.
///
/// With `premium` (a Pro account), Microsoft's natural voice from the server
/// ranks above everything but a natural voice already in this browser - Edge's
/// own are the same voices, and cost nothing.
function snRankVoices(voices, wanted, premium = false) {
  const ranked = (voices || [])
    .map((voice) => ({
      id: voice.voiceName || voice.name,
      lang: voice.lang,
      score: snVoiceScore(voice, wanted),
      // Which engine speaks it. Voices of one engine fail together - Edge's
      // natural voices all need the same online service - so after one of
      // them fails the rest are not worth waiting for.
      engine: voice.extensionId || (voice.remote ? 'remote' : 'local'),
    }))
    .filter((voice) => voice.id && voice.score >= 0);
  const google = snGoogleScore(wanted);
  if (google >= 0) ranked.push({ id: SN_GOOGLE_VOICE, lang: snLangBase(wanted), score: google, engine: SN_GOOGLE_VOICE });
  if (premium && SN_PREMIUM_LANGS.has(snLangBase(wanted))) {
    ranked.push({ id: SN_PREMIUM_VOICE, lang: snLangBase(wanted), score: 104, engine: SN_PREMIUM_VOICE });
  }
  return ranked.sort((left, right) => right.score - left.score);
}

/// The Google Translate addresses for a piece of text, cut where the speaker
/// still accepts it. It refuses anything much over two hundred characters, so a
/// long selection is spoken as a few pieces, cut between words.
function snGoogleSpeechUrls(text, lang, slow) {
  const tag = snLangTag(lang);
  const base = tag.split('-')[0];
  // Google's own codes where they differ from the standard ones.
  const language = base === 'zh' ? 'zh-CN' : base === 'pt' && tag === 'pt-PT' ? 'pt-PT' : base === 'jv' ? 'jw' : base;
  const pieces = [];
  let rest = String(text || '').replace(/\s+/g, ' ').trim();
  while (rest) {
    if (rest.length <= 180) {
      pieces.push(rest);
      break;
    }
    let cut = rest.lastIndexOf(' ', 180);
    const stop = Math.max(rest.lastIndexOf('. ', 180), rest.lastIndexOf(', ', 180));
    if (stop > 60) cut = stop + 1;
    if (cut < 40) cut = 180;
    pieces.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  return pieces.map((piece) =>
    'https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx' +
    `&tl=${encodeURIComponent(language)}&ttsspeed=${slow ? '0.3' : '1'}&q=${encodeURIComponent(piece)}`);
}

/// A sentence to try a voice on. Where none is written down, the language's
/// own name for itself does the job.
const SN_VOICE_SAMPLES = {
  ar: 'مرحبا، كيف حالك اليوم؟', de: 'Guten Morgen, wie geht es dir?', en: 'Nice to meet you. How are you today?',
  es: 'Hola, ¿qué tal estás hoy?', et: 'Tere, kuidas sul täna läheb?', fi: 'Hei, mitä sinulle kuuluu tänään?',
  fr: 'Bonjour, comment ça va aujourd’hui ?', he: 'שלום, מה שלומך היום?', hi: 'नमस्ते, आज आप कैसे हैं?',
  it: 'Ciao, come stai oggi?', ja: 'こんにちは、今日はお元気ですか？', ko: '안녕하세요, 오늘 기분이 어떠세요?',
  nl: 'Hallo, hoe gaat het vandaag met je?', pl: 'Cześć, jak się dzisiaj masz?', pt: 'Olá, como você está hoje?',
  ru: 'Привет, как у тебя дела сегодня?', sv: 'Hej, hur mår du i dag?', tr: 'Merhaba, bugün nasılsın?',
  uk: 'Привіт, як у тебе справи сьогодні?', zh: '你好，你今天怎么样？', el: 'Γεια σου, πώς είσαι σήμερα;',
  cs: 'Ahoj, jak se dnes máš?',
};

function snVoiceSample(lang) {
  const base = snLangBase(lang);
  if (SN_VOICE_SAMPLES[base]) return SN_VOICE_SAMPLES[base];
  try {
    return new Intl.DisplayNames([base], { type: 'language' }).of(base) || base;
  } catch (_) {
    return base;
  }
}
