// Connecting runs here rather than in the service worker on purpose: a worker
// is stopped whenever the browser feels like it, and the wait for approval
// would die halfway through. This page is open for as long as the person is
// looking at the code.

const API_BASE = 'https://subtitlenotes.com/v1';
const LINK_PAGE = 'https://subtitlenotes.com/link';
const view = (id) => document.getElementById(id);

/// Named in their own language: a person looking for Estonian is looking for
/// "Eesti", not for "Estonian".
const LANGUAGES = [
  ['ru', 'Русский'], ['en', 'English'], ['et', 'Eesti'], ['de', 'Deutsch'],
  ['fr', 'Français'], ['es', 'Español'], ['it', 'Italiano'], ['pt', 'Português'],
  ['pl', 'Polski'], ['uk', 'Українська'], ['nl', 'Nederlands'], ['tr', 'Türkçe'],
  ['sv', 'Svenska'], ['fi', 'Suomi'],
];

async function post(path, payload) {
  const response = await fetch(API_BASE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.detail || `Server error ${response.status}`);
  return body;
}

/// The same call as `post`, with the account's token on it. Everything about
/// a plan or a key needs one; nothing about them is readable without.
async function authed(path, method = 'GET', payload) {
  const { token } = await chrome.storage.local.get('token');
  if (!token) throw new Error('not-paired');
  const response = await fetch(API_BASE + path, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(payload ? { 'Content-Type': 'application/json' } : {}),
    },
    body: payload ? JSON.stringify(payload) : undefined,
  });
  if (response.status === 204) return {};
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.detail || `Server error ${response.status}`);
    error.code = body.code || '';
    throw error;
  }
  return body;
}

// ---- connecting -------------------------------------------------------------

async function paintAccount() {
  const { token, email } = await chrome.storage.local.get(['token', 'email']);
  view('connected').hidden = !token;
  view('start').hidden = Boolean(token);
  view('waiting').hidden = true;
  view('startState').hidden = true;
  if (!token) return;
  view('email').textContent = email || '';
  view('initial').textContent = (email || '?').trim().charAt(0) || '?';
  loadLanguage(token);
  loadPlan();
}

// A phone signing in with "Use a code" shows a code and waits; this browser,
// already signed in, vouches for it. The phone then receives its own session.
async function approveDevice() {
  const state = view('linkState');
  const code = view('linkCode').value.replace(/[^a-z0-9]/gi, '').toUpperCase();
  state.hidden = false;
  if (code.length < 6) {
    state.className = 'state fail';
    state.textContent = t('optLinkShort');
    return;
  }
  view('linkApprove').disabled = true;
  state.className = 'state';
  state.textContent = t('optWaiting');
  try {
    try {
      await authed('/pairings/approve', 'POST', { code });
    } catch (error) {
      // A free account already on two devices: free the one used longest ago
      // if the person agrees, rather than leave the phone waiting for nothing.
      if (error.code !== 'device_limit' || !confirm(t('optDeviceLimitAsk'))) throw error;
      await authed('/pairings/approve', 'POST', { code, replace_oldest: true });
    }
    state.className = 'state ok';
    state.textContent = t('optLinkDone');
    view('linkCode').value = '';
  } catch (error) {
    state.className = 'state fail';
    state.textContent = error.code === 'device_limit' ? t('optDevicesNote')
      : error.code === 'code_expired' || /expired/i.test(error.message) ? t('optLinkExpired') : t('optLinkFailed');
  } finally {
    view('linkApprove').disabled = false;
  }
}

view('linkApprove').addEventListener('click', approveDevice);
view('linkCode').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') approveDevice();
});

