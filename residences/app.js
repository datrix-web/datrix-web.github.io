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


/* ---------------- tower ---------------- */
const towerEl   = $('#tower');
const floorsEl  = $('#towerFloors');
const wrapEl    = $('#towerWrap');
const cardEl    = $('#floorCard');
const heroEl    = $('#home');
const floorNodes = [];

for (let n = FLOORS; n >= 1; n--) {
  const b = document.createElement('div');
  b.className = 'floor' + (RESIDENCES[n] ? ' is-res' : '');
  b.dataset.floor = n;
  const bp = `${((FLOORS - n) / (FLOORS - 1)) * 100}%`;
  b.style.backgroundPositionY = bp;
  b.style.setProperty('--bp', bp);
  b.setAttribute('role', 'button');
  b.setAttribute('tabindex', '-1');
  b.setAttribute('aria-label', `Floor ${n}${RESIDENCES[n] ? ', ' + RESIDENCES[n].name : ''}`);
  floorsEl.appendChild(b);
  floorNodes.push(b);
}

/* the ground floor slice stays put under the stack */
const baseEl = document.createElement('div');
baseEl.className = 'floor floor--base';
baseEl.style.backgroundPositionY = '100%';
floorsEl.appendChild(baseEl);

let hovered = null;

function explode(index) {
  /* the building stays whole: only the hovered floor lifts, the rest stay put */
  floorNodes.forEach((el, i) => {
    el.style.transform = i === index ? 'translate3d(16px,0,0)' : 'translate3d(0,0,0)';
    el.classList.toggle('is-hot', i === index);
  });
}

function reset() {
  hovered = null;
  floorNodes.forEach(el => {
    el.style.transform = 'translate3d(0,0,0)';
    el.classList.remove('is-hot');
  });
  cardEl.classList.remove('is-on');
  wrapEl.classList.remove('is-exploring');
}

function showCard(n) {
  const res = RESIDENCES[n];
  cardEl.hidden = false;
  $('#cardFloor').textContent = `FLOOR ${n}`;
  $('#cardStatus').textContent = res ? 'AVAILABLE' : 'BY ENQUIRY';
  $('#cardName').textContent = res ? res.name : 'Enquire';
  $('#cardMeta').textContent = res
    ? `${res.beds} BED · ${res.baths} BATH · ${res.sqft} SQ FT`
    : 'PRICE ON REQUEST';
  $('#cardPrice').textContent = res ? res.short : '';
  const link = $('#cardLink');
  link.textContent = res ? 'Tour the residence →' : 'Request a private tour →';
  link.dataset.floor = n;
  link.href = res ? '#residence' : '#residence';

  const heroRect = heroEl.getBoundingClientRect();
  const node = floorNodes.find(el => +el.dataset.floor === n);
  const r = node.getBoundingClientRect();
  const cardH = cardEl.offsetHeight || 220;
  const cardW = cardEl.offsetWidth || 300;

  let top = r.top - heroRect.top + r.height / 2 - cardH / 2;
  top = clamp(top, 96, heroRect.height - cardH - 90);

  const towerRight = towerEl.getBoundingClientRect().right - heroRect.left;
  let left = towerRight + 44;
  if (left + cardW > heroRect.width - 24) left = towerRight - cardW - 260;
  if (left < 24) left = 24;

  cardEl.style.top = `${top}px`;
  cardEl.style.left = `${left}px`;
  cardEl.classList.add('is-on');
  wrapEl.classList.add('is-exploring');
}

const hoverable = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* hover works wherever a mouse exists; taps fall through to the sheet on touch */
floorNodes.forEach((el, i) => {
  el.addEventListener('mouseenter', () => {
    hovered = i;
    explode(i);
    showCard(+el.dataset.floor);
  });
  el.addEventListener('click', () => {
    const n = +el.dataset.floor;
    if (hoverable()) {
      if (RESIDENCES[n]) openResidence(n);
    } else {
      openSheet(n);
    }
  });
});
wrapEl.addEventListener('mouseleave', reset);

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

[...Object.keys(RESIDENCES)].map(Number).sort((a, b) => b - a).forEach(n => {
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
$('#sheetClose').addEventListener('click', closeSheet);
sheetEl.addEventListener('click', e => { if (e.target === sheetEl) closeSheet(); });
$('#sheetGo').addEventListener('click', () => {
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

/* deep link: #floor-14 opens that floor */
function applyHash() {
  const m = /^#floor-(\d+)$/.exec(location.hash);
  if (!m) return;
  const n = clamp(+m[1], 1, FLOORS);
  const idx = floorNodes.findIndex(el => +el.dataset.floor === n);
  if (idx < 0) return;
  explode(idx);
  showCard(n);
}
applyHash();
window.addEventListener('hashchange', applyHash);

setResidence(22);
