'use strict';

// Device pixels per design pixel the page may use; each is a whole multiple of a baked face.
const STEPS = [1, 1.5, 2, 3, 4, 6];
const FACE15 = new Set([1.5, 3, 6]);
const BAKES = { logo: [1, 1.5, 2, 3, 4], eye: [1, 1.5, 2] };
const ICON = 32;
const WIDE = 720;
const NARROW = 320;
// The title and the whole main menu fit one screen.
const TALL = 500;

const root = document.documentElement;
const page = document.querySelector('.page');
let step = 0;

function pickStep() {
  const dpr = devicePixelRatio || 1;
  const device = innerWidth * dpr;
  const deviceH = innerHeight * dpr;
  // Never smaller than one CSS pixel per design pixel, so text keeps its physical size on phones.
  const ok = STEPS.filter((s) => s / dpr >= 0.999);
  const fit = ok.filter((s) => device / s >= WIDE && deviceH / s >= TALL);
  if (fit.length) return fit[fit.length - 1];
  return ok.find((s) => device / s >= NARROW) ?? ok[0] ?? STEPS[0];
}

function bakeFor(list, s) {
  const exact = list.filter((b) => Math.abs(s / b - Math.round(s / b)) < 1e-6);
  return exact.length ? exact[exact.length - 1] : list[list.length - 1];
}

function apply() {
  const s = pickStep();
  const dpr = devicePixelRatio || 1;
  const zoom = s / dpr;
  root.style.setProperty('--vh', `${innerHeight / zoom}px`);
  root.style.setProperty('--step', String(s));
  if (s === step) return fitShots();
  step = s;
  page.style.zoom = String(zoom);
  root.dataset.face = FACE15.has(s) ? '15' : '10';
  for (const img of document.querySelectorAll('img[data-icon]')) {
    img.src = `assets/icons/${img.dataset.icon}-${Math.round(ICON * s)}.png`;
  }
  for (const img of document.querySelectorAll('img[data-bake]')) {
    const b = bakeFor(BAKES[img.dataset.bake], s);
    img.src = `assets/${img.dataset.bake}-${String(b * 10).replace('.', '')}.png`;
  }
  fitShots();
}

// Screenshots show one image pixel per screen pixel, or a whole fraction of it, cropped to fit.
const view = document.querySelector('.shots__view');
const SHOT_W = 1024;
const SHOT_H = 576;
function fitShots() {
  if (!view) return;
  const room = view.clientWidth;
  if (!room) return;
  let k = 1;
  while (SHOT_W / (step * k) > room * 1.25) k++;
  view.style.setProperty('--shot-w', `${SHOT_W / (step * k)}px`);
  view.style.setProperty('--shot-h', `${SHOT_H / (step * k)}px`);
}

const shots = [...document.querySelectorAll('.shots__shot')];
const count = document.querySelector('.shots__count');
const caption = document.querySelector('.shots__caption');
let at = 0;
function show(i) {
  at = (i + shots.length) % shots.length;
  shots.forEach((a, j) => (a.hidden = j !== at));
  count.textContent = `Page ${at + 1} of ${shots.length}`;
  caption.textContent = shots[at].dataset.caption;
}
for (const b of document.querySelectorAll('.shots__pager [data-step]')) {
  b.addEventListener('click', () => show(at + Number(b.dataset.step)));
}

const keys = new Map([...document.querySelectorAll('.menu [data-key]')].map((a) => [a.dataset.key, a]));
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (e.target.closest?.('input, textarea, [contenteditable]')) return;
  const a = keys.get(e.key.toLowerCase());
  if (!a) return;
  e.preventDefault();
  window.open(a.href, '_blank', 'noopener');
});

addEventListener('resize', apply);
matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener?.('change', apply);
apply();