// The first useful next step after connecting is the library.  The token is
// passed only in the fragment, so it never reaches a web-server access log.
view('openLibrary').addEventListener('click', async () => {
  const { token } = await chrome.storage.local.get('token');
  const base = LINK_PAGE.replace('/link', '');
  chrome.tabs.create({ url: `${base}/library${token ? `#t=${encodeURIComponent(token)}` : ''}` });
});

// Without an account there is nowhere to save a language to.
chrome.storage.local.get('token').then(({ token }) => paintLanguages(Boolean(token)));

let cancelled = false;

/// One flow with three doors. All of them approve the same pairing, so the
/// page waits the same way whichever one is used: signing in with Google on
/// the page that opens, scanning the square with a phone, or typing the code
/// into the app.
async function connect({ withGoogle }) {
  cancelled = false;
  view('google').disabled = true;
  view('phoneWay').disabled = true;
  let session;
  try {
    session = await post('/pairings/start', { device_name: browserName() });
  } catch (error) {
    view('startState').hidden = false;
    view('startState').className = 'state fail';
    view('startState').textContent = error.message;
    view('google').disabled = false;
    view('phoneWay').disabled = false;
    return;
  }
  view('google').disabled = false;
  view('phoneWay').disabled = false;
  view('start').hidden = true;
  view('waiting').hidden = false;
  // Signing in with Google needs no code on this page: the window that opens
  // carries it. Showing a code and a square next to it only asked the reader
  // to choose between two things that do the same job.
  view('ways').hidden = withGoogle;
  view('code').textContent = session.code;
  view('state').className = 'state';
  view('state').textContent = t('optWaiting');
  // The same address the sign-in page lives at, so a phone camera and a click
  // both end up in the same place.
  // The page opens in the language the browser is already speaking, rather
  // than in English.
  const link = `${LINK_PAGE}?code=${session.code}&lang=${chrome.i18n.getUILanguage()}`;
  view('qr').innerHTML = snQrSvg(link);
  // A small window rather than a whole tab: signing in is a two-second
  // errand, and it should not bury the page that is waiting for it.
  let signInWindow = null;
  if (withGoogle) {
    // straight=1: the page has one button on it and the person has already
    // pressed one to get here, so it goes to Google itself.
    signInWindow = await chrome.windows.create({
      url: `${link}&straight=1`, type: 'popup', width: 460, height: 660,
    });
  }

  // The code is good for ten minutes; the server says so and we do not outlast it.
  const deadline = Date.now() + 10 * 60 * 1000;
  while (!cancelled && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    if (cancelled) return;
    let reply;
    try {
      reply = await post('/pairings/poll', {
        pairing_id: session.pairing_id,
        request_secret: session.request_secret,
      });
    } catch (error) {
      view('state').className = 'state fail';
      view('state').textContent = error.message;
      return;
    }
    if (reply.status === 'connected') {
      await chrome.storage.local.set({ token: reply.token, email: reply.user?.email ?? '' });
      // The sign-in window has done its job; leaving it open makes the person
      // close a window to find out whether anything happened.
      if (signInWindow?.id) chrome.windows.remove(signInWindow.id).catch(() => {});
      view('state').className = 'state ok';
      view('state').textContent = t('optPaired');
      setTimeout(paintAccount, 1200);
      return;
    }
  }
  if (!cancelled) {
    view('state').className = 'state';
    view('state').textContent = t('optExpired');
  }
}

view('google').addEventListener('click', () => connect({ withGoogle: true }));
view('phoneWay').addEventListener('click', () => connect({ withGoogle: false }));

// Opened from the popup with the choice already made.
const asked = new URLSearchParams(location.search).get('connect');
if (asked === 'google' || asked === 'code') {
  connect({ withGoogle: asked === 'google' });
}

view('cancel').addEventListener('click', () => {
  cancelled = true;
  paintAccount();
});

view('forget').addEventListener('click', async () => {
  // Gives this browser's place back: a free account has two, and one left
  // behind by a disconnected browser would keep the next device out.
  await authed('/devices/leave', 'POST', {}).catch(() => {});
  await chrome.storage.local.remove(['token', 'email']);
  paintAccount();
});

/// Shown in the phone's list of connected devices, so it should say which
/// browser is asking rather than "New device".
function browserName() {
  const agent = navigator.userAgent;
  if (agent.includes('OPR/')) return 'Opera';
  if (agent.includes('Edg/')) return 'Edge';
  if (agent.includes('Firefox/')) return 'Firefox';
  return 'Chrome';
}

// ---- the language cards are written in --------------------------------------

let language = 'ru';

/// Set while the language on screen has not been confirmed on this browser.
let confirmKey = null;

function paintLanguages(connected) {
  const box = view('language');
  if (!box.children.length) {
    for (const [code, name] of LANGUAGES) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.value = code;
      button.textContent = name;
      box.appendChild(button);
    }
  }
  box.classList.toggle('off', !connected);
  view('languageLocked').hidden = connected;
  for (const button of box.children) {
    button.classList.toggle('on', button.dataset.value === language);
  }
}

async function loadLanguage(token) {
  paintLanguages(true);
  try {
    const response = await fetch(`${API_BASE}/me`, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) return;
    const profile = await response.json();
    language = profile.language || 'ru';
    chrome.storage.local.set({ cardLanguage: language, cardLanguageAt: Date.now() });
    if (profile.email) {
      view('email').textContent = profile.email;
      view('initial').textContent = profile.email.charAt(0);
    }
    paintLanguages(true);
    // A language belongs to the Google account on the server.  The small
    // nudge appears once on this browser so a new extension install does not
    // leave people wondering why their first card arrived in a default one.
    const askedKey = `language_choice_${profile.id || profile.email || 'account'}`;
    const asked = await chrome.storage.local.get(askedKey);
    if (!asked[askedKey]) {
      confirmKey = askedKey;
      paintConfirm();
      setTimeout(() => view('language').scrollIntoView({ behavior: 'smooth', block: 'center' }), 180);
    }
  } catch (_) {
    // Offline: the settings still work, the language just cannot be shown.
  }
}

view('language').addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const { token } = await chrome.storage.local.get('token');
  if (!token) return;
  const chosen = button.dataset.value;
  const response = await fetch(`${API_BASE}/me`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ language: chosen }),
  });
  if (!response.ok) return flash(t('failed'));
  language = chosen;
  // The dictionary lookups answer in this language straight away.
  await chrome.storage.local.set({ cardLanguage: chosen, cardLanguageAt: Date.now() });
  const profile = await authed('/me');
  if (profile.id) await chrome.storage.local.set({ [`language_choice_${profile.id}`]: true });
  confirmKey = null;
  paintLanguages(true);
  paintConfirm();
  flash();
});

