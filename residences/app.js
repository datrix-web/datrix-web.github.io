/* DATRIX — New Cairo
   Interaction model mirrors the reference: a tower built from one band per
   floor, hovering a band opens the stack and drives a floor card; a residence
   opens the isometric plan, which opens the room views. */

const FLOORS = 22;

const RESIDENCES = {
  22: {
    name: 'Residence A', status: 'Available',
    beds: 3, baths: 3, sqft: '1,499', price: 'EGP 14,800,000', short: 'FROM EGP 14.8M',
    body: 'A three-bedroom wrapped around a glass corner, an open kitchen in oak, and a terrace facing the gardens.'
  },
  21: {
    name: 'The Penthouse', status: 'Available',
    beds: 4, baths: '4.5', sqft: '3,900', price: 'EGP 38,500,000', short: 'FROM EGP 38.5M',
    body: 'Double height, a private lift lobby and a terrace on three sides, with the gardens below and the ridge on the horizon.'
  },
  18: {
    name: 'Residence B', status: 'Available',
    beds: 2, baths: 2, sqft: '1,180', price: 'EGP 11,200,000', short: 'FROM EGP 11.2M',
    body: 'A corner two-bedroom with a deep balcony, a kitchen that opens to the living room, and morning light from the east.'
  },
  12: {
    name: 'Residence C', status: 'Available',
    beds: 2, baths: 2, sqft: '1,050', price: 'EGP 9,850,000', short: 'FROM EGP 9.85M',
    body: 'Two bedrooms, a long living room, and a wall of glass to the north over the gardens.'
  }
};

const ROOMS = {
  living: {
    title: 'Living &amp; Kitchen',
    eyebrow: 'Living &amp; Kitchen',
    copy: 'Oak, travertine and a long island. The living room turns to the terrace and the gardens beyond.'
  },
  bedroom: {
    title: 'Primary Bedroom',
    eyebrow: 'Primary Bedroom',
    copy: 'East light, a wall of oak, and glass that opens to the terrace.'
  },
  bath: {
    title: 'Primary Bath',
    eyebrow: 'Primary Bath',
    copy: 'Travertine, twin mirrors and a freestanding tub, with a high window for the afternoon.'
  }
};

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));


/* ---------------- hero film: a rendered frame sequence scrubbed by scroll ---------------- */
const FILM_DIR = 'film/1920';
const FILM_COUNT = 240;
const CACHE_MAX = 26;
const AHEAD = 14;
const heroEl = $('#home');
const filmCanvas = $('#film');

const cache = new Map();
const pending = new Set();
const order = [];
let shown = -1;
let wanted = 0;
let smoothRaf = 0;
let loading = false;

function frameSrc(i) {
  return `${FILM_DIR}/f${String(i + 1).padStart(3, '0')}.webp`;
}

