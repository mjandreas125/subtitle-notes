// Subtitle Notes — the TikTok film. Every frame is a pure function of t.
(function () {
  'use strict';
  const LANG = new URLSearchParams(location.search).get('lang') || 'ru';
  const TL = window.TIMELINE;
  const W = 1080, H = 1920;
  const SC = {};
  TL.scenes.forEach((s) => (SC[s.id] = s));

  // ---------------------------------------------------------------- strings
  const STR = {
    ru: {
      lineA: 'Just take the deal',
      lineB: ['No one wants a ', 'record', ''],
      lineC: 'Then we fight it',
      card: { hd: 'record', tr: 'судимость', cx: 'Никому не нужна судимость' },
      save: 'Сохранить',
      dictLabel: 'Словарь', dictWord: 'рекорд',
      sceneLabel: 'В этой сцене', sceneWord: 'судимость',
      prevVideo: 'City lights',
      burnt: ["It's", 'not rocket science'],
      pcard: { hd: 'not rocket science', tr: 'не так уж сложно', cx: 'Это не так уж сложно' },
      apps: ['TikTok ✓', 'YouTube ✓', 'любое приложение ✓'],
      rewindLabel: 'Двойной тап по краю перематывает назад на',
      secs: ['1 с', '2 с', '3 с', '5 с', '10 с'],
      holdLabel: 'Когда зажимаешь край',
      modes: ['Выбрать слова', 'Вся строка'],
      lineCard: { hd: 'Just take the deal', tr: 'Просто соглашайся на сделку' },
      library: 'Библиотека',
      cards: [
        ['record', 'судимость', 'Night Shift · S1E3'],
        ['not rocket science', 'не так уж сложно', 'Sunset vlog'],
        ['take the deal', 'пойти на сделку', 'Night Shift · S1E3'],
        ['under the weather', 'нездоровится', 'Night Shift · S1E2'],
        ['spill the beans', 'проболтаться', 'Book club'],
      ],
      stops: ['через день', 'через 3 дня', 'через неделю'],
      remember: 'Помнишь?',
      learned: 'Выучено',
      game: 'Заполните строку',
      gameLine: ['No one wants a ', '____', ''],
      options: ['deal', 'record', 'fight'], correct: 1,
      devices: ['Телефон', 'Chrome', 'VLC · Windows'],
      syncChip: '★ record → судимость',
      langs: ['English', 'Русский', 'Eesti', 'Deutsch', 'Français', 'Español', 'Italiano',
        'Português', 'Polski', 'Українська', 'Nederlands', 'Türkçe', 'Svenska', 'Suomi'],
      langsWord: 'языков',
      widget: [['record', 'судимость'], ['under the weather', 'нездоровится']],
      tagline: 'Переводит слово так,\nкак его сказали в сцене',
      play: 'Google Play',
      playSmall: 'Скачать в',
    },
    en: {
      lineA: 'Où est Paul ce soir ?',
      lineB: ["Il n'est ", 'pas dans son assiette', ''],
      lineC: 'Il reste à la maison',
      card: { hd: 'pas dans son assiette', tr: 'not feeling well', cx: "He's not feeling well" },
      save: 'Save',
      dictLabel: 'Literally', dictWord: 'in his plate',
      sceneLabel: 'In this scene', sceneWord: 'not feeling well',
      prevVideo: 'City lights',
      burnt: ["Ce n'est", 'pas la mer à boire'],
      pcard: { hd: 'pas la mer à boire', tr: 'no big deal', cx: "It's no big deal" },
      apps: ['TikTok ✓', 'YouTube ✓', 'any app ✓'],
      rewindLabel: 'Double tap on the edge rewinds by',
      secs: ['1 s', '2 s', '3 s', '5 s', '10 s'],
      holdLabel: 'When you hold the edge',
      modes: ['Pick words', 'Whole line'],
      lineCard: { hd: 'Où est Paul ce soir ?', tr: "Where's Paul tonight?" },
      library: 'Library',
      cards: [
        ['pas dans son assiette', 'not feeling well', 'Night Shift · S1E3'],
        ['pas la mer à boire', 'no big deal', 'Sunset vlog'],
        ['avoir le cafard', 'to feel down', 'Night Shift · S1E2'],
        ['poser un lapin', 'to stand someone up', 'Book club'],
        ['coûter les yeux de la tête', 'to cost an arm and a leg', 'Podcast'],
      ],
      stops: ['in a day', 'in 3 days', 'in a week'],
      remember: 'Remember it?',
      learned: 'Learned',
      game: 'Fill the line',
      gameLine: ["Il n'est pas dans son ", '____', ''],
      options: ['lit', 'assiette', 'jardin'], correct: 1,
      devices: ['Phone', 'Chrome', 'VLC · Windows'],
      syncChip: '★ pas dans son assiette',
      langs: ['English', 'Русский', 'Eesti', 'Deutsch', 'Français', 'Español', 'Italiano',
        'Português', 'Polski', 'Українська', 'Nederlands', 'Türkçe', 'Svenska', 'Suomi'],
      langsWord: 'languages',
      widget: [['pas dans son assiette', 'not feeling well'], ['avoir le cafard', 'to feel down']],
      tagline: 'Translates a word the way\nthe scene meant it',
      play: 'Google Play',
      playSmall: 'Get it on',
    },
  };
  const S = STR[LANG];
  // Real words from the fourteen languages, drifting behind every scene.
  const DRIFT = ['serendipity', 'saudade', 'fika', 'sisu', 'Fernweh', 'dépaysement', 'sobremesa',
    'gezellig', 'kombinować', 'gönül', 'peesitama', 'тоска', 'щиро', 'abbiocco'];

  // ---------------------------------------------------------------- helpers
  const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const expo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(x)));
  const quart = (x) => 1 - Math.pow(1 - clamp(x), 4);
  const inout = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const p = (t, a, d) => clamp((t - a) / d);
  const lerp = (a, b, k) => a + (b - a) * k;
  const C = (id, i) => { const c = SC[id].chunks; return c[Math.min(i, c.length - 1)].start; };
  const CE = (id, i) => { const c = SC[id].chunks; return c[Math.min(i, c.length - 1)].end; };
  const ST = (id) => SC[id].start, EN = (id) => SC[id].end;
  function el(tag, cls, parent, html) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    if (parent) parent.appendChild(n);
    return n;
  }
  function box(n, x, y, w, h) {
    n.style.left = x + 'px'; n.style.top = y + 'px';
    if (w != null) n.style.width = w + 'px';
    if (h != null) n.style.height = h + 'px';
    return n;
  }
  const tf = (n, s) => { n.style.transform = s; };
  const op = (n, v) => { n.style.opacity = v; n.style.visibility = v <= .001 ? 'hidden' : 'visible'; };
  // A pop: scale from small to full on an exponential ease-out. No overshoot.
  const pop = (t, at, d = .34) => expo(p(t, at, d));
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, k) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], k))).join(',')})`; };

  const THEME = {
    green: { bg: '#2ba84a', lip: '#1e7f36', pill: '#f5a60f', glow: 'rgba(255,255,255,.34)' },
    blue: { bg: '#1f9be0', lip: '#1478b0', pill: '#f5a60f', glow: 'rgba(255,255,255,.34)' },
    amber: { bg: '#f5a60f', lip: '#c97f00', pill: '#1f9be0', glow: 'rgba(255,255,255,.4)' },
    purple: { bg: '#8f5df0', lip: '#6a3fd0', pill: '#2ba84a', glow: 'rgba(255,255,255,.3)' },
    light: { bg: '#eef3ec', lip: '#c8d3c5', pill: '#2ba84a', glow: 'rgba(255,255,255,.9)' },
  };
  // Which colour each line of the voice-over sits on.
  const SCENE_THEME = {
    hook: 'amber', freeze: 'blue', trace: 'blue', answer: 'blue', resume: 'green',
    portrait: 'purple', rewind: 'amber', line: 'blue', save: 'green', review: 'amber',
    games: 'purple', sync: 'blue', langs: 'light', cta: 'light',
  };

  const SFX = [];
  const sfx = (type, t, gain = 1) => SFX.push({ type, t: +Math.max(0, t).toFixed(3), gain });

  // ---------------------------------------------------------------- film frame
  // A port of the app's tutorial film (gesture_film.dart _ScenePainter):
  // window light through blinds, a warm lamp, one figure, rim light that
  // follows the outline, dust in the lamp, grain. Logical size 356 x 172.
  function makeFilm(canvas) {
    const ctx = canvas.getContext('2d');
    const rim = document.createElement('canvas');
    rim.width = canvas.width; rim.height = canvas.height;
    const rctx = rim.getContext('2d');
    const sx = canvas.width / 356, sy = canvas.height / 172;
    const hash = (s) => { const v = Math.sin(s) * 43758.5453; return v - Math.floor(v); };
    return function paint(film) {
      const w = 356, h = 172;
      ctx.setTransform(sx, 0, 0, sy, 0, 0);
      let g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#1d2b34'); g.addColorStop(.55, '#0f171c'); g.addColorStop(1, '#0a0f13');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const drift = Math.sin(film * .35) * 4;
      const win = { x: 30 + drift * .5, y: 14, w: 130, h: 94 };
      g = ctx.createRadialGradient(win.x + 65, win.y + 47, 0, win.x + 65, win.y + 47, 77);
      g.addColorStop(0, 'rgba(141,184,208,.2)'); g.addColorStop(1, 'rgba(141,184,208,0)');
      ctx.fillStyle = g; ctx.fillRect(win.x - 30, win.y - 30, win.w + 60, win.h + 60);
      ctx.save();
      ctx.beginPath(); ctx.roundRect(win.x, win.y, win.w, win.h, 3); ctx.clip();
      ctx.fillStyle = '#1f3341'; ctx.fillRect(win.x, win.y, win.w, win.h);
      ctx.fillStyle = 'rgba(201,221,232,.24)';
      for (let y = win.y + 3; y < win.y + win.h; y += 7) ctx.fillRect(win.x, y, win.w, 3.2);
      ctx.fillStyle = '#16242d'; ctx.fillRect(win.x + 63.5, win.y, 3, win.h);
      ctx.restore();

      const flicker = .94 + .06 * Math.sin(film * 11) * Math.sin(film * 3.7);
      const lamp = { x: w * .88 + drift, y: h * .22 };
      g = ctx.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, 104);
      g.addColorStop(0, `rgba(255,178,92,${.42 * flicker})`);
      g.addColorStop(.42, `rgba(255,154,60,${.14 * flicker})`);
      g.addColorStop(1, 'rgba(255,154,60,0)');
      ctx.fillStyle = g; ctx.fillRect(lamp.x - 104, lamp.y - 104, 208, 208);
      ctx.save(); ctx.filter = 'blur(2.5px)'; ctx.fillStyle = '#ffe2b0';
      ctx.beginPath(); ctx.arc(lamp.x, lamp.y, 4.5, 0, 7); ctx.fill(); ctx.restore();

      for (let i = 0; i < 24; i++) {
        const s = i * 12.9898;
        const speed = 3 + 5 * hash(s * 1.7);
        const x = w * (.52 + .44 * hash(s)) + Math.sin(film * .7 + i) * 6;
        const y = h + 8 - ((film * speed + i * 31) % (h + 16));
        const near = 1 - clamp(Math.hypot(x - lamp.x, y - lamp.y) / 150);
        ctx.fillStyle = `rgba(255,226,184,${(.12 + .5 * hash(s * 2.3)) * near})`;
        ctx.beginPath(); ctx.arc(x, y, .6 + .9 * hash(s * 3.1), 0, 7); ctx.fill();
      }

      const cx = w * .66 + drift * .3, bob = Math.sin(film * 1.7) * .8, lean = Math.sin(film * .9) * 1.6;
      const fig = new Path2D();
      fig.moveTo(cx - 86, h + 4);
      fig.bezierCurveTo(cx - 84, h - 34 + bob, cx - 60, h - 52 + bob, cx - 26, h - 58 + bob);
      fig.quadraticCurveTo(cx - 14 + lean * .4, h - 62 + bob, cx - 12 + lean * .5, h - 76 + bob);
      fig.lineTo(cx + 12 + lean * .5, h - 76 + bob);
      fig.quadraticCurveTo(cx + 14 + lean * .4, h - 62 + bob, cx + 26, h - 58 + bob);
      fig.bezierCurveTo(cx + 60, h - 52 + bob, cx + 84, h - 34 + bob, cx + 86, h + 4);
      fig.closePath();
      fig.ellipse(cx + lean, h - 98 + bob, 20, 24, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#05080a'; ctx.fill(fig);

      const chest = { x: cx, y: h - 74 + bob };
      const rimLayer = (src, depth, paintIt, blurPx) => {
        rctx.setTransform(1, 0, 0, 1, 0, 0); rctx.clearRect(0, 0, rim.width, rim.height);
        rctx.setTransform(sx, 0, 0, sy, 0, 0);
        rctx.globalCompositeOperation = 'source-over';
        paintIt(rctx); rctx.fill(fig);
        const dx = src.x - chest.x, dy = src.y - chest.y, d = Math.hypot(dx, dy);
        rctx.globalCompositeOperation = 'destination-out';
        rctx.fillStyle = '#000';
        rctx.translate(-dx / d * depth, -dy / d * depth); rctx.fill(fig);
        rctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = `blur(${blurPx}px)`;
        ctx.drawImage(rim, 0, 0); ctx.restore();
      };
      const warm = (alpha) => (c) => {
        const r = c.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, 230);
        r.addColorStop(0, `rgba(255,206,140,${alpha * flicker})`);
        r.addColorStop(.42, `rgba(255,172,98,${alpha * .5 * flicker})`);
        r.addColorStop(.92, 'rgba(255,150,70,0)');
        c.fillStyle = r;
      };
      rimLayer(lamp, 3.4, warm(.4), 3.2 * sx);
      rimLayer(lamp, 3.4, warm(.95), .9 * sx);
      const pane = { x: win.x + 65, y: win.y + win.h };
      rimLayer(pane, 1.6, (c) => {
        const r = c.createRadialGradient(pane.x, pane.y, 0, pane.x, pane.y, 260);
        r.addColorStop(0, 'rgba(156,196,220,.18)'); r.addColorStop(1, 'rgba(156,196,220,0)');
        c.fillStyle = r;
      }, 1.2 * sx);

      ctx.setTransform(sx, 0, 0, sy, 0, 0);
      const noise = rng(Math.floor(film * 24) + 7);
      for (let i = 0; i < 150; i++) {
        ctx.fillStyle = `rgba(255,255,255,${.03 + noise() * .045})`;
        ctx.fillRect(noise() * w, noise() * h, 1, 1);
      }
      g = ctx.createRadialGradient(w / 2, h / 2 - h * .075, 0, w / 2, h / 2 - h * .075, 1.2 * h);
      g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.62)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    };
  }

  // ---------------------------------------------------------------- parts
  function background(act, light) {
    const bg = el('div', 'bg', act);
    const glow = el('div', 'glow', bg);
    // Three lanes. Words in a lane share one speed and are spaced evenly, and
    // the lanes are wider than the longest word, so no two ever overlap.
    const r = rng(act.dataset.seed * 97 + 11);
    const LANES = [20, 372, 724], LOOP = 2200;
    const speeds = LANES.map(() => 24 + r() * 26);
    const order = DRIFT.map((w, i) => [r(), w]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const pills = order.map((word, i) => {
      const lane = i % 3, slot = Math.floor(i / 3), inLane = Math.ceil((order.length - lane) / 3);
      const n = el('div', 'drift', bg, word);
      return { n, x: LANES[lane] + r() * 8, y: (slot / inLane) * LOOP + lane * 140, sp: speeds[lane], rot: (r() - .5) * 8 };
    });
    if (light) act.classList.add('light');
    return {
      bg,
      update(t, color, glowCol) {
        bg.style.background = color;
        glow.style.background = `radial-gradient(closest-side, ${glowCol}, rgba(255,255,255,0))`;
        tf(glow, `translate(${Math.sin(t * .4) * 60}px, ${Math.cos(t * .33) * 80}px)`);
        pills.forEach((q) => {
          const y = ((q.y - t * q.sp) % LOOP + LOOP) % LOOP - 160;
          tf(q.n, `translate(${q.x}px, ${y}px) rotate(${q.rot}deg)`);
        });
      },
    };
  }

  function touch(parent) {
    const n = el('div', 'touch', parent);
    const ring = el('div', 'ring', n);
    op(n, 0);
    return {
      n,
      set(x, y, alpha, pressed, tHold) {
        box(n, x, y);
        op(n, alpha);
        tf(n, `scale(${pressed ? .86 : 1})`);
        if (tHold != null && tHold >= 0) {
          const k = (tHold % .9) / .9;
          op(ring, (1 - k) * alpha);
          tf(ring, `scale(${1 + k * 1.3})`);
        } else op(ring, 0);
      },
    };
  }

  function subtitle(parent) {
    const wrap = el('div', 'sub', parent);
    const line = el('span', 'line', wrap);
    let key = null, tg = null;
    return {
      wrap,
      set(parts, fill, fillColor, wobble) {
        const k = Array.isArray(parts) ? parts.join('\u0001') : parts;
        if (k !== key) {
          key = k;
          if (Array.isArray(parts)) {
            line.innerHTML = '';
            line.appendChild(document.createTextNode(parts[0]));
            tg = el('span', 'tg', line, parts[1].replace(/&/g, '&amp;'));
            line.appendChild(document.createTextNode(parts[2]));
          } else { line.textContent = parts; tg = null; }
        }
        if (tg) {
          const f = clamp(fill || 0) * 100;
          tg.style.background = `linear-gradient(90deg, ${fillColor || 'rgba(70,214,143,.9)'} ${f}%, transparent ${f}%)`;
          tg.style.color = fill > .02 ? '#06120c' : '#fff';
          tf(tg, wobble ? `rotate(${wobble}deg)` : '');
          tg.style.display = 'inline-block';
        }
      },
      target() { return tg; },
    };
  }

  function nativeCard(parent, data, withSave) {
    const n = el('div', 'ncard', parent);
    el('div', 'hd', n, data.hd);
    el('div', 'tr', n, data.tr);
    if (data.cx) el('div', 'cx', n, data.cx);
    if (withSave) el('div', 'sv', n, '★ ' + withSave);
    return n;
  }

  function sticker(parent, color, lip, label, word, x, y, rot) {
    const n = box(el('div', 'sticker', parent), x, y);
    n.style.background = color;
    n.style.boxShadow = `0 12px 0 ${lip}`;
    el('div', 'lb', n, label);
    const wd = el('div', 'wd', n, word);
    const strike = el('div', 'strike', wd);
    return { n, strike, rot };
  }

  function sparks(parent, x, y, seed) {
    const r = rng(seed);
    const cols = ['#ffd84d', '#ffffff', '#3ed16a', '#4cb6ee', '#ff8fa3'];
    const list = Array.from({ length: 14 }, (_, i) => {
      const n = el('div', 'spark', parent);
      n.style.background = cols[i % cols.length];
      const a = (i / 14) * Math.PI * 2 + r() * .4;
      return { n, a, d: 150 + r() * 160, spin: (r() - .5) * 500, size: .6 + r() * .8 };
    });
    return function (t, at) {
      const k = p(t, at, .75);
      list.forEach((q) => {
        if (k <= 0 || k >= 1) { op(q.n, 0); return; }
        const e = quart(k);
        box(q.n, x + Math.cos(q.a) * q.d * e, y + Math.sin(q.a) * q.d * e + 120 * k * k);
        op(q.n, 1 - k);
        tf(q.n, `rotate(${q.spin * k}deg) scale(${q.size * (1 - k * .5)})`);
      });
    };
  }

  function landPhone(parent) {
    const ph = box(el('div', 'phone', parent), 50, 700, 980, 486);
    const scr = el('div', 'screen', ph);
    const cv = el('canvas', '', scr); cv.width = 948; cv.height = 454;
    const paint = makeFilm(cv);
    const flash = el('div', 'flash', scr);
    const sub = subtitle(scr);
    const layer = el('div', '', ph); // touches live above the bezel, unclipped
    layer.style.cssText = 'position:absolute;left:16px;top:16px;width:948px;height:454px;';
    return { ph, scr, paint, flash, sub, layer };
  }

  function seg(parent, options) {
    const s = el('div', 'seg', parent);
    const knob = el('div', 'knob', s);
    const opts = options.map((o) => el('div', 'opt', s, o));
    return {
      set(pos) { // pos: fractional index
        const i = Math.floor(pos), k = pos - i;
        const a = opts[Math.min(i, opts.length - 1)], b = opts[Math.min(i + 1, opts.length - 1)];
        const x = lerp(a.offsetLeft, b.offsetLeft, k), w = lerp(a.offsetWidth, b.offsetWidth, k);
        knob.style.left = x + 'px'; knob.style.width = w + 'px';
        opts.forEach((o, j) => (o.style.color = Math.abs(j - pos) < .5 ? '#14201c' : '#7d8e86'));
      },
    };
  }

  // ---------------------------------------------------------------- acts
  const ACTS = [];
  const actsRoot = document.getElementById('acts');
  function act(def) {
    const n = el('div', 'act', actsRoot);
    n.dataset.seed = ACTS.length + 1;
    def.n = n;
    def.start = ST(def.scenes[0]);
    def.end = EN(def.scenes[def.scenes.length - 1]);
    def.bgPart = background(n, def.light);
    def.build(n);
    ACTS.push(def);
  }
  // The colour under the act at t, crossfading between its lines.
  function themeAt(def, t) {
    let cur = def.scenes[0];
    for (const id of def.scenes) if (t >= ST(id)) cur = id;
    let th = THEME[SCENE_THEME[cur]];
    if (def.themeOverride) th = def.themeOverride(t, th) || th;
    const i = def.scenes.indexOf(cur);
    if (i > 0 && t < ST(cur) + .3) {
      const prev = themeAt(def, ST(cur) - .001);
      const k = inout(p(t, ST(cur), .3));
      return { ...th, bg: mix(prev.bgHex || prev.bg, th.bg, k), bgHex: th.bg };
    }
    return th;
  }

  // ===== 1. The film: hook, freeze, trace, answer, resume =====
  act({
    scenes: ['hook', 'freeze', 'trace', 'answer', 'resume'],
    origin: [540, 1000],
    build(n) {
      const P = landPhone(n);
      const thumb = touch(P.layer), finger = touch(P.layer);
      const q = el('div', 'qmark', P.scr, '?');
      const card = nativeCard(P.scr, S.card, S.save);
      box(card, 134, 26, 680);
      const play = el('div', 'qmark', P.scr, '▶');
      play.style.background = 'rgba(255,255,255,.92)'; play.style.color = '#14201c';
      play.style.boxShadow = 'none'; play.style.fontSize = '54px'; play.style.lineHeight = '110px';
      box(play, 419, 172);
      const red = sticker(n, '#e8464b', '#c22f35', S.dictLabel, S.dictWord, 50, 1236, -5);
      const green = sticker(n, '#2ba84a', '#1e7f36', S.sceneLabel, S.sceneWord, 400, 1430, 4);
      const burst = sparks(n, 760, 1520, 5);

      const freezeAt = C('freeze', 1), resumeAt = C('resume', 0) + .25;
      const filmT = (t) => (t < freezeAt ? t : t < resumeAt ? freezeAt : t - (resumeAt - freezeAt));
      this.filmT = filmT;
      const fingerStart = C('trace', 1), fingerEnd = Math.max(CE('trace', 1), fingerStart + .7);
      const cardAt = C('answer', 0), redAt = C('answer', 2), greenAt = C('answer', 3);
      sfx('pop', C('hook', 1) + .05, .7);
      sfx('tap', freezeAt - .12, 1);
      sfx('freeze', freezeAt, 1);
      sfx('swipe', fingerStart, .8);
      sfx('pop', cardAt + .05, 1);
      sfx('buzz', redAt + .05, .8);
      sfx('ding', greenAt + .02, 1);
      sfx('sparkle', greenAt + .05, .8);
      sfx('whoosh', resumeAt - .1, .7);
      this.themeOverride = (t) => {
        if (t < greenAt || t >= ST('resume')) return null;
        const k = p(t, greenAt, .18);
        return { ...THEME.green, bg: mix(THEME.blue.bg, THEME.green.bg, k), bgHex: THEME.green.bg };
      };

      this.update = (t) => {
        const lt = t - this.start;
        // Phone punches in on the first frame, then breathes.
        const enter = expo(p(t, 0, .6));
        const end = inout(p(t, EN('resume') - .45, .45));
        const z = lerp(1.18, 1, enter) * (1 + .015 * Math.sin(lt * 2.2)) * (1 - .06 * end);
        const frozen = t >= freezeAt && t < resumeAt;
        tf(P.ph, `scale(${z * (frozen ? 1.03 : 1)})`);
        P.paint(filmT(t));
        op(P.flash, .55 * (1 - p(t, freezeAt, .28)) * (t >= freezeAt ? 1 : 0));

        // Subtitles: the film moves on, stops, moves on.
        const ft = filmT(t);
        const fill = expo(p(t, fingerStart, fingerEnd - fingerStart)) * (t < resumeAt ? 1 : 1 - p(t, resumeAt, .2));
        const confused = t >= C('hook', 1) && t < freezeAt ? Math.sin(lt * 14) * 4 * (1 - p(t, freezeAt - .3, .3)) : 0;
        if (ft < .8) P.sub.set(S.lineA);
        else if (t < C('resume', 1)) P.sub.set(S.lineB, fill, null, confused);
        else P.sub.set(S.lineC);
        const tg = P.sub.target();
        const tgBox = tg ? { x: tg.offsetLeft + tg.offsetParent.offsetLeft + P.sub.wrap.offsetLeft, w: tg.offsetWidth } : null;
        const subY = 454 - 34 - 30;

        // The question mark over the word nobody knows.
        const qa = pop(t, C('hook', 1)) * (1 - p(t, freezeAt, .2));
        op(q, qa);
        if (tgBox) box(q, tgBox.x + tgBox.w / 2 - 55, subY - 150);
        tf(q, `scale(${qa}) rotate(${Math.sin(lt * 6) * 8}deg)`);

        // Thumb: in from the left edge, holds, lets go.
        const tIn = expo(p(t, C('freeze', 0) + .1, .5));
        const tOut = p(t, resumeAt - .25, .3);
        thumb.set(lerp(-110, 38, tIn), 250, tIn * (1 - tOut), t >= freezeAt - .1 && t < resumeAt - .25,
          t >= freezeAt && t < resumeAt - .25 ? t - freezeAt : null);
        // Finger: arrives at the word, runs across it.
        if (tgBox) {
          const fIn = expo(p(t, C('trace', 0) + .15, .4));
          const run = expo(p(t, fingerStart, fingerEnd - fingerStart));
          const fx = lerp(tgBox.x - 10, tgBox.x + tgBox.w + 6, run);
          finger.set(fx, subY + 40 + (1 - fIn) * 140, fIn * (1 - tOut), t >= fingerStart && t < resumeAt - .25, null);
        }

        // The card rises from the line.
        const ca = pop(t, cardAt, .4) * (1 - p(t, resumeAt - .1, .25));
        op(card, ca);
        tf(card, `translateY(${(1 - ca) * 40}px) scale(${.9 + .1 * ca})`);

        // Wrong answer, struck. Right answer, celebrated.
        const ra = pop(t, redAt) * (1 - p(t, ST('resume') + .2, .25));
        op(red.n, ra);
        const yield_ = expo(p(t, greenAt, .35));
        red.n.style.transformOrigin = '0 0';
        tf(red.n, `translate(${-yield_ * 10}px, ${-yield_ * 34}px) rotate(${red.rot - yield_ * 3}deg) scale(${(.6 + .4 * ra) * (1 - .24 * yield_)})`);
        red.strike.style.width = (expo(p(t, redAt + .35, .3)) * 104) + '%';
        const ga = pop(t, greenAt, .4) * (1 - p(t, ST('resume') + .2, .25));
        green.n.style.left = (1080 - 50 - green.n.offsetWidth) + 'px';
        op(green.n, ga);
        const beat = 1 + .05 * Math.sin(p(t, greenAt, .5) * Math.PI);
        tf(green.n, `rotate(${green.rot}deg) scale(${(.5 + .5 * ga) * beat})`);
        burst(t, greenAt + .05);

        // Play mark as the film carries on.
        const pa = p(t, resumeAt, .5);
        op(play, pa > 0 && pa < 1 ? Math.sin(pa * Math.PI) : 0);
        tf(play, `scale(${.7 + .5 * pa})`);
      };
    },
  });

  // ===== 2. Portrait: any app, top edge =====
  act({
    scenes: ['portrait'],
    origin: [640, 1000],
    build(n) {
      // 480 x 980 outside, 452 x 952 screen (border-box), camera at (240, 45).
      const ph = box(el('div', 'phone', n), 400, 580, 480, 980);
      ph.style.padding = '14px'; ph.style.borderRadius = '60px';
      const scr = el('div', 'screen', ph);
      el('div', 'notch', scr);
      const prev = el('canvas', '', scr); prev.width = 452; prev.height = 952;
      const cur = el('canvas', '', scr); cur.width = 452; cur.height = 952;
      prev.style.cssText = cur.style.cssText = 'position:absolute;left:0;top:0;';
      const pc = prev.getContext('2d'), cc = cur.getContext('2d');
      // City lights: the video scrolled past.
      (function () {
        const g = pc.createLinearGradient(0, 0, 0, 952);
        g.addColorStop(0, '#1b2a6b'); g.addColorStop(1, '#0b5f74'); pc.fillStyle = g; pc.fillRect(0, 0, 452, 952);
        const r = rng(3);
        for (let i = 0; i < 26; i++) {
          const x = r() * 452, y = r() * 952, rad = 20 + r() * 60;
          const gg = pc.createRadialGradient(x, y, 0, x, y, rad);
          const c = ['255,214,102', '255,120,160', '120,220,255'][i % 3];
          gg.addColorStop(0, `rgba(${c},.55)`); gg.addColorStop(1, `rgba(${c},0)`);
          pc.fillStyle = gg; pc.fillRect(x - rad, y - rad, rad * 2, rad * 2);
        }
      })();
      const paintSunset = (v) => {
        let g = cc.createLinearGradient(0, 0, 0, 480);
        g.addColorStop(0, '#ff8a5c'); g.addColorStop(.6, '#ffb36b'); g.addColorStop(1, '#ffd38a');
        cc.fillStyle = g; cc.fillRect(0, 0, 452, 480);
        const sunY = 400 + Math.sin(v * .3) * 4;
        g = cc.createRadialGradient(226, sunY, 0, 226, sunY, 190);
        g.addColorStop(0, 'rgba(255,240,170,1)'); g.addColorStop(.35, 'rgba(255,226,140,.9)'); g.addColorStop(1, 'rgba(255,200,120,0)');
        cc.fillStyle = g; cc.fillRect(0, 200, 452, 300);
        g = cc.createLinearGradient(0, 470, 0, 952);
        g.addColorStop(0, '#6a5cff'); g.addColorStop(1, '#2a2f8f');
        cc.fillStyle = g; cc.fillRect(0, 470, 452, 482);
        for (let i = 0; i < 40; i++) {
          const row = i % 10, y = 490 + row * 34 + (row * row) * 1.5;
          const x = ((i * 97 + v * (30 + row * 9)) % 520) - 40;
          const len = 30 + (i % 4) * 18;
          cc.fillStyle = `rgba(255,236,180,${.55 - row * .04})`;
          cc.fillRect(x, y, len, 4);
        }
        cc.fillStyle = '#1d1840';
        cc.beginPath(); cc.moveTo(20, 952); cc.quadraticCurveTo(60, 700, 40, 560); cc.lineTo(54, 560);
        cc.quadraticCurveTo(80, 700, 52, 952); cc.fill();
        for (let k = 0; k < 6; k++) {
          const a = -2.6 + k * .55 + Math.sin(v * 1.3 + k) * .05;
          cc.beginPath(); cc.ellipse(47 + Math.cos(a) * 70, 560 + Math.sin(a) * 40, 80, 16, a, 0, 7); cc.fill();
        }
      };
      // Feed chrome, drawn generically: a rail of icons and the account line.
      const rail = el('div', '', scr);
      rail.style.cssText = 'position:absolute;right:12px;top:320px;width:70px;z-index:6;display:flex;flex-direction:column;align-items:center;gap:18px;filter:drop-shadow(0 2px 4px rgba(0,0,0,.45));';
      const icon = (path, count) => `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;color:#fff;font:900 22px Nunito"><svg width="44" height="44" viewBox="0 0 24 24"><path d="${path}" fill="#fff"/></svg>${count}</div>`;
      rail.innerHTML =
        icon('M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z', '48K') +
        icon('M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', '912') +
        icon('M14 4l8 7.5-8 7.5v-4.6C8.5 14.4 5 16 2 20c1-6 4.5-10.2 12-11.1z', '2K');
      const handle = el('div', '', scr, '@sunset_vlog<br><span style="font-weight:700;opacity:.92">#travel #french</span>');
      handle.style.cssText = 'position:absolute;left:24px;bottom:36px;z-index:6;color:#fff;font:900 26px/1.35 Nunito;text-shadow:0 2px 6px rgba(0,0,0,.5)';
      // The burnt-in caption: two lines, the picked phrase whole on the second.
      const burnt = el('div', '', scr);
      burnt.style.cssText = 'position:absolute;left:14px;right:14px;top:620px;text-align:center;z-index:5;font:900 40px/1.25 "Segoe UI",system-ui,sans-serif;color:#fff;-webkit-text-stroke:8px #000;paint-order:stroke fill;';
      el('div', '', burnt, S.burnt[0]);
      const tg = el('span', '', burnt, S.burnt[1]);
      tg.style.cssText = 'display:inline-block;white-space:nowrap;border-radius:10px;padding:0 8px;';
      const pauseMark = el('div', 'qmark', scr, '❚❚');
      pauseMark.style.cssText += ';background:rgba(0,0,0,.35);color:#fff;box-shadow:none;font-size:44px;line-height:110px;left:171px;top:250px;';
      const card = nativeCard(scr, S.pcard, S.save);
      box(card, 18, 100, 416);
      card.style.padding = '18px 24px 20px';
      card.style.boxSizing = 'border-box';
      card.querySelector('.tr').style.fontSize = '42px';
      const thumb = touch(ph), finger = touch(ph);
      const badges = S.apps.map((label, i) => {
        const b = el('div', 'pillbadge', n, label);
        const cols = [['#14201c', '#000'], ['#e8464b', '#c22f35'], ['#2ba84a', '#1e7f36']][i];
        b.style.background = cols[0]; b.style.boxShadow = `0 9px 0 ${cols[1]}`;
        b.style.fontSize = '36px'; b.style.whiteSpace = 'normal'; b.style.maxWidth = '300px';
        b.style.textAlign = 'center'; b.style.lineHeight = '1.15'; b.style.borderRadius = '34px';
        return b;
      });

      const s = SC.portrait;
      const swipeAt = s.start + .15, holdAt = C('portrait', 1) + .45, traceAt = C('portrait', 2) - .1;
      const traceEnd = traceAt + .8, cardAt = traceEnd + .05;
      sfx('whoosh', s.start - .05, .9);
      sfx('swipe', swipeAt + .1, .9);
      sfx('tap', holdAt - .05, 1);
      sfx('freeze', holdAt + .05, .9);
      sfx('swipe', traceAt + .05, .8);
      sfx('pop', cardAt, 1);
      S.apps.forEach((_, i) => sfx('pop', C('portrait', 2) + .35 + i * .22, .6));

      this.update = (t) => {
        const lt = t - this.start;
        const paused = t >= holdAt + .05;
        paintSunset(paused ? holdAt + .05 : t);
        const sw = inout(p(t, swipeAt, .55));
        tf(prev, `translateY(${-sw * 952}px)`);
        tf(cur, `translateY(${(1 - sw) * 952}px)`);
        [rail, handle, burnt].forEach((x) => tf(x, `translateY(${(1 - sw) * 952}px)`));
        const enter = expo(p(t, this.start, .55));
        tf(ph, `translateY(${(1 - enter) * 260}px) scale(${1.06 + .01 * Math.sin(lt * 2)})`);
        op(pauseMark, paused ? 1 - p(t, holdAt + .5, .4) : 0);
        // Thumb onto the camera; finger along the picked phrase.
        const tin = expo(p(t, C('portrait', 1) + .05, .45));
        const leave = 1 - p(t, this.end - .35, .25);
        thumb.set(240, lerp(-80, 45, tin), tin * leave, paused, paused ? t - holdAt : null);
        const run = expo(p(t, traceAt, traceEnd - traceAt));
        const bx = 14 + burnt.offsetLeft + tg.offsetLeft;
        const fx = lerp(bx + 6, bx + tg.offsetWidth - 6, run);
        const fy = 14 + burnt.offsetTop + tg.offsetTop + tg.offsetHeight + 34;
        const fin = expo(p(t, traceAt - .35, .35));
        finger.set(fx, fy + (1 - fin) * 200, fin * leave, t >= traceAt, null);
        const f = run * 100;
        tg.style.background = run > 0 ? `linear-gradient(90deg, rgba(70,214,143,.95) ${f}%, transparent ${f}%)` : 'none';
        const ca = pop(t, cardAt, .4);
        op(card, ca); tf(card, `translateY(${(1 - ca) * 30}px) scale(${.9 + .1 * ca})`);
        badges.forEach((b, i) => {
          const a = pop(t, C('portrait', 2) + .35 + i * .22);
          const pos = [[34, 760, -5], [34, 900, 4], [34, 1040, -3]][i];
          box(b, pos[0], pos[1]);
          op(b, a); tf(b, `rotate(${pos[2]}deg) scale(${.6 + .4 * a})`);
        });
      };
    },
  });

  // ===== 3. Player tricks: rewind (and how far), whole line =====
  act({
    scenes: ['rewind', 'line'],
    origin: [100, 1000],
    build(n) {
      const P = landPhone(n);
      const thumb = touch(P.layer);
      const ripple = [el('div', 'ring', P.layer), el('div', 'ring', P.layer)];
      // How far it went back, big, in the middle of the picture.
      const rw = el('div', '', P.scr);
      rw.style.cssText = 'position:absolute;left:50%;top:120px;z-index:22;padding:14px 34px 16px;border-radius:999px;background:#fff;color:#14201c;font:1000 64px/1 Nunito;white-space:nowrap;box-shadow:0 8px 0 rgba(0,0,0,.25);display:flex;align-items:center;gap:16px;';
      const rwIcon = el('span', '', rw, '⟲'); rwIcon.style.display = 'inline-block';
      const rwText = el('span', '', rw, '');
      const panel = box(el('div', 'panel', n), 60, 1250, 960);
      el('div', 'lab', panel, S.rewindLabel);
      const segA = seg(panel, S.secs);
      const panel2 = box(el('div', 'panel', n), 60, 1250, 960);
      el('div', 'lab', panel2, S.holdLabel);
      const segB = seg(panel2, S.modes);
      const card = nativeCard(P.scr, { hd: S.lineCard.hd, tr: S.lineCard.tr }, S.save);
      box(card, 134, 30, 680);

      const tap1 = C('rewind', 0) + .45, tap2 = tap1 + .3;
      const rw1 = C('rewind', 1) + .05;
      const panelAt = C('rewind', 2) - .15;
      // "You pick how far": the knob runs across the options and settles.
      const sweepA = panelAt + .2, sweepB = sweepA + .45, settle = sweepB + .32;
      const toggleAt = C('line', 0) + .35, holdAt = C('line', 1) - .05, lineFill = holdAt + .15;
      sfx('whoosh', this.start - .05, .9);
      sfx('tap', tap1, 1); sfx('tap', tap2, 1);
      sfx('rewind', rw1, 1);
      sfx('pop', panelAt + .05, .8);
      for (let k = 0; k < 5; k++) sfx('tick', sweepA + .05 + k * .1, .55);
      sfx('tick', sweepB + .25, .7);
      sfx('rewind', settle, .7);
      sfx('tick', toggleAt, .9);
      sfx('tap', holdAt, 1); sfx('freeze', holdAt + .05, .7);
      sfx('swipe', lineFill, .6);
      sfx('pop', lineFill + .3, 1);

      const knobAt = (t) => (t < sweepB ? lerp(0, 4, inout(p(t, sweepA, .42))) : lerp(4, 2, inout(p(t, sweepB, .3))));
      const jumps = [[rw1, 1], [settle, 3]];
      const film0 = 40;
      const filmT = (t) => {
        let f = film0 + (t - this.start);
        jumps.forEach(([at, s]) => { if (t > at) f -= Math.min(1, (t - at) / .4) * s * .9; });
        if (t > holdAt + .05) f = film0 + (holdAt + .05 - this.start) - 3.6;
        return f;
      };
      this.update = (t) => {
        const lt = t - this.start;
        const enter = expo(p(t, this.start, .5));
        tf(P.ph, `translateY(${(1 - enter) * -300}px) scale(${1 + .012 * Math.sin(lt * 2.2)})`);
        P.paint(filmT(t));
        [tap1, tap2].forEach((at, i) => {
          const k = p(t, at, .5);
          box(ripple[i], 40, 250);
          op(ripple[i], k > 0 && k < 1 ? 1 - k : 0);
          tf(ripple[i], `scale(${.6 + k * 1.8})`);
        });
        const lineHold = t >= holdAt;
        const tin = expo(p(t, C('rewind', 0) + .05, .4));
        const pressed = (t >= tap1 && t < tap1 + .13) || (t >= tap2 && t < tap2 + .13) || lineHold;
        const tapA = tin * (1 - p(t, rw1 + .5, .3));
        const holdA = expo(p(t, holdAt - .45, .3)) * (1 - p(t, this.end - .3, .25));
        thumb.set(lerp(-110, 40, Math.max(tin, holdA)), 250, Math.max(tapA, holdA), pressed, lineHold ? t - holdAt : null);

        // The pill says how far; it follows the knob once the setting shows.
        const knob = knobAt(t);
        const val = t < sweepA ? 0 : Math.round(knob);
        const last = t >= settle ? settle : rw1;
        const since = t - last;
        op(rw, t >= rw1 && t < ST('line') ? pop(t, rw1, .3) * (1 - p(t, ST('line') - .25, .2)) : 0);
        rwText.textContent = S.secs[val];
        tf(rw, `translateX(-50%) scale(${1 + .14 * (1 - expo(p(since, 0, .35)))})`);
        tf(rwIcon, `rotate(${-expo(p(since, 0, .5)) * 360}deg)`);

        if (t < rw1 + .2) P.sub.set(S.lineC);
        else if (t < settle + .2) P.sub.set(S.lineB.join(''));
        else P.sub.set(['', S.lineA, ''], t >= C('line', 0) ? expo(p(t, lineFill, .3)) : 0, 'rgba(70,214,143,.9)');

        const pa = pop(t, panelAt, .4) * (1 - p(t, ST('line') - .05, .2));
        op(panel, pa); tf(panel, `translateY(${(1 - pa) * 70}px)`);
        segA.set(knob);
        const pb = pop(t, ST('line'), .35);
        op(panel2, pb); tf(panel2, `translateY(${(1 - pb) * 70}px)`);
        segB.set(inout(p(t, toggleAt, .3)));
        const ca = pop(t, lineFill + .3, .4);
        op(card, ca); tf(card, `translateY(${(1 - ca) * 40}px) scale(${.9 + .1 * ca})`);
      };
    },
  });

  // ===== 4. Library, review, games =====
  act({
    scenes: ['save', 'review', 'games'],
    origin: [540, 900],
    build(n) {
      const ph = box(el('div', 'phone', n), 290, 590, 500, 960);
      ph.style.padding = '14px'; ph.style.borderRadius = '60px';
      const scr = el('div', 'screen', ph);
      el('div', 'notch', scr);
      const app = el('div', 'app', scr);
      const head = el('div', 'apphead', app);
      el('div', 't', head, S.library);
      const count = el('div', 'n', head, '0');
      const cols = ['#2ba84a', '#1f9be0', '#f5a60f', '#8f5df0', '#e8464b'];
      const list = el('div', '', app);
      list.style.cssText = 'position:absolute;left:26px;right:26px;top:160px;display:flex;flex-direction:column;gap:20px;';
      const cards = S.cards.map((c, i) => {
        const k = el('div', 'lcard', list);
        k.style.cssText = 'position:relative;left:auto;right:auto;';
        const dot = el('div', 'dot', k); dot.style.background = cols[i];
        el('div', 'h', k, c[0]); el('div', 'm', k, c[1]); el('div', 's', k, c[2]);
        return k;
      });
      // The reading card that becomes the first row of the list: one box whose
      // size, colour, corners and shadow travel from the dark card to the
      // light row, with the two contents crossfading inside it.
      const flyer = el('div', '', n);
      flyer.style.cssText = 'position:absolute;z-index:40;overflow:hidden;transform-origin:0 0;box-sizing:border-box;border-style:solid;';
      const fDark = el('div', 'ncard', flyer);
      fDark.style.cssText = 'position:absolute;left:0;top:0;width:600px;box-sizing:border-box;background:none;border:none;box-shadow:none;';
      el('div', 'hd', fDark, S.card.hd); el('div', 'tr', fDark, S.card.tr); el('div', 'cx', fDark, S.card.cx);
      const fLight = el('div', 'lcard', flyer);
      fLight.style.cssText = 'position:absolute;left:0;top:0;right:auto;box-sizing:border-box;background:none;border:none;box-shadow:none;';
      el('div', 'dot', fLight).style.background = cols[0];
      el('div', 'h', fLight, S.cards[0][0]); el('div', 'm', fLight, S.cards[0][1]); el('div', 's', fLight, S.cards[0][2]);
      const stageEl = document.getElementById('stage');
      // Review: the word comes back along a track.
      const track = el('div', '', n);
      track.style.cssText = 'position:absolute;left:90px;right:90px;top:1180px;height:14px;border-radius:7px;background:rgba(255,255,255,.45)';
      const stops = S.stops.map((label, i) => {
        const s = el('div', 'chip', n, label);
        s.style.background = '#fff'; s.style.color = '#c97f00'; s.style.boxShadow = '0 8px 0 rgba(0,0,0,.14)';
        s.style.fontSize = '40px';
        return s;
      });
      const rcard = el('div', 'lcard', n);
      rcard.style.cssText += ';right:auto;width:460px;box-sizing:border-box;text-align:center;padding:40px 24px 44px;';
      el('div', 'h', rcard, S.cards[0][0]).style.fontSize = '66px';
      const rsub = el('div', 'm', rcard, S.remember); rsub.style.cssText = 'color:#93a29a;font-size:38px;margin-top:10px;';
      const medal = el('div', 'chip', n, '🏅 ' + S.learned);
      medal.style.background = '#f5a60f'; medal.style.boxShadow = '0 10px 0 #c97f00'; medal.style.fontSize = '56px';
      const burst = sparks(n, 540, 980, 9);
      // Game: fill the line.
      const game = el('div', 'app', scr);
      const gh = el('div', 'apphead', game); el('div', 't', gh, S.game);
      const sentence = el('div', '', game);
      sentence.style.cssText = 'position:absolute;left:34px;right:34px;top:250px;font:900 44px/1.25 Nunito;color:#14201c;';
      sentence.appendChild(document.createTextNode(S.gameLine[0]));
      const blank = el('span', '', sentence, S.gameLine[1]);
      blank.style.cssText = 'color:#93a29a;';
      sentence.appendChild(document.createTextNode(S.gameLine[2]));
      const opts = S.options.map((o, i) => {
        const b = box(el('div', 'btn', game, o), 44, 470 + i * 130, 384);
        b.style.cssText += ';padding:26px 0;font-size:40px;background:#fff;color:#14201c;border:3px solid #e1e7de;box-shadow:0 7px 0 #d2dacf;';
        return b;
      });
      const gtap = touch(game);
      const gBurst = sparks(n, 540, 1180, 13);

      const saveAt = C('save', 0) + .1;
      const flyIn = this.start + .1, morphAt = saveAt + .2, morphDur = .8, landed = morphAt + morphDur;
      const listAt = Math.max(C('save', 1), landed + .08);
      const rv = (i) => C('review', i);
      const pickAt = C('games', 1) - .1;
      sfx('whoosh', this.start - .05, .9);
      sfx('pop', flyIn + .05, .7);
      sfx('swipe', morphAt + .1, .7);
      sfx('pop', landed, 1);
      S.cards.forEach((_, i) => i && sfx('tick', listAt + i * .09, .5));
      sfx('whoosh', ST('review') + .05, .6);
      [1, 2, 3].forEach((i) => sfx('pop', rv(i), .9));
      sfx('ding', rv(4) + .1, 1); sfx('sparkle', rv(4) + .12, .8);
      sfx('whoosh', ST('games'), .6);
      sfx('tap', pickAt, 1); sfx('ding', pickAt + .08, .9); sfx('sparkle', pickAt + .1, .8);

      this.update = (t) => {
        const lt = t - this.start;
        const inReview = t >= ST('review') && t < ST('games');
        // Phone in, out for the review, back for the game.
        const out = inout(p(t, ST('review') - .05, .35)) * (1 - inout(p(t, ST('games') - .1, .4)));
        const enter = expo(p(t, this.start, .5));
        tf(ph, `translateY(${(1 - enter) * 300 + out * 1500}px) scale(${1.12 + .012 * Math.sin(lt * 2)})`);
        // A card flies in, the list builds.
        cards.forEach((k, i) => {
          if (i === 0) { op(k, t >= landed ? 1 : 0); tf(k, 'none'); return; }
          const a = pop(t, listAt + i * .09, .35);
          op(k, a); tf(k, `translateY(${(1 - a) * 80}px)`);
        });
        if (t >= flyIn && t < landed) {
          // Where the first row really is on screen, phone transform and all.
          const r = cards[0].getBoundingClientRect(), sr = stageEl.getBoundingClientRect();
          const wT = cards[0].offsetWidth, hT = cards[0].offsetHeight, sT = r.width / wT;
          const x0 = 240, y0 = 640, w0 = 600, h0 = fDark.offsetHeight;
          const k = inout(p(t, morphAt, morphDur));
          const arc = Math.sin(k * Math.PI) * 70;
          box(flyer, lerp(x0, r.left - sr.left, k), lerp(y0, r.top - sr.top, k) - arc, lerp(w0, wT, k), lerp(h0, hT, k));
          const enterK = expo(p(t, flyIn, .35));
          tf(flyer, `scale(${lerp(1, sT, k) * lerp(.85, 1, enterK)})`);
          op(flyer, enterK);
          const kc = inout(clamp((k - .32) / .36)); // colour turns over quickly, mid-flight
          flyer.style.background = mix('#18262b', '#ffffff', kc);
          flyer.style.borderColor = mix('#2c4149', '#e1e7de', kc);
          flyer.style.borderWidth = lerp(2, 3, k) + 'px';
          flyer.style.borderRadius = lerp(26, 28, k) + 'px';
          flyer.style.boxShadow = `0 ${lerp(18, 7, k)}px ${lerp(40, 0, k)}px rgba(${Math.round(lerp(0, 210, k))},${Math.round(lerp(0, 218, k))},${Math.round(lerp(0, 207, k))},${lerp(.45, 1, k)})`;
          fLight.style.width = (wT - 6) + 'px';
          op(fDark, 1 - clamp((k - .25) / .25));
          op(fLight, clamp((k - .45) / .3));
        } else op(flyer, 0);
        let shown = t >= landed ? 1 : 0;
        cards.forEach((k, i) => { if (i && t >= listAt + i * .09) shown++; });
        count.textContent = String(shown);
        tf(count, `scale(${1 + .25 * (1 - p(t, landed, .25)) * (t >= landed ? 1 : 0)})`);
        // Review track.
        const ra = inReview ? expo(p(t, ST('review') + .05, .4)) : 0;
        const fade = 1 - p(t, ST('games') - .2, .25);
        op(track, ra * fade);
        const xs = [230, 540, 850];
        stops.forEach((s, i) => {
          const a = pop(t, rv(i + 1) - .05, .3) * fade * (inReview ? 1 : 0);
          box(s, xs[i] - s.offsetWidth / 2, 1230);
          op(s, a); tf(s, `scale(${.6 + .4 * a})`);
          const lit = t >= rv(i + 1);
          s.style.background = lit ? '#2ba84a' : '#fff';
          s.style.color = lit ? '#fff' : '#c97f00';
          s.style.boxShadow = lit ? '0 8px 0 #1e7f36' : '0 8px 0 rgba(0,0,0,.14)';
        });
        // The card hops to each stop.
        let hx = 540, hy = 0;
        for (let i = 1; i <= 3; i++) {
          const k = inout(p(t, rv(i) - .15, .35));
          if (k > 0) { hx = lerp(hx, xs[i - 1], k); hy = -Math.sin(k * Math.PI) * 120; }
        }
        box(rcard, Math.min(1080 - 490, Math.max(30, hx - 230)), 860 + hy);
        const rc = ra * (1 - p(t, rv(4), .25));
        op(rcard, rc * fade); tf(rcard, `scale(${.7 + .3 * rc}) rotate(${Math.sin(lt * 3) * 2}deg)`);
        const ma = pop(t, rv(4) + .05, .4) * fade * (inReview ? 1 : 0);
        box(medal, 540 - medal.offsetWidth / 2, 880); op(medal, ma); tf(medal, `scale(${.5 + .5 * ma}) rotate(-3deg)`);
        burst(t, rv(4) + .1);
        // Game.
        const ga = inout(p(t, ST('games') - .1, .3));
        op(game, ga); op(app, 1 - ga);
        const gIn = expo(p(t, ST('games') + .1, .4));
        const tgt = opts[S.correct];
        gtap.set(tgt.offsetLeft + tgt.offsetWidth / 2, lerp(900, tgt.offsetTop + 50, gIn), gIn * (1 - p(t, pickAt + .45, .2)), t >= pickAt && t < pickAt + .2, null);
        const right = t >= pickAt;
        opts.forEach((b, i) => {
          const isR = i === S.correct && right;
          b.style.background = isR ? '#2ba84a' : '#fff';
          b.style.color = isR ? '#fff' : '#14201c';
          b.style.borderColor = isR ? '#2ba84a' : '#e1e7de';
          b.style.boxShadow = isR ? (t < pickAt + .12 ? '0 2px 0 #1e7f36' : '0 7px 0 #1e7f36') : '0 7px 0 #d2dacf';
          tf(b, isR ? `translateY(${t < pickAt + .12 ? 5 : 0}px)` : '');
        });
        blank.textContent = right ? S.options[S.correct] : S.gameLine[1];
        blank.style.color = right ? '#2ba84a' : '#93a29a';
        gBurst(t, pickAt + .1);
      };
    },
  });

  // ===== 5. Sync =====
  // Three devices, each with its own space and its own label; the saved word
  // appears on each screen as the voice names it.
  act({
    scenes: ['sync'],
    origin: [540, 1040],
    build(n) {
      const mk = (x, y, w, h, r, pad) => {
        const d = box(el('div', 'phone', n), x, y, w, h);
        d.style.borderRadius = r + 'px'; d.style.padding = pad + 'px';
        const scr = el('div', 'screen', d); scr.style.borderRadius = (r - pad) + 'px';
        return { d, scr };
      };
      const mini = (parent, hd, tr, x, y, w, scale) => {
        const c = nativeCard(parent, { hd, tr }, null);
        box(c, x, y, w);
        c.style.boxSizing = 'border-box';
        c.style.padding = '12px 18px 14px';
        c.style.borderRadius = '18px';
        c.querySelector('.hd').style.fontSize = (22 * scale) + 'px';
        c.querySelector('.tr').style.fontSize = (32 * scale) + 'px';
        return c;
      };

      // Browser, top.
      const browser = mk(140, 560, 800, 380, 34, 12);
      const bar = el('div', '', browser.scr);
      bar.style.cssText = 'position:absolute;left:0;right:0;top:0;height:50px;background:#f1f3f4;display:flex;align-items:center;gap:10px;padding-left:20px;z-index:3;';
      bar.innerHTML = '<i style="width:14px;height:14px;border-radius:50%;background:#e8464b"></i><i style="width:14px;height:14px;border-radius:50%;background:#f5a60f"></i><i style="width:14px;height:14px;border-radius:50%;background:#2ba84a"></i><span style="margin-left:18px;flex:1;height:28px;border-radius:14px;background:#fff"></span><b style="margin:0 16px;width:30px;height:30px;border-radius:8px;background:#2ba84a"></b>';
      const bcv = el('canvas', '', browser.scr); bcv.width = 776; bcv.height = 306;
      bcv.style.cssText = 'position:absolute;left:0;top:50px;';
      const bpaint = makeFilm(bcv);
      const bsub = subtitle(browser.scr); bsub.wrap.style.bottom = '18px';
      bsub.wrap.querySelector('.line').style.fontSize = '26px';
      const bcard = mini(browser.scr, S.cards[0][0], S.cards[0][1], 24, 70, 330, 1);

      // Account in the middle.
      const hub = el('div', '', n);
      hub.style.cssText = 'position:absolute;left:475px;top:985px;width:130px;height:130px;border-radius:50%;background:#fff;box-shadow:0 10px 0 rgba(0,0,0,.16);z-index:20;display:flex;align-items:center;justify-content:center;';
      hub.innerHTML = '<svg width="72" height="72" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.2" fill="#1f9be0"/><path d="M3.5 21c.8-4.4 4.2-7 8.5-7s7.7 2.6 8.5 7z" fill="#1f9be0"/></svg>';

      // Phone, bottom left.
      const phone = mk(100, 1130, 250, 400, 40, 10);
      const papp = el('div', 'app', phone.scr);
      const pcard = el('div', 'lcard', papp);
      pcard.style.cssText = 'position:absolute;top:60px;left:12px;right:12px;padding:14px 14px 16px 36px;';
      el('div', 'dot', pcard).style.cssText = 'left:14px;top:22px;width:12px;height:12px;background:#2ba84a';
      el('div', 'h', pcard, S.cards[0][0]).style.fontSize = '24px';
      el('div', 'm', pcard, S.cards[0][1]).style.fontSize = '22px';

      // Laptop, bottom right.
      const pc = mk(470, 1180, 500, 300, 26, 12);
      const vlc = el('div', '', pc.scr);
      vlc.style.cssText = 'position:absolute;left:0;right:0;top:0;height:40px;background:#2b2b2b;color:#fff;font:800 20px Nunito;display:flex;align-items:center;padding-left:14px;gap:10px;z-index:4';
      vlc.innerHTML = '<span style="background:#ff8800;border-radius:6px;padding:1px 10px;color:#fff">VLC</span><span style="opacity:.7">Night Shift · S1E3</span>';
      const pcv = el('canvas', '', pc.scr); pcv.width = 476; pcv.height = 236;
      pcv.style.cssText = 'position:absolute;left:0;top:40px;';
      const ppaint = makeFilm(pcv);
      const lcard = mini(pc.scr, S.cards[0][0], S.cards[0][1], 18, 56, 300, .9);
      const base = el('div', '', n);
      base.style.cssText = 'position:absolute;left:440px;top:1478px;width:560px;height:22px;border-radius:0 0 18px 18px;background:#0d1412;';

      // Dotted lines from the account to each device.
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', 1080); svg.setAttribute('height', 1920);
      svg.style.cssText = 'position:absolute;left:0;top:0;z-index:1;';
      n.appendChild(svg);
      const lines = [[480, 1090, 330, 1190], [540, 985, 540, 940], [600, 1090, 660, 1180]].map((c) => {
        const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        l.setAttribute('x1', c[0]); l.setAttribute('y1', c[1]); l.setAttribute('x2', c[2]); l.setAttribute('y2', c[3]);
        l.setAttribute('stroke', 'rgba(255,255,255,.9)'); l.setAttribute('stroke-width', 9);
        l.setAttribute('stroke-dasharray', '2 20'); l.setAttribute('stroke-linecap', 'round');
        svg.appendChild(l);
        return l;
      });
      // Labels, each in clear space next to its device.
      const labels = S.devices.map((d) => el('div', 'device-label', n, d));
      const labelPos = [[110, 1070], [150, 955], [700, 1125]];

      const at = [C('sync', 1), C('sync', 2), C('sync', 3)];
      sfx('whoosh', this.start - .05, .9);
      sfx('pop', this.start + .2, .6);
      at.forEach((a) => { sfx('pop', a, .9); sfx('tick', a + .35, .5); });
      const devs = [phone.d, browser.d, pc.d];
      const cards = [pcard, bcard, lcard];
      this.update = (t) => {
        const lt = t - this.start;
        const hubA = pop(t, this.start + .15, .4);
        op(hub, hubA);
        tf(hub, `scale(${(.5 + .5 * hubA) * (1 + .05 * Math.sin(lt * 4))})`);
        devs.forEach((d, i) => {
          const a = pop(t, at[i] - .12, .38);
          op(d, a);
          const beat = 1 + .05 * Math.sin(p(t, at[i], .35) * Math.PI);
          tf(d, `translateY(${(1 - a) * 80}px) scale(${(.85 + .15 * a) * beat})`);
          lines[i].style.opacity = a;
          lines[i].setAttribute('stroke-dashoffset', -lt * 70);
          const ca = pop(t, at[i] + .3, .35);
          op(cards[i], ca); tf(cards[i], `translateY(${(1 - ca) * 20}px) scale(${.85 + .15 * ca})`);
          box(labels[i], labelPos[i][0], labelPos[i][1]);
          op(labels[i], pop(t, at[i] + .05, .3));
        });
        op(base, pop(t, at[2] - .12, .38));
        bpaint(40 + lt); ppaint(70 + lt);
        bsub.set(S.lineB, expo(p(t, at[1] + .1, .4)));
      };
    },
  });

  // ===== 6. Fourteen languages and the widget =====
  act({
    scenes: ['langs'],
    light: true,
    origin: [540, 1000],
    build(n) {
      const big = el('div', '', n, '14');
      big.style.cssText = 'position:absolute;left:0;right:0;top:720px;text-align:center;font:1000 400px/1 Nunito;color:#2ba84a;letter-spacing:-0.03em;text-shadow:0 22px 0 #1e7f36;';
      const word = el('div', '', n, S.langsWord);
      word.style.cssText = 'position:absolute;left:0;right:0;top:1140px;text-align:center;font:1000 86px/1 Nunito;color:#14201c;';
      const cols = [['#2ba84a', '#1e7f36'], ['#1f9be0', '#1478b0'], ['#f5a60f', '#c97f00'], ['#8f5df0', '#6a3fd0'], ['#e8464b', '#c22f35']];
      const r = rng(21);
      const chips = S.langs.map((l, i) => {
        const c = el('div', 'chip', n, l);
        const col = cols[i % 5];
        c.style.background = col[0]; c.style.boxShadow = `0 9px 0 ${col[1]}`;
        c.style.fontSize = '36px';
        const spot = [[210, 610], [540, 590], [870, 610], [150, 790], [930, 790], [150, 930], [930, 930],
          [150, 1070], [930, 1070], [200, 1310], [540, 1300], [880, 1310], [370, 1440], [710, 1440]][i];
        return { c, x: spot[0], y: spot[1], rot: (r() - .5) * 14, d: i * .045 };
      });
      // The widget, on a home screen.
      const ph = box(el('div', 'phone', n), 290, 560, 500, 960);
      ph.style.padding = '14px'; ph.style.borderRadius = '60px';
      const scr = el('div', 'screen', ph);
      scr.style.background = 'linear-gradient(160deg,#7b5cff,#1f9be0 60%,#3ed16a)';
      el('div', 'notch', scr);
      const wg = el('div', '', scr);
      wg.style.cssText = 'position:absolute;left:28px;right:28px;top:110px;height:260px;border-radius:40px;background:#fff;box-shadow:0 10px 30px rgba(0,0,0,.2);padding:26px 30px;box-sizing:border-box;';
      const wgHead = el('div', '', wg, '<img src="assets/icon.png" style="width:40px;height:40px;border-radius:10px;vertical-align:middle;margin-right:10px">Subtitle Notes');
      wgHead.style.cssText = 'font:900 24px Nunito;color:#5d6f67;';
      const wW = el('div', '', wg); wW.style.cssText = 'font:1000 46px/1.1 Nunito;color:#14201c;margin-top:22px;';
      const wM = el('div', '', wg); wM.style.cssText = 'font:900 38px/1.1 Nunito;color:#2ba84a;margin-top:8px;';
      const grid = el('div', '', scr);
      grid.style.cssText = 'position:absolute;left:28px;right:28px;top:420px;display:grid;grid-template-columns:repeat(4,1fr);gap:30px 22px;';
      const icols = ['#ffd84d', '#ff8fa3', '#7ee0a1', '#8fd3ff', '#c9b2ff', '#ffb36b', '#ffffff', '#a8f0e8', '#ffcf9e', '#b8e986', '#f7a8ff', '#9ec5ff'];
      icols.forEach((c) => { const ic = el('div', '', grid); ic.style.cssText = `height:88px;border-radius:24px;background:${c};opacity:.92`; });

      const burstAt = C('langs', 0) - .05, widgetAt = C('langs', 1);
      sfx('whoosh', this.start - .05, .9);
      chips.forEach((q, i) => i % 2 === 0 && sfx('tick', burstAt + q.d, .45));
      sfx('pop', burstAt, .9);
      sfx('whoosh', widgetAt - .1, .7);
      sfx('pop', widgetAt + .4, .8);
      sfx('tick', widgetAt + 1.3, .6);

      this.update = (t) => {
        const lt = t - this.start;
        const gone = inout(p(t, widgetAt - .15, .45));
        const ba = pop(t, burstAt, .45) * (1 - gone);
        op(big, ba); tf(big, `scale(${.6 + .4 * ba})`);
        op(word, ba); tf(word, `translateY(${(1 - ba) * 40}px)`);
        chips.forEach((q) => {
          const a = pop(t, burstAt + q.d, .45);
          const x = lerp(540, q.x, a), y = lerp(960, q.y, a);
          const fx = x + (x - 540) * gone * 1.4, fy = y + (y - 960) * gone * 1.4;
          box(q.c, fx - q.c.offsetWidth / 2, fy - 30);
          op(q.c, a * (1 - gone));
          tf(q.c, `rotate(${q.rot + Math.sin(lt * 2 + q.d * 9) * 3}deg) scale(${.4 + .6 * a})`);
        });
        const pa = expo(p(t, widgetAt + .05, .55));
        op(ph, pa); tf(ph, `translateY(${(1 - pa) * 700}px)`);
        const wa = pop(t, widgetAt + .4, .4);
        tf(wg, `scale(${.85 + .15 * wa})`); op(wg, wa);
        const flip = p(t, widgetAt + 1.3, .3);
        const which = flip >= .5 ? 1 : 0;
        wW.textContent = S.widget[which][0]; wM.textContent = S.widget[which][1];
        const fl = Math.abs(Math.cos(flip * Math.PI));
        tf(wW, `scaleY(${flip > 0 && flip < 1 ? fl : 1})`); tf(wM, `scaleY(${flip > 0 && flip < 1 ? fl : 1})`);
      };
    },
  });

  // ===== 7. End card =====
  act({
    scenes: ['cta'],
    light: true,
    origin: [540, 900],
    noCaption: true,
    build(n) {
      const icon = el('img', '', n); icon.src = 'assets/icon.png';
      icon.style.cssText = 'position:absolute;left:390px;top:470px;width:300px;height:300px;';
      const name = el('div', '', n, 'Subtitle Notes');
      name.style.cssText = 'position:absolute;left:0;right:0;top:820px;text-align:center;font:1000 118px/1 Nunito;color:#14201c;letter-spacing:-0.02em;';
      const tag = el('div', '', n, S.tagline.replace('\n', '<br>'));
      tag.style.cssText = 'position:absolute;left:0;right:0;top:975px;text-align:center;font:800 46px/1.25 Nunito;color:#4d5f57;';
      const btn = el('div', 'btn', n);
      btn.style.cssText += ';left:250px;top:1170px;width:580px;height:150px;background:#14201c;box-shadow:0 12px 0 #000;display:flex;align-items:center;justify-content:center;gap:24px;border-radius:40px;';
      btn.innerHTML = `<svg width="64" height="70" viewBox="0 0 64 70"><path d="M8 6l50 29L8 64z" fill="#3ed16a" stroke="#3ed16a" stroke-width="8" stroke-linejoin="round"/></svg><div style="text-align:left"><div style="font:800 28px/1 Nunito;color:#c9d6d3">${S.playSmall}</div><div style="font:1000 54px/1.05 Nunito;color:#fff">${S.play}</div></div>`;
      const site = el('div', '', n, 'subtitlenotes.com');
      site.style.cssText = 'position:absolute;left:0;right:0;top:1380px;text-align:center;font:900 38px Nunito;color:#2ba84a;';
      const burst = sparks(n, 540, 620, 31);
      const s = SC.cta;
      const iconAt = s.start + .1, nameAt = C('cta', 0) + .1, btnAt = C('cta', 1) + .05, pressAt = btnAt + .75;
      sfx('whoosh', this.start - .05, .9);
      sfx('pop', iconAt + .05, 1);
      sfx('sparkle', iconAt + .1, .7);
      sfx('pop', btnAt, .9);
      sfx('tap', pressAt, 1);
      sfx('ding', pressAt + .05, .7);
      sfx('end', s.end - 2.2, 1);
      this.update = (t) => {
        const lt = t - this.start;
        const ia = pop(t, iconAt, .5);
        op(icon, ia);
        tf(icon, `translateY(${Math.sin(lt * 2.4) * 10}px) rotate(${(1 - ia) * -25 + Math.sin(lt * 1.7) * 2}deg) scale(${.3 + .7 * ia})`);
        burst(t, iconAt + .1);
        const na = pop(t, nameAt, .4);
        op(name, na); tf(name, `translateY(${(1 - na) * 50}px)`);
        const ta = pop(t, nameAt + .35, .45);
        op(tag, ta); tf(tag, `translateY(${(1 - ta) * 30}px)`);
        const ba = pop(t, btnAt, .4);
        const pressed = t >= pressAt && t < pressAt + .14;
        op(btn, ba);
        btn.style.boxShadow = pressed ? '0 2px 0 #000' : '0 12px 0 #000';
        tf(btn, `translateY(${(1 - ba) * 60 + (pressed ? 10 : 0)}px) scale(${(.7 + .3 * ba) * (1 + .03 * Math.sin(Math.max(0, t - pressAt) * 5))})`);
        op(site, pop(t, btnAt + .4, .4));
      };
    },
  });

  // ---------------------------------------------------------------- captions
  const capBox = document.getElementById('capBox');
  const capPill = document.getElementById('capPill');
  let capKey = null, capWords = [];
  const capChunks = [];
  TL.scenes.forEach((s) => s.chunks.forEach((c, i) => {
    const next = s.chunks[i + 1];
    capChunks.push({ scene: s.id, c, from: c.start - .06, to: next ? next.start - .06 : s.end - .05 });
  }));
  function captions(t, theme, hidden) {
    const cur = hidden ? null : capChunks.find((x) => t >= x.from && t < x.to);
    const key = cur ? cur.scene + cur.c.start : null;
    if (key !== capKey) {
      capKey = key;
      capBox.querySelectorAll('.w').forEach((w) => w.remove());
      capWords = [];
      if (cur) {
        const words = cur.c.text.replace(/[—–.…]/g, ' ').split(/\s+/).filter(Boolean);
        const vw = cur.c.words;
        words.forEach((w, i) => {
          const span = el('span', 'w', capBox, w);
          capBox.appendChild(document.createTextNode(' '));
          const v = vw[Math.min(vw.length - 1, Math.floor(i * vw.length / words.length))];
          capWords.push({ span, at: Math.max(cur.from, v.start - .04) });
        });
      }
    }
    if (!cur) { op(capPill, 0); return; }
    const ca = expo(p(t, cur.from, .16));
    tf(capBox, `scale(${lerp(1.08, 1, ca)})`);
    let active = -1;
    capWords.forEach((w, i) => {
      const a = expo(p(t, w.at, .1));
      op(w.span, a);
      tf(w.span, `translateY(${(1 - a) * 16}px) scale(${lerp(.8, 1, a)})`);
      if (t >= w.at) active = i;
    });
    if (active < 0) { op(capPill, 0); return; }
    const A = capWords[active].span;
    const k = expo(p(t, capWords[active].at, .12));
    capPill.style.cssText = `left:${A.offsetLeft - 6}px;top:${A.offsetTop + 4}px;width:${A.offsetWidth + 12}px;height:${A.offsetHeight - 2}px;background:${theme.pill};box-shadow:0 8px 0 rgba(0,0,0,.18);transform:scale(${lerp(.86, 1, k)});`;
    op(capPill, 1);
    capBox.style.filter = `drop-shadow(0 9px 0 ${theme.lip})`;
  }

  // ---------------------------------------------------------------- seek
  function seek(t) {
    let top = null;
    ACTS.forEach((a, i) => {
      // An act stays drawn under the next one until the wipe has covered it.
      const next = ACTS[i + 1];
      const visible = t >= a.start - .001 && (t < a.end || (next && t < next.start + .5) || !next);
      a.n.style.display = visible ? 'block' : 'none';
      if (!visible) return;
      const th = themeAt(a, t);
      a.bgPart.update(t, th.bg, th.glow);
      const w = i === 0 ? 1 : expo(p(t, a.start, .5));
      a.n.style.zIndex = 10 + i;
      a.n.style.clipPath = w >= 1 ? 'none' : `circle(${w * 2300}px at ${a.origin[0]}px ${a.origin[1]}px)`;
      a.update(t);
      if (t >= a.start) top = { a, th };
    });
    if (top) captions(t, top.th, top.a.noCaption);
  }

  // ---------------------------------------------------------------- boot
  const icons = [...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; }));
  Promise.all([document.fonts.load('1000 80px Nunito'), document.fonts.load('600 36px Nunito'), ...icons, document.fonts.ready]).then(() => {
    const q = new URLSearchParams(location.search);
    window.FILM = {
      lang: LANG, fps: 30, duration: TL.duration, sfx: SFX.slice().sort((a, b) => a.t - b.t), seek,
    };
    if (q.get('play')) {
      const t0 = performance.now();
      const loop = () => { seek(((performance.now() - t0) / 1000) % TL.duration); requestAnimationFrame(loop); };
      loop();
    } else seek(Number(q.get('t') || 0));
  }).catch((e) => { window.FILM_ERROR = String(e && e.stack || e); });
  window.addEventListener('error', (e) => { window.FILM_ERROR = String(e.message); });
})();