function paintConfirm() {
  const row = view('languageConfirmRow');
  row.hidden = !confirmKey;
  if (!confirmKey) return;
  const name = (LANGUAGES.find(([code]) => code === language) || [language, language])[1];
  view('languageConfirm').textContent = `${t('optLangConfirm')}: ${name}`;
}

// Keeping the language already marked is a choice too; it takes one tap on
// the button, not a second tap on the chip that is already lit.
view('languageConfirm').addEventListener('click', async () => {
  if (!confirmKey) return;
  await chrome.storage.local.set({ [confirmKey]: true });
  confirmKey = null;
  paintConfirm();
  flash();
});

// ---- the plan, and the one lever over it ------------------------------------

const PROVIDERS = {
  openai: 'OpenAI', anthropic: 'Anthropic', gemini: 'Google Gemini', openrouter: 'OpenRouter',
};

/// Quiet on failure, like the language above it: a browser with no network
/// should show the settings it has, not an error where a number belongs.
async function loadPlan() {
  try {
    const [profile, usage] = await Promise.all([authed('/me'), authed('/usage')]);
    const own = profile.own_key;
    const pro = usage.plan === 'pro';
    // The voice list offers Pro's natural voices only to Pro.
    if ((accountPlan === 'pro') !== pro) {
      accountPlan = pro ? 'pro' : 'free';
      await chrome.storage.local.set({ plan: accountPlan });
      paintVoiceLanguages(view('voiceLang').value);
      paintVoices();
    }
    view('planName').textContent = pro ? 'Director’s Cut' : t('optPlanFree');
    view('planLeft').textContent = pro || own ? ''
      : `${usage.smart} / ${usage.smart_per_day}`;
    view('planNote').textContent = pro ? t('optPlanOnHelp') : t('optPlanHelp');
    view('getPro').hidden = pro;
    view('keyHelp').textContent = own
      ? `${PROVIDERS[own.provider] || own.provider} · ${own.hint || ''}`
      : t('optKeyHelp');
    view('keyWho').value = own ? own.provider : 'openai';
    view('keySave').textContent = own ? t('optKeyReplace') : t('optKeySave');
    view('keyDrop').hidden = !own;
  } catch (_) {
    // Not paired, or offline. Either way there is no plan to show.
  }
}

async function keyState(message) {
  const node = view('keyState');
  node.textContent = message || '';
  node.hidden = !message;
}

view('keySave').addEventListener('click', async () => {
  const key = view('keyValue').value.trim();
  if (!key) return;
  view('keySave').disabled = true;
  keyState(t('optWorking'));
  try {
    await authed('/ai-key', 'PUT', { provider: view('keyWho').value, key });
    view('keyValue').value = '';
    await loadPlan();
    keyState('');
    flash();
  } catch (error) {
    keyState(String(error.message || error));
  } finally {
    view('keySave').disabled = false;
  }
});

