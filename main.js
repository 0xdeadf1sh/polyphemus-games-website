'use strict';

// Device pixels per design pixel the page may use; each is a whole multiple of a baked face.
const STEPS = [1, 1.5, 2, 3, 4, 6];
const FACE15 = new Set([1.5, 3, 6]);
const BAKES = { logo: [1, 1.5, 2, 3, 4], eye: [1, 1.5, 2] };
const ICON = 32;
const WIDE = 720;
const NARROW = 320;
// The title and the whole main menu fit one screen.
const TALL = 624;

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
  if (s === step) return;
  step = s;
  page.style.zoom = String(zoom);
  root.dataset.face = FACE15.has(s) ? '15' : '10';
  for (const img of document.querySelectorAll('img[data-icon]')) {
    img.src = `assets/icons/${img.dataset.icon}-${Math.round(ICON * s)}.png`;
  }
  for (const img of document.querySelectorAll('img[data-bake]')) {
    const b = bakeFor(BAKES[img.dataset.bake], s);
    img.src = `assets/${img.dataset.bake}-${String(b * 10).replace('.', '')}.png?v=2`;
  }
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

// The game's title shows the base mod's version and the day it is played.
const well = document.querySelector('.foot__well');
const d = new Date();
const p = (n) => String(n).padStart(2, '0');
well.textContent = `BUILD ${well.dataset.version} | ${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;

addEventListener('resize', apply);
matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener?.('change', apply);
apply();
