import { createStreet } from './street.js';

const $ = s => document.querySelector(s);
const app = $('#app');
const canvas = $('#scene');

const stageAerial = $('#stageAerial');
const stageStreet = $('#stageStreet');
const stageRoom = $('#stageRoom');
const cardAerial = $('#cardAerial');
const cardVilla = $('#cardVilla');
const scrollHint = $('#scrollHint');
const pillsBox = $('#pills');
const roomImg = $('#roomImg');
const roomName = $('#roomName');
const roomFloor = $('#roomFloor');
const roomNext = $('#roomNext');
const roomNextLabel = $('#roomNextLabel');
const modal = $('#modal');

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* ── the rooms, in walking order ─────────────────────────────── */
const ROOMS = [
  { img: 'img/living.jpg', floor: 'VILLA 27 · GROUND FLOOR', name: 'Living room', next: 'View the dining room' },
  { img: 'img/dining.jpg', floor: 'VILLA 27 · GROUND FLOOR', name: 'Dining room', next: 'View the kitchen' },
  { img: 'img/kitchen.jpg', floor: 'VILLA 27 · GROUND FLOOR', name: 'Kitchen', next: 'View outside' },
  { img: 'img/pool.jpg', floor: 'VILLA 27 · GARDEN', name: 'Pool area', next: 'View the villa details' },
];

let street = null;
let stage = 'aerial';
let travel = 0;          // 0..1 down the street
let targetTravel = 0;
let entering = false;
let roomIndex = 0;

/* ── pills ───────────────────────────────────────────────────── */
let pillEls = [];
function buildPills(villas) {
  pillsBox.innerHTML = '';
  pillEls = villas.map(v => {
    const el = document.createElement('div');
    el.className = 'pill' + (v.target ? ' pill--hero' : '');
    el.innerHTML = v.target
      ? `<i class="dot"></i><b>No. ${v.num}</b><span class="muted">On request</span>`
      : `<b>No. ${v.num}</b>`;
    pillsBox.appendChild(el);
    return el;
  });
}

/* ── the street's villa dots ─────────────────────────────────── */
(function dots() {
  const box = $('#aerialDots');
  if (!box) return;
  for (let i = 0; i < 10; i++) {
    const d = document.createElement('i');
    if (i < 4) d.className = 'on';
    box.appendChild(d);
  }
})();

/* ── boot ────────────────────────────────────────────────────── */
function preload() {
  return Promise.all(['img/aerial.jpg', 'img/villa.jpg'].map(src => new Promise(res => {
    const i = new Image(); i.onload = i.onerror = res; i.src = src;
  })));
}