view('keyDrop').addEventListener('click', async () => {
  view('keyDrop').disabled = true;
  keyState(t('optWorking'));
  try {
    await authed('/ai-key', 'DELETE');
    await loadPlan();
    keyState('');
    flash();
  } catch (error) {
    keyState(String(error.message || error));
  } finally {
    view('keyDrop').disabled = false;
  }
});

view('getPro').addEventListener('click', () => {
  chrome.tabs.create({ url: `${LINK_PAGE.replace('/link', '')}/pro` });
});

// The other two parts of Subtitle Notes are offered here because this is where
// people are: the browser is the piece somebody installs first.
//
// Neither address is written down in the extension. The server is asked, so
// the day the app is in Google Play the link goes there and every copy of the
// extension already installed follows without an update.
async function openLatest(button, what) {
  const node = view(button);
  node.disabled = true;
  try {
    const reply = await fetch(`${LINK_PAGE.replace('/link', '')}/${what}/latest`);
    const latest = await reply.json();
    if (!latest?.url) throw new Error('no address');
    chrome.tabs.create({ url: latest.url });
  } catch (_) {
    flash(t('failed'));
  } finally {
    node.disabled = false;
  }
}

view('getProgram').addEventListener('click', () => openLatest('getProgram', 'desktop'));
view('getPhone').addEventListener('click', () => openLatest('getPhone', 'android'));

// ---- settings ---------------------------------------------------------------

let settings = { ...SN_DEFAULTS };
let toastTimer = null;

