// The Firefox manifest, made from the Chromium one.
//
//   node firefox-manifest.mjs <extension/manifest.json> <out/manifest.json>
//
// One source, two packages. Firefox runs the background as a page rather than
// a service worker (and loads its helpers by listing them), opens settings
// through options_ui, has neither chrome.tts nor offscreen documents - its
// background page speaks and plays sound itself - and wants an add-on id and
// a statement of what data leaves the browser.
import { readFileSync, writeFileSync } from 'node:fs';

const [source, target] = process.argv.slice(2);
const manifest = JSON.parse(readFileSync(source, 'utf8'));

manifest.background = {
  scripts: ['compat.js', 'settings.js', 'speech.js', 'offscreen.js', 'background.js'],
};
manifest.permissions = manifest.permissions.filter((name) => !['tts', 'offscreen'].includes(name));
delete manifest.options_page;
manifest.options_ui = { page: 'options.html', open_in_tab: true };
manifest.browser_specific_settings = {
  gecko: {
    id: 'subtitle-notes@subtitlenotes.com',
    strict_min_version: '140.0',
    // Selected words and the sentence around them go to the translation
    // server, and the account is signed in with a token.
    data_collection_permissions: { required: ['websiteContent', 'authenticationInfo'] },
  },
  // Firefox for Android learned the data statement a little later.
  gecko_android: { strict_min_version: '142.0' },
};

writeFileSync(target, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
