// The word field from subtitlenotes.com, behind the settings.
//
// Thirteen plain ideas in all fourteen languages, drifting in depth; scrolling
// moves the camera through them. Every few seconds one word in the margins is
// lit left to right, the way a subtitle word is picked, and answered underneath
// in the reader's language. Ink at a few percent, softer behind the column the
// page is read in, out of focus near and far - it is atmosphere, never text to
// read. Ported from cloud_api/src/home.ts; keep the two in step.

(() => {
  const canvas = document.getElementById('field');
  const ctx = canvas?.getContext?.('2d');
  if (!ctx) return;

  const FIELD = [
    { en: 'word', ru: 'слово', et: 'sõna', uk: 'слово', de: 'Wort', fr: 'mot', es: 'palabra', it: 'parola', pt: 'palavra', pl: 'słowo', nl: 'woord', sv: 'ord', fi: 'sana', tr: 'kelime' },
    { en: 'meaning', ru: 'смысл', et: 'tähendus', uk: 'значення', de: 'Bedeutung', fr: 'sens', es: 'sentido', it: 'significato', pt: 'sentido', pl: 'znaczenie', nl: 'betekenis', sv: 'betydelse', fi: 'merkitys', tr: 'anlam' },
    { en: 'subtitles', ru: 'субтитры', et: 'subtiitrid', uk: 'субтитри', de: 'Untertitel', fr: 'sous-titres', es: 'subtítulos', it: 'sottotitoli', pt: 'legendas', pl: 'napisy', nl: 'ondertitels', sv: 'undertexter', fi: 'tekstitys', tr: 'altyazı' },
    { en: 'remember', ru: 'помнить', et: 'mäletama', uk: 'пам’ятати', de: 'erinnern', fr: 'se souvenir', es: 'recordar', it: 'ricordare', pt: 'lembrar', pl: 'pamiętać', nl: 'onthouden', sv: 'minnas', fi: 'muistaa', tr: 'hatırlamak' },
    { en: 'language', ru: 'язык', et: 'keel', uk: 'мова', de: 'Sprache', fr: 'langue', es: 'idioma', it: 'lingua', pt: 'língua', pl: 'język', nl: 'taal', sv: 'språk', fi: 'kieli', tr: 'dil' },
    { en: 'night', ru: 'ночь', et: 'öö', uk: 'ніч', de: 'Nacht', fr: 'nuit', es: 'noche', it: 'notte', pt: 'noite', pl: 'noc', nl: 'nacht', sv: 'natt', fi: 'yö', tr: 'gece' },
    { en: 'story', ru: 'история', et: 'lugu', uk: 'історія', de: 'Geschichte', fr: 'histoire', es: 'historia', it: 'storia', pt: 'história', pl: 'historia', nl: 'verhaal', sv: 'berättelse', fi: 'tarina', tr: 'hikâye' },
    { en: 'voice', ru: 'голос', et: 'hääl', uk: 'голос', de: 'Stimme', fr: 'voix', es: 'voz', it: 'voce', pt: 'voz', pl: 'głos', nl: 'stem', sv: 'röst', fi: 'ääni', tr: 'ses' },
    { en: 'again', ru: 'снова', et: 'jälle', uk: 'знову', de: 'wieder', fr: 'encore', es: 'otra vez', it: 'di nuovo', pt: 'de novo', pl: 'znowu', nl: 'opnieuw', sv: 'igen', fi: 'taas', tr: 'yine' },
    { en: 'read', ru: 'читать', et: 'lugema', uk: 'читати', de: 'lesen', fr: 'lire', es: 'leer', it: 'leggere', pt: 'ler', pl: 'czytać', nl: 'lezen', sv: 'läsa', fi: 'lukea', tr: 'okumak' },
    { en: 'listen', ru: 'слушать', et: 'kuulama', uk: 'слухати', de: 'zuhören', fr: 'écouter', es: 'escuchar', it: 'ascoltare', pt: 'escutar', pl: 'słuchać', nl: 'luisteren', sv: 'lyssna', fi: 'kuunnella', tr: 'dinlemek' },
    { en: 'understand', ru: 'понимать', et: 'mõistma', uk: 'розуміти', de: 'verstehen', fr: 'comprendre', es: 'entender', it: 'capire', pt: 'entender', pl: 'rozumieć', nl: 'begrijpen', sv: 'förstå', fi: 'ymmärtää', tr: 'anlamak' },
    { en: 'scene', ru: 'сцена', et: 'stseen', uk: 'сцена', de: 'Szene', fr: 'scène', es: 'escena', it: 'scena', pt: 'cena', pl: 'scena', nl: 'scène', sv: 'scen', fi: 'kohtaus', tr: 'sahne' },
  ];
  /// Whole lines, far back, the way a subtitle reads in a script.
  const PILLS = [
    'No one wants a record.', 'Il n’est pas dans son assiette.', 'Me estás tomando el pelo.',
    'Das ist nicht mein Bier.', 'Break a leg tonight!', 'Non è farina del tuo sacco.',
  ];

  const ui = chrome.i18n.getUILanguage().split('-')[0];
  const reader = FIELD[0][ui] ? ui : 'en';
  const langs = Object.keys(FIELD[0]);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let font = getComputedStyle(document.body).fontFamily;
  let W = 0; let H = 0; let dpr = 1; let items = []; const colors = {}; let cache = {};
  let camX = 0; let camY = 0; let aimX = 0; let aimY = 0; let light = null; let nextLight = 2.2; let running = false;
  const NEAR = 0.42; const FAR = 6.4; const SPAN = FAR - NEAR; const FOCUS = 1.9;
  let seed = 11;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  function readColors() {
    const css = getComputedStyle(document.documentElement);
    colors.ink = css.getPropertyValue('--ink').trim() || '#20302a';
    colors.accent = css.getPropertyValue('--green').trim() || '#2ba84a';
    colors.dark = matchMedia('(prefers-color-scheme: dark)').matches;
    cache = {};
  }

  // Each word is drawn once, sharp and out of focus; a frame only scales and
  // fades the two. Out of focus is a shadow cast from a copy drawn off the
  // canvas: the one blur every browser's canvas has.
  function sprite(text, pill, color) {
    const key = `${pill ? 'p' : 'w'}|${color}|${text}`;
    if (cache[key]) return cache[key];
    const size = pill ? 40 : 56;
    const face = `${pill ? 'italic 500 ' : '700 '}${size}px ${font}`;
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = face;
    const w = Math.ceil(probe.measureText(text).width) + 36;
    const h = Math.round(size * 1.5);
    const draw = (blur) => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const g = c.getContext('2d');
      g.font = face; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (blur) { g.shadowColor = color; g.shadowBlur = blur; g.shadowOffsetX = w * 3; g.translate(-w * 3, 0); }
      g.fillStyle = color;
      g.fillText(text, w / 2, h / 2 + 2);
      return c;
    };
    cache[key] = { sharp: draw(0), soft: draw(20), w, h, size };
    return cache[key];
  }

  function build() {
    items = []; seed = 11;
    const small = W < 720;
    const count = small ? 60 : 130; const pills = small ? 3 : 7;
    for (let i = 0; i < count; i++) {
      const concept = i % FIELD.length; const lang = langs[Math.floor(rand() * langs.length)];
      items.push({ concept, lang, text: FIELD[concept][lang], pill: false,
        x: (rand() * 2 - 1) * 1.9, y: (rand() * 2 - 1) * 1.1, z: NEAR + rand() * SPAN, s: 0.75 + rand() * 0.6,
        f1: 0.15 + rand() * 0.25, f2: 0.12 + rand() * 0.2, ph: rand() * 6.3 });
    }
    for (let p = 0; p < pills; p++) {
      items.push({ text: PILLS[Math.floor(rand() * PILLS.length)], pill: true,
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

  const wrap = (z) => ((z - NEAR) % SPAN + SPAN) % SPAN + NEAR;

  // The camera never jumps with the wheel: it eases towards where the scroll
  // says it should be, by time rather than by frame, so a notch becomes a
  // short glide and a fling becomes a rush forward.
  let lastT = 0; let glide = null; let drift = 0;
  function frame(now) {
    const t = now / 1000;
    const dt = lastT ? Math.min(0.05, Math.max(0, t - lastT)) : 0.016; lastT = t;
    const scroll = window.scrollY || 0;
    const aim = scroll / H * (reduce ? 0.7 : 1.2);
    if (glide === null) glide = aim;
    const lead = aim - glide;
    glide += lead * (1 - Math.exp(-dt * 4.5));
    if (!reduce) drift += dt * (0.075 + Math.min(0.5, Math.abs(lead)) * 0.4);
    const travel = glide + drift;
    const ease = 1 - Math.exp(-dt * 3);
    camX += (aimX - camX) * ease; camY += (aimY - camY) * ease;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const f = Math.min(H, W * 0.9) * 0.95;
    const base = colors.dark ? 0.2 : 0.16;
    const column = Math.min(W, 1052);
    const drawn = [];
    for (const it of items) {
      const z = wrap(it.z - travel);
      const wob = reduce ? 0 : 1;
      const ox = wob * Math.sin(t * it.f1 + it.ph) * 0.05; const oy = wob * Math.cos(t * it.f2 + it.ph) * 0.035;
      const sx = W / 2 + (it.x + ox - camX) * f / z; const sy = H / 2 + (it.y + oy - camY) * f / z;
      const px = (it.pill ? 0.034 : 0.054) * f / z * it.s;
      const sp = sprite(it.text, it.pill, colors.ink);
      const scale = px / sp.size; const dw = sp.w * scale; const dh = sp.h * scale;
      if (sx + dw / 2 < 0 || sx - dw / 2 > W || sy + dh / 2 < 0 || sy - dh / 2 > H) { it.on = false; continue; }
      // Behind the column the page is read in, the words step back; they are
      // at full strength only in the margins.
      // The settings fill the whole column, the side list included, so only the
      // true margins outside it get words at full strength.
      const quiet = Math.max(0, Math.min(1, (Math.abs(sx - W / 2) - column * 0.44) / (column * 0.16)));
      let a = base * (0.28 + 0.72 * quiet) * Math.min(1, (FAR - z) / 1.6) * Math.min(1, (z - NEAR) / 0.55);
      if (it.pill) a *= Math.max(0, Math.min(1, (z - 2.1) / 0.9));
      if (a <= 0.002) { it.on = false; continue; }
      it.on = true; it.sx = sx; it.sy = sy; it.dw = dw; it.dh = dh; it.zz = z; it.px = px;
      drawn.push([z, it, sp, a, quiet]);
    }
    drawn.sort((p, q) => q[0] - p[0]);
    for (const [z2, it2, sp2, a2, quiet2] of drawn) {
      let blur = Math.max(0, Math.min(1, (Math.abs(z2 - FOCUS) - 0.25) / 1.3));
      blur = Math.max(blur, (1 - quiet2) * 0.9);
      if (light && light.item === it2) continue;
      const x0 = it2.sx - it2.dw / 2; const y0 = it2.sy - it2.dh / 2;
      if (blur < 1) { ctx.globalAlpha = a2 * (1 - blur); ctx.drawImage(sp2.sharp, x0, y0, it2.dw, it2.dh); }
      if (blur > 0) { ctx.globalAlpha = Math.min(1, a2 * blur * 1.3); ctx.drawImage(sp2.soft, x0, y0, it2.dw, it2.dh); }
    }
    ctx.globalAlpha = 1;
    lightUp(t);
    if (running) requestAnimationFrame(frame);
  }

  // Now and then one word in focus is picked out the way the product picks
  // one out of a subtitle - lit left to right - and answered underneath in
  // the reader's own language. Only in the margins: never over the settings.
  function lightUp(t) {
    if (!light && t > nextLight) {
      const pool = items.filter((it) => {
        const margin = W > 1100 && Math.abs(it.sx - W / 2) > Math.min(W, 1052) * 0.5 + it.dw * 0.3;
        return it.on && !it.pill && it.lang !== reader && it.zz > 1.25 && it.zz < 2.9 && margin &&
          it.sx - it.dw / 2 > 8 && it.sx + it.dw / 2 < W - 8 && it.sy > 80 && it.sy < H - 60;
      });
      if (pool.length) light = { item: pool[Math.floor(Math.random() * pool.length)], start: t };
      nextLight = t + 4.2;
    }
    if (!light) return;
    const it = light.item; const age = t - light.start; const life = 3.6;
    if (age > life || !it.on) { light = null; return; }
    const alpha = Math.min(Math.min(1, age / 0.5), Math.min(1, (life - age) / 0.6));
    const fill = Math.min(1, age / 0.7);
    const sp = sprite(it.text, false, colors.accent);
    const x0 = it.sx - it.dw / 2 + it.dw * 0.06; const w = (it.dw * 0.88) * fill; const top = it.sy - it.px * 0.62;
    ctx.globalAlpha = alpha * (colors.dark ? 0.2 : 0.14);
    ctx.fillStyle = colors.accent;
    roundRect(x0, top, w, it.px * 1.24, it.px * 0.18); ctx.fill();
    ctx.globalAlpha = alpha * 0.85;
    ctx.drawImage(sp.sharp, it.sx - it.dw / 2, it.sy - it.dh / 2, it.dw, it.dh);
    const gloss = FIELD[it.concept][reader];
    if (gloss) {
      const gs = Math.max(11, it.px * 0.42);
      ctx.font = `700 ${gs}px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillStyle = colors.accent;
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

  // Canvas text uses the bundled font only once it has loaded.
  document.fonts?.load('700 56px Nunito').then(() => {
    font = getComputedStyle(document.body).fontFamily; cache = {};
    if (!running) frame(performance.now());
  }, () => {});
  const start = () => { if (running || document.hidden) return; running = true; requestAnimationFrame(frame); };
  const stop = () => { running = false; };
  readColors();
  resize();
  addEventListener('resize', () => { clearTimeout(resize.t); resize.t = setTimeout(resize, 120); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { readColors(); if (!running) frame(performance.now()); });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', (ev) => { aimX = (ev.clientX / W - 0.5) * 0.22; aimY = (ev.clientY / H - 0.5) * 0.14; }, { passive: true });
  }
  start();
})();