/// A short line at the bottom of the page. "Saved" goes quickly; an
/// explanation stays long enough to be read.
function flash(message, ms) {
  view('toast').textContent = message || t('optSavedToast');
  view('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => view('toast').classList.remove('show'), ms || (message ? 2600 : 1100));
}

async function store(patch) {
  settings = { ...settings, ...patch };
  await chrome.storage.sync.set({ settings });
  flash();
}

/// Fills every element carrying a data-i18n key from the locale Chrome picked
/// for this browser. Run once, before anything is shown.
function translatePage() {
  document.title = t('appName');
  for (const node of document.querySelectorAll('[data-i18n]')) {
    node.textContent = t(node.dataset.i18n);
  }
  for (const node of document.querySelectorAll('[data-i18n-label]')) {
    node.setAttribute('aria-label', t(node.dataset.i18nLabel));
  }
  document.documentElement.lang = chrome.i18n.getUILanguage().split('-')[0];
}

function paintSettings() {
  view('capture').textContent = snHotkeyLabel(settings.hotkey);
  view('subtitles').checked = settings.subtitles !== false;
  view('selectionAutoSave').checked = settings.selectionAutoSave === true;
  view('pauseVideo').checked = settings.pauseVideo !== false;
  view('speak').checked = Boolean(settings.speak);
  view('listenButton').checked = settings.listenButton !== false;
  paintMenu();
  view('compactCard').checked = settings.compactCard !== false;
  view('spaceLine').checked = settings.spaceLine === true;
  view('spaceSaves').checked = settings.spaceSaves === true;
  // Keeping what space read is a question about a key that is switched off.
  showSpaceExtras(settings.spaceLine === true);
  view('subtitleSites').value = (settings.subtitleSites ?? []).join('\n');
  view('hideAfter').value = settings.hideAfter ?? 6;
  view('blocked').value = (settings.blocked ?? []).join('\n');
  for (const button of view('positions').querySelectorAll('button')) {
    button.classList.toggle('on', button.dataset.value === settings.position);
  }
  for (const button of view('selectionSide').querySelectorAll('button')) {
    button.classList.toggle('on', button.dataset.value === (settings.selectionSide ?? 'auto'));
  }
  for (const button of view('selectionMode').querySelectorAll('button')) {
    button.classList.toggle('on', button.dataset.value === (settings.selectionMode || 'button'));
  }
  view('buttonModeRow').hidden = (settings.selectionMode || 'button') !== 'button';
  for (const button of view('buttonMode').querySelectorAll('button')) {
    button.classList.toggle('on', button.dataset.value === (settings.buttonMode || 'careful'));
  }
  const keys = snSubtitleKeys(settings);
  const none = !keys.ctrl && !keys.alt && !keys.shift;
  for (const button of view('subtitleKey').querySelectorAll('button')) {
    const value = button.dataset.value;
    button.classList.toggle('on', value === 'none' ? none : Boolean(keys[value]));
  }
  // A character no translation contains, so the substitution cannot land in
  // the middle of a word.
  view('comboNow').innerHTML = none
    ? t('optSubKeyNoneNow')
    : t('optSubKeyNow', '').replace('', `<b>${snSubtitleKeyLabel(settings)}</b>`);
}

/// Records the next combination pressed. Modifiers alone are a valid answer -
/// "hold Ctrl+Alt and select" is the whole idea - so the recording ends when
/// the keys come back up rather than on the first keydown.
view('capture').addEventListener('click', () => {
  const button = view('capture');
  button.classList.add('listening');
  button.textContent = t('optHotkeyPress');
  let pressed = { ctrl: false, alt: false, shift: false, meta: false, key: '' };

  const down = (event) => {
    event.preventDefault();
    const named = ['Control', 'Alt', 'Shift', 'Meta'].includes(event.key);
    pressed = {
      ctrl: event.ctrlKey,
      alt: event.altKey,
      shift: event.shiftKey,
      meta: event.metaKey,
      key: named ? '' : event.key.length === 1 ? event.key.toLowerCase() : '',
    };
    button.textContent = snHotkeyLabel(pressed) || t('optHotkeyPress');
  };
  const up = async (event) => {
    event.preventDefault();
    if (!pressed.ctrl && !pressed.alt && !pressed.shift && !pressed.meta) return; // ignore a bare tap
    window.removeEventListener('keydown', down, true);
    window.removeEventListener('keyup', up, true);
    button.classList.remove('listening');
    await store({ hotkey: pressed });
    paintSettings();
  };
  window.addEventListener('keydown', down, true);
  window.addEventListener('keyup', up, true);
});

view('resetKey').addEventListener('click', async () => {
  await store({ hotkey: { ...SN_DEFAULTS.hotkey } });
  paintSettings();
});

view('subtitles').addEventListener('change', (event) => store({ subtitles: event.target.checked }));
view('selectionAutoSave').addEventListener('change', (event) => store({ selectionAutoSave: event.target.checked }));
view('pauseVideo').addEventListener('change', (event) => store({ pauseVideo: event.target.checked }));
view('speak').addEventListener('change', (event) => store({ speak: event.target.checked }));
view('listenButton').addEventListener('change', (event) => store({ listenButton: event.target.checked }));
view('compactCard').addEventListener('change', (event) => store({ compactCard: event.target.checked }));
/// Both follow-up questions belong to the space key: there is nothing to ask
/// about a key that is switched off.
function showSpaceExtras(shown) {
  for (const id of ['spaceSavesRow', 'spaceSitesBlock']) {
    view(id).style.display = shown ? '' : 'none';
  }
}

view('spaceLine').addEventListener('change', (event) => {
  showSpaceExtras(event.target.checked);
  store({ spaceLine: event.target.checked });
});
view('spaceSaves').addEventListener('change', (event) => store({ spaceSaves: event.target.checked }));
// People paste the address of the page they are watching, so the site is taken
// out of whatever they paste and written back tidied up.
view('subtitleSites').addEventListener('change', (event) => {
  const sites = [...new Set(event.target.value.split('\n').map(snSiteKey).filter(Boolean))];
  event.target.value = sites.join('\n');
  store({ subtitleSites: sites });
});
view('hideAfter').addEventListener('change', (event) =>
  store({ hideAfter: Math.min(60, Math.max(2, Number(event.target.value) || 6)) }),
);
view('blocked').addEventListener('change', (event) =>
  store({ blocked: event.target.value.split('\n').map((line) => line.trim()).filter(Boolean) }),
);

view('subtitleKey').addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const value = button.dataset.value;
  const keys = snSubtitleKeys(settings);
  // The three modifiers toggle and combine; "no key" is the way back to none.
  const next = value === 'none'
    ? { ctrl: false, alt: false, shift: false }
    : { ...keys, [value]: !keys[value] };
  await store({ subtitleKey: next });
  paintSettings();
});

view('positions').addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  // A different corner should start from that corner, not from wherever the
  // panel was dragged in the previous one.
  await store({ position: button.dataset.value, offset: { x: 0, y: 0 } });
  paintSettings();
});

view('selectionSide').addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  await store({ selectionSide: button.dataset.value });
  paintSettings();
});

