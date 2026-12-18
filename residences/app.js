/* DATRIX — New Cairo
   The page opens on the tower across the water, then one scroll-linked move
   pushes into the facade. Floors on both are hoverable: a floor lights warm
   and opens its card. The plan and the rooms follow. */

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const easeOut = t => 1 - Math.pow(1 - t, 3);
const seg = (v, a, b) => clamp((v - a) / (b - a), 0, 1);

/* ---------------- residences ---------------- */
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

/* every floor we show resolves to a residence; the named ones keep their own */
function residenceFor(floor) {
  return RESIDENCES[floor] || RESIDENCES[23];
}

const ROOMS = {
  living:  { title: 'Living &amp; Kitchen' },
  bedroom: { title: 'Primary Bedroom' },
  bath:    { title: 'Primary Bath' }
};

/* ---------------- the stage: hero → facade ---------------- */
const stage   = $('#home');
const pin     = $('#stagePin');
const heroLay = $('#heroLayer');
const facLay  = $('#facadeLayer');
const heroImg = $('#heroPhoto');
const facImg  = $('#facadePhoto');
const heroFloors = $('#heroFloors');
const facFloors  = $('#facadeFloors');
const pop     = $('#floorPop');
const hint    = $('#heroHint');
const veil    = $('#stageVeil');

/* geometry of the tower inside hero.jpg (fractions of the image) */
const TOWER = { l: 0.536, r: 0.7545, t: 0.005, b: 0.777 };
const HERO_FLOOR_TOP = 0.07;    /* below the crown */
const HERO_FLOOR_BOT = 0.965;   /* above the trees at the base */
const HERO_BAND_COUNT = 15;
const HERO_TOP_FLOOR = 32;

/* the facade is a straight-on crop: six bands, measured off the photograph */
const FACADE_BANDS = [
  { from: 0.000, to: 0.144 },
  { from: 0.144, to: 0.321 },
  { from: 0.321, to: 0.499 },
  { from: 0.499, to: 0.677 },
  { from: 0.677, to: 0.855 },
  { from: 0.855, to: 1.000 }
];
const FACADE_TOP_FLOOR = 24;

let heroBands = [];
let heroGlows = [];
let heroSrc = '', facSrc = '';
const towerCentre = { x: 0, y: 0 };
const towerSpan = { w: 1, h: 1 };
let facadeBands = [];
let facadeGlows = [];

function coverRect(img, box) {
  const iw = img.naturalWidth || 16, ih = img.naturalHeight || 9;
  const s = Math.max(box.w / iw, box.h / ih);
  return { w: iw * s, h: ih * s, x: (box.w - iw * s) / 2, y: (box.h - ih * s) / 2 };
}

function buildBands() {
  heroFloors.innerHTML = '';
  facadeFloors.innerHTML = '';
  heroBands = [];
  facadeBands = [];
  heroGlows = [];
  facadeGlows = [];
  heroSrc = heroImg.currentSrc || heroImg.src;
  facSrc = facImg.currentSrc || facImg.src;

  for (let i = 0; i < HERO_BAND_COUNT; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'floors__band';
    b.dataset.floor = String(HERO_TOP_FLOOR - i);
    b.setAttribute('aria-label', `Floor ${HERO_TOP_FLOOR - i}`);
    const g = document.createElement('span');
    g.className = 'band__glow';
    g.setAttribute('aria-hidden', 'true');
    b.appendChild(g);
    heroFloors.appendChild(b);
    heroBands.push(b);
    heroGlows.push(g);
    wireBand(b, heroFloors);
  }

  FACADE_BANDS.forEach((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'floors__band';
    b.dataset.floor = String(FACADE_TOP_FLOOR - i);
    b.setAttribute('aria-label', `Floor ${FACADE_TOP_FLOOR - i}`);
    const g = document.createElement('span');
    g.className = 'band__glow';
    g.setAttribute('aria-hidden', 'true');
    b.appendChild(g);
    facFloors.appendChild(b);
    facadeBands.push(b);
    facadeGlows.push(g);
    wireBand(b, facFloors);
  });
}

