/// Natural voices for Pro: Microsoft's neural voices through Azure Speech.
///
/// The browsers' own voices are uneven - Edge carries Microsoft's natural ones,
/// Chrome and Firefox do not, and about twenty languages (Kazakh, Georgian,
/// Persian, Armenian…) have no voice at all outside Edge. This gives every Pro
/// account the same natural voice for ~140 languages in any browser.
///
/// Every answer is kept in Cloudflare's cache under a hash of the voice, the
/// speed and the words, so a word heard once is free the next time, for
/// everybody. Each account also has a daily ceiling, so one account cannot
/// spend the month's allowance.

export interface SpeechEnv {
  DB: D1Database;
  /// An Azure "Speech" resource key, and its region ("westeurope"). Absent
  /// means natural voices are off and clients fall back to their own.
  AZURE_SPEECH_KEY?: string;
  AZURE_SPEECH_REGION?: string;
}

/// Characters one account may have spoken in a day. Cached words do not count.
/// About 250 words a day; at the worst, every day of a month, that is ~120,000
/// characters - under 2 USD at Azure's paid rate, inside a 3 € subscription.
export const SPEECH_CHARS_PER_DAY = 4_000;
const MAX_TEXT = 300;
const CACHE_DAYS = 30;

/// The voice a learner is best served by, per language. Where a language has
/// several accents, the one most courses teach; Portuguese is Portugal's.
const VOICES: Record<string, string> = {
  af: 'af-ZA-AdriNeural', am: 'am-ET-MekdesNeural', ar: 'ar-SA-ZariyahNeural', az: 'az-AZ-BanuNeural',
  bg: 'bg-BG-KalinaNeural', bn: 'bn-IN-TanishaaNeural', bs: 'bs-BA-VesnaNeural', ca: 'ca-ES-JoanaNeural',
  cs: 'cs-CZ-VlastaNeural', cy: 'cy-GB-NiaNeural', da: 'da-DK-ChristelNeural', de: 'de-DE-SeraphinaMultilingualNeural',
  el: 'el-GR-AthinaNeural', en: 'en-US-AvaMultilingualNeural', es: 'es-ES-ElviraNeural', et: 'et-EE-AnuNeural',
  eu: 'eu-ES-AinhoaNeural', fa: 'fa-IR-DilaraNeural', fi: 'fi-FI-NooraNeural', fil: 'fil-PH-BlessicaNeural',
  fr: 'fr-FR-DeniseNeural', ga: 'ga-IE-OrlaNeural', gl: 'gl-ES-SabelaNeural', gu: 'gu-IN-DhwaniNeural',
  he: 'he-IL-HilaNeural', hi: 'hi-IN-SwaraNeural', hr: 'hr-HR-GabrijelaNeural', hu: 'hu-HU-NoemiNeural',
  hy: 'hy-AM-AnahitNeural', id: 'id-ID-GadisNeural', is: 'is-IS-GudrunNeural', it: 'it-IT-ElsaNeural',
  ja: 'ja-JP-NanamiNeural', jv: 'jv-ID-SitiNeural', ka: 'ka-GE-EkaNeural', kk: 'kk-KZ-AigulNeural',
  km: 'km-KH-SreymomNeural', kn: 'kn-IN-SapnaNeural', ko: 'ko-KR-SunHiNeural', lo: 'lo-LA-KeomanyNeural',
  lt: 'lt-LT-OnaNeural', lv: 'lv-LV-EveritaNeural', mk: 'mk-MK-MarijaNeural', ml: 'ml-IN-SobhanaNeural',
  mn: 'mn-MN-YesuiNeural', mr: 'mr-IN-AarohiNeural', ms: 'ms-MY-YasminNeural', mt: 'mt-MT-GraceNeural',
  my: 'my-MM-NilarNeural', nb: 'nb-NO-PernilleNeural', no: 'nb-NO-PernilleNeural', ne: 'ne-NP-HemkalaNeural',
  nl: 'nl-NL-FennaNeural', pl: 'pl-PL-ZofiaNeural', ps: 'ps-AF-LatifaNeural', pt: 'pt-PT-RaquelNeural',
  ro: 'ro-RO-AlinaNeural', ru: 'ru-RU-SvetlanaNeural', si: 'si-LK-ThiliniNeural', sk: 'sk-SK-ViktoriaNeural',
  sl: 'sl-SI-PetraNeural', so: 'so-SO-UbaxNeural', sq: 'sq-AL-AnilaNeural', sr: 'sr-RS-SophieNeural',
  su: 'su-ID-TutiNeural', sv: 'sv-SE-SofieNeural', sw: 'sw-KE-ZuriNeural', ta: 'ta-IN-PallaviNeural',
  te: 'te-IN-ShrutiNeural', th: 'th-TH-PremwadeeNeural', tr: 'tr-TR-EmelNeural', uk: 'uk-UA-PolinaNeural',
  ur: 'ur-PK-UzmaNeural', uz: 'uz-UZ-MadinaNeural', vi: 'vi-VN-HoaiMyNeural', zh: 'zh-CN-XiaoxiaoNeural',
  zu: 'zu-ZA-ThandoNeural',
};