view('selectionMode').addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  await store({ selectionMode: button.dataset.value });
  paintSettings();
});

view('buttonMode').addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  await store({ buttonMode: button.dataset.value });
  paintSettings();
});

// ---- the toolbar menu -------------------------------------------------------
//
// Which quick settings the menu behind the toolbar icon shows, and in what
// order. Dragging by the grip and the two arrows do the same thing; the arrows
// are there for a keyboard, and for a trackpad that makes dragging a chore.

const GRIP = '<svg viewBox="0 0 12 18" aria-hidden="true"><circle cx="3" cy="3" r="1.6"/><circle cx="9" cy="3" r="1.6"/><circle cx="3" cy="9" r="1.6"/><circle cx="9" cy="9" r="1.6"/><circle cx="3" cy="15" r="1.6"/><circle cx="9" cy="15" r="1.6"/></svg>';
const ARROW_UP = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 10l4-4 4 4"/></svg>';
const ARROW_DOWN = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';

async function storeMenu(menu, focusId, focusWhich) {
  await store({ quickMenu: menu });
  paintMenu();
  // Keep the keyboard where it was after the list is redrawn.
  if (focusId) view('menuList').querySelector(`li[data-id="${focusId}"] .${focusWhich}`)?.focus();
}

function moveBlock(id, to) {
  const menu = snQuickMenu(settings);
  const from = menu.findIndex((item) => item.id === id);
  if (from < 0) return menu;
  const [item] = menu.splice(from, 1);
  menu.splice(Math.max(0, Math.min(menu.length, to)), 0, item);
  return menu;
}

let dragged = null;

function paintMenu() {
  const list = view('menuList');
  const names = new Map(snQuickBlocks().map((block) => [block.id, block.label]));
  const menu = snQuickMenu(settings);
  list.textContent = '';
  menu.forEach((item, index) => {
    const row = document.createElement('li');
    row.dataset.id = item.id;
    row.classList.toggle('off', !item.on);
    row.draggable = true;
    row.innerHTML = `
      <span class="grip" title="${t('optMenuHelp').replace(/"/g, '&quot;')}">${GRIP}</span>
      <span class="menu-name"></span>
      <button class="menu-move up" type="button">${ARROW_UP}</button>
      <button class="menu-move down" type="button">${ARROW_DOWN}</button>
      <label class="switch"><input type="checkbox" /><i></i></label>`;
    const name = names.get(item.id) || item.id;
    row.querySelector('.menu-name').textContent = name;
    const up = row.querySelector('.up');
    const down = row.querySelector('.down');
    up.title = t('optMenuUp');
    up.setAttribute('aria-label', `${t('optMenuUp')}: ${name}`);
    down.title = t('optMenuDown');
    down.setAttribute('aria-label', `${t('optMenuDown')}: ${name}`);
    up.disabled = index === 0;
    down.disabled = index === menu.length - 1;
    up.addEventListener('click', () => storeMenu(moveBlock(item.id, index - 1), item.id, index - 1 === 0 ? 'down' : 'up'));
    down.addEventListener('click', () => storeMenu(moveBlock(item.id, index + 1), item.id, index + 1 === menu.length - 1 ? 'up' : 'down'));
    const box = row.querySelector('input');
    box.checked = item.on;
    box.setAttribute('aria-label', name);
    box.addEventListener('change', () => {
      const next = snQuickMenu(settings).map((other) => (other.id === item.id ? { ...other, on: box.checked } : other));
      storeMenu(next);
    });

    row.addEventListener('dragstart', (event) => {
      // Only the grip starts a drag; anywhere else a press is a press.
      if (dragged !== item.id) {
        event.preventDefault();
        return;
      }
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', item.id);
      row.classList.add('dragging');
    });
    row.querySelector('.grip').addEventListener('pointerdown', () => { dragged = item.id; });
    row.addEventListener('dragend', () => {
      dragged = null;
      for (const other of list.children) other.classList.remove('dragging', 'over-before', 'over-after');
    });
    row.addEventListener('dragover', (event) => {
      if (!dragged || dragged === item.id) return;
      event.preventDefault();
      const box = row.getBoundingClientRect();
      const after = event.clientY > box.top + box.height / 2;
      row.classList.toggle('over-after', after);
      row.classList.toggle('over-before', !after);
    });
    row.addEventListener('dragleave', () => row.classList.remove('over-before', 'over-after'));
    row.addEventListener('drop', (event) => {
      event.preventDefault();
      const moving = dragged;
      const after = row.classList.contains('over-after');
      row.classList.remove('over-before', 'over-after');
      if (!moving || moving === item.id) return;
      const order = snQuickMenu(settings).map((other) => other.id).filter((id) => id !== moving);
      const target = order.indexOf(item.id) + (after ? 1 : 0);
      storeMenu(moveBlock(moving, target));
    });
    list.appendChild(row);
  });
}