function layoutFloors() {
  const W = pin.clientWidth, H = pin.clientHeight;

  /* hero: the tower box inside the photo */
  const hr = coverRect(heroImg, { w: W, h: H });
  const tx = hr.x + hr.w * TOWER.l;
  const ty = hr.y + hr.h * TOWER.t;
  const tw = hr.w * (TOWER.r - TOWER.l);
  const th = hr.h * (TOWER.b - TOWER.t);
  Object.assign(heroFloors.style, { left: `${tx}px`, top: `${ty}px`, width: `${tw}px`, height: `${th}px` });

  towerCentre.x = tx + tw / 2;
  towerCentre.y = ty + th / 2;
  towerSpan.w = tw;
  towerSpan.h = th;

  const fy0 = th * HERO_FLOOR_TOP, fy1 = th * HERO_FLOOR_BOT;
  const bh = (fy1 - fy0) / HERO_BAND_COUNT;
  heroBands.forEach((b, i) => {
    const top = fy0 + i * bh;
    b.style.top = `${top}px`;
    b.style.height = `${bh}px`;
    /* the glow is the same photograph, warmed, offset so the strip lines up */
    const g = heroGlows[i];
    if (g) {
      g.style.backgroundImage = `url("${heroSrc}")`;
      g.style.backgroundSize = `${hr.w}px ${hr.h}px`;
      g.style.backgroundPosition = `${hr.x - tx}px ${hr.y - (ty + top)}px`;
    }
  });

  /* facade: the bands run the full width of the frame */
  const fr = coverRect(facImg, { w: W, h: H });
  Object.assign(facFloors.style, { left: `${fr.x}px`, top: `${fr.y}px`, width: `${fr.w}px`, height: `${fr.h}px` });
  facadeBands.forEach((b, i) => {
    const band = FACADE_BANDS[i];
    const top = fr.h * band.from;
    b.style.top = `${top}px`;
    b.style.height = `${fr.h * (band.to - band.from)}px`;
    const g = facadeGlows[i];
    if (g) {
      g.style.backgroundImage = `url("${facSrc}")`;
      g.style.backgroundSize = `${fr.w}px ${fr.h}px`;
      g.style.backgroundPosition = `0px ${-top}px`;
    }
  });

  if (active) placePop(active);
}

/* ---------------- the card ---------------- */
let active = null;
let lastPointerX = null;

function showPop(band, host, ev) {
  active = band;
  if (ev && typeof ev.clientX === 'number') lastPointerX = ev.clientX;
  const floor = Number(band.dataset.floor);
  const res = residenceFor(floor);
  $('#popFloor').textContent = String(floor);
  $('#popName').textContent = res.name;
  $('#popSpec').textContent = `${res.beds} BED · ${res.baths} BATH · ${res.sqft} SQ FT`;
  $('#popAvail').textContent = `${res.status.toUpperCase()} · ${res.short}`;
  pop.hidden = false;
  pop.classList.toggle('floorpop--solid', !heroFloors.contains(band));
  pop.classList.add('is-on');
  band.classList.add('is-hot');
  placePop(band, host);
}

function placePop(band, host) {
  const hostEl = host || band.parentElement;
  const W = pin.clientWidth;
  const hostRect = hostEl.getBoundingClientRect();
  const pinRect = pin.getBoundingClientRect();
  const bandRect = band.getBoundingClientRect();
  const cy = bandRect.top - pinRect.top + bandRect.height / 2;

  /* the ring sits on the building, the card hangs out to its right */
  const isHero = hostEl === heroFloors;
  const localPointer = lastPointerX == null ? null : lastPointerX - pinRect.left;
  let edgeX = isHero
    ? hostRect.left - pinRect.left + hostRect.width * 0.95
    : (localPointer != null ? localPointer : hostRect.left - pinRect.left + hostRect.width * 0.62);
  const cardW = pop.querySelector('.floorpop__card').offsetWidth || 212;
  const lineW = pop.querySelector('.floorpop__line').offsetWidth || 42;
  const maxEdge = W - cardW - lineW - 9 - 26;
  edgeX = clamp(edgeX, 26, maxEdge);

  pop.style.left = `${edgeX}px`;
  pop.style.top = `${clamp(cy - 46, 80, pin.clientHeight - 140)}px`;
}

function hidePop() {
  active = null;
  pop.classList.remove('is-on');
  pop.hidden = true;
  [...heroBands, ...facadeBands].forEach(b => b.classList.remove('is-hot'));
}

function wireBand(b, host) {
  b.addEventListener('mouseenter', ev => { if (interactive(b)) showPop(b, host, ev); });
  b.addEventListener('mousemove', ev => { if (active === b) { lastPointerX = ev.clientX; placePop(b, host); } });
  b.addEventListener('focus', () => { if (interactive(b)) showPop(b, host); });
  b.addEventListener('mouseleave', hidePop);
  b.addEventListener('blur', hidePop);
  b.addEventListener('click', () => {
    const floor = Number(b.dataset.floor);
    hidePop();
    openResidence(floor);
  });
}

