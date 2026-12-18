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


/* ---------------- hero film: one all-intra video, scrubbed by scroll ---------------- */
const heroEl = $('#home');
const film = $('#film');

let filmReady = false;
let targetTime = 0;
let lastSet = -1;
let seeking = false;

function heroProgress() {
  const span = heroEl.offsetHeight - window.innerHeight;
  if (span <= 0) return 0;
  const top = heroEl.getBoundingClientRect().top;
  return Math.min(1, Math.max(0, -top / span));
}

function filmDuration() {
  return film && isFinite(film.duration) && film.duration > 0 ? film.duration : 0;
}

function seekTo(t) {
  if (!film || !filmReady) return;
  targetTime = t;
  if (seeking) return;
  if (Math.abs(t - lastSet) < 0.02) return;
  seeking = true;
  lastSet = t;
  try { film.currentTime = t; } catch (e) { seeking = false; return; }
  const done = () => {
    if (!seeking) return;
    seeking = false;
    if (Math.abs(targetTime - lastSet) > 0.03) seekTo(targetTime);
  };
  film.addEventListener('seeked', done, { once: true });
  setTimeout(done, 260);          /* a seek that never reports still releases the lock */
}

function syncFromScroll() {
  const d = filmDuration();
  if (!d) return;
  seekTo(heroProgress() * d);
}

if (film) {
  const markReady = () => {
    if (filmReady) return;
    filmReady = true;
    syncFromScroll();
  };
  if (film.readyState >= 4) markReady();
  film.addEventListener('canplaythrough', markReady);
  film.addEventListener('loadeddata', () => { if (film.readyState >= 3) syncFromScroll(); });
  window.addEventListener('scroll', syncFromScroll, { passive: true });
  window.addEventListener('resize', syncFromScroll);
  setTimeout(() => { if (!filmReady && film.readyState >= 3) markReady(); }, 4000);
  syncFromScroll();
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
