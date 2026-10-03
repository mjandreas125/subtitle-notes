// Highlight text on any page and keep what it means.
//
// The panel lives in a shadow root. A page's stylesheet cannot reach inside one,
// and ours cannot leak out - which matters when the "page" is a news site with
// three competing CSS frameworks, or a reader that restyles every div it finds.

(() => {
  if (window.__subtitleNotesReady) return;
  window.__subtitleNotesReady = true;

  const MAX_SELECTION = 240;
  let settings = { ...SN_DEFAULTS };
  let asleep = false;

  snLoadSettings().then((loaded) => {
    settings = loaded;
    asleep = snBlocked(settings, location.hostname);
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync' || !changes.settings) return;
    settings = { ...SN_DEFAULTS, ...changes.settings.newValue };
    asleep = snBlocked(settings, location.hostname);
    if (asleep) close();
  });

  const host = document.createElement('div');
  host.style.cssText = 'all: initial; position: fixed; z-index: 2147483647; top: 0; left: 0;';
  // Says "this layer belongs to the extension" to the subtitle script, which
  // takes the mouse away from anything covering a caption - and must not take
  // it away from the card it is about to draw.
  host.setAttribute('data-sn-layer', '');
  const root = host.attachShadow({ mode: 'closed' });
  root.innerHTML = `
    <style>
      /* One accent, warm paper, hairline edges. The heavy outline and hard
         offset shadow this used to have are a house style borrowed from
         somewhere else; a reading panel should sit quietly on the page it is
         explaining. */
      :host { all: initial; }

      /* The mark that appears at the end of a selection. Small enough to be
         ignored, close enough to be obvious, and it never covers the words it
         belongs to: it sits after the end of the selection, not on it. */
      .pick {
        position: fixed; display: grid; place-items: center;
        width: 30px; height: 30px; padding: 0; border: 0; border-radius: 9px;
        background: var(--accent, #1e7a4c); color: #fff; cursor: pointer;
        box-shadow: 0 2px 6px rgb(0 0 0 / .18), 0 8px 20px -10px rgb(0 0 0 / .45);
        opacity: 0; transform: scale(.82);
        transition: opacity .13s ease, transform .13s cubic-bezier(.2, .8, .3, 1);
      }
      .pick[data-on="1"] { opacity: 1; transform: scale(1); }
      .pick:hover { filter: brightness(1.08); }
      .pick:active { transform: scale(.94); }
      .pick svg { display: block; }
      @media (prefers-reduced-motion: reduce) {
        .pick { transition: opacity .13s ease; transform: none; }
        .pick[data-on="1"] { transform: none; }
      }
      * { box-sizing: border-box; font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
      .layer { position: fixed; top: 0; left: 0;
        --paper: #faf8f4; --ink: #14201c; --soft: #6b7a74; --hair: #e2ddd3;
        --accent: #1e7a4c; --wash: #e7f2ea; --shade: 12 32 24;
      }
      .chip, .card {
        position: fixed; background: var(--paper); color: var(--ink);
        border: 1px solid var(--hair);
        box-shadow: 0 1px 2px rgb(var(--shade) / .10), 0 10px 26px -8px rgb(var(--shade) / .28);
      }
      .chip {
        display: flex; align-items: center; gap: 8px; padding: 7px 13px 7px 11px;
        border-radius: 10px; font-size: 13.5px; font-weight: 650; letter-spacing: -.01em;
        cursor: pointer; color: var(--accent); border-color: #cfe3d6;
      }
      .chip:hover { background: var(--wash); }
      .chip:active { transform: translateY(1px); }
      .chip span:first-child { font-size: 12px; opacity: .8; }

      .card {
        width: 336px; max-width: calc(100vw - 24px); padding: 16px 18px 15px;
        border-radius: 16px; border-left: 3px solid var(--accent);
      }
      /* Only the meaning: everything that is not the answer is gone, buttons
         included - a word picked out of a subtitle saves itself, so there is
         nothing to press.

         It used to be fixed dark, on the grounds that it sits over a film. It
         also lands on ordinary pages, where a black chip on white paper is
         somebody else's design, so it takes the same colours as the long card
         and those come from the page. Over a film the page under it is dark
         anyway, and it still comes out dark. */
      .card.small {
        width: auto; min-width: 148px; max-width: 300px; padding: 9px 12px 10px;
        border-radius: 11px; border: 1px solid var(--hair); border-left: 2px solid var(--accent);
        background: var(--paper); color: var(--ink);
        box-shadow: 0 6px 22px -10px rgb(var(--shade) / .55);
      }
      .card.small .head { font-size: 14.5px; font-weight: 600; line-height: 1.35; color: var(--ink); }
      .card.small .term {
        margin: 0; padding: 0; border: 0; font-size: 17px; font-weight: 640;
        letter-spacing: -.015em; color: var(--accent); line-height: 1.3;
      }
      .card.small .term b { color: var(--ink); font-weight: 600; font-size: 14px; }
      .card.small .sentence {
        margin-top: 5px; font-size: 12.5px; font-weight: 500; color: var(--soft); line-height: 1.35;
      }
      .card.small .syn, .card.small .note, .card.small .seen,
      .card.small .row, .card.small .say, .card.small .sentence { display: none; }
      .card.small .wait span { background: var(--accent); }
      .card.small .head.keep { display: block; font-size: 14px; color: var(--ink); }
      .card.small .row.keep { display: flex; margin-top: 9px; }
      .card.small .row.keep button { padding: 7px 10px; font-size: 13px; }
      .card.small .flag { margin-bottom: 5px; font-size: 9.5px; letter-spacing: .09em; color: var(--accent); }
      .card.small .flag.grey { color: var(--soft); }
      .card.small .muted { font-size: 12.5px; color: var(--soft); }
      .card.small .say { color: var(--soft); }
      .card.small .say:hover { background: var(--wash); }
      /* Undoing is still possible - the word is one swipe away in the app -
         so the card itself stays a single line. */
      /* Nothing here appears between two frames. The card rises into place,
         and when the requested answer arrives it rises into the card. */
      @keyframes sn-arrive { from { opacity: 0; transform: translateY(4px) scale(.99); } }
      @keyframes sn-settle { from { opacity: 0; transform: translateY(3px); } }
      .card { animation: sn-arrive .17s cubic-bezier(.2,.7,.3,1) both; }
      .card.swap > * { animation: sn-settle .19s cubic-bezier(.2,.7,.3,1) both; }
      @media (prefers-reduced-motion: reduce) {
        .card, .card.swap > * { animation: none; }
      }
      .card.pinned { cursor: grab; }
      .card.dragging { cursor: grabbing; user-select: none; }

      .head {
        display: flex; align-items: flex-start; gap: 10px;
        font-size: 19px; font-weight: 640; line-height: 1.26; letter-spacing: -.021em;
        text-wrap: balance;
      }
      /* The meaning is the answer, so it is set apart from the sentence above
         it by a rule rather than by another block of colour. */
      .term {
        margin-top: 12px; padding-top: 11px; border-top: 1px solid var(--hair);
        font-size: 14.5px; font-weight: 600; color: var(--accent); line-height: 1.4;
      }
      .term b { color: var(--ink); font-weight: 650; }
      .note { margin-top: 9px; font-size: 12.5px; font-style: italic; color: var(--soft); line-height: 1.45; }
      /* The whole line, under the meaning of the part that was picked out of
         it. Small and quiet: it is there to place the answer, not to be read. */
      .sentence { margin-top: 8px; font-size: 13px; font-weight: 500; color: var(--soft); line-height: 1.4; }
      /* Waiting for the answer, drawn as the shape the answer will have. An
         echo of the English that is still highlighted on screen was worse than
         nothing: it looked like a result, and it was one the reader already had. */
      .wait { display: flex; flex-direction: column; gap: 7px; padding: 3px 0 2px; }
      .wait span {
        display: block; height: 11px; border-radius: 5px; background: var(--accent);
        opacity: .22; animation: sn-breathe 1.15s ease-in-out infinite;
      }
      .wait span:first-child { width: 132px; }
      .wait span:last-child { width: 78px; animation-delay: .18s; }
      @keyframes sn-breathe { 50% { opacity: .42; } }
      @media (prefers-reduced-motion: reduce) { .wait span { animation: none; } }
      .seen { margin-top: 8px; font-size: 12px; font-weight: 600; color: #8a6d2f; letter-spacing: .01em; }

      .syn { margin-top: 10px; display: flex; flex-wrap: wrap; gap: 5px; }
      .syn span {
        padding: 3px 8px; border-radius: 7px; font-size: 12.5px; font-weight: 550;
        background: var(--wash); color: #2c5a45;
      }

      .row { margin-top: 15px; display: flex; gap: 10px; align-items: center; }
      .row.thin { margin-top: 11px; }
      button {
        flex: 1; padding: 9px 12px; border-radius: 10px; border: 0;
        font-size: 13.5px; font-weight: 650; letter-spacing: -.005em; cursor: pointer;
        background: var(--accent); color: #ffffff;
      }
      button:hover { filter: brightness(1.06); }
      button:active { transform: translateY(1px); }
      /* A second bordered button beside the first is noise: the quieter
         choices are plain text. */
      button.ghost { background: transparent; color: var(--soft); font-weight: 600; }
      button.ghost:hover { background: var(--wash); color: var(--ink); filter: none; }
      button[disabled] { opacity: .5; cursor: default; transform: none; }
      button.say {
        flex: 0 0 auto; margin-left: auto; padding: 3px 5px; background: transparent;
        color: var(--soft); border-radius: 7px; line-height: 0;
      }
      button.say svg { width: 15px; height: 15px; display: block; }
      button.say:hover { background: var(--wash); }

      .muted { font-size: 13.5px; color: var(--soft); line-height: 1.5; }
      /* Writing your own wording: one line, no dialogue, no form. */
      .mine { margin-top: 11px; display: flex; gap: 8px; }
      .mine input {
        flex: 1; min-width: 0; padding: 8px 10px; border-radius: 9px;
        border: 1px solid var(--hair); background: transparent; color: var(--ink);
        font: 600 13.5px inherit;
      }
      .mine input:focus { outline: 2px solid var(--accent); outline-offset: 1px; }
      .mine button { flex: 0 0 auto; }
      .thanks { margin-top: 9px; font-size: 12.5px; font-weight: 600; color: var(--accent); }
      .flag {
        display: inline-block; margin-bottom: 10px; font-size: 11px; font-weight: 700;
        letter-spacing: .07em; text-transform: uppercase; color: var(--accent);
      }
      .flag.grey { color: var(--soft); }

      /* Dark is not a browser setting here, it is a fact about the page the
         card is being drawn on: a dark site with the browser set to light was
         getting a sheet of white paper dropped on it. */
      .layer.dark {
        --paper: #151b19; --ink: #eaf1ed; --soft: #93a49c; --hair: #2a3733;
        --accent: #64c795; --wash: #1d2a25; --shade: 0 0 0;
      }
      .layer.dark .chip { border-color: #2f4a3d; }
      .layer.dark .syn span { color: #a9d9c0; }
      .layer.dark button { color: #062115; }
    </style>
    <div class="layer"></div>`;
  const layer = root.querySelector('.layer');
  document.documentElement.appendChild(host);

  /// Fullscreen replaces the page with one element, and anything outside it is
  /// not drawn at all - which is why the card appeared nowhere while a film was
  /// full screen. It moves inside for the duration.
  function reparent() {
    const parent = document.fullscreenElement ?? document.webkitFullscreenElement ?? document.documentElement;
    if (host.parentNode !== parent) parent.appendChild(host);
  }
  document.addEventListener('fullscreenchange', reparent);
  document.addEventListener('webkitfullscreenchange', reparent);

  const ask = (message) =>
    new Promise((resolve) => {
      // Reloading the extension leaves the old copy of this script running in
      // pages that were already open. It can still draw, but it can no longer
      // reach the extension, and the only cure is refreshing the page.
      if (!chrome.runtime?.id) return resolve({ ok: false, error: t('reloaded') });
      try {
        chrome.runtime.sendMessage(message, (reply) =>
          resolve(reply ?? { ok: false, error: t('reloaded') }),
        );
      } catch (_) {
        resolve({ ok: false, error: t('reloaded') });
      }
    });

  let panel = null;
  let hideTimer = null;
  function close() {
    clearTimeout(hideTimer);
    panel?.remove();
    panel = null;
  }

  /// Where the panel goes. By the selection it follows the text; pinned to a
  /// corner it stays put, which is what you want when the same spot on screen
  /// should always hold the answer.
  function place(node, rect) {
    const gap = 8;
    const width = node.offsetWidth || 330;
    const height = node.offsetHeight || 120;
    const clamp = (value, max) => Math.min(Math.max(gap, value), Math.max(gap, max - gap));

    if (settings.position === 'selection' && rect) {
      const below = rect.bottom + gap;
      const above = Math.max(gap, rect.top - height - gap);
      const side = settings.selectionSide ?? 'auto';
      // Auto still protects the panel from the edge, while an explicit choice
      // gives the reader a stable above/below position beside subtitles.
      const top = side === 'above'
        ? above
        : side === 'below'
          ? Math.min(below, Math.max(gap, window.innerHeight - height - gap))
          : below + height > window.innerHeight - gap ? above : below;
      node.style.left = `${Math.round(clamp(rect.left, window.innerWidth - width))}px`;
      node.style.top = `${Math.round(top)}px`;
      return;
    }
    const [vertical, horizontal] = (settings.position === 'selection' ? 'top-right' : settings.position).split('-');
    const x = horizontal === 'left' ? gap : window.innerWidth - width - gap;
    const y = vertical === 'top' ? gap : window.innerHeight - height - gap;
    node.style.left = `${Math.round(clamp(x + (settings.offset?.x ?? 0), window.innerWidth - width))}px`;
    node.style.top = `${Math.round(clamp(y + (settings.offset?.y ?? 0), window.innerHeight - height))}px`;
  }

  /// Whether the reader asked for the short card.
  const compact = () => settings.compactCard !== false;

  function element(className, html) {
    const node = document.createElement('div');
    node.className = className;
    node.innerHTML = html;
    return node;
  }

  /// New contents for a card that is already on screen, brought in rather than
  /// switched. Restarting the animation needs the class off, a reflow, and the
  /// class on again; without the reflow the browser sees no change at all.
  function paint(node, html) {
    node.innerHTML = html;
    node.classList.remove('swap');
    void node.offsetWidth;
    node.classList.add('swap');
  }

  /// A speaker, drawn rather than borrowed from the emoji font - which renders
  /// as a different picture on every machine and never matches the card.
  const SPEAKER =
    '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
    '<path d="M4 8v4h3l4 3V5L7 8H4z" fill="currentColor"/>' +
    '<path d="M13.6 7.2a4 4 0 0 1 0 5.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
    '<path d="M15.9 5a7 7 0 0 1 0 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>' +
    '</svg>';

  /// Whether what the card will sit on is dark.
  ///
  /// Walked up from the selection until something is actually painted: most
  /// elements are transparent, and the colour that matters is the first one
  /// that is not. A page that never paints anything leaves the question to
  /// the browser's own setting.
  function darkUnder(node) {
    const opaque = (value) => {
      const parts = String(value || '').match(/[\d.]+/g);
      if (!parts || parts.length < 3) return null;
      const alpha = parts.length > 3 ? Number(parts[3]) : 1;
      if (!(alpha > 0.15)) return null;
      const [red, green, blue] = parts.map(Number);
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    };
    let element = node?.nodeType === Node.TEXT_NODE ? node.parentElement : node;
    for (let step = 0; element && step < 24; step += 1, element = element.parentElement) {
      const light = opaque(getComputedStyle(element).backgroundColor);
      if (light !== null) return light < 128;
    }
    for (const fallback of [document.body, document.documentElement]) {
      const light = fallback && opaque(getComputedStyle(fallback).backgroundColor);
      if (light !== null && light !== undefined) return light < 128;
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  }

  /// Matches the card to the page before it is placed, so it never appears in
  /// the wrong colours and corrects itself afterwards.
  function dress(node) {
    layer.classList.toggle('dark', darkUnder(node));
  }

  const escape = (value) =>
    String(value).replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[character]));

  // A fast dictionary request may be rate-limited. Keep its error separate
  // from the careful contextual reading.
  function hasTranslation(value) {
    const text = String(value ?? '').trim();
    return Boolean(text) && text.toLowerCase() !== 'translation unavailable';
  }

  /// A pinned panel can be dragged to a better spot, and stays there next time.
  function makeDraggable(node) {
    if (settings.position === 'selection') return;
    node.classList.add('pinned');
    node.addEventListener('mousedown', (event) => {
      if (event.target.closest('button')) return;
      event.preventDefault();
      const startX = event.clientX;
      const startY = event.clientY;
      const from = { ...(settings.offset ?? { x: 0, y: 0 }) };
      node.classList.add('dragging');
      const move = (moveEvent) => {
        settings.offset = { x: from.x + moveEvent.clientX - startX, y: from.y + moveEvent.clientY - startY };
        place(node, null);
      };
      const drop = async () => {
        document.removeEventListener('mousemove', move);
        document.removeEventListener('mouseup', drop);
        node.classList.remove('dragging');
        const stored = await chrome.storage.sync.get('settings');
        await chrome.storage.sync.set({ settings: { ...(stored.settings ?? {}), offset: settings.offset } });
      };
      document.addEventListener('mousemove', move);
      document.addEventListener('mouseup', drop);
    });
  }

  /// Hearing the word matters as much as reading it. The server identifies
  /// the subtitle's language while translating, so a French or Spanish line
  /// is no longer forced through an English browser voice.
  function speak(text, sourceLanguage) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const code = String(sourceLanguage || '').toLowerCase();
      utterance.lang = /^[a-z]{2,3}$/.test(code) ? code : navigator.language;
      utterance.rate = 0.92;
      window.speechSynthesis.speak(utterance);
    } catch (_) {
      // No voices installed; the card is still perfectly readable.
    }
  }

  /// What the card says: what the selected words mean, and nothing else.
  ///
  /// Synonyms, the note on why an idiom means what it does and the English
  /// term repeated back all belong to a card being studied, in the app, with
  /// the film stopped. Over a running film they are three things to read
  /// before the one thing that was asked for.
  /// The answer to show for a selection.
  ///
  /// The server answers twice: `translation` is what the reader highlighted,
  /// `focus_translation` is the expression it narrowed a long selection down
  /// to. Highlight a sentence and the second one is a single word out of it -
  /// which is why the card used to show the phrase and then swap it for one
  /// word a second later. What was asked for is what gets answered.
  function answerFor(info, text) {
    const picked = String(text ?? '').trim();
    const many = picked ? picked.split(/\s+/).length > 1 : false;
    return many
      ? info.translation || info.focus_translation || ''
      : info.focus_translation || info.translation || '';
  }

  function meaningHtml(info, text) {
    const meaning = answerFor(info, text);
    // The whole line, only when it is a different sentence from the answer -
    // which it is not when the whole line is what was selected.
    const line = info.translation && info.translation !== meaning ? info.translation : '';
    const spoken = info.term_en && info.term_en.toLowerCase() !== text.toLowerCase() ? info.term_en : text;
    if (compact()) return `<div class="term">${escape(meaning)}</div>`;
    return `
      <div class="head">${escape(meaning)}<button class="say" id="say" title="${escape(t('listen'))}" data-say="${escape(spoken)}" data-say-lang="${escape(info.source_language || '')}">🔊</button></div>
      ${line ? `<div class="sentence">${escape(line)}</div>` : ''}`;
  }

  /// The dictionary's answer uses the same card shape as the careful reading.
  const quickHtml = (translation) => meaningHtml({ focus_translation: translation }, '');

  /// The shape of an answer that has not arrived yet.
  const waitingHtml = () => '<div class="wait"><span></span><span></span></div>';

  /// Wires up whatever optional controls the freshly written card contains.
  function activate(node, { spokenText, seen } = {}) {
    const say = node.querySelector('#say');
    if (say) {
      say.addEventListener('click', (event) => {
        event.stopPropagation();
        speak(say.dataset.say, say.dataset.sayLang);
      });
      if (settings.speak && spokenText) speak(say.dataset.say, say.dataset.sayLang);
    }
    if (seen > 1) {
      node.querySelector('.head')?.insertAdjacentHTML(
        'afterend',
        `<div class="seen">${escape(t('seenBefore', seen))}</div>`,
      );
    }
  }

  function notPairedHtml() {
    return `<div class="head keep">${t('connectTitle')}</div>
      <div class="muted" style="margin-top:8px">${t('connectBody')}</div>
      <div class="row keep"><button id="connect">${t('connectAction')}</button></div>`;
  }

  function showChip(rect, text, context, media) {
    close();
    reparent();
    dress(window.getSelection()?.anchorNode ?? document.body);
    panel = element('chip', `<span>✦</span><span>${t('chipAsk')}</span>`);
    layer.appendChild(panel);
    place(panel, rect);
    panel.addEventListener('mousedown', (event) => {
      event.preventDefault();
      event.stopPropagation();
      showCard(rect, text, context, media);
    });
  }

  /// Reading without keeping: what space does to the line on screen, and what
  /// the chip offers. Nothing is saved unless the button is pressed.
  async function showCard(rect, text, context, media, timecodeMs = null) {
    close();
    reparent();
    dress(window.getSelection()?.anchorNode ?? document.body);
    panel = element(`card${compact() ? ' small' : ''}`, waitingHtml());
    layer.appendChild(panel);
    place(panel, rect);
    makeDraggable(panel);

    // A careful request shows only its final answer. Showing a quick lookup
    // first made even a one-word selection visibly change its meaning.
    const mine = panel;
    const reply = await ask({ type: 'reading', text, context });
    if (!panel || panel !== mine) return;

    if (!reply.ok) {
      paint(panel, reply.error === 'not-paired'
        ? notPairedHtml()
        : `<div class="muted">${escape(reply.error)}</div><div class="row"><button class="ghost" id="close">${t('close')}</button></div>`);
      panel.querySelector('#connect')?.addEventListener('click', () => ask({ type: 'options' }).then(close));
      panel.querySelector('#close')?.addEventListener('click', close);
      place(panel, rect);
      return;
    }

    paint(panel, `${meaningHtml(reply.data, text)}
      <div class="row"><button id="save">${t('save')}</button><button class="ghost" id="close">${t('close')}</button></div>`);
    activate(panel, { spokenText: true });
    place(panel, rect);

    panel.querySelector('#close').addEventListener('click', close);
    const save = panel.querySelector('#save');
    save.addEventListener('click', async () => {
      save.disabled = true;
      save.textContent = t('saving');
      const saved = await ask({ type: 'capture', text, context, ...where(media), timecodeMs });
      if (!panel) return;
      save.textContent = saved.ok ? (saved.data.reused ? t('savedAlready') : t('saved')) : t('failed');
      if (saved.ok) setTimeout(close, 900);
      else save.disabled = false;
    });
  }

  /// The quick route is deliberately dictionary-only: it appears as soon as
  /// the network can answer and does not consume one of the daily contextual
  /// readings. A careful reading remains one Ctrl-selection away.
  async function showQuickCard(rect, text, context = '', media = null, timecodeMs = null) {
    close();
    reparent();
    dress(window.getSelection()?.anchorNode ?? document.body);
    panel = element(`card${compact() ? ' small' : ''}`, waitingHtml());
    layer.appendChild(panel);
    place(panel, rect);
    makeDraggable(panel);
    const mine = panel;
    const reply = await ask({ type: 'quick', text });
    if (!panel || panel !== mine) return;
    if (!reply.ok || !hasTranslation(reply.data?.translation)) {
      paint(mine, `<div class="muted">${escape(reply.error || t('failed'))}</div><div class="row"><button class="ghost" id="close">${t('close')}</button></div>`);
      mine.querySelector('#close')?.addEventListener('click', close);
      place(mine, rect);
      return;
    }
    paint(mine, `${quickHtml(reply.data.translation)}<div class="row"><button id="careful">${t('optSelectionCareful')}</button><button class="ghost" id="close">${t('close')}</button></div>`);
    mine.querySelector('#close')?.addEventListener('click', close);
    mine.querySelector('#careful')?.addEventListener('click', () => showCard(rect, text, context, media, timecodeMs));
    place(mine, rect);
  }

  /// Where a selection came from, in the shape the worker wants it. Callers
  /// hand over whatever they know - a whole media description from the player,
  /// or nothing at all on an ordinary web page.
  function where(media) {
    if (typeof media === 'string') return { title: media, season: null, episode: null };
    return {
      title: media?.title || document.title,
      season: media?.season || null,
      episode: media?.episode || null,
    };
  }

  /// The whole point of the hotkey: no button, no confirmation. Which is
  /// exactly why the card that appears offers to undo - a stray drag with the
  /// keys held should not quietly cost you a card you have to hunt down later.
  async function saveNow(rect, text, context, media, timecodeMs = null) {
    close();
    reparent();
    // The answer is the only thing anyone is waiting for, so the card opens as
    // the shape of the answer. It used to open with the selected English and
    // "translating…" under it, which read as a result - and one the reader
    // already had, still highlighted two centimetres away.
    dress(window.getSelection()?.anchorNode ?? document.body);
    panel = element(`card${compact() ? ' small' : ''}`, waitingHtml());
    layer.appendChild(panel);
    place(panel, rect);
    makeDraggable(panel);

    // Saving returns its own contextual answer. Wait for it instead of showing
    // a quick dictionary meaning that may be wrong for this subtitle.
    const mine = panel;
    const saving = ask({ type: 'capture', text, context, ...where(media), timecodeMs });
    const saved = await saving;
    if (panel !== mine) return;
    // A refused save carries no data - the session expiring is the usual
    // reason - and reading through it threw before the error could be shown.
    const stored = saved.ok && saved.data ? answerFor(saved.data, text) : '';

    if (!saved.ok) {
      paint(panel,
        saved.error === 'not-paired'
          ? notPairedHtml()
          : `<div class="flag grey">${t('notSaved')}</div>
             <div class="head">${escape(text)}</div>
             <div class="muted" style="margin-top:8px">${escape(saved.error)}</div>
             ${compact() ? '' : `<div class="row"><button id="retry">${t('save')}</button><button class="ghost" id="close">${t('close')}</button></div>`}`);
      panel.querySelector('#retry')?.addEventListener('click', () => saveNow(rect, text, context, media, timecodeMs));
      panel.querySelector('#connect')?.addEventListener('click', () => ask({ type: 'options' }).then(close));
      panel.querySelector('#close')?.addEventListener('click', close);
      place(panel, rect);
      return;
    }

    const reused = Boolean(saved.data.reused);
    // When every provider was down the server marks the card as still owing a
    // translation and finishes it later; never substitute a guessed meaning.
    const settled = hasTranslation(stored) && !saved.data.pending_translation;
    const body = settled
      ? meaningHtml(
          {
            focus_translation: saved.data.focus_translation,
            translation: saved.data.translation,
            term_en: saved.data.focus_phrase || saved.data.focus_word,
            source_language: saved.data.source_lang,
          },
          text,
        )
      : `<div class="muted">${t('pendingLater')}</div>`;
    paint(panel, `
      ${compact() ? '' : `<div class="flag${reused ? ' grey' : ''}">${reused ? t('inLibrary') : t('saved')}</div>`}
      ${body}
      <div class="row thin">
        ${reused ? '' : `<button class="ghost" id="undo">${t('undo')}</button>`}
        ${compact() ? '' : `<button class="ghost" id="rerun">${t('rerun')}</button>
        <button class="ghost" id="mine">${t('mine')}</button>`}
      </div>`);
    activate(panel, { seen: Number(saved.data.seen_count) || 1 });

    // A second opinion on a card that is already saved: the server re-reads the
    // line with the slower model, which is not the answer the fast one gave.
    panel.querySelector('#rerun')?.addEventListener('click', async (event) => {
      const button = event.currentTarget;
      button.disabled = true;
      button.textContent = t('rerunning');
      const fresh = await ask({ type: 'rerun', id: saved.data.id });
      if (panel !== mine) return;
      clearTimeout(hideTimer);
      if (!fresh.ok) {
        button.disabled = false;
        button.textContent = t('failed');
        return;
      }
      paint(mine, `<div class="flag">${t('saved')}</div>` +
        meaningHtml(
          {
            translation: fresh.data.translation,
            term_en: fresh.data.focus_phrase || fresh.data.focus_word,
            focus_translation: fresh.data.focus_translation,
          },
          text,
        ));
      activate(mine, { seen: Number(fresh.data.seen_count) || 1 });
      place(mine, rect);
    });

    // A reader who knows the word better than the model does can simply write
    // it. Their card changes immediately; the same wording from enough people
    // becomes the reading everyone gets.
    panel.querySelector('#mine')?.addEventListener('click', () => {
      if (panel !== mine || mine.querySelector('.mine')) return;
      clearTimeout(hideTimer);
      const row = element('mine', `<input id="own" placeholder="${escape(t('minePlaceholder'))}" maxlength="120">
        <button id="sendOwn">${t('save')}</button>`);
      mine.appendChild(row);
      const field = row.querySelector('#own');
      field.value = saved.data.focus_translation || '';
      field.focus();
      field.select();
      const send = async () => {
        const text = field.value.trim();
        if (!text) return;
        row.querySelector('#sendOwn').disabled = true;
        const answer = await ask({ type: 'suggest', id: saved.data.id, text });
        if (panel !== mine) return;
        row.remove();
        mine.insertAdjacentHTML(
          'beforeend',
          `<div class="thanks">${escape(
            answer.ok && answer.data.votes >= answer.data.quorum ? t('mineAgreed') : t('mineThanks'),
          )}</div>`,
        );
        hideTimer = setTimeout(close, 2600);
      };
      row.querySelector('#sendOwn').addEventListener('click', send);
      field.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') send();
        event.stopPropagation();
      });
    });

    panel.querySelector('#undo')?.addEventListener('click', async (event) => {
      const button = event.currentTarget;
      button.disabled = true;
      button.textContent = t('undoing');
      const gone = await ask({ type: 'undo', id: saved.data.id });
      if (!panel) return;
      button.textContent = gone.ok ? t('undone') : t('failed');
      if (gone.ok) setTimeout(close, 700);
    });

    clearTimeout(hideTimer);
    hideTimer = setTimeout(close, Math.max(2, Number(settings.hideAfter) || 6) * 1000);
  }

  /// The sentence the selection sits in. It is what lets the server tell a
  /// criminal record from a vinyl one, so it is worth the extra work of walking
  /// up to the containing block.
  function sentenceAround(selection, text) {
    const node = selection.anchorNode;
    const start = node?.nodeType === 1 ? node : node?.parentElement;
    if (!start) return '';
    const selected = text.toLowerCase();
    const flatten = (value) => String(value || '').replace(/\s+/g, ' ').trim();
    const useful = (value) => {
      const flat = flatten(value);
      // A one-word span is often nested inside a perfectly good paragraph.
      // It is not context; keep walking until there is actually surrounding
      // language, while still refusing a whole page or comment thread.
      return flat.length > text.length && flat.length <= 600 && flat.toLowerCase().includes(selected)
        ? flat
        : '';
    };

    // YouTube deliberately wraps individual linked/flagged words in spans.
    // `closest('div')` can therefore resolve to that tiny wrapper instead of
    // the comment body. Ask the comment component for its content text first.
    const youtubeComment = start.closest('ytd-comment-thread-renderer, ytd-comment-view-model, ytd-comment-renderer');
    const youtubeText = youtubeComment?.querySelector('#content-text, [id="content-text"]');
    const fromYoutube = useful(youtubeText?.innerText);
    if (fromYoutube) return fromYoutube;

    // Normal pages have the same shape in miniature: an emphasis/link/span
    // around one word inside a paragraph. The first *meaningful* ancestor is
    // the nearest context, so a selection in an article never turns into the
    // entire article just to get a sentence.
    for (let element = start; element && element !== document.body; element = element.parentElement) {
      const fromAncestor = useful(element.innerText);
      if (!fromAncestor) continue;
      if (element.matches('p, li, td, h1, h2, h3, blockquote, [role="article"], [role="comment"], yt-attributed-string')) {
        return fromAncestor;
      }
      // A small standalone block is often the complete comment or caption.
      if (element.matches('div') && fromAncestor.split(/\s+/).length <= 80) return fromAncestor;
    }
    return '';
  }

  function currentSelection() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return null;
    const text = selection.toString().replace(/\s+/g, ' ').trim();
    if (!text || text.length > MAX_SELECTION || !/[\p{L}]/u.test(text)) return null;
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (!rect.width && !rect.height) return null;
    // The bounding box covers every line. The action belongs at the exact
    // point where the reader released the mouse, including a backwards drag.
    const rangeRects = [...range.getClientRects()].filter((item) => item.width || item.height);
    let endRect = rangeRects.at(-1) || rect;
    try {
      const caret = document.createRange();
      caret.setStart(selection.focusNode, selection.focusOffset);
      caret.collapse(true);
      const caretRect = caret.getBoundingClientRect();
      if (caretRect.width || caretRect.height) endRect = caretRect;
    } catch (_) {
      // A selection crossing a shadow boundary can reject a caret range; its
      // final visible rectangle is still a better anchor than the cursor.
    }
    return { text, rect, endRect, context: sentenceAround(selection, text) };
  }

  /* ---- the button by the selection ------------------------------------ */

  const pick = document.createElement('button');
  pick.className = 'pick';
  pick.type = 'button';
  pick.setAttribute('aria-label', 'Subtitle Notes');
  pick.innerHTML =
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">'
    + '<rect x="3.5" y="5" width="17" height="14" rx="3.4" fill="none" stroke="currentColor" stroke-width="1.9"/>'
    + '<rect x="6.6" y="9.2" width="10.8" height="1.9" rx=".95" fill="currentColor"/>'
    + '<rect x="6.6" y="13.1" width="5.4" height="1.9" rx=".95" fill="currentColor"/></svg>';
  root.appendChild(pick);

  let pending = null;

  function hidePick() {
    pending = null;
    delete pick.dataset.on;
    // Out of the way as well as invisible, so it cannot take a click while
    // it is fading.
    pick.style.left = '-999px';
  }

  function showPick(found) {
    pending = found;
    const gap = 8;
    const size = 30;
    const end = found.endRect || found.rect;
    // At the real end of the words, not under the mouse or at the far edge of
    // a paragraph. At a screen edge it stays reachable and moves above text.
    let left = Math.min(end.right + gap, window.innerWidth - size - 6);
    let top = end.bottom + gap;
    if (top + size > window.innerHeight - 6) top = end.top - size - gap;
    pick.style.left = Math.max(6, left) + 'px';
    pick.style.top = Math.max(6, top) + 'px';
    pick.dataset.on = '1';
  }

  pick.addEventListener('mousedown', (event) => {
    // The page must not lose the selection to this click before we read it.
    event.preventDefault();
    event.stopPropagation();
  });
  pick.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    const found = pending;
    hidePick();
    if (!found) return;
    const media = found.media ?? snMediaInfo();
    if (settings.buttonMode === 'quick') {
      showQuickCard(found.rect, found.text, found.context, media, found.timecodeMs);
      if (found.autoSave) ask({ type: 'capture', text: found.text, context: found.context, ...where(media), timecodeMs: found.timecodeMs }).catch(() => {});
    } else if (found.autoSave) saveNow(found.rect, found.text, found.context, media, found.timecodeMs);
    else showCard(found.rect, found.text, found.context, media, found.timecodeMs);
  });

  function showSelectionButton(rect, text, context, media = null, timecodeMs = null, endRect = rect, autoSave = false) {
    showPick({ rect, endRect, text, context, media, timecodeMs, autoSave });
  }

  /// Ctrl and Alt always mean careful and fast. This setting only decides what
  /// an ordinary mouse selection does when neither shortcut is held.
  function translateSelection(rect, text, context, media = null, timecodeMs = null, endRect = rect) {
    const mode = settings.selectionMode || 'button';
    const autoSave = settings.selectionAutoSave === true;
    if (mode === 'quick') {
      hidePick();
      showQuickCard(rect, text, context, media, timecodeMs);
      if (autoSave) ask({ type: 'capture', text, context, ...where(media), timecodeMs }).catch(() => {});
      return;
    }
    if (mode === 'careful') {
      hidePick();
      if (autoSave) saveNow(rect, text, context, media, timecodeMs);
      else showCard(rect, text, context, media, timecodeMs);
      return;
    }
    showSelectionButton(rect, text, context, media, timecodeMs, endRect, autoSave);
  }

  // It follows nothing: a selection that scrolls away takes its button with it.
  addEventListener('scroll', hidePick, { passive: true, capture: true });
  addEventListener('resize', hidePick, { passive: true });

  document.addEventListener('mouseup', (event) => {
    if (asleep || event.target === host) return;
    // Let the click that dismisses the panel finish before reading the selection.
    setTimeout(() => {
      const found = currentSelection();
      if (!found) {
        hidePick();
        if (panel?.classList.contains('chip')) close();
        return;
      }
      const quick = snMatchesHotkey(event, settings.quickHotkey);
      const careful = snMatchesHotkey(event, settings.hotkey);
      // A plain browser selection belongs to the page. Reading, saving and
      // network requests begin only with the shortcut - or with a deliberate
      // click on the button, for people who would rather not hold keys.
      if (quick) {
        hidePick();
        showQuickCard(found.rect, found.text, found.context, snMediaInfo());
        return;
      }
      if (careful) {
        hidePick();
        showCard(found.rect, found.text, found.context, snMediaInfo());
        return;
      }
      if (!snInField(event.target)) {
        translateSelection(found.rect, found.text, found.context, snMediaInfo(), null, found.endRect);
      }
    }, 10);
  });

  // The same combination works after the fact: select with the mouse or the
  // keyboard, then press it. Holding the keys while dragging is awkward on a
  // trackpad, and this covers keyboard-only selection too.
  let armed = true;
  document.addEventListener('keydown', (event) => {
    // Escape undoes a selection that caught the wrong words, and takes the
    // panel with it. Nothing is saved by highlighting alone, so this is only
    // ever tidying up.
    if (event.key === 'Escape') {
      window.getSelection()?.removeAllRanges();
      hidePick();
      return close();
    }
    // Any typing dismisses it: a mark hovering beside a text field while
    // somebody writes is in the way, whatever it offers.
    if (event.key.length === 1 || event.key === 'Backspace') hidePick();
    if (asleep || !armed) return;
    const quick = snMatchesHotkey(event, settings.quickHotkey);
    const careful = snMatchesHotkey(event, settings.hotkey);
    if (!quick && !careful) return;
    const found = currentSelection();
    if (!found) return;
    armed = false;
    event.preventDefault();
    if (quick) showQuickCard(found.rect, found.text, found.context, snMediaInfo());
    else showCard(found.rect, found.text, found.context, snMediaInfo());
  });
  document.addEventListener('keyup', () => {
    armed = true;
  });

  /// Typing surfaces are somebody else's: a button that offers to translate
  /// what you are writing is noise, and on a password field it is worse.
  function snInField(node) {
    const el = node && node.nodeType === 1 ? node : node?.parentElement;
    if (!el) return false;
    if (el.isContentEditable) return true;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  }

  document.addEventListener('mousedown', (event) => {
    if (event.target === host) return;
    hidePick();
    // Picking the next word out of a subtitle should not count as dismissing
    // the answer to the last one: the card is replaced a moment later anyway,
    // and closing it here made it flash away on every click in the player.
    if (window.__subtitleNotesInCaption?.(event.target)) return;
    close();
  });

  // Shared with the subtitle layer, which runs in the same isolated world.
  window.__subtitleNotes = {
    showCard,
    showQuickCard,
    showSelectionButton,
    translateSelection,
    saveNow,
    close,
    ask,
    get settings() {
      return settings;
    },
  };
})();
