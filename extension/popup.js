const view = (id) => document.getElementById(id);

/// What the extension is doing on the page behind this popup.
///
/// A person on a site where nothing happens has no way to tell "this player is
/// not recognised" from "working, you just have not selected anything". One
/// line answers both, and says which key to hold.
async function describeThisPage() {
  const line = view('state');
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return null;
    // The page itself, not whichever embedded frame answers first: an advert
    // frame would name its own host.
    const state = await chrome.tabs.sendMessage(tab.id, { type: 'pageState' }, { frameId: 0 });
    if (!state) return null;
    paintPageLine(state);
    line.hidden = false;
    return state;
  } catch (_) {
    // No content script on this page - a store page, a PDF viewer, a tab
    // opened before the extension was installed. Nothing to report.
    return null;
  }
}

function paintPageLine(state) {
  const line = view('state');
  if (state.blocked) line.textContent = t('pageOff');
  else if (state.captions > 0) {
    line.textContent = state.subtitles
      ? t('pageSubtitles', state.keys || t('pageNoKey'))
      : t('pageSubtitlesOff');
  } else {
    line.textContent = t('pageText');
  }
}

// ---- quick settings ---------------------------------------------------------
//
// The blocks chosen in the settings, in their order. Each one writes straight
// to the same stored settings the settings page uses, and every open page
// picks the change up at once.

let current = { ...SN_DEFAULTS };

async function storeSettings(patch) {
  const stored = (await chrome.storage.sync.get('settings')).settings ?? {};
  current = { ...SN_DEFAULTS, ...stored, ...patch };
  await chrome.storage.sync.set({ settings: { ...stored, ...patch } });
}

/// The site as people say it: "youtube.com", not "www.youtube.com".
const bareHost = (host) => String(host || '').toLowerCase().replace(/^www\./, '');

function choiceRow(block) {
  const row = document.createElement('div');
  row.className = 'quick-row';
  const label = document.createElement('div');
  label.className = 'quick-label';
  label.textContent = block.label;
  const group = document.createElement('div');
  group.className = 'seg';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', block.label);
  const paint = () => {
    const value = block.read(current);
    for (const button of group.children) button.setAttribute('aria-pressed', String(button.dataset.value === value));
  };
  for (const [value, name] of block.options) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.value = value;
    button.textContent = name;
    button.addEventListener('click', async () => {
      await storeSettings(block.write(current, value));
      repaintQuick();
    });
    group.appendChild(button);
  }
  row.append(label, group);
  row.paint = paint;
  return row;
}

function switchRow(text, detail, read, write) {
  const row = document.createElement('label');
  row.className = 'quick-row';
  const label = document.createElement('div');
  label.className = 'quick-label';
  label.textContent = text;
  if (detail) {
    const small = document.createElement('small');
    small.textContent = detail;
    label.appendChild(small);
  }
  const holder = document.createElement('span');
  holder.className = 'switch';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.setAttribute('role', 'switch');
  input.setAttribute('aria-label', text);
  input.addEventListener('change', async () => {
    await write(input.checked);
    repaintQuick();
  });
  holder.append(input, document.createElement('i'));
  row.append(label, holder);
  row.paint = () => { input.checked = read(); };
  return row;
}

let quickRows = [];

function repaintQuick() {
  for (const row of quickRows) row.paint();
}

function paintQuick(page) {
  const box = view('quick');
  box.textContent = '';
  quickRows = [];
  const blocks = new Map(snQuickBlocks().map((block) => [block.id, block]));
  for (const item of snQuickMenu(current)) {
    if (!item.on) continue;
    const block = blocks.get(item.id);
    if (!block) continue;
    if (block.kind === 'choice') quickRows.push(choiceRow(block));
    else if (block.kind === 'switch') {
      quickRows.push(switchRow(block.label, '', () => block.read(current),
        (on) => storeSettings(block.write(current, on))));
    } else if (block.kind === 'site' && page?.host) {
      // Switching a site off writes it to the same list as "Stay off these
      // sites"; switching it back on removes every rule that covers it.
      const host = bareHost(page.host);
      quickRows.push(switchRow(block.label, host,
        () => !snBlocked(current, host),
        async (on) => {
          const others = (current.blocked ?? []).filter((rule) => !snBlocked({ blocked: [rule] }, host));
          await storeSettings({ blocked: on ? others : [...others, host] });
          paintPageLine({ ...page, blocked: !on });
        }));
    }
  }
  box.append(...quickRows);
  box.hidden = quickRows.length === 0;
  repaintQuick();
}

function setActionLabel(button, label) {
  button.querySelector('.action-label').textContent = label;
}

(async () => {
  const show = () => document.body.classList.add('ready');
  const { token } = await chrome.storage.local.get(['token']);

  view('title').textContent = t('appName');
  if (!token) {
    view('state').textContent = t('popupNotPaired');
    view('entry').hidden = false;
    view('connectGoogle').textContent = t('popupConnectGoogle');
    view('connectCode').textContent = t('popupConnectCode');
    // The settings page is where the waiting happens - it has to stay open
    // while the server is polled - but it is told which way in was chosen, so
    // nobody is asked twice.
    const enter = (how) => {
      chrome.tabs.create({ url: chrome.runtime.getURL(`options.html?connect=${how}`) });
      window.close();
    };
    view('connectGoogle').addEventListener('click', () => enter('google'));
    view('connectCode').addEventListener('click', () => enter('code'));
    setActionLabel(view('settings'), t('popupSettings'));
    view('settings').addEventListener('click', () => chrome.runtime.openOptionsPage());
    show();
    return;
  }

  // Connected: the library remains tied to the signed-in account, but its
  // e-mail is deliberately never rendered in the popup.
  view('state').textContent = '';
  current = await snLoadSettings();
  // Drawn at once without the site switch, which needs the page to answer;
  // drawn again with it when it does, so nothing waits on a slow page.
  paintQuick(null);
  describeThisPage().then((page) => { if (page) paintQuick(page); });
  const tune = view('tune');
  tune.textContent = t('popupTune');
  tune.hidden = false;
  tune.addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('options.html#menu') });
    window.close();
  });
  const settingsButton = view('settings');
  setActionLabel(settingsButton, t('popupSettings'));
  settingsButton.addEventListener('click', () => chrome.runtime.openOptionsPage());

  // Everything the phone shows - all the words, practice, achievements - lives
  // on one page. The token rides in the fragment so nobody signs in twice; a
  // fragment is never sent to a server.
  const libraryButton = view('library');
  libraryButton.hidden = false;
  setActionLabel(libraryButton, t('popupLibrary'));
  libraryButton.addEventListener('click', () => {
    chrome.tabs.create({
      url: 'https://subtitlenotes.com/library#t=' +
        encodeURIComponent(token),
    });
    window.close();
  });

  // Anki reads plain tab-separated text, so the server hands back a file the
  // browser can download without anything in between.
  const exportButton = view('export');
  exportButton.hidden = false;
  setActionLabel(exportButton, t('popupExport'));
  exportButton.addEventListener('click', async () => {
    const response = await fetch(
      'https://subtitlenotes.com/v1/export/anki',
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (!response.ok) { setActionLabel(exportButton, t('failed')); return; }
    // A plain link download needs no extra permission, and asking for the
    // downloads permission would widen what the extension may do for nothing.
    const url = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = url;
    link.download = 'subtitle-notes.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    setActionLabel(exportButton, t('saved'));
  });

  show();
})();