/* ---------------- scroll: the move ---------------- */
let progress = 0;

function interactive(band) {
  const isHero = heroFloors.contains(band);
  return isHero ? progress < 0.1 : progress > 0.58;
}

function paintStage() {
  const span = stage.offsetHeight - window.innerHeight;
  progress = span > 0 ? clamp(-stage.getBoundingClientRect().top / span, 0, 1) : 0;

  const push = easeOut(seg(progress, 0.08, 0.52));      /* the camera into the tower */
  const heroFade = 1 - seg(progress, 0.42, 0.52);
  const facIn = seg(progress, 0.46, 0.56);
  const veilOn = seg(progress, 0.44, 0.49) * (1 - seg(progress, 0.49, 0.56));
  const facSettle = 1 - 0.10 * (1 - easeOut(seg(progress, 0.46, 0.80)));

  /* the camera: scale the whole layer and drift it until the tower fills the frame */
  const sEnd = Math.max(1, (pin.clientWidth / towerSpan.w) * 1.06);
  const s = 1 + (sEnd - 1) * push;
  const tx2 = -push * (towerCentre.x - pin.clientWidth / 2) * sEnd;
  const ty2 = -push * (towerCentre.y - pin.clientHeight / 2) * sEnd;
  heroLay.style.transform = `translate3d(${tx2.toFixed(2)}px,${ty2.toFixed(2)}px,0) scale(${s.toFixed(4)})`;
  heroLay.style.opacity = heroFade.toFixed(3);
  heroLay.style.pointerEvents = heroFade > 0.6 ? 'auto' : 'none';
  facImg.style.transform = `scale(${facSettle.toFixed(4)})`;
  facLay.style.opacity = facIn.toFixed(3);
  facLay.style.pointerEvents = facIn > 0.5 ? 'auto' : 'none';
  if (veil) veil.style.opacity = (veilOn * 0.55).toFixed(3);

  if (hint) hint.style.opacity = (1 - seg(progress, 0.02, 0.12)).toFixed(3);
  if (active) hidePop();
}

window.addEventListener('scroll', paintStage, { passive: true });
window.addEventListener('resize', () => { layoutFloors(); paintStage(); });

/* ---------------- residence / plan ---------------- */
let currentFloor = 23;

function setResidence(n) {
  const res = residenceFor(n);
  currentFloor = n;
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
  $('#roomEyebrow').textContent = `FLOOR ${n} · ${res.name.toUpperCase()}`;
}

function openResidence(n) {
  setResidence(n);
  $('#residence').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

$('#backToTower').addEventListener('click', () => {
  $('#home').scrollIntoView({ behavior: 'smooth', block: 'start' });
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

/* ---------------- plan stage: click through to the rooms ---------------- */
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
}

$$('#roomTabs button').forEach(b => b.addEventListener('click', () => setRoom(b.dataset.room)));
$$('#roomLinks button').forEach(b => b.addEventListener('click', () => {
  setRoom(b.dataset.room);
  $('#rooms').scrollIntoView({ behavior: 'smooth', block: 'start' });
}));

/* ---------------- misc ---------------- */
$$('.js-tour').forEach(b => b.addEventListener('click', () => {
  $('#residence').scrollIntoView({ behavior: 'smooth', block: 'start' });
}));

const header = $('#siteHeader');
const onScroll = () => header.classList.toggle('is-stuck', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* reveal on the sections below the fold */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
}, { threshold: 0.16 });
$$('.plan__panel, .plan__img, .rooms__bar').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(18px)';
  el.style.transition = 'opacity 1s var(--ease),transform 1s var(--ease)';
  io.observe(el);
});
const styleReveal = document.createElement('style');
styleReveal.textContent = '.is-in{opacity:1 !important;transform:none !important}';
document.head.appendChild(styleReveal);

/* on touch there is nothing to hover: the hint says tap */
if (hint && window.matchMedia('(hover: none)').matches) {
  hint.innerHTML = '<span class="hint__dot" aria-hidden="true"></span>TAP A FLOOR TO EXPLORE';
}

/* ---------------- boot ---------------- */
buildBands();
setResidence(23);
if (heroImg.complete) { layoutFloors(); } else { heroImg.addEventListener('load', layoutFloors); }
if (facImg.complete) { layoutFloors(); } else { facImg.addEventListener('load', layoutFloors); }
layoutFloors();
paintStage();
