/// The front door, in the language the reader's browser asks for.
///
/// The first version of this page was English with a Russian answer in the
/// example - which explains nothing to a Russian reader, who cannot read the
/// question, and nothing to anybody else, who cannot read the answer. The
/// whole argument for the thing existing is that one example, so it is the one
/// piece that has to be in the reader's own language.
///
/// The example is always a foreign line read in the reader's own language,
/// because that is the only shape in which it demonstrates anything. For most
/// readers the foreign line is English, which is what they are learning. For
/// an English reader it is French: an English line answered in English shows
/// no translation happening at all.
///
/// The 2026-10 page keeps that argument and gives it room: words in fourteen
/// languages drift behind the page in depth and the camera moves through them
/// as you scroll; the tutorial is the phone app's own film (thumb on the edge,
/// finger along the line) beside the browser's version of the same gesture;
/// and a visitor can try one real reading without an account. Every sentence
/// lives in home_copy.ts.

import { brandFavicon, brandIcon } from './brand';
import { guidesLabel } from './guides';
import { DEMO_LINES, FIELD_WORDS, GALLERY_LINES, HOME_TEXT, MORE, SEO_TEXT } from './home_copy';

export const HOME_LANGUAGES = Object.keys(HOME_TEXT);

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English', ru: 'Русский', et: 'Eesti', de: 'Deutsch', fr: 'Français',
  es: 'Español', it: 'Italiano', pt: 'Português', pl: 'Polski', uk: 'Українська',
  nl: 'Nederlands', tr: 'Türkçe', sv: 'Svenska', fi: 'Suomi',
};

const TERMS_LABEL: Record<string, string> = {
  en: 'Terms', ru: 'Условия', et: 'Tingimused', de: 'Bedingungen',
  fr: 'Conditions', es: 'Términos', it: 'Termini', pt: 'Termos',
  pl: 'Warunki', uk: 'Умови', nl: 'Voorwaarden', tr: 'Koşullar',
  sv: 'Villkor', fi: 'Ehdot',
};

const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/// A line with the picked expression wrapped, so it can be lit. `inside` is
/// markup that travels with the pick - the cursor, the finger.
function marked(line: string, mark: string, inside = ''): string {
  const at = line.indexOf(mark);
  if (at < 0) return escape(line);
  return escape(line.slice(0, at)) + '<span class="pick">' + escape(mark) + inside + '</span>' +
    escape(line.slice(at + mark.length));
}

/// The dark frame: the brand's one image. Lamp, blinds, a rim-lit figure,
/// dust in the light, grain - all CSS, never a still from a real film.
///
/// Seven scenes in one hand - the same grain, vignette, warm practical light
/// and rim-lit silhouettes - so every frame on the page is a different moment
/// of the same kind of film rather than one still repeated.
type Scene = 'window' | 'duo' | 'street' | 'car' | 'stage' | 'rain' | 'sea';
const MOTES = '<div class="motes"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>';
const SCENES: Record<Scene, string> = {
  window: '<div class="blinds"></div><i class="fig" style="--x:20%;--w:30%"></i>' + MOTES,
  duo: '<div class="pend"><i class="cord"></i><i class="shade"></i><i class="cone"></i></div><i class="tbl"></i>' +
    '<i class="fig" style="--x:12%;--w:23%;--b:-8%;--rx:7px"></i><i class="fig" style="--x:65%;--w:23%;--b:-8%;--rx:-7px"></i>' + MOTES,
  street: '<i class="post"></i><i class="lampcone"></i><i class="wet"></i><i class="rainfall"></i>' +
    '<i class="fig" style="--x:56%;--w:17%;--b:4%;--rx:-5px"></i>',
  car: '<i class="bokeh"></i><i class="glass"></i><i class="dash"></i>' +
    '<i class="fig" style="--x:9%;--w:30%;--b:-14%;--rim:rgba(140,190,255,.55);--rx:4px"></i>' +
    '<i class="fig" style="--x:57%;--w:30%;--b:-14%;--rim:rgba(255,170,120,.5);--rx:-4px"></i>',
  stage: '<i class="curt l"></i><i class="curt r"></i><i class="spot"></i><i class="floor"></i>' +
    '<i class="fig" style="--x:35%;--w:30%;--b:2%;--rx:0px;--ry:-8px"></i>' + MOTES,
  rain: '<i class="city"></i><i class="drops"></i><i class="streaks"></i>' +
    '<i class="fig" style="--x:2%;--w:34%;--rim:rgba(150,190,255,.5);--rx:6px"></i>',
  sea: '<i class="sky"></i><i class="sun"></i><i class="shimmer"></i><i class="pier"></i>' +
    '<i class="fig" style="--x:66%;--w:13%;--b:21%;--rx:-4px"></i>',
};

function film(inner: string, cls = '', scene: Scene = 'window'): string {
  return `<div class="film sc-${scene} ${cls}"><div class="scene">${SCENES[scene]}</div>${inner}</div>`;
}

/// The headline with its key phrase picked out the way the product picks a
/// word out of a subtitle: a marker that draws itself across it.
function headline(h1: string, pick = ''): string {
  const at = pick ? h1.indexOf(pick) : -1;
  if (at < 0) return escape(h1);
  return escape(h1.slice(0, at)) + '<span class="hl">' + escape(pick) + '</span>' + escape(h1.slice(at + pick.length));
}

const CURSOR ='<svg class="cur" viewBox="0 0 12 18" aria-hidden="true"><path d="M1 1l9.5 9.5H6.2l2.4 5.2-2 .9-2.4-5.3L1 14.6z" fill="#fff" stroke="#111" stroke-width="1"/></svg>';

function answer(head: string, meaning: string, save: string, saved: string, cls: string): string {
  return `<div class="answer ${cls}"><div class="hw">${escape(head)}</div><div class="win">${escape(meaning)}</div>` +
    `<div class="act"><span class="save"><span class="s1">${escape(save)}</span><span class="s2">${escape(saved)} ✓</span><i class="tap"></i></span></div></div>`;
}

/// One page in fourteen languages. English lives at the plain address,
/// which is also what a visitor without a language preference is shown;
/// every other language at ?lang=. Each version names itself as the one to
/// index and lists the others, so none of them reads as a copy.
function seoLinks(code: string): string {
  const site = 'https://subtitlenotes.com';
  const homeOf = (lang: string) => (lang === 'en' ? `${site}/` : `${site}/?lang=${lang}`);
  return [
    `<link rel="canonical" href="${homeOf(code)}">`,
    ...HOME_LANGUAGES.map((lang) => `<link rel="alternate" hreflang="${lang}" href="${homeOf(lang)}">`),
    `<link rel="alternate" hreflang="x-default" href="${site}/">`,
  ].join('\n');
}

/// What the page is, for search engines that read schema.org: the site, who
/// publishes it, and the app - free, on Android, Windows and Chrome. No
/// rating is claimed: Google shows stars only for real reviews collected on
/// the site itself, and inventing them is what gets a site penalised.
function structuredData(code: string, description: string, links: Record<string, string>): string {
  const site = 'https://subtitlenotes.com';
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${site}/#website`, name: 'Subtitle Notes', url: `${site}/`, inLanguage: code, publisher: { '@id': `${site}/#publisher` } },
      { '@type': 'Organization', '@id': `${site}/#publisher`, name: 'Solution Algorithms', url: `${site}/`, email: 'solutionalgorithms@gmail.com' },
      {
        '@type': 'SoftwareApplication',
        name: 'Subtitle Notes',
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Android, Windows, Chrome',
        description,
        url: code === 'en' ? `${site}/` : `${site}/?lang=${code}`,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
        publisher: { '@id': `${site}/#publisher` },
        ...(links.browser || links.android ? { sameAs: [links.browser, links.android].filter(Boolean) } : {}),
      },
    ],
  };
  // "<" escaped so no text inside can ever close the script element.
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

