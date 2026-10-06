// The web library's script as a browser gets it: it parses, every language
// has every key, and the highlighting finds what the app's does.
//   node scripts/check-library-script.mjs [base-url]
// Its source is a template literal, so a single backslash in a regex is lost
// on the way (/\s+/ arrived as /s+/) - this is where that shows.
import vm from 'node:vm';

const [, , base = 'http://127.0.0.1:8799'] = process.argv;
const languages = ['en', 'ru', 'et', 'de', 'fr', 'es', 'it', 'pt', 'pl', 'uk', 'nl', 'sv', 'fi', 'tr'];
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };

let english = null;
for (const lang of languages) {
  const html = await (await fetch(`${base}/web-library?lang=${lang}`)).text();
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((s) => s.includes('var T ='));
  if (!script) { check(false, `${lang}: script found`); continue; }
  try { new vm.Script(script); } catch (error) { check(false, `${lang}: parses (${error.message})`); continue; }
  const T = JSON.parse(script.match(/var T = (\{.*?\});\n/s)[1]);
  english ??= T;
  const missing = ['why', 'other', 'credit', 'real', 'newSentence', 'inScene', 'searching']
    .filter((key) => !T[key] || (lang !== 'en' && T[key] === english[key]));
  check(!missing.length, `${lang}: parses, new keys in its own language${missing.length ? ' - missing ' + missing : ''}`);
  if (lang !== 'en') continue;
  check(script.includes('split(/\\s+/)'), 'manyWords splits on whitespace, not on the letter s');
  // Run the highlighting on its own, the way the page defines it.
  const pick = (name) => {
    const at = script.indexOf(`var ${name} = function`);
    let depth = 0, i = script.indexOf('{', at);
    for (; i < script.length; i++) { if (script[i] === '{') depth++; else if (script[i] === '}' && --depth === 0) break; }
    return script.slice(at, i + 2);
  };
  const box = {};
  vm.runInNewContext(`${pick('spanOf')}; this.spanOf = spanOf;`, box);
  const span = (line, phrase) => { const s = box.spanOf(line, phrase); return s ? line.slice(s[0], s[1]) : null; };
  check(span('He finally spilled the beans about it.', 'spill the beans') === 'spilled the beans', 'finds an inflected phrase');
  check(span('No one wants a Record.', 'record') === 'Record', 'finds a word as written');
  check(span('The recorder broke.', 'cord') === null && span('xcord', 'cord') === null, 'never inside a word');
  check(span('She got over him.', 'get over') === null, 'not a changed stem');
  check(span('spill it all now, then later on the beans', 'spill the beans') === null, 'words close together');
}
console.log(failed ? `\n${failed} FAILED` : '\nall ok');
process.exit(failed ? 1 : 0);
