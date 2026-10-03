/**
 * Guides: a few pages that answer what people actually ask a search engine
 * about learning from subtitles, in all fourteen languages.
 *
 * Google's own rule is people first: a page earns its place by being useful
 * to someone who never installs anything. So each guide is a method or an
 * explanation with real, checked examples, and the app appears only where it
 * is the honest answer. Few pages, written with care - mass-produced pages
 * are what Google calls spam, and this is not that.
 *
 * Addresses: /guides and /guides/<slug> in English, ?lang=<code> for the
 * other thirteen. Every page names its own address as canonical and lists
 * its translations, the way the home page does.
 */
import { HOWTO_GUIDE } from './guides_howto';
import { IDIOMS_GUIDE } from './guides_idioms';
import { SERIES_GUIDE } from './guides_series';

export interface GuideText {
  title: string;
  description: string;
  /** Trusted HTML written in this repository, never user input. */
  body: string;
}

export interface Guide {
  slug: string;
  published: string;
  text: Record<string, GuideText>;
}

export const GUIDES: Guide[] = [SERIES_GUIDE, IDIOMS_GUIDE, HOWTO_GUIDE];
export const GUIDE_LANGUAGES = ['en', 'ru', 'et', 'de', 'fr', 'es', 'it', 'pt', 'pl', 'uk', 'nl', 'tr', 'sv', 'fi'];

const SITE = 'https://subtitlenotes.com';

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English', ru: 'Русский', et: 'Eesti', de: 'Deutsch', fr: 'Français',
  es: 'Español', it: 'Italiano', pt: 'Português', pl: 'Polski', uk: 'Українська',
  nl: 'Nederlands', tr: 'Türkçe', sv: 'Svenska', fi: 'Suomi',
};

/** The words around the guides, in each language. */
const LABELS: Record<string, { guides: string; intro: string; cta: string; ctaNote: string; more: string; also: string }> = {
  en: { guides: 'Guides', intro: 'Short, practical guides to learning a language from what you already watch and read.', cta: 'Try Subtitle Notes', ctaNote: 'For Chrome, Android and Windows. Ten careful translations a day are free.', more: 'More guides', also: 'Also in' },
  ru: { guides: 'Руководства', intro: 'Короткие практичные руководства о том, как учить язык по тому, что вы и так смотрите и читаете.', cta: 'Попробовать Subtitle Notes', ctaNote: 'Для Chrome, Android и Windows. Десять точных переводов в день бесплатно.', more: 'Другие руководства', also: 'На других языках' },
  et: { guides: 'Juhendid', intro: 'Lühikesed praktilised juhendid, kuidas õppida keelt sellest, mida sa niikuinii vaatad ja loed.', cta: 'Proovi Subtitle Notesi', ctaNote: 'Chrome\'ile, Androidile ja Windowsile. Kümme täpset tõlget päevas on tasuta.', more: 'Veel juhendeid', also: 'Teistes keeltes' },
  de: { guides: 'Ratgeber', intro: 'Kurze, praktische Ratgeber dazu, wie Sie mit dem, was Sie ohnehin schauen und lesen, eine Sprache lernen.', cta: 'Subtitle Notes ausprobieren', ctaNote: 'Für Chrome, Android und Windows. Zehn sorgfältige Übersetzungen am Tag sind kostenlos.', more: 'Weitere Ratgeber', also: 'In anderen Sprachen' },
  fr: { guides: 'Guides', intro: 'Des guides courts et pratiques pour apprendre une langue avec ce que vous regardez et lisez déjà.', cta: 'Essayer Subtitle Notes', ctaNote: 'Pour Chrome, Android et Windows. Dix traductions précises par jour sont gratuites.', more: 'Autres guides', also: 'Dans d\'autres langues' },
  es: { guides: 'Guías', intro: 'Guías breves y prácticas para aprender un idioma con lo que ya ves y lees.', cta: 'Probar Subtitle Notes', ctaNote: 'Para Chrome, Android y Windows. Diez traducciones precisas al día son gratis.', more: 'Más guías', also: 'En otros idiomas' },
  it: { guides: 'Guide', intro: 'Guide brevi e pratiche per imparare una lingua con quello che già guardi e leggi.', cta: 'Prova Subtitle Notes', ctaNote: 'Per Chrome, Android e Windows. Dieci traduzioni accurate al giorno sono gratis.', more: 'Altre guide', also: 'In altre lingue' },
  pt: { guides: 'Guias', intro: 'Guias curtos e práticos para aprender um idioma com o que já vê e lê.', cta: 'Experimentar o Subtitle Notes', ctaNote: 'Para Chrome, Android e Windows. Dez traduções cuidadosas por dia são grátis.', more: 'Mais guias', also: 'Noutras línguas' },
  pl: { guides: 'Poradniki', intro: 'Krótkie, praktyczne poradniki o tym, jak uczyć się języka z tego, co i tak oglądasz i czytasz.', cta: 'Wypróbuj Subtitle Notes', ctaNote: 'Dla Chrome, Androida i Windows. Dziesięć dokładnych tłumaczeń dziennie jest za darmo.', more: 'Więcej poradników', also: 'W innych językach' },
  uk: { guides: 'Посібники', intro: 'Короткі практичні посібники про те, як вивчати мову за тим, що ви й так дивитеся та читаєте.', cta: 'Спробувати Subtitle Notes', ctaNote: 'Для Chrome, Android і Windows. Десять точних перекладів на день безкоштовно.', more: 'Інші посібники', also: 'Іншими мовами' },
  nl: { guides: 'Gidsen', intro: 'Korte, praktische gidsen over een taal leren met wat je toch al kijkt en leest.', cta: 'Probeer Subtitle Notes', ctaNote: 'Voor Chrome, Android en Windows. Tien zorgvuldige vertalingen per dag zijn gratis.', more: 'Meer gidsen', also: 'In andere talen' },
  tr: { guides: 'Rehberler', intro: 'Zaten izlediğin ve okuduğun şeylerle dil öğrenmek için kısa, pratik rehberler.', cta: 'Subtitle Notes\'u dene', ctaNote: 'Chrome, Android ve Windows için. Günde on dikkatli çeviri ücretsizdir.', more: 'Diğer rehberler', also: 'Diğer dillerde' },
  sv: { guides: 'Guider', intro: 'Korta, praktiska guider om att lära sig ett språk med det du ändå tittar på och läser.', cta: 'Prova Subtitle Notes', ctaNote: 'För Chrome, Android och Windows. Tio noggranna översättningar om dagen är gratis.', more: 'Fler guider', also: 'På andra språk' },
  fi: { guides: 'Oppaat', intro: 'Lyhyitä käytännön oppaita kielen oppimiseen siitä, mitä katsot ja luet muutenkin.', cta: 'Kokeile Subtitle Notesia', ctaNote: 'Chromelle, Androidille ja Windowsille. Kymmenen tarkkaa käännöstä päivässä on ilmaisia.', more: 'Lisää oppaita', also: 'Muilla kielillä' },
};