// Whatever is pressed down without moving is not a drag.
document.addEventListener('pointerup', () => { setTimeout(() => { dragged = null; }, 0); });

// ---- voices -----------------------------------------------------------------

const uiLanguage = chrome.i18n.getUILanguage();
let allVoices = [];

function languageName(code) {
  try {
    const name = new Intl.DisplayNames([uiLanguage], { type: 'language' }).of(code);
    return name ? name.charAt(0).toLocaleUpperCase(uiLanguage) + name.slice(1) : code;
  } catch (_) {
    return code;
  }
}

/// "Microsoft زارية Online (Natural) - Arabic (Saudi Arabia)" is a lot of name
/// for a dropdown: the person and the accent are what tell voices apart. The
/// name is isolated so an Arabic or Hebrew one does not reorder the line.
function voiceLabel(voice) {
  if (voice.id === SN_GOOGLE_VOICE) return t('optVoiceGoogle');
  if (voice.id === SN_PREMIUM_VOICE) return t('optVoicePremium');
  const microsoft = voice.id.match(/^Microsoft (.+?)(?: Online \(Natural\))? - (.+)$/);
  if (microsoft) return `⁨${microsoft[1]}⁩ — ${microsoft[2]}`;
  const region = snLangTag(voice.lang);
  return region && !voice.id.includes(region) ? `⁨${voice.id}⁩ · ${region}` : voice.id;
}

/// Every language something here can say, named in the reader's language.
function paintVoiceLanguages(selected) {
  const codes = new Set([...SN_GOOGLE_LANGS, ...(accountPlan === 'pro' ? SN_PREMIUM_LANGS : [])]);
  for (const voice of allVoices) {
    const base = snLangBase(voice.lang);
    if (base) codes.add(base);
  }
  const select = view('voiceLang');
  select.textContent = '';
  for (const code of [...codes].sort((a, b) => languageName(a).localeCompare(languageName(b), uiLanguage))) {
    const option = document.createElement('option');
    option.value = code;
    option.textContent = languageName(code);
    select.appendChild(option);
  }
  select.value = codes.has(selected) ? selected : 'en';
}

function paintVoices() {
  const lang = view('voiceLang').value;
  if (!lang) return; // the list has not been read yet
  const ranked = snRankVoices(allVoices, lang, accountPlan === 'pro');
  const select = view('voiceName');
  select.textContent = '';
  const now = view('voiceNow');
  if (!ranked.length) {
    select.disabled = true;
    view('voiceTry').disabled = true;
    now.textContent = t('listenNoVoice');
    now.hidden = false;
    return;
  }
  select.disabled = false;
  view('voiceTry').disabled = false;
  const auto = document.createElement('option');
  auto.value = 'auto';
  auto.textContent = t('optVoiceAuto', voiceLabel(ranked[0]));
  select.appendChild(auto);
  for (const voice of ranked) {
    const option = document.createElement('option');
    option.value = voice.id;
    option.textContent = voiceLabel(voice);
    select.appendChild(option);
  }
  const chosen = settings.voices?.[lang];
  select.value = chosen && ranked.some((voice) => voice.id === chosen) ? chosen : 'auto';
  // Where the voice here is not a natural one, say how to get one: Pro gives
  // Microsoft's natural voice in every browser; Edge has them built in.
  const best = select.value === 'auto' ? ranked[0] : ranked.find((voice) => voice.id === select.value);
  const inEdge = navigator.userAgent.includes('Edg/');
  const natural = best && best.score >= 100;
  const proHelps = accountPlan !== 'pro' && SN_PREMIUM_LANGS.has(lang);
  now.textContent = proHelps ? t('optVoiceProTip') : t('optVoiceEdgeTip');
  now.hidden = natural || accountPlan === 'pro' || (!proHelps && inEdge);
}

let accountPlan = 'free';