function sizeCanvas() {
  if (!filmCanvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = filmCanvas.clientWidth || window.innerWidth;
  const h = filmCanvas.clientHeight || window.innerHeight;
  filmCanvas.width = Math.round(w * dpr);
  filmCanvas.height = Math.round(h * dpr);
  shown = -1;
  paint();
}

function nearestCached(i) {
  if (cache.has(i)) return i;
  for (let d = 1; d < FILM_COUNT; d++) {
    if (cache.has(i - d)) return i - d;
    if (cache.has(i + d)) return i + d;
  }
  return -1;
}

function evict(keepFrom, keepTo) {
  for (const key of [...order]) {
    if (order.length <= CACHE_MAX) break;
    if (key >= keepFrom && key <= keepTo) continue;
    const bmp = cache.get(key);
    if (bmp && bmp.close) bmp.close();
    cache.delete(key);
    order.splice(order.indexOf(key), 1);
  }
}

function paint() {
  if (!filmCanvas) return;
  const idx = Math.round(wanted);
  const use = nearestCached(idx);
  if (use < 0 || use === shown) return;
  const bmp = cache.get(use);
  const ctx = filmCanvas.getContext('2d');
  const cw = filmCanvas.width, ch = filmCanvas.height;
  const narrow = ch > cw * 1.05;
  let dw, dh, dx, dy;
  if (narrow) {
    dh = ch;
    dw = bmp.width * (ch / bmp.height);
    dx = cw / 2 - dw * 0.44;
    dy = 0;
  } else {
    const s = Math.max(cw / bmp.width, ch / bmp.height);
    dw = bmp.width * s; dh = bmp.height * s;
    dx = (cw - dw) / 2 + cw * 0.10; dy = (ch - dh) / 2;
  }
  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(bmp, dx, dy, dw, dh);
  shown = use;
}

function heroProgress() {
  const span = heroEl.offsetHeight - window.innerHeight;
  if (span <= 0) return 0;
  const top = heroEl.getBoundingClientRect().top;
  return Math.min(1, Math.max(0, -top / span));
}

function syncFromScroll() {
  wanted = heroProgress() * (FILM_COUNT - 1);
  paint();
  queueNearby();
  if (!smoothRaf) smoothRaf = requestAnimationFrame(ease);
}

function ease() {
  smoothRaf = 0;
  const want = heroProgress() * (FILM_COUNT - 1);
  wanted += (want - wanted) * 0.3;
  paint();
  if (Math.abs(want - wanted) > 0.35) smoothRaf = requestAnimationFrame(ease);
  else { wanted = want; paint(); }
}

async function fetchFrame(i) {
  if (i < 0 || i >= FILM_COUNT || cache.has(i) || pending.has(i)) return;
  pending.add(i);
  try {
    const res = await fetch(frameSrc(i));
    if (!res.ok) return;
    const blob = await res.blob();
    const bmp = await createImageBitmap(blob);
    cache.set(i, bmp);
    order.push(i);
    if (Math.abs(i - Math.round(wanted)) <= 2 || shown < 0) paint();
  } catch (e) {
  } finally {
    pending.delete(i);
  }
}

let lastQueued = -99;
function queueNearby(force) {
  const idx = Math.round(wanted);
  if (!force && Math.abs(idx - lastQueued) < 2) return;
  lastQueued = idx;
  const behind = 5;
  for (let i = idx - behind; i <= idx + AHEAD; i++) fetchFrame(i);
  evict(idx - behind - 4, idx + AHEAD + 4);
}

async function loadFilm() {
  if (loading) return;
  loading = true;
  for (let i = 0; i < 8; i++) await fetchFrame(i);
  paint();
  loading = false;
  queueNearby();
}

if (filmCanvas) {
  sizeCanvas();
  window.addEventListener('resize', sizeCanvas);
  window.addEventListener('scroll', syncFromScroll, { passive: true });
  syncFromScroll();
  loadFilm();
}

/* a real pointer: headless and touch devices report differently, so do not rely on hover alone */
function hasFinePointer(ev) {
  if (ev && typeof ev.pointerType === 'string' && ev.pointerType) return ev.pointerType !== 'touch';
  if (window.matchMedia && window.matchMedia('(pointer:fine)').matches) return true;
  return (navigator.maxTouchPoints || 0) === 0;
}

/* ---------------- residence / plan ---------------- */
let currentFloor = 22;

function setResidence(n) {
  const res = RESIDENCES[n];
  currentFloor = n;
  if (!res) return;
  $('#planFloor').textContent = `FLOOR ${n}`;
  $('#planStatus').textContent = res.status.toUpperCase();
  $('#planName').textContent = res.name;
  $('#planBeds').textContent = res.beds;
  $('#planBaths').textContent = res.baths;
  $('#planSqft').textContent = res.sqft;
  $('#planPrice').textContent = res.price;
  $('#planBody').textContent = res.body;
  $('#roomEyebrow').innerHTML = `<span class="dot"></span>FLOOR ${n} · ${res.name.toUpperCase()}`;
}

function openResidence(n) {
  setResidence(n);
  $('#residence').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

$('#backToTower').addEventListener('click', () => {
  $('#home').scrollIntoView({ behavior: 'smooth', block: 'start' });
  setTimeout(reset, 400);
});

$('#backToPlan').addEventListener('click', () => {
  $('#residence').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

$$('[data-open]').forEach(el => {
  el.addEventListener('click', e => {
    e.preventDefault();
    openResidence(el.dataset.open === 'penthouse' ? 21 : 22);
  });
});

/* ---------------- rooms ---------------- */
function setRoom(key) {
  const room = ROOMS[key];
  if (!room) return;
  $$('.rooms__img').forEach(img => img.classList.toggle('is-active', img.dataset.room === key));
  $$('#roomTabs button').forEach(b => b.classList.toggle('is-active', b.dataset.room === key));
  $('#roomTitle').innerHTML = room.title;
  $('#roomCopy').textContent = room.copy;
}

$$('#roomTabs button').forEach(b => b.addEventListener('click', () => setRoom(b.dataset.room)));
$$('#roomLinks button').forEach(b => b.addEventListener('click', () => {
  setRoom(b.dataset.room);
  $('#rooms').scrollIntoView({ behavior: 'smooth', block: 'start' });
}));

/* ---------------- touch floor list + sheet ---------------- */
const listEl = $('#floorList');
const sheetEl = $('#sheet');
let sheetFloor = null;

if (listEl) [...Object.keys(RESIDENCES)].map(Number).sort((a, b) => b - a).forEach(n => {
  const res = RESIDENCES[n];
  const li = document.createElement('li');
  li.innerHTML = `<button type="button">
      <span class="fl-floor">${String(n).padStart(2, '0')}</span>
      <span class="fl-name">${res.name}</span>
      <span class="fl-price">${res.short}</span>
    </button>`;
  li.querySelector('button').addEventListener('click', () => openSheet(n));
  listEl.appendChild(li);
});

function openSheet(n) {
  if (!sheetEl) { openResidence(n); return; }
  sheetFloor = n;
  const res = RESIDENCES[n];
  $('#sheetFloor').textContent = `FLOOR ${n}`;
  $('#sheetName').textContent = res ? res.name : 'Enquire';
  $('#sheetMeta').textContent = res
    ? `${res.beds} BED · ${res.baths} BATH · ${res.sqft} SQ FT`
    : 'PRICE ON REQUEST';
  $('#sheetPrice').textContent = res ? res.short : '';
  $('#sheetGo').hidden = !res;
  sheetEl.hidden = false;
}
function closeSheet() { sheetEl.hidden = true; }
if ($('#sheetClose')) $('#sheetClose').addEventListener('click', closeSheet);
if (sheetEl) sheetEl.addEventListener('click', e => { if (e.target === sheetEl) closeSheet(); });
if ($('#sheetGo')) $('#sheetGo').addEventListener('click', () => {
  closeSheet();
  if (sheetFloor) openResidence(sheetFloor);
});

/* ---------------- misc ---------------- */
$$('.js-tour').forEach(b => b.addEventListener('click', () => {
  $('#residence').scrollIntoView({ behavior: 'smooth', block: 'start' });
}));

const header = $('#siteHeader');
const onScroll = () => header.classList.toggle('is-stuck', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* reveal */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
}, { threshold: 0.18 });
$$('.plan__panel, .plan__img, .rooms__head').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(18px)';
  el.style.transition = 'opacity 1s var(--ease),transform 1s var(--ease)';
  io.observe(el);
});
document.addEventListener('transitionend', () => {}, { once: true });
const styleReveal = document.createElement('style');
styleReveal.textContent = '.is-in{opacity:1 !important;transform:none !important}';
document.head.appendChild(styleReveal);

setResidence(22);
