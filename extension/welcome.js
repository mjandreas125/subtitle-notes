// The first run in the browser, told the way the phone app tells it.
//
// Three pages over one stage that never restarts: a film in one tab, where a
// held key and a drag over the subtitle stop the picture and bring the meaning
// up; an ordinary page in the next tab, where a highlight, the small green mark
// and the speaker do the same; and the library the saved line goes to, with the
// days it comes back on. Each page runs on its own clock, and the film's clock
// only moves while the film is playing - the stillness when the drag begins is
// the thing being taught.
//
// It is the phone tour's film, frame for frame where it can be: the same night
// scene, the same lines, the same card arriving over the subtitle. Touches
// become what a desktop has - a pointer and a key.

const $ = (id) => document.getElementById(id);
const W = 480;
const H = 300;

const stage = $('stage');
const stageBox = $('stageBox');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let scale = 1;

// ---- words --------------------------------------------------------------------

for (const node of document.querySelectorAll('[data-i18n]')) node.textContent = t(node.dataset.i18n);
document.documentElement.lang = chrome.i18n.getUILanguage().split('-')[0];
document.title = t('appName');

/// A reader of English is shown a French film: an English line answered in
/// English would translate nothing in front of them.
const english = chrome.i18n.getUILanguage().toLowerCase().startsWith('en');
const LINES = english
  ? ['Où est Paul ce soir ?', 'Il n’est pas dans son assiette.', 'Il reste à la maison.']
  : ['Just take the deal.', 'No one wants a record.', 'Then we fight it.'];

function meaning() {
  let text = t('welMeaning').trim();
  text = text.charAt(0).toLocaleUpperCase() + text.slice(1);
  return /[.!?…]$/.test(text) ? text : `${text}.`;
}

$('cardMeaning').textContent = meaning();
$('libLine').textContent = LINES[1];
$('libMeaning').textContent = meaning();
$('closeBtn').textContent = t('close');
$('saveLabel').textContent = t('save');
$('savedLabel').textContent = t('saved');
$('key').textContent = t('welCtrl');

/// A line of words as separate spans, so the pointer, the highlight and the
/// card all work from the same glyph positions.
function spell(node, text) {
  node.textContent = '';
  // The highlight is one band behind the words that follows the pointer, not
  // a box per word switching on: a selection grows, it does not blink.
  const band = document.createElement('i');
  band.className = 'band';
  node.appendChild(band);
  const words = text.split(' ');
  words.forEach((word, index) => {
    const span = document.createElement('span');
    span.textContent = index < words.length - 1 ? `${word} ` : word;
    node.appendChild(span);
  });
}
const wordsOf = (node) => [...node.querySelectorAll('span')];

/// Stretches a line's band from its first word to the pointer.
function sweepBand(node, fingerX, alpha) {
  const band = node.querySelector('.band');
  const first = node.querySelector('span');
  if (!band || !first) return;
  const line = at(node);
  const start = at(first);
  band.style.left = `${start.left - line.left - 1}px`;
  band.style.width = `${Math.max(0, fingerX - start.left + 2)}px`;
  band.style.opacity = alpha;
}
spell($('sentence'), LINES[1]);

const DAYS = [1, 3, 7, 16];
const TRACK = { left: 92, right: W - 92 };
const markX = (index) => TRACK.left + (index * (TRACK.right - TRACK.left)) / (DAYS.length - 1);
for (const [index, day] of DAYS.entries()) {
  const dot = document.createElement('div');
  dot.className = 'day';
  dot.style.left = `${markX(index)}px`;
  const number = document.createElement('div');
  number.className = 'day-n';
  number.style.left = `${markX(index)}px`;
  number.textContent = day;
  $('days').append(dot, number);
}

// ---- small arithmetic -------------------------------------------------------------

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const easeOut = (x) => 1 - (1 - x) ** 3;
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const linear = (x) => x;
/// Progress of `t` between two moments, eased.
const p = (t, from, to, curve = easeOut) => curve(clamp((t - from) / (to - from)));
const lerp = (a, b, x) => a + (b - a) * x;
const mix = (a, b, x) => ({ x: lerp(a.x, b.x, x), y: lerp(a.y, b.y, x) });