export function homePage(lang: string, links: Record<string, string> = {}): string {
  const code = HOME_TEXT[lang] ? lang : 'en';
  const t = { ...HOME_TEXT[code], ...MORE[code] };
  const seo = SEO_TEXT[code] ?? SEO_TEXT.en;
  const e = (key: string) => escape(t[key] ?? MORE.en[key] ?? HOME_TEXT.en[key] ?? '');
  const g = (key: string) => (MORE[code] as Record<string, string>)[key] ?? (GALLERY_LINES as Record<string, string>)[key];
  // Real sentences on the card, as they are on Tatoeba (ids 3162722 and
  // 11215191, 11522941 and 9194449): the word the page is about, once in the
  // scene's sense and once in another. An English reader's word is French.
  const life = code === 'en'
    ? { same: "Tom n'est pas dans son assiette.", other: "Il a mangé tout ce qu'il y avait dans son assiette." }
    : { same: 'He has a clean record.', other: 'Tom broke a world record.' };
  const lifeSentence = (sentence: string) => marked(sentence, String(t.mark ?? ''));

  const options = HOME_LANGUAGES.map(
    (name) => '<option value="' + name + '"' + (name === code ? ' selected' : '') + '>' +
      escape(LANGUAGE_NAMES[name] ?? name) + '</option>',
  ).join('');

  const steps = (prefix: string) => [1, 2, 3, 4].map((n) =>
    `<li class="step${n === 1 ? ' on' : ''}" data-step="${n}"><div class="si"><span class="n">${n}</span><div class="st"><h3>${e(prefix + n + 'T')}</h3><div class="sb"><p>${e(prefix + n + 'B')}</p></div></div></div></li>`,
  ).join('');

  // Never offer a line in the reader's own language: nothing would happen.
  const lines = DEMO_LINES.filter((line) => line.lang !== code);
  if (code === 'en') lines.sort((a, b) => Number(a.lang === 'en') - Number(b.lang === 'en'));

  // Each line gets a scene that suits it: the stage for "break a leg", rain
  // for the weather - and for an English reader's French lines, the rain for
  // "il pleut des cordes" and the sea for "la mer à boire".
  const galleryScenes: Scene[] = code === 'en' ? ['car', 'rain', 'sea'] : ['sea', 'stage', 'rain'];
  const gallery = [1, 2, 3].map((n) => `
    <figure class="gal-card">
      ${film(`<div class="sub">${marked(g('g' + n + 'line'), g('g' + n + 'mark'))}</div>`, 'gal-film', galleryScenes[n - 1])}
      <figcaption>
        <span class="lbl">${e('dict')}</span><s class="lose">${e('g' + n + 'wrong')}</s>
        <span class="lbl">${e('ours')}</span><b class="win">${e('g' + n + 'right')}</b>
      </figcaption>
    </figure>`).join('');

  const faq = [1, 2, 3, 4, 5, 6].map((n) =>
    `<details><summary>${e('q' + n)}</summary><p>${e('a' + n)}</p></details>`).join('');

  const month = escape(t.priceMonth).replace('{p}', '<b>3 €</b>');

  const data = {
    lang: code,
    field: FIELD_WORDS,
    pills: [...new Set([...Object.values(HOME_TEXT).map((x) => x.right), 'No one wants a record.', "Il n'est pas dans son assiette."])],
    lines,
    say: {
      hint: t.tryHint, working: t.tryWorking, limit: t.tryLimit, error: t.tryError,
    },
  };
  const json = JSON.stringify(data).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="${code}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400..800&display=swap">
<link rel="icon" href="${brandFavicon}">
${seoLinks(code)}
<title>${escape(seo.title)}</title>
<meta name="description" content="${escape(seo.description)}">
${structuredData(code, seo.description, links)}
<meta property="og:title" content="${e('h1')}">
<meta property="og:description" content="${e('lede')}">
<style>${CSS}</style></head><body>
<canvas id="field" aria-hidden="true"></canvas>
<div class="page">

<header class="top">
  <a class="brand" href="/?lang=${code}"><span class="glyph">${brandIcon()}</span><span class="wordmark">Subtitle Notes</span></a>
  <nav class="nav" aria-label="Subtitle Notes">
    <a href="#how">${e('navHow')}</a><a href="#try">${e('navTry')}</a><a href="#pro">${e('navPro')}</a><a href="#faq">${e('navFaq')}</a>
  </nav>
  ${links.browser ? `<a class="button small" href="${escape(links.browser)}">${e('linkBrowser')}</a>` : ''}
</header>

<section class="hero">
  <div class="hero-top">
    <h1>${headline(t.h1, t.h1pick)}</h1>
    <div class="hero-side">
      <p class="lede">${e('lede')}</p>
      <div class="cta">
        ${links.browser ? `<a class="button" href="${escape(links.browser)}">${e('linkBrowser')}</a>` : ''}
        <a class="button quiet" href="#try">${e('navTry')}</a>
      </div>
    </div>
  </div>
  <div class="hero-shot" aria-hidden="true">
    ${film(`<div class="sub">${marked(t.line, t.mark, CURSOR + `<span class="answer hero-card">
        <span class="hc-word">${e('mark')}</span>
        <span class="hc-row hc-dict"><span class="lbl">${e('dict')}</span><span class="lose">${e('wrong')}</span></span>
        <span class="hc-row hc-ours"><span class="lbl">${e('ours')}</span><span class="win">${e('right')}</span></span>
      </span>`)}</div>`, 'hero-film', 'duo')}
  </div>
  <p class="hero-note">${e('note')}</p>
</section>

<section class="how" id="how">
  <h2>${e('howTitle')}</h2>
  <div class="how-pin" id="howPin"><div class="how-sticky">
  <div class="tabs" role="tablist">
    <button role="tab" id="tab-browser" aria-controls="how-browser" aria-selected="true">${e('browserT')}</button>
    <button role="tab" id="tab-phone" aria-controls="how-phone" aria-selected="false" tabindex="-1">${e('phoneT')}</button>
  </div>

  <div class="how-panels">
  <div class="how-panel" id="how-browser" role="tabpanel" aria-labelledby="tab-browser">
    <div class="how-grid">
      <div class="stage-wrap"><div class="stage" data-kind="browser" data-step="1" aria-hidden="true">
        <div class="win-frame">
          <div class="win-bar"><i></i><i></i><i></i><span></span></div>
          <div class="win-body">
            ${film(`<div class="sub">${marked(t.line, t.mark, CURSOR)}</div>
              <div class="ctl"><b class="ctl-play"></b><span class="ctl-bar"><i></i></span></div>
              ${answer(t.mark, t.right, t.save, t.saved, 'b-card')}`, 'vid', 'street')}
            <div class="page-txt">
              <span class="sk" style="width:84%"></span><span class="sk" style="width:96%"></span>
              <p class="sentence">${marked(g('g3line'), g('g3mark'), '<i class="mk"></i>' + CURSOR)}</p>
              <span class="sk" style="width:72%"></span><span class="sk" style="width:90%"></span><span class="sk" style="width:46%"></span>
              ${answer(g('g3mark'), t.g3right, t.save, t.saved, 'p-card')}
            </div>
          </div>
        </div>
        <div class="key"><span>${e('ctrl')}</span></div>
      </div></div>
      <ol class="steps">${steps('b')}</ol>
    </div>
  </div>

  <div class="how-panel" id="how-phone" role="tabpanel" aria-labelledby="tab-phone" hidden>
    <div class="how-grid">
      <div class="stage-wrap"><div class="stage" data-kind="phone" data-step="1" aria-hidden="true">
        <div class="phone land"><i class="cam"></i>${film(`<i class="disc thumb"></i>
          <div class="sub">${marked(t.line, t.mark, '<i class="disc finger"></i>')}</div>
          ${answer(t.mark, t.right, t.save, t.saved, 'ph-card')}<div class="prog"><i></i></div>`, 'screen', 'car')}</div>
        <div class="phone tall"><i class="cam"></i>${film(`<i class="disc edge"></i>
          <div class="sub">${marked(t.line, t.mark)}</div>
          ${answer(t.mark, t.right, t.save, t.saved, 'tall-card')}`, 'screen tall-screen', 'stage')}</div>
      </div></div>
      <ol class="steps">${steps('p')}</ol>
    </div>
  </div>
  </div>
  </div></div>
</section>

<section class="try" id="try">
  <h2>${e('tryTitle')}</h2>
  <p class="section-lede">${e('tryLede')}</p>
  <div class="try-box">
    <div class="try-main">
      ${film('<div class="sub try-sub" id="trySub"></div>', 'try-film')}
      <p class="try-hint" id="tryHint" aria-live="polite">${e('tryHint')}</p>
      <div class="try-out" id="tryOut" hidden>
        <div class="col"><span class="lbl">${e('dict')}</span><p class="dict" id="tryDict"></p></div>
        <div class="col ours"><span class="lbl">${e('ours')}</span><p class="term" id="tryTerm"></p><p class="syn" id="trySyn"></p><p class="tnote" id="tryNote"></p></div>
      </div>
    </div>
    <div class="try-side">
      <div class="try-lines" id="tryLines"></div>
      <form class="try-own" id="tryOwn">
        <label for="tryInput">${e('tryOwn')}</label>
        <div class="row"><input id="tryInput" maxlength="160" autocomplete="off" spellcheck="false"><button class="button small" type="submit">${e('tryGo')}</button></div>
      </form>
    </div>
  </div>
</section>

<section class="gallery">
  <h2>${e('galTitle')}</h2>
  <div class="gal-strip">${gallery}</div>
</section>

<section class="does">
  <h2>${e('doesTitle')}</h2>
  <div class="bento">
    <div class="cell keep">
      <div class="note-card" aria-hidden="true"><div class="hw">${e('mark')}</div><p class="src">“${e('line')}”</p><p class="mean">${e('right')}</p></div>
      <div><h3>${e('keepT')}</h3><p>${e('keepB')}</p></div>
    </div>
    <div class="cell one">
      <div class="devs" aria-hidden="true"><span class="dev lap"></span><span class="dev ph"></span><span class="dev pc"></span><span class="lib">${e('oneT')}</span></div>
      <h3>${e('oneT')}</h3><p>${e('oneB')}</p>
    </div>
    <div class="cell back">
      <div class="hop" aria-hidden="true"><div class="track">
        <span class="stop" style="--x: 0%"><i></i><b>1</b></span><span class="stop" style="--x: 33.333%"><i></i><b>3</b></span>
        <span class="stop" style="--x: 66.667%"><i></i><b>7</b></span><span class="stop" style="--x: 100%"><i></i><b>16</b></span>
        <span class="rider"><span class="chip">${e('mark')}</span></span>
      </div></div>
      <h3>${e('backT')}</h3><p>${e('backB')}</p>
    </div>
    <div class="cell say">
      <div class="mine" aria-hidden="true"><span class="lbl">${e('mine')}</span><div class="field"><span class="typed">${e('right')}</span><i class="caret"></i></div></div>
      <div><h3>${e('sayT')}</h3><p>${e('sayB')}</p></div>
    </div>
    <div class="cell life">
      <div><h3>${e('lifeT')}</h3><p>${e('lifeB')}</p></div>
      <div class="life-card" aria-hidden="true">
        <div class="hw">${e('mark')} <span>${e('lifeMean')}</span></div>
        <p class="lbl">${e('lifeSame')}</p>
        <p class="ex">${lifeSentence(life.same)}</p><p class="tr">${e('lifeT1')}</p>
        <p class="lbl other">${e('lifeOther')} <span class="tag">${e('lifeSense')}</span></p>
        <p class="ex">${lifeSentence(life.other)}</p><p class="tr">${e('lifeT2')}</p>
        <p class="by">${e('lifeBy')} ↗</p>
      </div>
    </div>
  </div>
</section>

<section class="get" id="get">
  <h2>${e('whereTitle')}</h2>
  <div class="rows">
    <div class="get-row"><h3>${e('browserT')}</h3><p>${e('browserB')}</p><span class="keys">${e('ctrl')} + ${e('drag')}</span>${links.browser ? `<a class="button" href="${escape(links.browser)}">${e('linkBrowser')}</a>` : ''}</div>
    <div class="get-row"><h3>${e('phoneT')}</h3><p>${e('phoneB')}</p><span class="keys">Android</span>${links.android ? `<a class="button quiet" href="${escape(links.android)}">${e('linkPhone')}</a>` : ''}</div>
    <div class="get-row"><h3>${e('pcT')}</h3><p>${e('pcB')}</p><span class="keys">${e('ctrl')} + Alt + S</span>${links.desktop ? `<a class="button quiet" href="${escape(links.desktop)}">${e('linkPc')}</a>` : ''}</div>
  </div>
  <p class="note">${e('alpha')}</p>
</section>

<section class="price" id="pro">
  <h2>${e('priceTitle')}</h2>
  <div class="plans">
    <div class="plan">
      <h3>${e('freeT')}</h3><p class="amount"><b>0 €</b></p>
      <ul><li>${e('free1')}</li><li>${e('free2')}</li><li>${e('free3')}</li><li>${e('free4')}</li></ul>
    </div>
    <div class="plan pro">
      <h3>${e('proT')}</h3><p class="amount">${month}</p><p class="year">${e('proYear')}</p>
      <ul><li>${e('pro1')}</li><li>${e('pro2')}</li><li>${e('pro3')}</li><li>${e('pro4')}</li></ul>
      <a class="button" href="/pro?lang=${code}">${e('proCta')}</a>
    </div>
  </div>
  <p class="note">${e('keyNote')}</p>
</section>

<section class="faq-wrap" id="faq">
  <h2>${e('faqTitle')}</h2>
  <div class="faq">${faq}</div>
</section>

<footer>
  <nav>
    <a href="/guides${code === 'en' ? '' : `?lang=${code}`}">${escape(guidesLabel(code))}</a>
    <a href="/privacy">${e('fPrivacy')}</a>
    <a href="/terms">${escape(TERMS_LABEL[code] ?? TERMS_LABEL.en)}</a>
    <a href="/delete-account">${e('fDelete')}</a>
    <a href="/library?lang=${code}">${e('fLibrary')}</a>
    <a href="https://github.com/mjandreas125/subtitle-notes">${e('fSource')}</a>
  </nav>
  <div>${e('fTag')}</div>
  <div class="picker">
    <label for="lang">${e('langLabel')}</label>
    <select id="lang">${options}</select>
  </div>
</footer>

</div>
<script id="home-data" type="application/json">${json}</script>
<script>${JS}</script>
</body></html>`;
}

/* ------------------------------------------------------------------ style */

const CSS = String.raw`
:root {
  --paper: #faf8f4; --ink: #14201c; --soft: #5d6d67; --hair: #e4dfd5;
  --accent: #1e7a4c; --wash: #e7f2ea; --card: #ffffff;
  --glow: #46d68f; --shade: 20 32 28;
  --r-frame: 18px; --r-card: 14px;
  --font: "Manrope", "Segoe UI", system-ui, -apple-system, Roboto, "Helvetica Neue", sans-serif;
  --ease: cubic-bezier(.22, .8, .28, 1);
}
@media (prefers-color-scheme: dark) {
  :root {
    --paper: #101614; --ink: #eaf1ed; --soft: #93a49c; --hair: #26332e;
    --accent: #64c795; --wash: #17241f; --card: #151d1a; --shade: 0 0 0;
  }
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0; background: var(--paper); color: var(--ink);
  font: 16px/1.6 var(--font); -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}
a { color: var(--accent); }
h1, h2, h3 { text-wrap: balance; }
p { margin: 0 0 1rem; text-wrap: pretty; }

/* Text on the paper carries a halo of the paper itself, so a word drifting
   behind a sentence never shows through the letters. Not inside the film. */
.page :is(h1, h2, h3, p, li, summary, label, .lbl) { text-shadow: 0 0 .35em var(--paper), 0 0 .12em var(--paper); }
.page .film *, .page .answer * { text-shadow: none; }

/* Layers: the drifting words, then the page. */
#field { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 0; pointer-events: none; }
.page { position: relative; z-index: 1; max-width: 74rem; margin: 0 auto; padding: 0 clamp(1rem, 4vw, 2.5rem) 4rem; }
section { padding: clamp(4.5rem, 10vw, 8rem) 0 0; scroll-margin-top: 1rem; }
h2 { margin: 0 0 1.6rem; font-size: clamp(1.75rem, 3.6vw, 2.6rem); line-height: 1.12; letter-spacing: -.03em; font-weight: 700; max-width: 22ch; }
h3 { margin: 0 0 .4rem; font-size: 1.08rem; letter-spacing: -.015em; line-height: 1.3; }
.section-lede { color: var(--soft); font-size: 1.1rem; max-width: 52ch; margin: -.6rem 0 2rem; }
.lbl { display: block; font-size: .74rem; font-weight: 700; letter-spacing: .04em; color: var(--soft); }

/* Buttons: one shape - full pill - for everything you press. */
.button {
  display: inline-flex; align-items: center; justify-content: center; white-space: nowrap;
  padding: .74rem 1.3rem; border-radius: 999px; border: 1px solid transparent;
  background: var(--accent); color: var(--paper); font: 650 .98rem/1 var(--font); text-decoration: none; cursor: pointer;
  transition: transform .16s var(--ease), background-color .16s ease, border-color .16s ease;
}
.button:hover { transform: translateY(-1px); }
.button:active { transform: translateY(1px) scale(.99); }
.button.quiet { background: color-mix(in srgb, var(--card) 70%, transparent); color: var(--ink); border-color: var(--hair); }
.button.quiet:hover { border-color: var(--accent); }
.button.small { padding: .55rem 1rem; font-size: .9rem; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 6px; }

/* ---- header */
.top { display: flex; align-items: center; gap: 1.5rem; padding: 1.2rem 0; }
.brand { display: flex; align-items: center; gap: .6rem; color: var(--ink); text-decoration: none; margin-right: auto; }
.glyph { width: 30px; height: 30px; }
.glyph svg { display: block; width: 100%; height: 100%; }
.wordmark { font-weight: 700; letter-spacing: -.02em; font-size: 1.05rem; }
.nav { display: flex; gap: 1.4rem; }
.nav a { color: var(--soft); text-decoration: none; font-size: .95rem; font-weight: 550; }
.nav a:hover { color: var(--ink); }
@media (max-width: 860px) { .nav { display: none; } }
@media (max-width: 420px) { .top .button { display: none; } }

/* ---- hero */
/* The opening: a big headline whose key phrase is marked the way the product
   marks a word, the pitch and the buttons beside it, and under them one wide
   frame of film - a conversation at a table - that the camera slowly pushes
   into while the line is read. */
.hero { padding-top: clamp(1.2rem, 4vw, 3.2rem); }
.hero-top { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: clamp(1.5rem, 4vw, 4rem); align-items: end; }
.hero h1 { margin: 0; font-size: clamp(2.6rem, 6.2vw, 5.4rem); line-height: 1.01; letter-spacing: -.04em; font-weight: 800; max-width: 12ch; animation: enter .9s var(--ease) both; }
.hl {
  -webkit-box-decoration-break: clone; box-decoration-break: clone; padding: 0 .04em;
  background: linear-gradient(transparent 58%, color-mix(in srgb, var(--accent) 30%, transparent) 58%, color-mix(in srgb, var(--accent) 30%, transparent) 92%, transparent 92%) no-repeat 0 0 / 0% 100%;
  animation: marker 1.2s var(--ease) .7s forwards;
}
@keyframes marker { to { background-size: 100% 100%; } }
@keyframes enter { from { opacity: 0; transform: translateY(26px); } to { opacity: 1; transform: none; } }
.hero-side { padding-bottom: .5rem; animation: enter .9s var(--ease) .15s both; }
.hero .lede { font-size: clamp(1.05rem, 1.6vw, 1.22rem); color: var(--soft); max-width: 42ch; margin-bottom: 1.6rem; }
.cta { display: flex; flex-wrap: wrap; gap: .7rem; }
.hero-shot { position: relative; margin-top: clamp(2rem, 4.5vw, 3.6rem); animation: enter 1.1s var(--ease) .3s both; }
.hero-film { aspect-ratio: 21 / 9; border-radius: 26px; }
.hero-film .scene { transform-origin: 46% 64%; animation: push 18s ease-in-out infinite alternate; }
@keyframes push { from { transform: scale(1); } to { transform: scale(1.07) translate(-1%, 1%); } }
.hero-note { margin: 1.4rem 0 0; max-width: 62ch; color: var(--soft); font-size: .98rem; }
@media (max-width: 860px) {
  .hero-top { grid-template-columns: minmax(0, 1fr); align-items: start; }
  .hero h1 { max-width: 13ch; }
  .hero-film { aspect-ratio: 4 / 3.2; border-radius: 20px; }
}

/* ---- the film frame */
.film {
  position: relative; overflow: hidden; isolation: isolate; container-type: inline-size;
  border-radius: var(--r-frame); color: #fff;
  background:
    radial-gradient(60% 72% at 80% 26%, rgba(255, 184, 112, .27), transparent 62%),
    radial-gradient(42% 52% at 10% 8%, rgba(110, 160, 255, .14), transparent 62%),
    linear-gradient(165deg, #1d2830 0%, #10171b 58%, #0a0f12 100%);
  box-shadow: 0 1px 0 rgba(255, 255, 255, .06) inset, 0 40px 80px -40px rgb(var(--shade) / .6);
}
.scene { position: absolute; inset: 0; overflow: hidden; }
.scene > i, .scene > div { position: absolute; display: block; pointer-events: none; }
.scene > .motes { inset: 0; }

/* A silhouette: head and shoulders, lit from one side. --x/--w place it,
   --b lifts it, --rim/--rx/--ry say where the light comes from. */
.fig { left: var(--x, 20%); bottom: var(--b, -3%); width: var(--w, 30%); aspect-ratio: 1 / 1.08; }
.fig::before { content: ""; position: absolute; left: 31%; top: 0; width: 38%; aspect-ratio: .84; border-radius: 50%; background: #05080a; box-shadow: var(--rx, 5px) var(--ry, -3px) 12px -5px var(--rim, rgba(255, 190, 125, .6)); }
.fig::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 60%; border-radius: 48% 48% 0 0 / 62% 62% 0 0; background: #05080a; box-shadow: calc(var(--rx, 5px) * 1.7) calc(var(--ry, -3px) * 2) 16px -9px var(--rim, rgba(255, 190, 125, .55)); }

/* Window: a lamp behind venetian blinds. */
.sc-window .blinds {
  inset: -10%; transform: skewY(-7deg);
  background: repeating-linear-gradient(180deg, rgba(255, 212, 156, .13) 0 6px, transparent 6px 15px);
  -webkit-mask: radial-gradient(30% 40% at 78% 34%, #000 18%, transparent 72%);
          mask: radial-gradient(30% 40% at 78% 34%, #000 18%, transparent 72%);
}

/* Two people at a table under one pendant lamp that sways a little. */
.sc-duo .scene { background: radial-gradient(42% 70% at 50% 0%, rgba(255, 196, 128, .3), transparent 72%), linear-gradient(180deg, #1c1d1f 0%, #111415 60%, #0a0c0d 100%); }
.sc-duo .pend { left: 50%; top: 0; width: 64%; height: 100%; margin-left: -32%; transform-origin: 50% 0; animation: sway 7s ease-in-out infinite alternate; }
.sc-duo .cord { position: absolute; left: 50%; top: 0; width: 1px; height: 13%; background: rgba(255, 255, 255, .18); }
.sc-duo .shade { position: absolute; left: 50%; top: 13%; width: 13%; height: 7%; margin-left: -6.5%; background: #0c0d0e; clip-path: polygon(30% 0, 70% 0, 100% 100%, 0 100%); box-shadow: 0 6px 20px rgba(255, 200, 130, .5); }
.sc-duo .shade::after { content: ""; position: absolute; left: 25%; right: 25%; bottom: -12%; height: 40%; border-radius: 50%; background: rgba(255, 226, 170, .95); filter: blur(2px); }
.sc-duo .cone { position: absolute; left: 0; right: 0; top: 19%; bottom: 0; background: linear-gradient(rgba(255, 210, 150, .2), rgba(255, 210, 150, .02) 80%); clip-path: polygon(45% 0, 55% 0, 82% 100%, 18% 100%); }
.sc-duo .tbl { left: 16%; right: 16%; top: 71%; height: 4%; border-radius: 3px; background: #15100c; box-shadow: 0 -1px 0 rgba(255, 200, 140, .45), 0 10px 26px rgba(0, 0, 0, .6); }
.sc-duo .motes i { left: 47% !important; top: 40% !important; }
.sc-duo .motes i:nth-child(odd) { left: 53% !important; top: 30% !important; }
@keyframes sway { from { transform: rotate(-1.6deg); } to { transform: rotate(1.6deg); } }

/* A street at night: one lamp, rain, the wet road giving the light back. */
.sc-street .scene { background: radial-gradient(28% 40% at 76% 20%, rgba(255, 190, 120, .26), transparent 70%), linear-gradient(180deg, #0d1520 0%, #0b1119 62%, #090c10 100%); }
.sc-street .post { left: 76%; top: 16%; width: 1%; height: 90%; background: #05080a; }
.sc-street .post::before { content: ""; position: absolute; left: -260%; top: -2%; width: 600%; aspect-ratio: 2.4; border-radius: 40% 40% 10% 10%; background: #05080a; box-shadow: 0 6px 18px rgba(255, 196, 128, .7); }
.sc-street .lampcone { left: 56%; right: 4%; top: 20%; bottom: 0; background: linear-gradient(rgba(255, 200, 140, .16), rgba(255, 200, 140, .03)); clip-path: polygon(46% 0, 54% 0, 100% 100%, 0 100%); }
.sc-street .wet { left: 0; right: 0; bottom: 0; height: 24%; background: radial-gradient(14% 100% at 77% 100%, rgba(255, 196, 128, .22), transparent 70%), linear-gradient(to top, rgba(120, 150, 190, .08), transparent); }
.sc-street .rainfall { inset: -20% 0 0; background: repeating-linear-gradient(105deg, rgba(200, 220, 255, .09) 0 1px, transparent 1px 11px); animation: fall 1.1s linear infinite; }
@keyframes fall { from { transform: translateY(-8%); } to { transform: translateY(8%); } }

/* A car at night: city lights sliding past the windscreen, two heads. */
.sc-car .scene { background: linear-gradient(180deg, #0b0f15 0%, #0e131a 56%, #050608 57%, #040506 100%); }
.sc-car .bokeh {
  left: -20%; right: -20%; top: 0; height: 57%; filter: blur(3px);
  background:
    radial-gradient(4% 9% at 12% 40%, rgba(255, 176, 96, .55), transparent 70%),
    radial-gradient(3% 7% at 26% 62%, rgba(255, 90, 80, .45), transparent 70%),
    radial-gradient(5% 11% at 41% 34%, rgba(120, 200, 220, .35), transparent 70%),
    radial-gradient(3% 7% at 55% 58%, rgba(255, 210, 150, .5), transparent 70%),
    radial-gradient(4% 9% at 69% 44%, rgba(255, 120, 90, .4), transparent 70%),
    radial-gradient(3% 6% at 83% 66%, rgba(160, 210, 255, .45), transparent 70%),
    radial-gradient(5% 10% at 94% 38%, rgba(255, 190, 110, .45), transparent 70%);
  animation: pass 9s linear infinite;
}
.sc-car .glass { left: 0; right: 0; top: 0; height: 57%; background: linear-gradient(115deg, transparent 30%, rgba(255, 255, 255, .05) 42%, transparent 52%); }
.sc-car .dash { left: 0; right: 0; top: 56.6%; height: 1px; background: linear-gradient(90deg, transparent, rgba(120, 220, 200, .4), transparent); box-shadow: 0 0 12px rgba(120, 220, 200, .35); }
@keyframes pass { from { transform: translateX(8%); } to { transform: translateX(-8%); } }

/* A stage: curtains, one spotlight, one figure in it. */
.sc-stage .scene { background: radial-gradient(26% 80% at 50% 0%, rgba(255, 236, 200, .22), transparent 72%), linear-gradient(180deg, #160c0e 0%, #0d0809 100%); }
.sc-stage .curt { top: 0; bottom: 0; width: 24%; background: repeating-linear-gradient(90deg, #3d1219 0 7%, #220a0e 7% 14%); box-shadow: inset 0 -40px 60px rgba(0, 0, 0, .6); transform-origin: 50% 0; animation: drape 6s ease-in-out infinite alternate; }
.sc-stage .curt.l { left: 0; }
.sc-stage .curt.r { right: 0; animation-delay: -3s; }
.sc-stage .spot { left: 20%; right: 20%; top: 0; bottom: 0; background: linear-gradient(rgba(255, 240, 210, .2), rgba(255, 240, 210, .05)); clip-path: polygon(43% 0, 57% 0, 78% 100%, 22% 100%); }
.sc-stage .floor { left: 25%; right: 25%; bottom: -6%; height: 20%; border-radius: 50%; background: radial-gradient(rgba(255, 236, 200, .2), transparent 70%); }
.sc-stage .motes i { left: 50% !important; }
@keyframes drape { from { transform: skewX(-1deg); } to { transform: skewX(1.2deg); } }

/* Rain on a window, the city out of focus behind it. */
.sc-rain .scene { background: linear-gradient(170deg, #111b25 0%, #0b1118 100%); }
.sc-rain .city {
  inset: 0; filter: blur(4px);
  background:
    radial-gradient(3% 5% at 50% 30%, rgba(255, 190, 110, .5), transparent 70%),
    radial-gradient(4% 6% at 64% 52%, rgba(140, 190, 255, .4), transparent 70%),
    radial-gradient(3% 5% at 78% 26%, rgba(255, 160, 110, .45), transparent 70%),
    radial-gradient(5% 7% at 88% 58%, rgba(255, 210, 150, .4), transparent 70%),
    radial-gradient(3% 4% at 58% 72%, rgba(170, 220, 255, .35), transparent 70%);
}
.sc-rain .drops {
  inset: 0;
  background:
    radial-gradient(circle at 37% 21%, rgba(255, 255, 255, .26) 0 .7px, rgba(255, 255, 255, .05) 1.4px, transparent 2.4px) 0 0 / 47px 61px,
    radial-gradient(circle at 71% 64%, rgba(255, 255, 255, .22) 0 1px, rgba(255, 255, 255, .05) 2px, transparent 3px) 13px 29px / 73px 53px,
    radial-gradient(circle at 18% 83%, rgba(255, 255, 255, .2) 0 1.4px, rgba(255, 255, 255, .05) 2.6px, transparent 3.6px) 31px 7px / 101px 89px,
    radial-gradient(circle at 52% 47%, rgba(255, 255, 255, .18) 0 .6px, transparent 1.6px) 5px 17px / 29px 37px;
}
.sc-rain .streaks { inset: -30% 0 0; background: repeating-linear-gradient(90deg, transparent 0 46px, rgba(255, 255, 255, .06) 46px 47px, transparent 47px 83px); -webkit-mask: linear-gradient(transparent, #000 30%, transparent 60%, #000 85%, transparent); mask: linear-gradient(transparent, #000 30%, transparent 60%, #000 85%, transparent); animation: slide 5s linear infinite; }
@keyframes slide { from { transform: translateY(-12%); } to { transform: translateY(12%); } }

/* Dusk by the sea: a low sun, light on the water, someone at the end of a pier. */
.sc-sea .sky { inset: 0; background: linear-gradient(180deg, #141a2b 0%, #2a2537 34%, #5b3d3f 51%, #1a1f29 52%, #0c1015 100%); }
.sc-sea .sun { left: 26%; top: 41%; width: 10%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(rgba(255, 210, 160, .95), rgba(255, 170, 120, .5) 45%, transparent 70%); clip-path: inset(0 0 46% 0); box-shadow: 0 0 60px 20px rgba(255, 160, 110, .18); }
.sc-sea .shimmer { left: 0; right: 0; top: 52%; bottom: 0; background: repeating-linear-gradient(180deg, rgba(255, 196, 150, .2) 0 1px, transparent 1px 7px); -webkit-mask: radial-gradient(22% 70% at 31% 0%, #000, transparent 75%); mask: radial-gradient(22% 70% at 31% 0%, #000, transparent 75%); animation: glint 4s ease-in-out infinite alternate; }
.sc-sea .pier { left: 52%; right: -2%; bottom: 20%; height: 2.4%; background: #05080a; }
@keyframes glint { from { opacity: .55; transform: translateX(-1%); } to { opacity: 1; transform: translateX(1%); } }
.film::after {
  content: ""; position: absolute; inset: 0; z-index: 3; pointer-events: none;
  background-image: radial-gradient(rgba(255, 255, 255, .07) .55px, transparent .8px); background-size: 3px 3px;
  box-shadow: inset 0 0 90px rgba(0, 0, 0, .62);
}
.motes i { position: absolute; width: 2px; height: 2px; border-radius: 50%; background: rgba(255, 222, 176, .8); opacity: 0; animation: mote 8s linear infinite; }
.motes i:nth-child(1) { left: 70%; top: 40%; animation-delay: -1s; }
.motes i:nth-child(2) { left: 78%; top: 55%; animation-delay: -3.4s; }
.motes i:nth-child(3) { left: 84%; top: 30%; animation-delay: -5.1s; }
.motes i:nth-child(4) { left: 66%; top: 62%; animation-delay: -2.2s; width: 3px; height: 3px; }
.motes i:nth-child(5) { left: 88%; top: 48%; animation-delay: -6.6s; }
.motes i:nth-child(6) { left: 74%; top: 24%; animation-delay: -4.4s; }
.motes i:nth-child(7) { left: 81%; top: 66%; animation-delay: -7.3s; width: 3px; height: 3px; }
@keyframes mote { 0% { transform: translate(0, 0); opacity: 0; } 15% { opacity: .9; } 85% { opacity: .6; } 100% { transform: translate(-26px, -54px); opacity: 0; } }

.sub {
  position: absolute; left: 50%; bottom: 9%; transform: translateX(-50%); z-index: 4;
  max-width: 90%; padding: .28em .6em; border-radius: 8px; background: rgba(0, 0, 0, .62);
  font-size: clamp(11px, 4.1cqw, 26px); font-weight: 600; line-height: 1.32; text-align: center; white-space: nowrap;
}
.pick {
  position: relative; border-radius: 4px; padding: 0 .06em;
  background: linear-gradient(rgba(70, 214, 143, .44), rgba(70, 214, 143, .44)) no-repeat 0 0 / 0% 100%;
}
.cur { position: absolute; width: .8em; height: 1.15em; right: -.45em; bottom: -.75em; opacity: 0; filter: drop-shadow(0 2px 2px rgba(0, 0, 0, .6)); }

.answer {
  position: absolute; z-index: 5; font-size: clamp(10px, 2.9cqw, 16px);
  min-width: 13em; max-width: 60%; padding: .8em 1em .85em; border-radius: var(--r-card);
  background: rgba(16, 22, 20, .95); border: 1px solid rgba(255, 255, 255, .1); color: #eaf3f0;
  box-shadow: 0 24px 50px -20px rgba(0, 0, 0, .85); opacity: 0;
}
.answer .hw { font-weight: 650; font-size: 1.08em; letter-spacing: -.01em; }
.answer .lbl { color: #92a7ad; font-size: .72em; margin-top: .6em; letter-spacing: .03em; }
.answer .lose { position: relative; display: inline-block; color: #92a7ad; }
.answer .lose::after { content: ""; position: absolute; left: 0; top: 54%; height: 1.5px; width: 0; background: currentColor; }
.answer .win { color: var(--glow); font-weight: 650; margin-top: .2em; }
.answer .act { margin-top: .7em; }
.save { position: relative; display: inline-grid; padding: .32em .9em; border-radius: 999px; background: rgba(70, 214, 143, .16); color: var(--glow); font-weight: 650; font-size: .86em; }
.save > span { grid-area: 1 / 1; text-align: center; }
.save .s2 { opacity: 0; }
.tap, .disc { position: absolute; z-index: 7; border-radius: 50%; background: rgba(255, 255, 255, .34); border: 2px solid rgba(255, 255, 255, .75); box-shadow: 0 0 0 6px rgba(255, 255, 255, .1); opacity: 0; pointer-events: none; }
.tap { width: 2.1em; height: 2.1em; left: 50%; top: 50%; margin: -1.05em 0 0 -1.05em; }

/* Hero: the line, the word lit left to right, the card, the dictionary's
   answer ruled through and the right one rising into its place. */
/* The card stands on the word it explains, the way the real one does: a
   tail points down at the pick, the dictionary's answer is ruled through,
   and the right one arrives large, in the accent, with a little light. */
.hero-card {
  left: 50%; bottom: calc(100% + 1.1em); top: auto; right: auto; transform: translateX(-50%);
  font-size: clamp(11px, 2.2cqw, 17px); font-weight: 400; white-space: normal; text-align: left;
  width: max-content; min-width: 14em; max-width: min(26em, 70cqw); padding: 1em 1.15em 1.05em;
  background: linear-gradient(180deg, rgba(22, 32, 28, .96), rgba(12, 18, 16, .96));
  border: 1px solid rgba(70, 214, 143, .32); border-radius: 16px;
  box-shadow: 0 26px 60px -18px rgba(0, 0, 0, .85), 0 0 46px -12px rgba(70, 214, 143, .45);
}
.hero-card::after { content: ""; position: absolute; left: 50%; top: 100%; width: 14px; height: 14px; margin: -7px 0 0 -7px; transform: rotate(45deg); background: rgb(12, 18, 16); border-right: 1px solid rgba(70, 214, 143, .32); border-bottom: 1px solid rgba(70, 214, 143, .32); }
.hero-card > span { display: block; }
.hc-word { font-weight: 700; font-size: 1.05em; letter-spacing: -.01em; color: #fff; padding-bottom: .55em; margin-bottom: .55em; border-bottom: 1px solid rgba(255, 255, 255, .08); }
.hc-row .lbl { margin: 0 0 .15em; font-size: .7em; letter-spacing: .05em; text-transform: uppercase; color: #8fa49e; }
.hc-dict .lose { font-size: .95em; color: #9aaba6; }
.hc-ours { margin-top: .75em; }
.hc-ours .lbl { color: var(--glow); }
.hero-card .win { display: block; font-size: 1.45em; line-height: 1.2; font-weight: 750; letter-spacing: -.02em; color: var(--glow); text-shadow: 0 0 18px rgba(70, 214, 143, .45); }
.hero-shot.play .pick { animation: h-pick 7.6s var(--ease) infinite; }
.hero-shot.play .cur { animation: h-cur 7.6s var(--ease) infinite; }
.hero-shot.play .hero-card { animation: h-card 7.6s var(--ease) infinite; }
.hero-shot.play .lose::after { animation: h-strike 7.6s var(--ease) infinite; }
.hero-shot.play .hero-card .win { animation: h-win 7.6s var(--ease) infinite; }
@keyframes h-pick { 0%, 9% { background-size: 0% 100%; } 24%, 93% { background-size: 100% 100%; } 100% { background-size: 0% 100%; } }
@keyframes h-cur { 0%, 5% { opacity: 0; transform: translateX(-4em); } 9% { opacity: 1; transform: translateX(-4em); } 24% { opacity: 1; transform: none; } 34%, 100% { opacity: 0; transform: none; } }
@keyframes h-card { 0%, 25% { opacity: 0; transform: translate(-50%, 12px) scale(.96); } 32%, 93% { opacity: 1; transform: translate(-50%, 0); } 100% { opacity: 0; transform: translate(-50%, 6px); } }
@keyframes h-strike { 0%, 36% { width: 0; } 44%, 100% { width: 100%; } }
@keyframes h-win { 0%, 46% { opacity: 0; transform: translateY(8px); filter: blur(4px); } 56%, 100% { opacity: 1; transform: none; filter: none; } }
@media (prefers-reduced-motion: reduce) { .hero-card { opacity: 1; } .hero-card .lose::after { width: 100%; } }

/* ---- tutorial */
.tabs { display: inline-flex; gap: .25rem; padding: .3rem; border-radius: 999px; background: var(--card); border: 1px solid var(--hair); margin-bottom: 1rem; }
.tabs button { border: 0; background: transparent; color: var(--soft); font: 650 .95rem/1 var(--font); padding: .65rem 1.15rem; border-radius: 999px; cursor: pointer; transition: background-color .2s ease, color .2s ease; }
.tabs button[aria-selected="true"] { background: var(--accent); color: var(--paper); }
/* The whole tutorial is one pinned screen: the tabs, the stage and all four
   steps stay in view while the section scrolls past underneath, and the
   scroll only decides which step is playing. No empty stretches between
   steps; a line beside them fills as you go. */
.how-pin { position: relative; height: 340vh; }
.how-sticky { position: sticky; top: 0; height: 100dvh; display: flex; flex-direction: column; justify-content: center; gap: clamp(.8rem, 2.4vh, 1.6rem); padding: 1rem 0; }
.how-sticky .tabs { align-self: flex-start; margin: 0; }
/* Both panels share one cell, so the screen is always as tall as the taller
   of the two and switching tabs never moves anything. */
.how-panels { display: grid; }
.how-panel { grid-area: 1 / 1; display: grid; }
.how-panel > .how-grid { height: 100%; }
.how-panel[hidden] { display: block; visibility: hidden; pointer-events: none; }
.how-grid { display: grid; grid-template-columns: minmax(0, .85fr) minmax(0, 1.3fr); gap: clamp(2rem, 5vw, 4.5rem); align-items: center; }
.how-grid .steps { grid-column: 1; grid-row: 1; }
.stage-wrap { grid-column: 2; grid-row: 1; }
.steps { list-style: none; margin: 0; padding: 0; position: relative; --p: 0; }
.steps::before, .steps::after { content: ""; position: absolute; left: calc(1.05rem - 1px); top: var(--top, 1.8rem); width: 2px; border-radius: 2px; }
.steps::before { height: var(--len, 0px); background: var(--hair); }
.steps::after { height: var(--fill, 0px); background: var(--accent); transition: height .25s linear; }
.step { position: relative; z-index: 1; padding: .75rem 0; opacity: .45; transition: opacity .45s var(--ease); cursor: pointer; }
.step.on { opacity: 1; }
.step .si { display: flex; gap: 1rem; align-items: flex-start; }
.step .n { flex: 0 0 auto; width: 2.1rem; height: 2.1rem; border-radius: 50%; display: grid; place-items: center; background: var(--paper); border: 2px solid var(--hair); color: var(--soft); font-weight: 750; font-size: .9rem; transition: background-color .3s ease, border-color .3s ease, color .3s ease; }
.step.done .n { border-color: var(--accent); color: var(--accent); }
.step.on .n { background: var(--accent); border-color: var(--accent); color: var(--paper); box-shadow: 0 0 0 5px color-mix(in srgb, var(--accent) 18%, transparent); }
.step h3 { font-size: clamp(1.1rem, 1.9vw, 1.4rem); letter-spacing: -.025em; margin: .3rem 0 0; }
.sb { display: grid; grid-template-rows: 1fr; transition: grid-template-rows .45s var(--ease); }
.sb > p { overflow: hidden; min-height: 0; color: var(--soft); font-size: 1rem; max-width: 40ch; margin: 0; padding-top: .4rem; }
@media (max-width: 860px) {
  .how-pin { height: 320vh; }
  .how-sticky { justify-content: flex-start; gap: .6rem; padding-top: .8rem; }
  .how-grid { grid-template-columns: minmax(0, 1fr); gap: .8rem; }
  .how-grid .steps, .stage-wrap { grid-column: 1; grid-row: auto; }
  .step { padding: .4rem 0; }
  .step h3 { font-size: 1.02rem; }
  .step:not(.on) .sb { grid-template-rows: 0fr; }
  .sb > p { font-size: .95rem; }
}

.stage { position: relative; width: 100%; aspect-ratio: 4 / 3; container-type: inline-size; }
.stage { max-width: calc((100dvh - 9rem) * 4 / 3); margin-left: auto; }
@media (max-width: 860px) { .stage { aspect-ratio: 16 / 10.5; width: min(100%, calc(36dvh * 1.52)); margin: 0 auto; } }

/* Browser stage: a window playing a film, the key under it. */
.win-frame { position: absolute; left: 3%; right: 3%; top: 4%; bottom: 15%; border-radius: 2.4cqw; overflow: hidden; background: var(--card); border: 1px solid var(--hair); box-shadow: 0 30px 60px -36px rgb(var(--shade) / .55); display: flex; flex-direction: column; }
.win-bar { flex: 0 0 auto; display: flex; align-items: center; gap: .9cqw; padding: 1.4cqw 1.8cqw; border-bottom: 1px solid var(--hair); }
.win-bar i { width: 1.3cqw; height: 1.3cqw; border-radius: 50%; background: var(--hair); }
.win-bar span { margin-left: 2cqw; height: 2.6cqw; flex: 1; max-width: 46%; border-radius: 999px; background: var(--wash); }
.win-body { position: relative; flex: 1; }
.vid { position: absolute; inset: 0; border-radius: 0; box-shadow: none; transition: opacity .5s var(--ease), transform .6s var(--ease); }
.vid .sub { bottom: 15%; }
.ctl { position: absolute; z-index: 5; left: 3%; right: 3%; bottom: 4%; display: flex; align-items: center; gap: 2cqw; }
.ctl-play { width: 0; height: 0; border-left: 1.8cqw solid #fff; border-top: 1.1cqw solid transparent; border-bottom: 1.1cqw solid transparent; opacity: .85; }
.ctl-bar { flex: 1; height: .5cqw; border-radius: 9px; background: rgba(255, 255, 255, .22); overflow: hidden; }
.ctl-bar i { display: block; height: 100%; width: 36%; background: var(--glow); animation: prog 22s linear infinite; }
@keyframes prog { from { width: 28%; } to { width: 72%; } }
.b-card { right: 4%; bottom: 31%; }
.key { position: absolute; left: 5%; bottom: 1%; font-size: 3.1cqw; }
.key span { display: inline-block; min-width: 3.4em; padding: .45em .8em .4em; border-radius: .5em; text-align: center; background: #fbfaf6; color: #13201b; font-weight: 700; border: 1px solid #d8d2c6; border-bottom-width: 4px; box-shadow: 0 6px 14px -8px rgb(var(--shade) / .5); transition: transform .14s ease, border-bottom-width .14s ease; }
.page-txt { position: absolute; inset: 0; padding: 5cqw 6cqw; display: flex; flex-direction: column; gap: 1.6cqw; opacity: 0; transform: translateY(4%); transition: opacity .5s var(--ease), transform .6s var(--ease); background: var(--card); color: var(--ink); font-size: 2.7cqw; }
.sk { display: block; height: 1.4cqw; border-radius: 9px; background: var(--hair); }
.sentence { margin: .4cqw 0; font-weight: 600; font-size: 1.15em; }
.sentence .pick { background-image: linear-gradient(color-mix(in srgb, var(--accent) 30%, transparent), color-mix(in srgb, var(--accent) 30%, transparent)); }
.mk { position: absolute; right: -1.4em; top: 50%; width: 1.1em; height: 1.1em; margin-top: -.55em; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 .25em color-mix(in srgb, var(--accent) 22%, transparent); opacity: 0; transform: scale(.4); }
.p-card { position: relative; align-self: flex-end; margin-top: 1cqw; font-size: 2.5cqw; }

.stage[data-kind="browser"][data-step="1"] .key span,
.stage[data-kind="browser"][data-step="2"] .key span,
.stage[data-kind="browser"][data-step="3"] .key span { transform: translateY(3px); border-bottom-width: 1px; }
.stage[data-kind="browser"][data-step="1"] .vid .sub { text-decoration: underline dashed rgba(255, 255, 255, .45); text-underline-offset: .28em; }
.stage[data-kind="browser"][data-step="1"] .vid .cur { animation: b1-cur 2.4s var(--ease) infinite; }
@keyframes b1-cur { 0% { opacity: 0; transform: translate(-5em, .6em); } 30%, 80% { opacity: 1; transform: translate(-4em, 0); } 100% { opacity: 0; transform: translate(-4em, 0); } }
.stage[data-kind="browser"][data-step="2"] .vid .pick { animation: b2-pick 3s var(--ease) infinite; }
.stage[data-kind="browser"][data-step="2"] .vid .cur { animation: b2-cur 3s var(--ease) infinite; }
@keyframes b2-pick { 0%, 12% { background-size: 0% 100%; } 52%, 100% { background-size: 100% 100%; } }
@keyframes b2-cur { 0%, 6% { opacity: 0; transform: translateX(-4em); } 12% { opacity: 1; transform: translateX(-4em); } 52%, 88% { opacity: 1; transform: none; } 100% { opacity: 0; transform: none; } }
.stage[data-kind="browser"]:is([data-step="2"], [data-step="3"]) .ctl-play { width: 1.9cqw; height: 2.2cqw; border: 0; border-left: .65cqw solid #fff; border-right: .65cqw solid #fff; }
.stage[data-kind="browser"]:is([data-step="2"], [data-step="3"]) .vid .motes i,
.stage[data-kind="browser"]:is([data-step="2"], [data-step="3"]) .ctl-bar i { animation-play-state: paused; }
.stage[data-kind="browser"][data-step="3"] .vid .pick { background-size: 100% 100%; }
.stage[data-kind="browser"][data-step="3"] .b-card { animation: card-in .5s var(--ease) both; }
.stage[data-kind="browser"][data-step="3"] .b-card .tap { animation: tap 3.6s var(--ease) infinite; }
.stage[data-kind="browser"][data-step="3"] .b-card .s1 { animation: s1 3.6s var(--ease) infinite; }
.stage[data-kind="browser"][data-step="3"] .b-card .s2 { animation: s2 3.6s var(--ease) infinite; }
.stage[data-kind="browser"][data-step="4"] .vid { opacity: 0; transform: translateY(-6%) scale(.97); }
.stage[data-kind="browser"][data-step="4"] .page-txt { opacity: 1; transform: none; }
.stage[data-kind="browser"][data-step="4"] .sentence .pick { animation: b4-pick 4.4s var(--ease) infinite; }
.stage[data-kind="browser"][data-step="4"] .sentence .mk { animation: b4-mk 4.4s var(--ease) infinite; }
.stage[data-kind="browser"][data-step="4"] .sentence .cur { right: -1.6em; animation: b4-cur 4.4s var(--ease) infinite; }
.stage[data-kind="browser"][data-step="4"] .p-card { animation: b4-card 4.4s var(--ease) infinite; }
@keyframes b4-pick { 0%, 8% { background-size: 0% 100%; } 26%, 94% { background-size: 100% 100%; } 100% { background-size: 0% 100%; } }
@keyframes b4-mk { 0%, 26% { opacity: 0; transform: scale(.4); } 32%, 94% { opacity: 1; transform: none; } 100% { opacity: 0; } }
@keyframes b4-cur { 0%, 30% { opacity: 0; transform: translate(2em, 1em); } 40%, 46% { opacity: 1; transform: none; } 50% { transform: scale(.9); } 56% { opacity: 1; transform: none; } 66%, 100% { opacity: 0; } }
@keyframes b4-card { 0%, 50% { opacity: 0; transform: translateY(8px); } 58%, 94% { opacity: 1; transform: none; } 100% { opacity: 0; } }
@keyframes card-in { from { opacity: 0; transform: translateY(10px) scale(.98); } to { opacity: 1; transform: none; } }
@keyframes tap { 0%, 22% { opacity: 0; transform: scale(1.4); } 30% { opacity: 1; transform: scale(1); } 38% { opacity: 1; transform: scale(.82); } 50%, 100% { opacity: 0; transform: scale(.82); } }
@keyframes s1 { 0%, 37% { opacity: 1; } 41%, 100% { opacity: 0; } }
@keyframes s2 { 0%, 37% { opacity: 0; } 41%, 100% { opacity: 1; } }

/* Phone stage: the app's own film, touch shown as Android shows it. */
.phone { position: absolute; border-radius: 6cqw; padding: 1.6cqw; background: #0b0f10; box-shadow: 0 0 0 1px rgba(255, 255, 255, .06) inset, 0 40px 70px -40px rgb(var(--shade) / .7); transition: opacity .55s var(--ease), transform .75s var(--ease); }
.phone .screen { width: 100%; height: 100%; border-radius: 4.6cqw; box-shadow: none; }
.phone .cam { position: absolute; z-index: 8; width: 1.3cqw; height: 1.3cqw; border-radius: 50%; background: #1d2427; }
.phone.land { left: 3%; right: 3%; top: 18%; aspect-ratio: 2.08; }
.phone.land .cam { left: .55cqw; top: 50%; margin-top: -.65cqw; }
.phone.tall { left: 50%; top: 2%; height: 96%; aspect-ratio: 1 / 2.08; border-radius: 4.5cqw; padding: 1.3cqw; opacity: 0; transform: translateX(-50%) rotate(14deg) scale(.92); }
.phone.tall .screen { border-radius: 3.4cqw; }
.phone.tall .cam { left: 50%; top: .25cqw; margin-left: -.65cqw; }
.tall-screen .fig { --x: 22% !important; --w: 56% !important; }
.tall-screen .sub { white-space: normal; width: 82%; bottom: 30%; font-size: 7.2cqw; }
.ph-card { left: 50%; bottom: 30%; transform: translateX(-50%); min-width: 12em; }
.tall-card { left: 8%; right: 8%; bottom: 46%; min-width: 0; max-width: none; font-size: 6.4cqw; }
.disc { width: 6cqw; height: 6cqw; }
.thumb { left: -1.6cqw; top: 50%; margin-top: -3cqw; transform: scale(.6); transition: opacity .35s var(--ease), transform .35s var(--ease); }
.finger { width: 1.9em; height: 1.9em; left: 0; top: 50%; margin: -.95em 0 0 -.95em; }
.edge { width: 16cqw; height: 16cqw; left: 50%; top: -3cqw; margin-left: -8cqw; }
.prog { position: absolute; left: 4%; right: 4%; bottom: 3.5%; height: .45cqw; border-radius: 9px; background: rgba(255, 255, 255, .18); z-index: 5; overflow: hidden; }
.prog i { display: block; height: 100%; background: rgba(255, 255, 255, .7); animation: prog 22s linear infinite; }

.stage[data-kind="phone"]:is([data-step="1"], [data-step="2"]) .land .motes i,
.stage[data-kind="phone"]:is([data-step="1"], [data-step="2"]) .prog i { animation-play-state: paused; }
.stage[data-kind="phone"]:is([data-step="1"], [data-step="2"], [data-step="3"]) .thumb { opacity: 1; transform: none; }
.stage[data-kind="phone"][data-step="1"] .thumb { animation: ring 1.8s ease-out infinite; }
@keyframes ring { 0% { box-shadow: 0 0 0 0 rgba(255, 255, 255, .35); } 100% { box-shadow: 0 0 0 4cqw rgba(255, 255, 255, 0); } }
.stage[data-kind="phone"][data-step="2"] .land .pick { animation: p2-pick 3.4s var(--ease) infinite; }
.stage[data-kind="phone"][data-step="2"] .finger { animation: p2-finger 3.4s var(--ease) infinite; }
.stage[data-kind="phone"][data-step="2"] .ph-card { animation: p2-card 3.4s var(--ease) infinite; }
@keyframes p2-pick { 0%, 10% { background-size: 0% 100%; } 50%, 100% { background-size: 100% 100%; } }
@keyframes p2-finger { 0% { left: -12%; opacity: 0; } 10% { opacity: 1; left: 0%; } 50% { left: 100%; opacity: 1; } 60%, 100% { left: 100%; opacity: 0; } }
@keyframes p2-card { 0%, 52% { opacity: 0; transform: translate(-50%, 10px); } 62%, 94% { opacity: 1; transform: translate(-50%, 0); } 100% { opacity: 0; transform: translate(-50%, 4px); } }
.stage[data-kind="phone"][data-step="3"] .land .pick { background-size: 100% 100%; }
.stage[data-kind="phone"][data-step="3"] .ph-card { animation: p3-card 4.4s var(--ease) infinite; }
.stage[data-kind="phone"][data-step="3"] .ph-card .tap { animation: tap 4.4s var(--ease) infinite; }
.stage[data-kind="phone"][data-step="3"] .ph-card .s1 { animation: s1 4.4s var(--ease) infinite; }
.stage[data-kind="phone"][data-step="3"] .ph-card .s2 { animation: s2 4.4s var(--ease) infinite; }
.stage[data-kind="phone"][data-step="3"] .thumb { animation: p3-thumb 4.4s var(--ease) infinite; }
@keyframes p3-card { 0% { opacity: 0; transform: translate(-50%, 6px); } 8%, 70% { opacity: 1; transform: translate(-50%, 0); } 80%, 100% { opacity: 0; transform: translate(-50%, 0); } }
@keyframes p3-thumb { 0%, 62% { opacity: 1; transform: none; } 70%, 92% { opacity: 0; transform: scale(.6); } 100% { opacity: 1; transform: none; } }
.stage[data-kind="phone"][data-step="4"] .land { opacity: 0; transform: rotate(-14deg) scale(.9); }
.stage[data-kind="phone"][data-step="4"] .tall { opacity: 1; transform: translateX(-50%); }
.stage[data-kind="phone"][data-step="4"] .edge { animation: p4-top 4s var(--ease) infinite; }
.stage[data-kind="phone"][data-step="4"] .tall .pick { animation: p4-pick 4s var(--ease) infinite; }
.stage[data-kind="phone"][data-step="4"] .tall-card { animation: p4-card 4s var(--ease) infinite; }
.stage[data-kind="phone"][data-step="4"] .tall .motes i { animation-play-state: paused; }
@keyframes p4-top { 0% { opacity: 0; transform: scale(1.3); } 12%, 80% { opacity: 1; transform: none; } 90%, 100% { opacity: 0; } }
@keyframes p4-pick { 0%, 22% { background-size: 0% 100%; } 42%, 86% { background-size: 100% 100%; } 96%, 100% { background-size: 0% 100%; } }
@keyframes p4-card { 0%, 40% { opacity: 0; transform: translateY(8px); } 50%, 84% { opacity: 1; transform: none; } 94%, 100% { opacity: 0; } }

/* ---- try it */
.try-box { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: clamp(1.2rem, 3vw, 2.2rem); padding: clamp(1rem, 2.4vw, 1.6rem); border-radius: 22px; background: color-mix(in srgb, var(--card) 88%, transparent); border: 1px solid var(--hair); box-shadow: 0 40px 80px -60px rgb(var(--shade) / .55); }
.try-film { aspect-ratio: 16 / 8.6; }
.try-sub { white-space: normal; width: max-content; max-width: 88%; font-size: clamp(14px, 4.6cqw, 28px); touch-action: none; user-select: none; -webkit-user-select: none; }
.try-sub .w { font: inherit; color: inherit; background: transparent; border: 0; padding: 0 .04em; margin: 0; border-radius: 4px; cursor: pointer; text-decoration: underline dotted rgba(255, 255, 255, .35); text-underline-offset: .25em; transition: background-color .15s ease; }
@media (hover: hover) { .try-sub .w:not(.on):hover { background: rgba(255, 255, 255, .1); } }
.try-sub .w { -webkit-tap-highlight-color: transparent; }
.try-sub .w:focus { outline: none; }
.try-sub .w:focus-visible { outline: 2px solid var(--glow); outline-offset: 1px; }
.try-sub .w.on { background: rgba(70, 214, 143, .44); text-decoration: none; }
.try-hint { margin: .9rem 0 0; color: var(--soft); font-size: .95rem; min-height: 1.5em; }
.try-hint.warn { color: var(--ink); }
.try-out[hidden] { display: none; }
.try-out { display: grid; grid-template-columns: 1fr 1.3fr; gap: 1px; margin-top: .9rem; border-radius: var(--r-card); overflow: hidden; background: var(--hair); border: 1px solid var(--hair); }
.try-out .col { background: var(--card); padding: 1rem 1.1rem 1.1rem; }
.try-out p { margin: .35rem 0 0; }
.try-out .dict { color: var(--soft); font-size: 1.05rem; }
.try-out .term { color: var(--accent); font-size: 1.35rem; font-weight: 700; letter-spacing: -.02em; line-height: 1.2; }
.try-out .syn { color: var(--soft); font-size: .92rem; }
.try-out .tnote { color: var(--soft); font-style: italic; font-size: .92rem; }
.try-out.busy p { color: transparent !important; border-radius: 6px; background: linear-gradient(90deg, var(--hair), var(--wash), var(--hair)) 0 0 / 200% 100%; animation: shimmer 1.2s linear infinite; min-height: 1.1em; }
.try-out.busy .syn, .try-out.busy .tnote { display: none; }
@keyframes shimmer { to { background-position: -200% 0; } }
.try-lines { display: flex; flex-direction: column; gap: .45rem; }
.try-lines button { text-align: left; font: 550 .98rem/1.35 var(--font); color: var(--ink); background: transparent; border: 1px solid var(--hair); border-radius: 12px; padding: .7rem .9rem; cursor: pointer; transition: border-color .15s ease, background-color .15s ease; }
.try-lines button:hover { border-color: var(--accent); }
.try-lines button[aria-pressed="true"] { border-color: var(--accent); background: var(--wash); }
.try-lines button span { display: block; color: var(--soft); font-size: .72rem; font-weight: 700; letter-spacing: .06em; margin-bottom: .1rem; }
.try-own { margin-top: 1.1rem; }
.try-own label { display: block; font-size: .9rem; font-weight: 650; margin-bottom: .4rem; }
.try-own .row { display: flex; gap: .5rem; }
.try-own input { flex: 1; min-width: 0; font: 1rem var(--font); color: var(--ink); background: var(--paper); border: 1px solid var(--hair); border-radius: 999px; padding: .55rem .9rem; }
.try-own input:focus { outline: 2px solid var(--accent); outline-offset: 1px; }
@media (max-width: 860px) {
  .try-box { grid-template-columns: minmax(0, 1fr); }
  .try-out { grid-template-columns: minmax(0, 1fr); }
  .try-lines { flex-direction: row; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: .3rem; }
  .try-lines button { flex: 0 0 auto; max-width: 78%; scroll-snap-align: start; }
}

/* ---- gallery */
.gal-strip { display: grid; grid-template-columns: 1.3fr 1fr 1fr; gap: clamp(1rem, 2.4vw, 1.6rem); align-items: start; }
.gal-card { margin: 0; }
.gal-card:nth-child(2) { margin-top: 3.5rem; }
.gal-card:nth-child(3) { margin-top: 1.5rem; }
.gal-film { aspect-ratio: 16 / 10; }
.gal-film .pick { background-size: 100% 100%; }
.gal-card figcaption { padding: 1rem .2rem 0; }
.gal-card .lbl { margin-top: .5rem; }
.gal-card .lose { position: relative; display: inline-block; text-decoration: none; color: var(--soft); font-size: 1.02rem; }
.gal-card .lose::after { content: ""; position: absolute; left: 0; right: 0; top: 54%; height: 1.5px; background: currentColor; }
.gal-card .win { display: block; color: var(--accent); font-size: 1.2rem; letter-spacing: -.015em; }
@media (max-width: 860px) {
  .gal-strip { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; margin: 0 calc(-1 * clamp(1rem, 4vw, 2.5rem)); padding: 0 clamp(1rem, 4vw, 2.5rem) .5rem; }
  .gal-card { flex: 0 0 82%; scroll-snap-align: center; margin-top: 0 !important; }
}

/* ---- what it does with a word: a bento with something to look at in each cell */
.bento { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
.cell { border-radius: 20px; border: 1px solid var(--hair); background: color-mix(in srgb, var(--card) 90%, transparent); padding: clamp(1.2rem, 2.6vw, 1.8rem); overflow: hidden; }
.cell p { color: var(--soft); margin: 0; }
.cell.keep, .cell.say { grid-column: span 2; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 1.6rem; align-items: center; }
.note-card { border-radius: var(--r-card); padding: 1.1rem 1.2rem; background: var(--paper); border: 1px solid var(--hair); box-shadow: 0 24px 40px -30px rgb(var(--shade) / .5); transform: rotate(-1.5deg); }
.note-card .hw { font-weight: 700; font-size: 1.2rem; letter-spacing: -.02em; }
.note-card .src { color: var(--soft); font-size: .95rem; margin: .4rem 0; }
.note-card .mean { color: var(--accent); font-weight: 650; margin: 0; }
.devs { position: relative; height: 7.5rem; margin-bottom: 1rem; }
.dev { position: absolute; top: .4rem; border: 2px solid var(--soft); border-radius: 6px; opacity: .8; }
.dev.lap { left: 4%; width: 30%; height: 2.6rem; border-bottom-width: 5px; }
.dev.ph { left: 44%; width: 12%; height: 3.2rem; border-radius: 8px; }
.dev.pc { right: 4%; width: 30%; height: 2.6rem; }
.lib { position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); white-space: nowrap; padding: .4rem .9rem; border-radius: 999px; background: var(--accent); color: var(--paper); font-size: .85rem; font-weight: 700; }
.devs::before { content: ""; position: absolute; left: 19%; right: 19%; top: 3.6rem; height: 1.4rem; border: 2px dashed color-mix(in srgb, var(--accent) 55%, transparent); border-top: 0; border-radius: 0 0 16px 16px; }
/* The word travels the revision schedule: it lands exactly on each day,
   in an arc, the day answers as it lands, and at the end it fades rather
   than jumping back across the line. The rider spans the track, so a
   percentage of its own width is a position on the schedule. */
.hop { padding: 1.4rem 2.6rem 1.2rem; margin-bottom: .4rem; }
.track { position: relative; height: 4.6rem; }
.track::before { content: ""; position: absolute; left: 0; right: 0; top: calc(2.9rem + 5px); height: 2px; border-radius: 2px; background: var(--hair); }
.stop { position: absolute; left: var(--x); top: 2.9rem; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; }
.stop i { width: 12px; height: 12px; border-radius: 50%; background: var(--card); border: 2px solid var(--accent); animation: land 7.5s var(--ease) infinite; }
.stop b { margin-top: .4rem; color: var(--soft); font-size: .8rem; font-weight: 700; }
.stop:nth-child(2) i { animation-delay: 1.95s; }
.stop:nth-child(3) i { animation-delay: 4.05s; }
.stop:nth-child(4) i { animation-delay: 6.15s; }
/* Two layers, two curves: the rider carries the word along the line with an
   ease-in-out per hop, the chip rises and falls on its own ease-out/ease-in,
   so each hop is a clean arc instead of a jerk where the curves fought. */
.rider { position: absolute; left: 0; top: .2rem; width: 100%; height: 0; animation: ride-x 7.5s cubic-bezier(.65, 0, .35, 1) infinite; }
.chip { position: absolute; left: 0; top: 0; transform: translateX(-50%); white-space: nowrap; padding: .32rem .8rem; border-radius: 999px; background: var(--accent); color: var(--paper); font-size: .85rem; font-weight: 750; box-shadow: 0 8px 18px -10px rgb(var(--shade) / .6); animation: ride-y 7.5s infinite; }
@keyframes ride-x { 0%, 10% { transform: translateX(0); } 26%, 38% { transform: translateX(33.333%); } 54%, 66% { transform: translateX(66.667%); } 82%, 100% { transform: translateX(100%); } }
@keyframes ride-y {
  0% { transform: translate(-50%, 0); opacity: 0; }
  4% { transform: translate(-50%, 0); opacity: 1; }
  10% { transform: translate(-50%, 0); animation-timing-function: cubic-bezier(.33, .66, .5, 1); }
  18% { transform: translate(-50%, -20px); animation-timing-function: cubic-bezier(.5, 0, .67, .33); }
  26%, 38% { transform: translate(-50%, 0); animation-timing-function: cubic-bezier(.33, .66, .5, 1); }
  46% { transform: translate(-50%, -20px); animation-timing-function: cubic-bezier(.5, 0, .67, .33); }
  54%, 66% { transform: translate(-50%, 0); animation-timing-function: cubic-bezier(.33, .66, .5, 1); }
  74% { transform: translate(-50%, -20px); animation-timing-function: cubic-bezier(.5, 0, .67, .33); }
  82% { transform: translate(-50%, 0); opacity: 1; }
  94% { transform: translate(-50%, 0); opacity: 1; }
  100% { transform: translate(-50%, 0); opacity: 0; }
}
@keyframes land { 0% { transform: scale(1); background: var(--card); } 3% { transform: scale(1.45); background: var(--accent); } 9% { transform: scale(1); background: var(--accent); } 20%, 100% { transform: scale(1); background: var(--card); } }
.mine .field { margin-top: .4rem; padding: .7rem .9rem; border-radius: 12px; border: 1.5px solid var(--accent); background: var(--paper); font-weight: 600; display: flex; align-items: center; }
.typed { display: inline-block; overflow: hidden; white-space: nowrap; max-width: 100%; animation: type 6s steps(28, end) infinite; }
.caret { width: 2px; height: 1.2em; background: var(--accent); margin-left: 2px; animation: blink 1s step-end infinite; }
@keyframes type { 0%, 8% { max-width: 0; } 55%, 100% { max-width: 100%; } }
@keyframes blink { 50% { opacity: 0; } }
/* Real sentences: the scene's sense first, then the same words meaning
   something else, as on the card. The two halves arrive one after the other
   and hold; reduced motion shows them both, still. */
.cell.life { grid-column: span 3; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: 1.6rem; align-items: center; }
.life-card { border-radius: var(--r-card); padding: 1.1rem 1.3rem; background: var(--paper); border: 1px solid var(--hair); box-shadow: 0 24px 40px -30px rgb(var(--shade) / .5); transform: rotate(1deg); }
.life-card .hw { font-weight: 700; font-size: 1.15rem; letter-spacing: -.02em; }
.life-card .hw span { color: var(--accent); font-weight: 650; margin-left: .35rem; }
.life-card .lbl { margin: .85rem 0 .25rem; color: var(--soft); font-size: .72rem; font-weight: 750; text-transform: uppercase; letter-spacing: .07em; }
.life-card .lbl .tag { margin-left: .35rem; padding: .1rem .55rem; border-radius: 999px; background: color-mix(in srgb, var(--accent) 14%, transparent); color: var(--ink); text-transform: none; letter-spacing: 0; font-size: .78rem; }
.life-card .ex { margin: 0; font-weight: 620; }
.life-card .ex .pick { padding: 0 .15em; border-radius: 4px; background: color-mix(in srgb, var(--accent) 22%, transparent); color: inherit; }
.life-card .tr { margin: .1rem 0 0; color: var(--soft); font-size: .92rem; }
.life-card .by { margin: .85rem 0 0; color: var(--soft); font-size: .75rem; font-weight: 700; }
.life-card .lbl, .life-card .ex, .life-card .tr { animation: life-in 9s var(--ease) infinite; }
.life-card .lbl.other, .life-card .lbl.other ~ .ex, .life-card .lbl.other ~ .tr { animation-name: life-in-late; }
@keyframes life-in { 0% { opacity: 0; transform: translateY(6px); } 8%, 92% { opacity: 1; transform: none; } 100% { opacity: 0; } }
@keyframes life-in-late { 0%, 30% { opacity: 0; transform: translateY(6px); } 40%, 92% { opacity: 1; transform: none; } 100% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .life-card .lbl, .life-card .ex, .life-card .tr { animation: none; }
}
@media (max-width: 860px) {
  .bento { grid-template-columns: minmax(0, 1fr); }
  .cell.keep, .cell.say, .cell.life { grid-column: auto; grid-template-columns: minmax(0, 1fr); }
}

/* ---- where to get it */
.rows { border-top: 1px solid var(--hair); }
/* Fixed columns for the key chips and the buttons, so all three rows line
   up on the same verticals whatever the label lengths. */
.get-row { display: grid; grid-template-columns: 12rem minmax(0, 1fr) 9.5rem 15rem; gap: .6rem 1.6rem; align-items: center; padding: 1.5rem 0; border-bottom: 1px solid var(--hair); }
.get-row h3 { margin: 0; font-size: 1.25rem; }
.get-row p { margin: 0; color: var(--soft); }
.keys { justify-self: start; padding: .25rem .6rem; border-radius: 8px; border: 1px solid var(--hair); background: var(--wash); color: var(--accent); font-size: .82rem; font-weight: 650; white-space: nowrap; }
.note { margin-top: 1.2rem; color: var(--soft); font-size: .92rem; max-width: 62ch; }
.get-row .button { justify-self: stretch; }
@media (max-width: 1100px) and (min-width: 861px) { .get-row { grid-template-columns: 9rem minmax(0, 1fr) 8.5rem 13rem; } }
@media (max-width: 860px) { .get-row { grid-template-columns: 1fr; } .get-row .button { justify-self: start; } }

/* ---- prices */
.plans { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: 1rem; max-width: 52rem; }
.plan { border-radius: 22px; border: 1px solid var(--hair); background: color-mix(in srgb, var(--card) 90%, transparent); padding: 1.6rem 1.7rem 1.8rem; }
.plan.pro { border: 1.5px solid var(--accent); box-shadow: 0 40px 70px -50px rgb(var(--shade) / .6); }
.plan h3 { font-size: 1.1rem; color: var(--soft); }
.amount { margin: .3rem 0 0; font-size: 1.05rem; color: var(--soft); }
.amount b { font-size: 2.6rem; letter-spacing: -.04em; color: var(--ink); font-weight: 750; margin-right: .2rem; }
.year { margin: 0; color: var(--soft); font-size: .92rem; }
.plan ul { list-style: none; padding: 0; margin: 1.2rem 0 1.4rem; }
.plan li { padding: .45rem 0 .45rem 1.6rem; position: relative; }
.plan li::before { content: ""; position: absolute; left: .1rem; top: .95rem; width: .7rem; height: .38rem; border-left: 2px solid var(--accent); border-bottom: 2px solid var(--accent); transform: rotate(-45deg); }
@media (max-width: 700px) { .plans { grid-template-columns: 1fr; } }

/* ---- questions */
.faq { max-width: 48rem; border-top: 1px solid var(--hair); }
.faq details { border-bottom: 1px solid var(--hair); }
.faq summary { list-style: none; cursor: pointer; padding: 1.15rem 2.4rem 1.15rem 0; position: relative; font-weight: 650; font-size: 1.08rem; }
.faq summary::-webkit-details-marker { display: none; }
.faq summary::after { content: ""; position: absolute; right: .4rem; top: 50%; width: .6rem; height: .6rem; margin-top: -.45rem; border-right: 2px solid var(--soft); border-bottom: 2px solid var(--soft); transform: rotate(45deg); transition: transform .25s var(--ease); }
.faq details[open] summary::after { transform: rotate(225deg); margin-top: -.1rem; }
.faq details p { color: var(--soft); max-width: 62ch; margin: -.3rem 0 1.2rem; }

footer { margin-top: clamp(5rem, 10vw, 8rem); padding-top: 1.5rem; border-top: 1px solid var(--hair); color: var(--soft); font-size: .9rem; }
footer a { color: inherit; }
footer nav { display: flex; flex-wrap: wrap; gap: 1.1rem; margin-bottom: .9rem; }
.picker { display: flex; align-items: center; gap: .5rem; margin-top: 1.1rem; }
.picker select { font: inherit; color: inherit; background: var(--card); border: 1px solid var(--hair); border-radius: 8px; padding: .3rem .5rem; }

/* Sections arrive as they scroll in, where the browser can tie it to the
   scroll itself. Nowhere else is anything hidden waiting for a script. */
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    section > h2, .try-box, .gal-card, .cell, .get-row, .plan, .faq {
      animation: rise linear both; animation-timeline: view(); animation-range: entry 0% entry 38%;
    }
    .gal-card .lose::after { animation: strike linear both; animation-timeline: view(); animation-range: entry 70% entry 100%; }
  }
}
@keyframes rise { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: none; } }
@keyframes strike { from { right: 100%; } to { right: 0; } }

/* Reduced motion: every stage shows its conclusion, never an empty frame. */
/* Reduced motion: no flight, no drift, no parallax, nothing that travels
   across the page. The tutorial's small demonstrations stay - they are the
   explanation, and without them a step only flips between stills - and
   changes between steps become plain fades instead of slides and turns. */
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .motes i, .ctl-bar i, .prog i, .rider, .stop i, .typed, .caret, .thumb,
  .hero-film .scene, .rainfall, .bokeh, .streaks, .pend, .curt, .hero h1, .hero-side, .hero-shot { animation: none !important; }
  .hl { animation: none; background-size: 100% 100%; }
  .typed { max-width: 100%; }
  .stage .phone, .stage .vid, .stage .page-txt { transition-property: opacity; transition-duration: .4s; }
}
`;

/* ----------------------------------------------------------------- script */

const JS = String.raw`
(function () {
  var data = JSON.parse(document.getElementById('home-data').textContent);
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.getElementById('lang').onchange = function () { location.search = '?lang=' + this.value; };

  /* ---- the field: words in fourteen languages, in depth --------------- */
  (function field() {
    var canvas = document.getElementById('field');
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;
    var langs = Object.keys(data.field[0]);
    var font = getComputedStyle(document.body).fontFamily;
    var W = 0, H = 0, dpr = 1, items = [], colors = {}, cache = {};
    var camX = 0, camY = 0, aimX = 0, aimY = 0, light = null, nextLight = 2.2, running = false;
    var NEAR = 0.42, FAR = 6.4, SPAN = FAR - NEAR, FOCUS = 1.9;
    var seed = 11;
    function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

    function readColors() {
      var css = getComputedStyle(document.documentElement);
      colors.ink = css.getPropertyValue('--ink').trim() || '#14201c';
      colors.accent = css.getPropertyValue('--accent').trim() || '#1e7a4c';
      colors.dark = matchMedia('(prefers-color-scheme: dark)').matches;
      cache = {};
    }

    // Each word is drawn once, sharp and out of focus, and the frame only
    // scales and fades the two. Out of focus is a shadow cast from a copy
    // drawn off the canvas: the one blur every browser's canvas has.
    // Whole lines (the pill items) are set lighter and italic, the way a
    // subtitle reads in a script: they sit far back, behind the words.
    function sprite(text, pill, color) {
      var key = (pill ? 'p|' : 'w|') + color + '|' + text;
      if (cache[key]) return cache[key];
      var size = pill ? 40 : 56;
      var face = (pill ? 'italic 500 ' : '600 ') + size + 'px ' + font;
      var probe = document.createElement('canvas').getContext('2d');
      probe.font = face;
      var w = Math.ceil(probe.measureText(text).width) + 36, h = Math.round(size * 1.5);
      function draw(blur) {
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        var g = c.getContext('2d');
        g.font = face; g.textAlign = 'center'; g.textBaseline = 'middle';
        if (blur) { g.shadowColor = color; g.shadowBlur = blur; g.shadowOffsetX = w * 3; g.translate(-w * 3, 0); }
        g.fillStyle = color;
        g.fillText(text, w / 2, h / 2 + 2);
        return c;
      }
      return (cache[key] = { sharp: draw(0), soft: draw(20), w: w, h: h, size: size });
    }

    function build() {
      items = []; seed = 11;
      var small = W < 720;
      var count = small ? 72 : 150, pills = small ? 4 : 9;
      for (var i = 0; i < count; i++) {
        var concept = i % data.field.length, lang = langs[Math.floor(rand() * langs.length)];
        items.push({ concept: concept, lang: lang, text: data.field[concept][lang], pill: false,
          x: (rand() * 2 - 1) * 1.9, y: (rand() * 2 - 1) * 1.1, z: NEAR + rand() * SPAN, s: 0.75 + rand() * 0.6,
          f1: 0.15 + rand() * 0.25, f2: 0.12 + rand() * 0.2, ph: rand() * 6.3 });
      }
      for (var p = 0; p < pills; p++) {
        items.push({ text: data.pills[Math.floor(rand() * data.pills.length)], pill: true,
          x: (rand() * 2 - 1) * 1.6, y: 0.15 + rand() * 0.85, z: 2.5 + rand() * (FAR - 2.8), s: 1,
          f1: 0.1 + rand() * 0.1, f2: 0.08 + rand() * 0.1, ph: rand() * 6.3 });
      }
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      build();
      if (!running) frame(performance.now());
    }

    function wrap(z) { return ((z - NEAR) % SPAN + SPAN) % SPAN + NEAR; }

    // The camera never jumps with the scroll wheel: it eases towards where the
    // scroll says it should be, by time rather than by frame, so a 100 px
    // notch becomes a short glide and a fast fling becomes a rush forward.
    var lastT = 0, glide = null, drift = 0;
    function frame(now) {
      var t = now / 1000;
      var dt = lastT ? Math.min(0.05, Math.max(0, t - lastT)) : 0.016; lastT = t;
      var scroll = window.scrollY || 0;
      // With reduced motion the field still answers the scroll - more slowly,
      // and it never moves on its own.
      var aim = scroll / H * (reduce ? 0.7 : 1.2);
      if (glide === null) glide = aim;
      var lead = aim - glide;
      glide += lead * (1 - Math.exp(-dt * 4.5));
      if (!reduce) drift += dt * (0.075 + Math.min(0.5, Math.abs(lead)) * 0.4);
      var travel = glide + drift;
      var ease = 1 - Math.exp(-dt * 3);
      camX += (aimX - camX) * ease; camY += (aimY - camY) * ease;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var f = Math.min(H, W * 0.9) * 0.95;
      var base = (colors.dark ? 0.2 : 0.17) * (1 - Math.min(1, scroll / (H * 1.4)) * 0.25);
      var column = Math.min(W, 1184);
      var drawn = [];
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var z = wrap(it.z - travel);
        // Each word also drifts on its own small orbit, so the field breathes
        // even when nobody scrolls.
        var wob = reduce ? 0 : 1;
        var ox = wob * Math.sin(t * it.f1 + it.ph) * 0.05, oy = wob * Math.cos(t * it.f2 + it.ph) * 0.035;
        var sx = W / 2 + (it.x + ox - camX) * f / z, sy = H / 2 + (it.y + oy - camY) * f / z;
        var px = (it.pill ? 0.034 : 0.054) * f / z * it.s;
        var sp = sprite(it.text, it.pill, colors.ink);
        var scale = px / sp.size, dw = sp.w * scale, dh = sp.h * scale;
        if (sx + dw / 2 < 0 || sx - dw / 2 > W || sy + dh / 2 < 0 || sy - dh / 2 > H) { it.on = false; continue; }
        // Behind the column the page is read in, the words step back; they
        // are at full strength only in the margins.
        var quiet = Math.max(0, Math.min(1, (Math.abs(sx - W / 2) - column * 0.25) / (column * 0.35)));
        var a = base * (0.28 + 0.72 * quiet) * Math.min(1, (FAR - z) / 1.6) * Math.min(1, (z - NEAR) / 0.55);
        // Whole lines stay in the distance: up close they would be paragraphs.
        if (it.pill) a *= Math.max(0, Math.min(1, (z - 2.1) / 0.9));
        if (a <= 0.002) { it.on = false; continue; }
        it.on = true; it.sx = sx; it.sy = sy; it.dw = dw; it.dh = dh; it.zz = z; it.px = px;
        drawn.push([z, it, sp, a, quiet]);
      }
      drawn.sort(function (p, q) { return q[0] - p[0]; });
      for (var d = 0; d < drawn.length; d++) {
        var z2 = drawn[d][0], it2 = drawn[d][1], sp2 = drawn[d][2], a2 = drawn[d][3];
        // A narrow band in focus; behind the reading column everything is
        // out of focus, so no letter there competes with the page's own.
        var blur = Math.max(0, Math.min(1, (Math.abs(z2 - FOCUS) - 0.25) / 1.3));
        blur = Math.max(blur, (1 - drawn[d][4]) * 0.9);
        if (light && light.item === it2) continue;
        var x0 = it2.sx - it2.dw / 2, y0 = it2.sy - it2.dh / 2;
        if (blur < 1) { ctx.globalAlpha = a2 * (1 - blur); ctx.drawImage(sp2.sharp, x0, y0, it2.dw, it2.dh); }
        if (blur > 0) { ctx.globalAlpha = Math.min(1, a2 * blur * 1.3); ctx.drawImage(sp2.soft, x0, y0, it2.dw, it2.dh); }
      }
      ctx.globalAlpha = 1;
      lightUp(t);
      if (running) requestAnimationFrame(frame);
    }

    // Now and then one word in focus is picked out the way the product picks
    // one out of a subtitle - lit left to right - and answered underneath in
    // the reader's own language.
    function lightUp(t) {
      if (!light && t > nextLight) {
        var pool = items.filter(function (it) {
          // Only in the margins, below the header: a lit word must never sit
          // on top of something the reader is trying to read.
          var margin = W > 1000 && Math.abs(it.sx - W / 2) > Math.min(W, 1184) * 0.47 + it.dw * 0.3;
          return it.on && !it.pill && it.lang !== data.lang && it.zz > 1.25 && it.zz < 2.9 && margin &&
            it.sx - it.dw / 2 > 8 && it.sx + it.dw / 2 < W - 8 && it.sy > 110 && it.sy < H - 60;
        });
        if (pool.length) light = { item: pool[Math.floor(Math.random() * pool.length)], start: t };
        nextLight = t + 4.2;
      }
      if (!light) return;
      var it = light.item, age = t - light.start, life = 3.6;
      if (age > life || !it.on) { light = null; return; }
      var inA = Math.min(1, age / 0.5), outA = Math.min(1, (life - age) / 0.6), alpha = Math.min(inA, outA);
      var fill = Math.min(1, age / 0.7);
      var sp = sprite(it.text, false, colors.accent);
      var pad = it.dh * 0.06, x0 = it.sx - it.dw / 2 + it.dw * 0.06, w = (it.dw * 0.88) * fill, top = it.sy - it.px * 0.62;
      ctx.globalAlpha = alpha * (colors.dark ? 0.2 : 0.14);
      ctx.fillStyle = colors.accent;
      roundRect(x0, top, w, it.px * 1.24, it.px * 0.18); ctx.fill();
      ctx.globalAlpha = alpha * 0.85;
      ctx.drawImage(sp.sharp, it.sx - it.dw / 2, it.sy - it.dh / 2, it.dw, it.dh);
      var gloss = data.field[it.concept][data.lang];
      if (gloss) {
        var gs = Math.max(11, it.px * 0.42);
        ctx.font = '600 ' + gs + 'px ' + font; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.globalAlpha = alpha * Math.max(0, Math.min(1, (age - 0.6) / 0.4)) * 0.9;
        ctx.fillText(gloss, it.sx, it.sy + it.px * 0.78);
      }
      ctx.globalAlpha = 1;
    }
    function roundRect(x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }

    // Canvas text only uses a web font once it has loaded; until then the
    // words are drawn in the fallback and redrawn when it arrives.
    if (document.fonts && document.fonts.load) {
      Promise.all([document.fonts.load('600 56px Manrope'), document.fonts.load('500 40px Manrope')]).then(function () {
        font = getComputedStyle(document.body).fontFamily; cache = {};
        if (!running) frame(performance.now());
      }, function () {});
    }
    function start() { if (running || document.hidden) return; running = true; requestAnimationFrame(frame); }
    function stop() { running = false; }
    readColors();
    resize();
    window.addEventListener('resize', function () { clearTimeout(resize.t); resize.t = setTimeout(resize, 120); });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { readColors(); if (!running) frame(performance.now()); });
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    if (!reduce && matchMedia('(pointer: fine)').matches) {
      window.addEventListener('pointermove', function (ev) { aimX = (ev.clientX / W - 0.5) * 0.22; aimY = (ev.clientY / H - 0.5) * 0.14; }, { passive: true });
    }
    start();
  })();

  /* ---- the hero plays only while it is on screen -------------------------- */
  (function () {
    var shot = document.querySelector('.hero-shot');
    if (!shot) return;
    if (!('IntersectionObserver' in window)) { shot.classList.add('play'); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { shot.classList.toggle('play', entry.isIntersecting); });
    }).observe(shot);
  })();

  /* ---- tutorial: two tabs, each a stage driven by the step in view -------- */
  (function () {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs [role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (other) {
        var on = other === tab;
        other.setAttribute('aria-selected', String(on));
        other.tabIndex = on ? 0 : -1;
        document.getElementById(other.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (ev) {
        if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
        select(tabs[(index + (ev.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true);
      });
    });
    // How far the pinned screen has been scrolled through decides the step:
    // four equal quarters. Both panels follow the same progress, so switching
    // tabs lands on the same step of the other gesture.
    var pin = document.getElementById('howPin');
    var panels = Array.prototype.slice.call(document.querySelectorAll('.how-panel'));
    var current = 0, queued = false;
    function progress() {
      var box = pin.getBoundingClientRect();
      var room = box.height - window.innerHeight;
      return room > 0 ? Math.max(0, Math.min(1, -box.top / room)) : 0;
    }
    // The line is measured from the circles themselves, not from equal
    // quarters of the list: steps have different heights, and the line must
    // reach a circle exactly when that step lights up.
    function line(list, n, f) {
      var top = list.getBoundingClientRect().top;
      var centers = Array.prototype.map.call(list.querySelectorAll('.n'), function (dot) {
        var r = dot.getBoundingClientRect(); return r.top + r.height / 2 - top;
      });
      if (!centers.length) return;
      var from = centers[n - 1], to = n < centers.length ? centers[n] : from;
      list.style.setProperty('--top', centers[0] + 'px');
      list.style.setProperty('--len', (centers[centers.length - 1] - centers[0]) + 'px');
      list.style.setProperty('--fill', (from + (to - from) * f - centers[0]) + 'px');
    }
    var lastN = 1, lastF = 0;
    function show(n, p) {
      lastN = n; lastF = Math.max(0, Math.min(1, p * 4 - (n - 1)));
      panels.forEach(function (panel) {
        var list = panel.querySelector('.steps');
        line(list, n, lastF);
        if (n === current) return;
        panel.querySelector('.stage').setAttribute('data-step', String(n));
        Array.prototype.forEach.call(list.querySelectorAll('.step'), function (step) {
          var k = +step.getAttribute('data-step');
          step.classList.toggle('on', k === n);
          step.classList.toggle('done', k < n);
        });
      });
      if (n !== current) {
        // On a phone the step bodies open and close; measure again once
        // they have settled.
        setTimeout(function () { panels.forEach(function (panel) { line(panel.querySelector('.steps'), lastN, lastF); }); }, 500);
      }
      current = n;
    }
    function update() {
      queued = false;
      var p = progress();
      show(Math.min(4, Math.floor(p * 4) + 1), p);
    }
    window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
    panels.forEach(function (panel) {
      Array.prototype.forEach.call(panel.querySelectorAll('.step'), function (step) {
        step.addEventListener('click', function () {
          var n = +step.getAttribute('data-step');
          var room = pin.offsetHeight - window.innerHeight;
          var top = pin.getBoundingClientRect().top + window.scrollY + room * ((n - 1) / 4 + 0.125);
          window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
        });
      });
    });
  })();

  /* ---- try it: a real reading, no account -------------------------------- */
  (function () {
    var sub = document.getElementById('trySub');
    var listBox = document.getElementById('tryLines');
    var hint = document.getElementById('tryHint');
    var out = document.getElementById('tryOut');
    var lines = data.lines.slice(), at = 0, words = [], sel = null, drag = null, dragged = 0, asked = 0;

    function chips() {
      listBox.innerHTML = '';
      lines.forEach(function (line, index) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-pressed', String(index === at));
        if (line.lang) { var s = document.createElement('span'); s.textContent = line.lang.toUpperCase(); b.appendChild(s); }
        b.appendChild(document.createTextNode(line.text));
        b.onclick = function () { at = index; sel = null; render(); chips(); };
        listBox.appendChild(b);
      });
    }

    function render() {
      words = lines[at].text.split(/\s+/).filter(Boolean);
      sub.innerHTML = '';
      words.forEach(function (word, i) {
        var w = document.createElement('button');
        w.type = 'button'; w.className = 'w'; w.textContent = word; w.setAttribute('data-i', i);
        sub.appendChild(w);
        if (i < words.length - 1) sub.appendChild(document.createTextNode(' '));
      });
      out.hidden = true;
      say(data.say.hint);
      paint();
    }

    function paint() {
      Array.prototype.forEach.call(sub.querySelectorAll('.w'), function (w) {
        var i = +w.getAttribute('data-i');
        w.classList.toggle('on', !!sel && i >= sel[0] && i <= sel[1]);
      });
    }
    function say(text, warn) { hint.textContent = text; hint.classList.toggle('warn', !!warn); }
    function wordAt(ev) {
      var el = document.elementFromPoint(ev.clientX, ev.clientY);
      return el && el.closest && el.closest('.w') && sub.contains(el) ? el.closest('.w') : null;
    }

    sub.addEventListener('pointerdown', function (ev) {
      var w = ev.target.closest && ev.target.closest('.w');
      if (!w) return;
      var i = +w.getAttribute('data-i');
      drag = i; sel = [i, i]; paint();
      try { sub.setPointerCapture(ev.pointerId); } catch (err) {}
    });
    sub.addEventListener('pointermove', function (ev) {
      if (drag === null) return;
      var w = wordAt(ev);
      if (!w) return;
      var i = +w.getAttribute('data-i');
      sel = [Math.min(drag, i), Math.max(drag, i)]; paint();
    });
    sub.addEventListener('pointerup', function () {
      if (drag === null) return;
      drag = null; dragged = Date.now(); ask();
    });
    sub.addEventListener('click', function (ev) {
      var w = ev.target.closest && ev.target.closest('.w');
      if (!w || Date.now() - dragged < 400) return;
      var i = +w.getAttribute('data-i'); sel = [i, i]; paint(); ask();
    });

    function ask() {
      if (!sel) return;
      var text = words.slice(sel[0], sel[1] + 1).join(' ').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
      if (!text) return;
      var mine = ++asked;
      // Nothing of the last answer may show through while this one loads.
      ['tryDict', 'tryTerm', 'trySyn', 'tryNote'].forEach(function (id) { document.getElementById(id).textContent = ''; });
      document.getElementById('tryDict').textContent = ' ';
      document.getElementById('tryTerm').textContent = ' ';
      out.hidden = false; out.classList.add('busy');
      say(data.say.working);
      fetch('/v1/demo/reading', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text: text, context: lines[at].text, language: data.lang, source: lines[at].lang || 'auto' }),
      }).then(function (response) {
        return response.json().then(function (body) { return { status: response.status, body: body }; });
      }).then(function (reply) {
        if (mine !== asked) return;
        out.classList.remove('busy');
        if (reply.status === 429) { out.hidden = true; say(data.say.limit, true); return; }
        if (reply.status !== 200 || !(reply.body.term || reply.body.line || reply.body.dictionary)) { out.hidden = true; say(data.say.error, true); return; }
        var b = reply.body;
        document.getElementById('tryDict').textContent = b.dictionary || '-';
        document.getElementById('tryTerm').textContent = b.term || b.line || b.dictionary;
        document.getElementById('trySyn').textContent = (b.synonyms || []).join(', ');
        document.getElementById('tryNote').textContent = b.note || '';
        say(text);
      }).catch(function () {
        if (mine !== asked) return;
        out.classList.remove('busy'); out.hidden = true; say(data.say.error, true);
      });
    }

    document.getElementById('tryOwn').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var input = document.getElementById('tryInput');
      var line = input.value.replace(/\s+/g, ' ').trim().slice(0, 160);
      if (!line) return;
      lines.push({ lang: '', text: line }); at = lines.length - 1; sel = null; input.value = '';
      chips(); render();
      sub.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    });

    chips(); render();
  })();
})();
`;