preload().then(() => {
  street = createStreet(canvas, {
    onFrame(pills, villas) {
      if (stage !== 'street') return;
      if (!pillEls.length) buildPills(villas);
      pills.forEach((p, i) => {
        const el = pillEls[i];
        if (!el) return;
        if (!p.visible || i === 6 && targetTravel < .62) { el.style.opacity = 0; return; }
        const near = 1 - clamp((p.d - 8) / 34, 0, 1);
        el.style.opacity = (0.25 + near * 0.75).toFixed(3);
        el.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%) scale(${p.s.toFixed(3)})`;
        el.style.zIndex = String(1000 - Math.round(p.d));
      });
      // villa card + scroll hint react to the walk
      const close = targetTravel > 0.72;
      cardVilla.hidden = !close;
      scrollHint.classList.toggle('gone', targetTravel > 0.35);
    }
  });
  applyDevState();
});

/* ── scroll / touch ──────────────────────────────────────────── */
function onWheel(e) {
  if (stage !== 'street' || entering) return;
  e.preventDefault();
  targetTravel = clamp(targetTravel + e.deltaY * 0.00085, 0, 1);
}
let touchY = 0, touching = false;
function onTouchStart(e) { if (stage !== 'street') return; touching = true; touchY = e.touches[0].clientY; }
function onTouchMove(e) {
  if (!touching || stage !== 'street' || entering) return;
  const y = e.touches[0].clientY;
  targetTravel = clamp(targetTravel + (touchY - y) * 0.0022, 0, 1);
  touchY = y;
}
function onTouchEnd() { touching = false; }
addEventListener('wheel', onWheel, { passive: false });
addEventListener('touchstart', onTouchStart, { passive: true });
addEventListener('touchmove', onTouchMove, { passive: true });
addEventListener('touchend', onTouchEnd, { passive: true });
addEventListener('keydown', e => {
  if (stage !== 'street' || entering) return;
  if (e.key === 'ArrowDown' || e.key === 'PageDown') targetTravel = clamp(targetTravel + .06, 0, 1);
  if (e.key === 'ArrowUp' || e.key === 'PageUp') targetTravel = clamp(targetTravel - .06, 0, 1);
});

/* smooth the walk */
(function walk() {
  travel += (targetTravel - travel) * 0.085;
  if (stage === 'street' && street) street.setTravel(travel);
  requestAnimationFrame(walk);
})();

/* ── stage 1 → 2 : the fly down ──────────────────────────────── */
function flyDown() {
  if (stage !== 'aerial') return;
  stage = 'dive';
  app.dataset.stage = 'dive';
  stageAerial.style.pointerEvents = 'none';
  const img = $('#aerialImg');
  const t0 = performance.now();
  const DUR = 1750;
  street.setDive(0);
  (function step(now) {
    const p = clamp((now - t0) / DUR, 0, 1);
    const e = easeInOut(p);
    street.setDive(p);
    // the photograph blows up and blurs away while the world comes up
    const s = 1.04 + e * 2.9;
    img.style.animation = 'none';
    img.style.transform = `scale(${s})`;
    img.style.filter = `blur(${(e * 18).toFixed(2)}px)`;
    img.style.opacity = String(clamp(1 - (p - .28) / .5, 0, 1));
    canvas.style.filter = `blur(${(16 * (1 - e)).toFixed(2)}px)`;
    if (p < 1) requestAnimationFrame(step);
    else {
      canvas.style.filter = 'none';
      stageAerial.hidden = true;
      stage = 'street';
      app.dataset.stage = 'street';
      stageStreet.hidden = false;
      targetTravel = 0.02;
    }
  })(t0);
}
$('#btnFly').addEventListener('click', flyDown);
$('#pin').addEventListener('click', flyDown);

/* ── stage 2 → 3 : walking in ────────────────────────────────── */
function enterVilla() {
  if (stage !== 'street' || entering) return;
  entering = true;
  app.dataset.stage = 'enter';
  stageStreet.style.pointerEvents = 'none';
  const t0 = performance.now();
  const DUR = 2100;
  (function step(now) {
    const p = clamp((now - t0) / DUR, 0, 1);
    street.setEnter(p);
    canvas.style.filter = `blur(${(p > .55 ? (p - .55) * 26 : 0).toFixed(2)}px)`;
    if (p < 1) requestAnimationFrame(step);
    else openRoom(0);
  })(t0);
}
$('#btnEnter').addEventListener('click', enterVilla);

/* ── stage 3 : the rooms ─────────────────────────────────────── */
function openRoom(i, instant = false) {
  roomIndex = i;
  const r = ROOMS[i];
  stage = 'room';
  app.dataset.stage = 'room';
  canvas.style.filter = 'none';
  stageStreet.hidden = true;
  stageRoom.hidden = false;
  roomName.textContent = r.name;
  roomFloor.textContent = r.floor;
  roomNextLabel.textContent = r.next;
  roomImg.classList.remove('in');
  roomImg.style.backgroundImage = `url("${r.img}")`;
  roomImg.style.opacity = 0;
  roomImg.style.filter = 'blur(14px)';
  // fade the new frame in, then let the slow push run
  requestAnimationFrame(() => {
    roomImg.style.transition = 'opacity .62s ease, filter .62s ease';
    roomImg.style.opacity = 1;
    roomImg.style.filter = 'blur(0px)';
    setTimeout(() => {
      roomImg.style.transition = '';
      roomImg.classList.add('in');
    }, 640);
  });
}
function nextRoom() {
  if (stage !== 'room') return;
  if (roomIndex >= ROOMS.length - 1) { openModal(); return; }
  const nextIdx = roomIndex + 1;
  // blur the current frame out, then swap
  roomImg.style.transition = 'opacity .34s ease, filter .34s ease';
  roomImg.style.opacity = 0;
  roomImg.style.filter = 'blur(16px)';
  setTimeout(() => openRoom(nextIdx), 300);
}
roomNext.addEventListener('click', nextRoom);

/* ── stage 4 : the close ─────────────────────────────────────── */
function openModal() {
  modal.hidden = false;
  requestAnimationFrame(() => modal.classList.add('on'));
}
function restart() {
  modal.classList.remove('on');
  setTimeout(() => { modal.hidden = true; }, 420);
  stageRoom.hidden = true;
  stageAerial.hidden = false;
  stageAerial.style.pointerEvents = '';
  const img = $('#aerialImg');
  img.style.cssText = '';
  travel = targetTravel = 0;
  entering = false;
  roomIndex = 0;
  cardVilla.hidden = true;
  scrollHint.classList.remove('gone');
  stage = 'aerial';
  app.dataset.stage = 'aerial';
  street.setTravel(0);
  street.cam.mode = 'street';
}
$('#btnAgain').addEventListener('click', restart);
$('#btnBook').addEventListener('click', () => {
  const b = $('#btnBook');
  b.querySelector('span').textContent = 'Viewing request sent';
  b.style.background = 'linear-gradient(96deg,#2f7d46,#3f9b58)';
  b.style.boxShadow = '0 12px 26px rgba(30,110,60,.3)';
});

/* ── dev hooks for screenshots (?stage=street&t=.9) ──────────── */
function applyDevState() {
  const q = new URLSearchParams(location.search);
  const s = q.get('stage');
  if (!s) return;
  if (s === 'street' || s === 'room' || s === 'modal' || s === 'enter') {
    stageAerial.hidden = true;
    stage = 'street';
    app.dataset.stage = 'street';
    stageStreet.hidden = false;
    targetTravel = travel = clamp(parseFloat(q.get('t') || '.9'), 0, 1);
    street.setTravel(travel);
  }
  if (s === 'room') openRoom(parseInt(q.get('r') || '0', 10), true);
  if (s === 'modal') { openRoom(3, true); setTimeout(openModal, 200); }
  if (s === 'enter') { street.setEnter(clamp(parseFloat(q.get('p') || '.7'), 0, 1)); app.dataset.stage = 'enter'; }
}
