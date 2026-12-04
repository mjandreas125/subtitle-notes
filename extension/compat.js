// One extension, every browser.
//
// Chromium browsers - Chrome, Edge, Opera, Brave, Vivaldi, Yandex - call the
// extension API `chrome` and answer it with promises. Firefox calls it
// `browser`; its `chrome` copy only takes callbacks. Everything in this
// extension is written promise-first, so in Firefox `chrome` simply becomes
// `browser`. Loaded before anything else, everywhere; in Chromium it does
// nothing at all.

if (typeof browser !== 'undefined' && browser?.runtime?.id) {
  try {
    globalThis.chrome = browser;
  } catch (_) {
    // A world where the name cannot be replaced keeps the callback copy.
  }
}
