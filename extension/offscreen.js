// Plays the Google Translate speaker.
//
// In Chromium this runs in an invisible offscreen page: the service worker
// cannot play sound, and the page the word was picked from should not - a
// site's own security policy may forbid audio from anywhere but itself, and the
// extension has no business adding sounds to somebody else's page. Firefox's
// background is a real page already, so there this file is simply loaded into
// it and called directly.

let snAudio = null;
let snQueue = [];

function snAudioStop() {
  snQueue = [];
  if (!snAudio) return;
  snAudio.onended = snAudio.onerror = snAudio.onplaying = null;
  snAudio.pause();
  snAudio.removeAttribute('src');
  snAudio = null;
}

/// Plays the pieces one after another. Answers once the first one is actually
/// sounding - or failed to - so the worker can try another voice straight away
/// instead of waiting for a silence that will never end.
function snAudioPlay(urls, answer) {
  snAudioStop();
  snQueue = [...urls];
  let answered = false;
  const reply = (value) => {
    if (answered) return;
    answered = true;
    answer(value);
  };
  const fail = () => {
    snAudioStop();
    reply({ ok: false, error: 'audio' });
  };
  const next = () => {
    const url = snQueue.shift();
    if (!url) return;
    snAudio = new Audio(url);
    snAudio.onplaying = () => reply({ ok: true });
    snAudio.onended = next;
    snAudio.onerror = fail;
    snAudio.play().catch(fail);
  };
  next();
  // A request that hangs counts as a failure; a word arrives in a fraction of
  // a second when it arrives at all.
  setTimeout(() => {
    if (answered) return;
    snAudioStop();
    reply({ ok: false, error: 'timeout' });
  }, 6000);
}

// Only the offscreen page listens; in Firefox the background calls directly.
if (location.pathname.endsWith('/offscreen.html')) {
  chrome.runtime.onMessage.addListener((message, sender, respond) => {
    if (message?.target !== 'sn-offscreen') return false;
    if (message.type === 'stop') {
      snAudioStop();
      respond({ ok: true });
      return false;
    }
    if (message.type === 'play') {
      snAudioPlay(message.urls || [], respond);
      return true;
    }
    return false;
  });
}