export function guidesLabel(lang: string): string {
  return (LABELS[lang] ?? LABELS.en).guides;
}

const escape = (value: string) => value
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const query = (lang: string) => (lang === 'en' ? '' : `?lang=${lang}`);
const indexPath = (lang: string) => `/guides${query(lang)}`;
const guidePath = (slug: string, lang: string) => `/guides/${slug}${query(lang)}`;
const homePath = (lang: string) => (lang === 'en' ? '/' : `/?lang=${lang}`);

/** Every guide address, with its translations side by side, for the sitemap. */
export function guideSitemapEntries(): string[] {
  const entries: string[] = [];
  const block = (pathOf: (lang: string) => string) => {
    const alternates = GUIDE_LANGUAGES
      .map((lang) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${escape(SITE + pathOf(lang))}"/>`)
      .join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${escape(SITE + pathOf('en'))}"/>`;
    for (const lang of GUIDE_LANGUAGES) entries.push(`<url><loc>${escape(SITE + pathOf(lang))}</loc>${alternates}</url>`);
  };
  block(indexPath);
  for (const guide of GUIDES) block((lang) => guidePath(guide.slug, lang));
  return entries;
}

/** The page frame the site's text pages share, passed in from the Worker. */
export interface Shell {
  style: string;
  header: string;
  footer: string;
  favicon: string;
}

const EXTRA_STYLE = `
  .crumb { margin:0 0 1rem; font-size:.9rem; }
  .crumb a { color:var(--soft); text-decoration:none; }
  .crumb a:hover { color:var(--accent); text-decoration:underline; }
  .lede { max-width:62ch; color:var(--soft); font-size:1.08rem; margin:1rem 0 2.2rem; }
  .cta { margin:2.6rem 0 0; padding:1.25rem 1.3rem; border:1px solid var(--hair); border-radius:16px; background:var(--wash); }
  .cta a.button { display:inline-block; margin-bottom:.4rem; padding:.62rem 1.05rem; border-radius:999px; background:var(--accent); color:var(--paper); font-weight:700; text-decoration:none; }
  .cta p { margin:.35rem 0 0; color:var(--soft); font-size:.92rem; }
  .guide-list { list-style:none; padding:0; }
  .guide-list li { padding:1rem 0; border-top:1px solid var(--hair); }
  .guide-list a { font-weight:700; text-decoration:none; }
  .guide-list a:hover { text-decoration:underline; }
  .guide-list p { margin:.3rem 0 0; color:var(--soft); }
  .langs { display:flex; flex-wrap:wrap; gap:.4rem .9rem; font-size:.88rem; }
  .langs a { color:var(--soft); }`;

function head(lang: string, shell: Shell, title: string, description: string, pathOf: (lang: string) => string, data: object): string {
  const alternates = GUIDE_LANGUAGES
    .map((code) => `<link rel="alternate" hreflang="${code}" href="${escape(SITE + pathOf(code))}">`)
    .join('\n');
  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)} | Subtitle Notes</title>