async function loadVoices() {
  accountPlan = (await chrome.storage.local.get('plan')).plan || 'free';
  try {
    // Chromium's voice engine, or - in Firefox, which has none - the same
    // Web Speech voices the background speaks with.
    allVoices = chrome.tts?.getVoices
      ? (await chrome.tts.getVoices()).map((voice) => ({ ...voice, name: voice.voiceName }))
      : speechSynthesis.getVoices().map((voice) => ({
        voiceName: voice.name, name: voice.name, lang: voice.lang, remote: !voice.localService,
      }));
  } catch (_) {
    allVoices = [];
  }
  // The language last listened to is the one somebody is learning, so the
  // list opens on it.
  const { lastSpeechLang } = await chrome.storage.local.get('lastSpeechLang');
  paintVoiceLanguages(view('voiceLang').value || lastSpeechLang || 'en');
  paintVoices();
}

// The browser fills its voice list lazily; a list read too early is short.
// Asking once is what makes it start.
if ('speechSynthesis' in window) {
  speechSynthesis.addEventListener('voiceschanged', loadVoices);
  speechSynthesis.getVoices();
}

// The toolbar menu changes the same settings while this page may be open.
// Without this, the next change made here would write the old values back.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'sync' || !changes.settings) return;
  const next = { ...SN_DEFAULTS, ...(changes.settings.newValue ?? {}) };
  // Our own write coming back: redrawing would only lose the keyboard focus.
  if (JSON.stringify(next) === JSON.stringify(settings)) return;
  settings = next;
  paintSettings();
  paintVoices();
});

view('voiceLang').addEventListener('change', paintVoices);
view('voiceName').addEventListener('change', async () => {
  const lang = view('voiceLang').value;
  const voices = { ...(settings.voices ?? {}) };
  if (view('voiceName').value === 'auto') delete voices[lang];
  else voices[lang] = view('voiceName').value;
  await store({ voices });
  paintVoices();
});
view('voiceTry').addEventListener('click', async () => {
  const lang = view('voiceLang').value;
  const button = view('voiceTry');
  button.disabled = true;
  const reply = await chrome.runtime.sendMessage({
    type: 'speak', text: snVoiceSample(lang), lang, voice: view('voiceName').value,
  }).catch(() => null);
  button.disabled = false;
  if (!reply?.ok) return flash(reply?.error === 'no-voice' ? t('listenNoVoice') : t('failed'));
  // Director's Cut's natural voice was meant to answer and another did.
  const notes = {
    speech_day_full: t('voiceDayFull'), speech_unavailable: t('voiceUnavailable'),
    no_voice: t('voiceNoNatural'), pro_required: t('voiceProEnded'),
  };
  if (notes[reply.data?.notice]) flash(notes[reply.data.notice], 4200);
});

// ---- where you are on the page ------------------------------------------------
//
// The section being read is marked in the list on the left: the one whose top
// is nearest above the upper third of the window.
function markSection() {
  const links = [...document.querySelectorAll('#nav a')];
  const line = window.innerHeight * 0.32;
  let current = links[0];
  for (const link of links) {
    const section = document.querySelector(link.getAttribute('href'));
    if (section && section.getBoundingClientRect().top <= line) current = link;
  }
  // Scrolled to the very end: the last section is the one in view.
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = links.at(-1);
  for (const link of links) {
    const on = link === current;
    link.classList.toggle('on', on);
    if (on) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  // On a narrow screen the list is a strip; keep the marked one in it.
  if (current && matchMedia('(max-width: 900px)').matches) {
    current.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
}
let marking = 0;
addEventListener('scroll', () => {
  cancelAnimationFrame(marking);
  marking = requestAnimationFrame(markSection);
}, { passive: true });
addEventListener('resize', markSection);

// Anki reads plain tab-separated text, so the server hands back a file the
// browser can download without anything in between.
view('export').addEventListener('click', async (event) => {
  event.preventDefault();
  const { token } = await chrome.storage.local.get('token');
  if (!token) return flash(t('popupNotPaired'));
  const response = await fetch(`${API_BASE}/export/anki`, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) return flash(t('failed'));
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = url;
  link.download = 'subtitle-notes.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
});

(async () => {
  translatePage();
  settings = await snLoadSettings();
  paintSettings();
  paintAccount();
  loadVoices();
  document.documentElement.classList.remove('loading');
  markSection();
  // Opened from the menu's own "customize" link.
  if (location.hash === '#menu') setTimeout(() => view('menu').scrollIntoView({ block: 'start' }), 250);
})();