/// Where an element is, in stage units, whatever the stage is scaled to.
function at(node, ref = stage) {
  const box = node.getBoundingClientRect();
  const base = ref.getBoundingClientRect();
  return {
    left: (box.left - base.left) / scale, top: (box.top - base.top) / scale,
    width: box.width / scale, height: box.height / scale,
    get right() { return this.left + this.width; },
    get bottom() { return this.top + this.height; },
    get cx() { return this.left + this.width / 2; },
    get cy() { return this.top + this.height / 2; },
  };
}

// ---- the night scene, from the phone's ScenePainter -----------------------------

const canvas = $('scene');
const ctx = canvas.getContext('2d');
const SW = 356; // the scene's own units, as in the app
const SH = 172;
const hash = (seed) => { const v = Math.sin(seed) * 43758.5453; return v - Math.floor(v); };
function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let r = Math.imul(a ^ (a >>> 15), 1 | a);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
function radial(x, y, r, stops) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  for (const [at, colour] of stops) gradient.addColorStop(at, colour);
  return gradient;
}

function drawScene(film) {
  const contentH = 238;
  const s = contentH / SH;
  const ox = (W - SW * s) / 2;
  ctx.setTransform(2 * s, 0, 0, 2 * s, 2 * ox, 0);
  const w = SW;
  const h = SH;

  const back = ctx.createLinearGradient(0, 0, w, h);
  back.addColorStop(0, '#1d2b34');
  back.addColorStop(0.55, '#0f171c');
  back.addColorStop(1, '#0a0f13');
  ctx.fillStyle = back;
  ctx.fillRect(-20, 0, w + 40, h);

  // The camera breathes: a slow drift shared, in depth order, by everything.
  const drift = Math.sin(film * 0.35) * 4;

  const win = { x: 30 + drift * 0.5, y: 14, w: 130, h: 94 };
  ctx.fillStyle = radial(win.x + win.w / 2, win.y + win.h / 2, 110, [[0, 'rgba(141,184,208,.2)'], [1, 'rgba(141,184,208,0)']]);
  ctx.fillRect(win.x - 30, win.y - 30, win.w + 60, win.h + 60);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(win.x, win.y, win.w, win.h, 3);
  ctx.clip();
  ctx.fillStyle = '#1f3341';
  ctx.fillRect(win.x, win.y, win.w, win.h);
  ctx.fillStyle = 'rgba(201,221,232,.24)';
  for (let y = win.y + 3; y < win.y + win.h; y += 7) ctx.fillRect(win.x, y, win.w, 3.2);
  ctx.fillStyle = '#16242d';
  ctx.fillRect(win.x + win.w / 2 - 1.5, win.y, 3, win.h);
  ctx.restore();

  const flicker = 0.94 + 0.06 * Math.sin(film * 11) * Math.sin(film * 3.7);
  const lamp = { x: w * 0.88 + drift, y: h * 0.22 };
  ctx.fillStyle = radial(lamp.x, lamp.y, 104, [
    [0, `rgba(255,178,92,${0.42 * flicker})`], [0.42, `rgba(255,154,60,${0.14 * flicker})`], [1, 'rgba(255,154,60,0)'],
  ]);
  ctx.fillRect(lamp.x - 104, lamp.y - 104, 208, 208);
  ctx.save();
  ctx.filter = 'blur(2.5px)';
  ctx.fillStyle = '#ffe2b0';
  ctx.beginPath();
  ctx.arc(lamp.x, lamp.y, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Dust turning in the lamp light: the clearest sign the film is playing,
  // and, hanging still, that it is not.
  for (let i = 0; i < 24; i++) {
    const seed = i * 12.9898;
    const speed = 3 + 5 * hash(seed * 1.7);
    const x = w * (0.52 + 0.44 * hash(seed)) + Math.sin(film * 0.7 + i) * 6;
    const y = h + 8 - ((film * speed + i * 31) % (h + 16));
    const near = 1 - clamp(Math.hypot(x - lamp.x, y - lamp.y) / 150);
    ctx.fillStyle = `rgba(255,226,184,${(0.12 + 0.5 * hash(seed * 2.3)) * near})`;
    ctx.beginPath();
    ctx.arc(x, y, 0.6 + 0.9 * hash(seed * 3.1), 0, Math.PI * 2);
    ctx.fill();
  }

  // One figure in silhouette, no face, the lamp catching its edge.
  const cx = w * 0.66 + drift * 0.3;
  const bob = Math.sin(film * 1.7) * 0.8;
  const lean = Math.sin(film * 0.9) * 1.6;
  const figure = new Path2D();
  figure.moveTo(cx - 86, h + 4);
  figure.bezierCurveTo(cx - 84, h - 34 + bob, cx - 60, h - 52 + bob, cx - 26, h - 58 + bob);
  figure.quadraticCurveTo(cx - 14 + lean * 0.4, h - 62 + bob, cx - 12 + lean * 0.5, h - 76 + bob);
  figure.lineTo(cx + 12 + lean * 0.5, h - 76 + bob);
  figure.quadraticCurveTo(cx + 14 + lean * 0.4, h - 62 + bob, cx + 26, h - 58 + bob);
  figure.bezierCurveTo(cx + 60, h - 52 + bob, cx + 84, h - 34 + bob, cx + 86, h + 4);
  figure.closePath();
  figure.ellipse(cx + lean, h - 98 + bob, 20, 24, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#05080a';
  ctx.fill(figure);

  // Rim light: inside the figure, everything the figure does not cover once
  // nudged away from the light. Widest where the outline turns to the lamp.
  const chest = { x: cx, y: h - 74 + bob };
  const rim = (source, depth, paint, blur) => {
    const dx = source.x - chest.x;
    const dy = source.y - chest.y;
    const length = Math.hypot(dx, dy) || 1;
    ctx.save();
    ctx.clip(figure);
    ctx.fillStyle = paint;
    ctx.fillRect(-20, 0, w + 40, h + 10);
    ctx.translate((-dx / length) * depth, (-dy / length) * depth);
    ctx.filter = `blur(${blur}px)`;
    ctx.fillStyle = '#05080a';
    ctx.fill(figure);
    ctx.restore();
  };
  rim(lamp, 3.4, radial(lamp.x, lamp.y, 230, [
    [0, `rgba(255,206,140,${0.95 * flicker})`], [0.42, `rgba(255,172,98,${0.48 * flicker})`], [0.92, 'rgba(255,150,70,0)'],
  ]), 0.9);
  const pane = { x: win.x + win.w / 2, y: win.y + win.h };
  rim(pane, 1.6, radial(pane.x, pane.y, 260, [[0, 'rgba(156,196,220,.18)'], [1, 'rgba(156,196,220,0)']]), 1.2);

  // Grain, a new pattern every 1/24 s of film.
  const noise = random(Math.floor(film * 24) + 7);
  for (let i = 0; i < 150; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.03 + noise() * 0.045})`;
    ctx.fillRect(noise() * w, noise() * h, 1, 1);
  }
  const vignette = ctx.createRadialGradient(w / 2, h * 0.42, 0, w / 2, h * 0.42, w * 0.62);
  vignette.addColorStop(0.5, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,.62)');
  ctx.fillStyle = vignette;
  ctx.fillRect(-20, 0, w + 40, h);
}

// ---- the hand -----------------------------------------------------------------------

const cursor = $('cursor');
const click = $('click');
function pointer(spot, alpha, text = false) {
  cursor.style.opacity = alpha;
  cursor.style.transform = `translate(${spot.x}px, ${spot.y}px)`;
  cursor.classList.toggle('text', text);
}
/// One ring spreading from where a click landed.
function ring(spot, age, light = false) {
  const on = age >= 0 && age < 0.45;
  click.style.opacity = on ? 0.9 * (1 - age / 0.45) : 0;
  if (!on) return;
  click.classList.toggle('on-light', light);
  click.style.left = `${spot.x}px`;
  click.style.top = `${spot.y}px`;
  click.style.transform = `scale(${1 + easeOut(age / 0.45) * 1.2})`;
}

const PAUSE_ICON = '<rect x="5" y="4" width="3.4" height="12" rx="1"/><rect x="11.6" y="4" width="3.4" height="12" rx="1"/>';
const PLAY_ICON = '<path d="M6 4l10 6-10 6z"/>';

const card = $('card');
const easeOutBack = (x) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
const WAIT_SIZE = { w: 150, h: 44 };
let cardSize = { ...WAIT_SIZE };
let cardShown = false;

/// The card's natural size with its answer in it.
function answerSize() {
  const width = card.style.width;
  const height = card.style.height;
  card.style.width = '';
  card.style.height = '';
  const size = { w: card.offsetWidth, h: card.offsetHeight };
  card.style.width = width;
  card.style.height = height;
  return size;
}

/// One state of the card. It arrives as the waiting shape and grows into the
/// answer - size easing toward whatever its contents need, the two contents
/// crossfading - so nothing on it is ever swapped in a single frame.
function showCard({ alpha, rise, grow, dark, answer, saved, playing, dt }) {
  card.classList.toggle('dark', dark);
  card.classList.toggle('saved', saved);
  $('say').classList.toggle('playing', Boolean(playing));
  if (alpha <= 0.001) {
    card.style.opacity = 0;
    cardShown = false;
    cardSize = { ...WAIT_SIZE };
    return;
  }
  const wanted = answer > 0 ? answerSize() : WAIT_SIZE;
  const target = { w: lerp(WAIT_SIZE.w, wanted.w, answer), h: lerp(WAIT_SIZE.h, wanted.h, answer) };
  // Eased toward the target rather than set, so a change of contents never
  // jumps the outline.
  const k = cardShown ? 1 - Math.exp(-dt * 16) : 1;
  cardSize = { w: lerp(cardSize.w, target.w, k), h: lerp(cardSize.h, target.h, k) };
  cardShown = true;
  card.style.width = `${cardSize.w}px`;
  card.style.height = `${cardSize.h}px`;
  card.style.opacity = alpha;
  card.style.transform = `translateY(${rise}px) scale(${0.95 + 0.05 * grow})`;
  card.querySelector('.wait').style.opacity = 1 - answer;
  card.querySelector('.answer').style.opacity = answer;
}

// ---- page one: the film -------------------------------------------------------------

const A = {
  lineB: 0.9, keyIn: 1.0, keyDown: 1.45, cursorIn: 1.4, arrive: 2.15, press: 2.3, sweepTo: 3.45,
  release: 3.55, keyUp: 3.8, answer: 4.25, toSave: 4.75, onSave: 5.35, save: 5.45, cardOut: 6.45,
  toPlay: 6.3, onPlay: 6.95, play: 7.1, lineC: 7.65, fadeOut: 8.7, length: 9.2,
};
const playingA = (t) => t < A.press || t >= A.play;
let film = 0;
let lineShown = -1;

function frameA(t, presence, dt) {
  const line = t < A.lineB ? 0 : t < A.lineC ? 1 : 2;
  const cap = $('cap');
  if (line !== lineShown) {
    spell(cap, LINES[line]);
    lineShown = line;
  }
  const start = line === 0 ? 0 : line === 1 ? A.lineB : A.lineC;
  cap.style.opacity = p(t, start, start + 0.25, linear) * (1 - p(t, A.fadeOut - 0.35, A.fadeOut, linear));
  const armed = p(t, A.keyDown, A.keyDown + 0.25) * (1 - p(t, A.keyUp, A.keyUp + 0.35));
  cap.style.outlineColor = `rgba(70,214,143,${0.6 * armed})`;

  const words = wordsOf(cap);
  const first = words.length ? at(words[0]) : null;
  const last = words.length ? at(words[words.length - 1]) : null;
  const sweep = p(t, A.press, A.sweepTo, easeInOut);
  const fingerX = first ? lerp(first.left, last.right, sweep) : 0;
  const bandAlpha = line === 1 ? p(t, A.press, A.press + 0.15) * (1 - p(t, A.play, A.play + 0.45, linear)) : 0;
  sweepBand(cap, fingerX, bandAlpha);

  $('progress').style.width = `${(14 + film * 1.1) % 100}%`;

  // Pause where the drag begins; play where the click lands.
  const flash = $('flash');
  const pauseAge = t - A.press;
  const playAge = t - A.play;
  const age = playAge >= 0 ? playAge : pauseAge;
  if (age >= 0 && age < 0.75) {
    $('flashIcon').innerHTML = playAge >= 0 ? PLAY_ICON : PAUSE_ICON;
    flash.style.opacity = 0.9 * Math.sin(Math.PI * Math.min(1, age / 0.75)) ** 0.6;
    flash.style.transform = `scale(${0.9 + 0.3 * easeOut(age / 0.75)})`;
  } else flash.style.opacity = 0;

  const key = $('key');
  key.style.opacity = presence * p(t, A.keyIn, A.keyDown - 0.1) * (1 - p(t, A.keyUp + 0.4, A.keyUp + 0.8, linear));
  key.classList.toggle('down', t >= A.keyDown && t < A.keyUp);

  // The card rises above the line, as the real one does over a caption.
  const content = $('video').parentElement;
  const capBox = at(cap, content);
  const cardIn = p(t, A.release + 0.05, A.release + 0.4);
  const cardOut = p(t, A.cardOut, A.cardOut + 0.35);
  card.style.left = `${Math.max(8, capBox.left)}px`;
  card.style.top = `${capBox.top - 10 - cardSize.h}px`;
  showCard({
    alpha: presence * cardIn * (1 - cardOut), rise: (1 - cardIn) * 10 + cardOut * 6,
    grow: easeOutBack(clamp((t - A.release - 0.05) / 0.4)), dark: true,
    answer: p(t, A.answer, A.answer + 0.35), saved: t >= A.save, dt,
  });

  // The pointer.
  const off = { x: 470, y: 290 };
  const capStart = first ? { x: first.left + 1, y: first.cy - 4 } : off;
  const saveBox = at($('saveBtn'));
  const saveSpot = { x: saveBox.cx, y: saveBox.cy };
  const playSpot = { x: W / 2, y: 140 };
  let spot = off;
  let alpha = 0;
  let text = false;
  if (t >= A.cursorIn && first) {
    if (t < A.press) spot = mix(off, capStart, p(t, A.cursorIn, A.arrive, easeInOut));
    else if (t < A.toSave) spot = { x: fingerX, y: capStart.y };
    else if (t < A.toPlay) spot = mix({ x: last.right, y: capStart.y }, saveSpot, p(t, A.toSave, A.onSave, easeInOut));
    else if (t < A.play + 0.4) spot = mix(saveSpot, playSpot, p(t, A.toPlay, A.onPlay, easeInOut));
    else spot = mix(playSpot, { x: 500, y: 200 }, p(t, A.play + 0.4, A.play + 1.3, easeInOut));
    alpha = p(t, A.cursorIn, A.cursorIn + 0.3) * (1 - p(t, A.play + 0.8, A.play + 1.3, linear));
    text = t >= A.arrive - 0.15 && t < A.release + 0.25;
  }
  pointer(spot, presence * alpha, text);
  if (t >= A.play) ring(playSpot, t - A.play);
  else if (t >= A.save) ring(saveSpot, t - A.save);
  else ring(capStart, t - A.press);

  $('shade').style.opacity = Math.max(p(t, A.fadeOut, A.length, linear), 1 - p(t, 0, 0.45, linear));
}

// ---- page two: an ordinary page ----------------------------------------------------

const B = {
  cursorIn: 0.2, arrive: 1.0, press: 1.15, sweepTo: 2.3, release: 2.4, markIn: 2.5, toMark: 2.85, onMark: 3.45,
  mark: 3.55, answer: 4.15, toSay: 4.55, onSay: 5.1, say: 5.2, sayEnd: 6.8, toSave: 6.9, onSave: 7.45,
  save: 7.55, cardOut: 8.5, selOut: 8.6, length: 9.8,
};

function frameB(t, presence, dt) {
  const content = $('page').parentElement;
  const sentence = $('sentence');
  const words = wordsOf(sentence);
  const first = at(words[0]);
  const last = at(words[words.length - 1]);
  const sweep = p(t, B.press, B.sweepTo, easeInOut);
  const fingerX = lerp(first.left, last.right, sweep);
  sweepBand(sentence, fingerX, p(t, B.press, B.press + 0.1) * (1 - p(t, B.selOut, B.selOut + 0.4, linear)));

  const lastIn = at(words[words.length - 1], content);
  const firstIn = at(words[0], content);
  const pick = $('pick');
  const markIn = clamp((t - B.markIn) / 0.3);
  const markOut = p(t, B.mark, B.mark + 0.2);
  pick.style.left = `${lastIn.right + 6}px`;
  pick.style.top = `${lastIn.bottom + 6}px`;
  pick.style.opacity = presence * easeOut(markIn) * (1 - markOut);
  pick.style.transform = `scale(${(0.7 + 0.3 * easeOutBack(markIn)) * (1 - 0.15 * markOut)})`;

  const cardIn = p(t, B.mark + 0.05, B.mark + 0.4);
  const cardOut = p(t, B.cardOut, B.cardOut + 0.35);
  card.style.left = `${firstIn.left}px`;
  card.style.top = `${firstIn.bottom + 8}px`;
  showCard({
    alpha: presence * cardIn * (1 - cardOut), rise: (1 - cardIn) * -8 + cardOut * 6,
    grow: easeOutBack(clamp((t - B.mark - 0.05) / 0.4)), dark: false,
    answer: p(t, B.answer, B.answer + 0.35), saved: t >= B.save, playing: t >= B.say && t < B.sayEnd, dt,
  });

  const off = { x: 470, y: 260 };
  const startSpot = { x: first.left, y: first.cy - 2 };
  const endSpot = { x: fingerX, y: first.cy - 2 };
  const markBox = at(pick);
  const markSpot = { x: markBox.cx, y: markBox.cy };
  const sayBox = at($('say'));
  const saySpot = { x: sayBox.cx, y: sayBox.cy };
  const saveBox = at($('saveBtn'));
  const saveSpot = { x: saveBox.cx, y: saveBox.cy };
  let spot;
  if (t < B.press) spot = mix(off, startSpot, p(t, B.cursorIn, B.arrive, easeInOut));
  else if (t < B.toMark) spot = endSpot;
  else if (t < B.toSay) spot = mix(endSpot, markSpot, p(t, B.toMark, B.onMark, easeInOut));
  else if (t < B.toSave) spot = mix(markSpot, saySpot, p(t, B.toSay, B.onSay, easeInOut));
  else if (t < B.save + 0.45) spot = mix(saySpot, saveSpot, p(t, B.toSave, B.onSave, easeInOut));
  else spot = mix(saveSpot, { x: 500, y: 240 }, p(t, B.save + 0.45, B.save + 1.35, easeInOut));
  const alpha = p(t, B.cursorIn, B.cursorIn + 0.3) * (1 - p(t, B.save + 0.9, B.save + 1.35, linear));
  pointer(spot, presence * alpha, t >= B.arrive - 0.15 && t < B.release + 0.2);

  if (t >= B.save) ring(saveSpot, t - B.save, true);
  else if (t >= B.say) ring(saySpot, t - B.say, true);
  else if (t >= B.mark) ring(markSpot, t - B.mark, true);
  else ring(startSpot, t - B.press, true);
  $('key').style.opacity = 0;
}

// ---- page three: the days it comes back on ------------------------------------------

function frameC(t) {
  const reach = (index) => 0.6 + index * 0.9;
  const reset = still ? 0 : p(t, 4.3, 4.7, linear);
  const lit = (index) => (still ? 1 : p(t, reach(index), reach(index) + 0.22) * (1 - reset));
  let bump = 0;
  for (let i = 0; i < DAYS.length; i++) bump = Math.max(bump, Math.sin(Math.PI * p(t, reach(i), reach(i) + 0.5, linear)));
  if (still) bump = 0;
  const walk = clamp((t - reach(0)) / 0.9, 0, DAYS.length - 1);
  const step = Math.min(Math.floor(walk), DAYS.length - 2);
  const along = step + easeInOut(clamp(walk - step));
  const ringX = TRACK.left + (along * (TRACK.right - TRACK.left)) / (DAYS.length - 1);

  const libCard = $('libCard');
  libCard.style.transform = `scale(${1 + 0.018 * bump})`;
  libCard.style.borderColor = `color-mix(in srgb, var(--green) ${Math.round(bump * 100)}%, var(--line))`;
  $('trackFill').style.width = `${still ? TRACK.right - TRACK.left : Math.max(0, ringX - TRACK.left) * (1 - reset)}px`;
  const dots = $('days').querySelectorAll('.day');
  const numbers = $('days').querySelectorAll('.day-n');
  DAYS.forEach((_, i) => {
    dots[i].style.background = `color-mix(in srgb, var(--green) ${Math.round(lit(i) * 100)}%, var(--line))`;
    numbers[i].style.color = `color-mix(in srgb, var(--ink) ${Math.round(lit(i) * 100)}%, var(--ink3))`;
  });
  const walker = $('walker');
  walker.style.left = `${ringX}px`;
  walker.style.opacity = still ? 0 : p(t, 0.3, reach(0)) * (1 - reset);
}

// ---- pages and the way between them --------------------------------------------------

const PAGES = 3;
const LENGTH = [A.length, B.length, 4.8];
const clocks = [0, 0, 0];
const STILL_AT = [5.8, 6.0, 4.0];
let page = 0;
let position = 0;
let tween = null;

function go(target) {
  target = clamp(Math.round(target), 0, PAGES - 1);
  if (target === page && !tween) return;
  if (target !== page) clocks[target] = 0;
  page = target;
  if (target === 1) $('page').scrollTop = 0;
  tween = still ? null : { from: position, to: target, start: performance.now() };
  if (still) position = target;
  paintChrome();
}

function finish() {
  chrome.storage.local.get('token').then(({ token }) => {
    // Nothing works before the account is connected, so that is where the
    // tour ends for anybody who has not done it yet.
    if (!token) chrome.runtime.openOptionsPage();
    chrome.tabs.getCurrent().then((tab) => (tab?.id ? chrome.tabs.remove(tab.id) : window.close()));
  });
}

function paintChrome() {
  const last = page === PAGES - 1;
  $('nextLabel').textContent = last ? t('welBegin') : t('welNext');
  $('skip').setAttribute('aria-hidden', String(last));
  $('skip').tabIndex = last ? -1 : 0;
  [...$('words').children].forEach((article, index) => article.setAttribute('aria-hidden', String(index !== page)));
}

function render(now) {
  // Words, dots, and the stage's three layers follow the position, which
  // moves smoothly between pages.
  [...$('words').children].forEach((article, index) => {
    const opacity = clamp(1 - Math.abs(position - index) * 1.4);
    article.style.opacity = opacity;
    article.style.visibility = opacity ? 'visible' : 'hidden';
  });
  [...$('dots').children].forEach((dot, index) => {
    const near = clamp(1 - Math.abs(position - index));
    dot.style.width = `${6 + 16 * near}px`;
    dot.style.background = `color-mix(in srgb, var(--green) ${Math.round(near * 100)}%, var(--line))`;
  });

  const library = clamp(position - 1);
  const eased = easeOut(library);
  const shell = $('browser');
  shell.style.opacity = clamp(1 - library / 0.6);
  shell.style.transform = `translateY(${-12 * eased}px) scale(${1 - 0.07 * eased})`;
  const lib = $('library');
  lib.style.opacity = clamp((library - 0.4) / 0.6);
  lib.style.transform = `translateY(${16 * (1 - eased)}px)`;

  const toPage = clamp(position);
  $('video').style.opacity = clamp(1 - toPage / 0.6);
  $('page').style.opacity = clamp((toPage - 0.4) / 0.6);
  const blog = toPage >= 0.5;
  $('url').textContent = blog ? 'thereader.blog/notes/a-quiet-evening' : 'youtube.com/watch?v=Sn4t1Q';
  $('tabTitle').textContent = blog ? 'The Reader' : 'S1 · E2';
  $('tabIcon').className = blog ? 'blog' : '';

  // Only the page in front acts; the one leaving fades its hand and card out.
  const front = Math.round(position);
  const presence = clamp(1 - Math.abs(position - front) * 2.5);
  if (front === 0) frameA(clocks[0], presence, frameDt);
  else if (front === 1) frameB(clocks[1], presence, frameDt);
  else {
    pointer({ x: 0, y: 0 }, 0);
    ring({ x: 0, y: 0 }, -1);
    card.style.opacity = 0;
    $('pick').style.opacity = 0;
    $('key').style.opacity = 0;
  }
  if (position < 1.5) drawScene(film);
  if (position > 1) frameC(clocks[2]);
}

let last = 0;
let frameDt = 0;
function tick(now) {
  const dt = last ? clamp((now - last) / 1000, 0, 0.05) : 0;
  last = now;
  frameDt = still ? 1 : dt;
  if (tween) {
    const x = clamp((now - tween.start) / 560);
    position = lerp(tween.from, tween.to, 1 - (1 - x) ** 4);
    if (x >= 1) {
      position = tween.to;
      tween = null;
    }
  }
  if (still) {
    clocks[page] = STILL_AT[page];
  } else {
    const clock = clocks[page];
    if (page === 0 && playingA(clock)) film += dt;
    clocks[page] = (clock + dt) % LENGTH[page];
  }
  render(now);
  if (!still || tween) requestAnimationFrame(tick);
}

// ---- controls -------------------------------------------------------------------------

$('next').addEventListener('click', () => (page >= PAGES - 1 ? finish() : go(page + 1)));
$('skip').addEventListener('click', finish);
[...$('dots').children].forEach((dot, index) => dot.addEventListener('click', () => {
  go(index);
  if (still) requestAnimationFrame(tick);
}));
document.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight') go(page + 1);
  else if (event.key === 'ArrowLeft') go(page - 1);
  else return;
  if (still) requestAnimationFrame(tick);
});
// A swipe on a touch screen or a trackpad drag does what the arrows do.
let swipe = null;
document.querySelector('main').addEventListener('pointerdown', (event) => { swipe = event.clientX; });
document.addEventListener('pointerup', (event) => {
  if (swipe === null) return;
  const delta = event.clientX - swipe;
  swipe = null;
  if (Math.abs(delta) < 50) return;
  go(page + (delta < 0 ? 1 : -1));
  if (still) requestAnimationFrame(tick);
});

function fit() {
  scale = stageBox.clientWidth / W;
  stage.style.transform = `scale(${scale})`;
  stageBox.style.height = `${H * scale}px`;
  // The words never push the button about: the box is as tall as the
  // longest of the three.
  const box = $('words');
  box.style.height = '';
  const tallest = Math.max(...[...box.children].map((article) => article.scrollHeight));
  box.style.height = `${tallest}px`;
}
addEventListener('resize', () => {
  fit();
  if (still) requestAnimationFrame(tick);
});

document.fonts.ready.then(() => {
  fit();
  paintChrome();
  document.body.classList.remove('loading');
  requestAnimationFrame(tick);
});