<meta name="description" content="${escape(description)}">
<link rel="canonical" href="${escape(SITE + pathOf(lang))}">
${alternates}
<link rel="alternate" hreflang="x-default" href="${escape(SITE + pathOf('en'))}">
<link rel="icon" href="${shell.favicon}">
<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<style>${shell.style}${EXTRA_STYLE}</style></head><body>${shell.header}<main>`;
}

function languageLinks(lang: string, label: string, pathOf: (lang: string) => string): string {
  return `<h2>${escape(label)}</h2><nav class="langs">${GUIDE_LANGUAGES
    .filter((code) => code !== lang)
    .map((code) => `<a href="${pathOf(code)}" hreflang="${code}" lang="${code}">${LANGUAGE_NAMES[code]}</a>`)
    .join('')}</nav>`;
}

function cta(lang: string): string {
  const t = LABELS[lang] ?? LABELS.en;
  return `<div class="cta"><a class="button" href="${homePath(lang)}">${escape(t.cta)}</a><p>${escape(t.ctaNote)}</p></div>`;
}

/** The list of guides. */
export function guidesIndexPage(lang: string, shell: Shell): string {
  const code = LABELS[lang] ? lang : 'en';
  const t = LABELS[code];
  const data = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${t.guides} | Subtitle Notes`,
    description: t.intro,
    inLanguage: code,
    url: SITE + indexPath(code),
  };
  const items = GUIDES.map((guide) => {
    const text = guide.text[code] ?? guide.text.en;
    return `<li><a href="${guidePath(guide.slug, code)}">${escape(text.title)}</a><p>${escape(text.description)}</p></li>`;
  }).join('');
  return head(code, shell, t.guides, t.intro, indexPath, data) +
    `<h1>${escape(t.guides)}</h1><p class="lede">${escape(t.intro)}</p><ul class="guide-list">${items}</ul>` +
    cta(code) + languageLinks(code, t.also, indexPath) + `</main>${shell.footer}</body></html>`;
}

/** One guide, or null when there is no such guide. */
export function guidePage(slug: string, lang: string, shell: Shell): string | null {
  const guide = GUIDES.find((item) => item.slug === slug);
  if (!guide) return null;
  const code = guide.text[lang] ? lang : 'en';
  const t = LABELS[code] ?? LABELS.en;
  const text = guide.text[code];
  const pathOf = (other: string) => guidePath(guide.slug, other);
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: text.title,
    description: text.description,
    inLanguage: code,
    datePublished: guide.published,
    dateModified: guide.published,
    mainEntityOfPage: SITE + pathOf(code),
    author: { '@type': 'Organization', name: 'Solution Algorithms', url: `${SITE}/` },
    publisher: { '@type': 'Organization', name: 'Solution Algorithms', url: `${SITE}/` },
  };
  const others = GUIDES.filter((item) => item !== guide).map((item) => {
    const other = item.text[code] ?? item.text.en;
    return `<li><a href="${guidePath(item.slug, code)}">${escape(other.title)}</a><p>${escape(other.description)}</p></li>`;
  }).join('');
  return head(code, shell, text.title, text.description, pathOf, data) +
    `<p class="crumb"><a href="${indexPath(code)}">${escape(t.guides)}</a></p>` +
    `<h1>${escape(text.title)}</h1><p class="lede">${escape(text.description)}</p>` +
    text.body + cta(code) +
    `<h2>${escape(t.more)}</h2><ul class="guide-list">${others}</ul>` +
    languageLinks(code, t.also, pathOf) + `</main>${shell.footer}</body></html>`;
}
