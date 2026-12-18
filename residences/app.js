/* DATRIX — New Cairo
   Interaction model mirrors the reference: a tower built from one band per
   floor, hovering a band opens the stack and drives a floor card; a residence
   opens the isometric plan, which opens the room views. */

const FLOORS = 22;

const RESIDENCES = {
  23: {
    name: 'Residence A', status: 'Available',
    beds: 3, baths: 3, sqft: '1,464', price: '$1,800,000', short: 'FROM $1.8M',
    body: 'A three-bedroom wrapped around a glass corner, an open kitchen in oak, and a terrace facing the gardens.'
  },
  21: {
    name: 'The Penthouse', status: 'Available',
    beds: 4, baths: '4.5', sqft: '3,900', price: '$4,600,000', short: 'FROM $4.6M',
    body: 'Double height, a private lift lobby and a terrace on three sides, with the gardens below and the ridge on the horizon.'
  },
  18: {
    name: 'Residence B', status: 'Available',
    beds: 2, baths: 2, sqft: '1,180', price: '$1,450,000', short: 'FROM $1.45M',
    body: 'A corner two-bedroom with a deep balcony, a kitchen that opens to the living room, and morning light from the east.'
  },
  12: {
    name: 'Residence C', status: 'Available',
    beds: 2, baths: 2, sqft: '1,050', price: '$1,300,000', short: 'FROM $1.3M',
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


/* ---------------- hero photograph: one slow push-in, marker pinned on the tower ---------------- */
const heroEl = $('#home');
const heroPhoto = $('#heroPhoto');
const heroMarker = $('#heroMarker');

function heroProgress() {
  if (!heroEl) return 0;
  const span = heroEl.offsetHeight - window.innerHeight;
  if (span <= 0) return 0;
  const top = heroEl.getBoundingClientRect().top;
  return clamp(-top / span, 0, 1);
}

function paintHero() {
  const p = heroProgress();
  if (heroPhoto) heroPhoto.style.transform = `scale(${(1 + 0.07 * p).toFixed(4)})`;
  if (heroMarker) {
    const a = p < 0.05 ? 0
      : p < 0.15 ? (p - 0.05) / 0.10
      : p > 0.66 ? Math.max(0, 1 - (p - 0.66) / 0.14)
      : 1;
    heroMarker.style.opacity = a.toFixed(3);
  }
}

window.addEventListener('scroll', paintHero, { passive: true });
window.addEventListener('resize', paintHero);
paintHero();

/* ---------------- residence / plan ---------------- */
let currentFloor = 23;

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
  const label = $('#planLabelName');
  if (label) label.textContent = res.name;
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
    openResidence(el.dataset.open === 'penthouse' ? 21 : 23);
  });
});

/* ---------------- plan stage: click to navigate into the rooms ---------------- */
const planStage = $('#planStage');
if (planStage) {
  const goRooms = () => {
    setRoom('living');
    $('#rooms').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  planStage.addEventListener('click', goRooms);
  planStage.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goRooms(); }
  });
}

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

setResidence(23);
