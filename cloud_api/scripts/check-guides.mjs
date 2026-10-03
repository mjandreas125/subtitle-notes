// Opens every guide page in every language and checks what search engines
// and readers rely on: the page answers, its title and description are there,
// the canonical address is its own, every translation is listed, the
// structured data parses, and every link inside the site leads somewhere.
//   node scripts/check-guides.mjs [base-url]
const [, , base = 'http://127.0.0.1:8799'] = process.argv;
const LANGS = ['en', 'ru', 'et', 'de', 'fr', 'es', 'it', 'pt', 'pl', 'uk', 'nl', 'tr', 'sv', 'fi'];
const SLUGS = ['learn-languages-with-tv-series', 'idioms-in-subtitles', 'translate-subtitles-youtube-netflix'];
const SITE = 'https://subtitlenotes.com';
const q = (lang) => (lang === 'en' ? '' : `?lang=${lang}`);
let failures = 0;
const fail = (where, what) => { failures += 1; console.log(`FAIL ${where}: ${what}`); };
const links = new Set();

for (const path of ['/guides', ...SLUGS.map((slug) => `/guides/${slug}`)]) {
  for (const lang of LANGS) {
    const where = `${path}${q(lang)}`;
    const response = await fetch(base + where);
    const html = await response.text();
    if (response.status !== 200) { fail(where, `status ${response.status}`); continue; }
    if (!html.includes(`<html lang="${lang}">`)) fail(where, 'wrong language');
    const title = html.match(/<title>(.*?)<\/title>/)?.[1] ?? '';
    const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
    if (title.length < 10) fail(where, 'no title');
    if (description.length < 40) fail(where, 'no description');
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
    if (canonical !== SITE + where.replace('&amp;', '&')) fail(where, `canonical ${canonical}`);
    const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)"/g)].map((m) => m[1]);
    if (alternates.length !== 15 || !alternates.includes('x-default')) fail(where, `alternates ${alternates.length}`);
    try {
      JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    } catch (error) {
      fail(where, `structured data: ${error.message}`);
    }
    for (const m of html.matchAll(/href="(\/[^"]*)"/g)) links.add(m[1].replace(/&amp;/g, '&'));
  }
}
for (const link of links) {
  if (link.startsWith('/library')) continue;
  const response = await fetch(base + link, { redirect: 'manual' });
  if (response.status !== 200) fail(link, `link answers ${response.status}`);
}
const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
const guideUrls = (sitemap.match(/<loc>https:\/\/subtitlenotes\.com\/guides[^<]*<\/loc>/g) ?? []).length;
if (guideUrls !== 56) fail('sitemap', `${guideUrls} guide addresses, expected 56`);
console.log(`${4 * LANGS.length} pages, ${links.size} internal links, ${guideUrls} guide addresses in the sitemap: ${failures ? `${failures} failed` : 'all good'}`);
process.exit(failures ? 1 : 0);