/// Thrown as messages; errors.ts turns them into the reader's language and
/// index.ts gives them a code clients can act on.
export const SPEECH_NEEDS_PRO = 'Natural voices are part of Director’s Cut';
export const SPEECH_OFF = 'Natural voices are not available right now';
export const SPEECH_DAY_FULL = 'Enough listening for today - natural voices come back tomorrow';
export const SPEECH_NO_VOICE = 'There is no natural voice for this language';

/// The voice for a language tag such as "pt", "pt-BR" or "ar-EG".
export function speechVoice(tag: string): string | null {
  const parts = String(tag || '').replace(/_/g, '-').split('-');
  const base = (parts[0] || '').toLowerCase();
  return VOICES[base === 'iw' ? 'he' : base === 'tl' ? 'fil' : base] ?? null;
}

export function speechLanguages(): string[] {
  return Object.keys(VOICES);
}

const escapeXml = (value: string) =>
  value.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]!));

async function hash(value: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

let tableReady = false;
async function spendToday(env: SpeechEnv, userId: string, chars: number): Promise<boolean> {
  if (!tableReady) {
    await env.DB.prepare(
      'CREATE TABLE IF NOT EXISTS speech_use (user_id TEXT NOT NULL, day TEXT NOT NULL, chars INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id, day))',
    ).run();
    tableReady = true;
  }
  const day = new Date().toISOString().slice(0, 10);
  const row = await env.DB.prepare('SELECT chars FROM speech_use WHERE user_id = ? AND day = ?').bind(userId, day).first<any>();
  if (Number(row?.chars ?? 0) + chars > SPEECH_CHARS_PER_DAY) return false;
  await env.DB.prepare(
    `INSERT INTO speech_use (user_id, day, chars) VALUES (?, ?, ?)
     ON CONFLICT(user_id, day) DO UPDATE SET chars = chars + excluded.chars`,
  ).bind(userId, day, chars).run();
  return true;
}

/// The spoken words as MP3. `pro` is decided by the caller from the account.
export async function speak(
  env: SpeechEnv, ctx: ExecutionContext, userId: string, pro: boolean,
  input: { text?: unknown; lang?: unknown; slow?: unknown },
): Promise<Response> {
  if (!pro) throw new Error(SPEECH_NEEDS_PRO);
  if (!env.AZURE_SPEECH_KEY || !env.AZURE_SPEECH_REGION) throw new Error(SPEECH_OFF);
  const text = String(input.text ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);
  if (!text) throw new Error('Nothing to read');
  const voice = speechVoice(String(input.lang ?? ''));
  if (!voice) throw new Error(SPEECH_NO_VOICE);
  const slow = input.slow === true;
  const locale = voice.split('-').slice(0, 2).join('-');

  // Heard before, by anybody: no call, nothing counted.
  const key = new Request(`https://speech-cache.subtitlenotes.com/${await hash(`${voice}|${slow}|${text}`)}.mp3`);
  const cache = (caches as any).default as Cache;
  const kept = await cache.match(key);
  if (kept) return new Response(kept.body, { headers: { 'Content-Type': 'audio/mpeg', 'X-Voice': voice, 'X-Cache': 'hit' } });

  if (!(await spendToday(env, userId, text.length))) throw new Error(SPEECH_DAY_FULL);
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${locale}">`
    + `<voice name="${voice}"><prosody rate="${slow ? '-35%' : '-5%'}">${escapeXml(text)}</prosody></voice></speak>`;
  const answer = await fetch(`https://${env.AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': env.AZURE_SPEECH_KEY,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'User-Agent': 'subtitle-notes',
    },
    body: ssml,
  });
  if (!answer.ok) throw new Error(SPEECH_OFF);
  const audio = await answer.arrayBuffer();
  ctx.waitUntil(cache.put(key, new Response(audio, {
    headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': `public, max-age=${CACHE_DAYS * 86400}` },
  })));
  return new Response(audio, { headers: { 'Content-Type': 'audio/mpeg', 'X-Voice': voice, 'X-Cache': 'miss' } });
}
