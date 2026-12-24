import { createWorld } from './world.js';

const $ = s => document.querySelector(s);
const app = $('#app');
const canvas = $('#world');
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
const ask = $('#ask');
const aerialImg = $('#aerialImg');

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* ── the rooms, in walking order ─────────────────────────────── */
const ROOMS = [
  { img: 'img/living.jpg', floor: 'VILLA 27 · GROUND FLOOR', name: 'Living room', next: 'View the dining room' },
  { img: 'img/dining.jpg', floor: 'VILLA 27 · GROUND FLOOR', name: 'Dining room', next: 'View the kitchen' },
  { img: 'img/kitchen.jpg', floor: 'VILLA 27 · GROUND FLOOR', name: 'Kitchen', next: 'View outside' },
  { img: 'img/pool.jpg', floor: 'VILLA 27 · GARDEN', name: 'Pool area', next: 'View the villa details' },
];

/* where the street sits on the camera spline */
const T_STREET = 0.17, T_STREET_END = 0.74;

let world = null;
let stage = 'aerial';
let travel = 0, targetTravel = 0;
let busy = false;
let roomIndex = 0;

/* ── villa number pills, anchored in the 3D scene ────────────── */
let pillEls = {};
function buildPills(ids) {
  pillsBox.innerHTML = '';
  pillEls = {};
  for (const id of ids) {
    const el = document.createElement('div');
    el.className = 'pill' + (id === '27' ? ' pill--hero' : '');
    el.innerHTML = id === '27'
      ? `<i class="dot"></i><b>No. ${id}</b><span class="muted">On request</span>`
      : `<b>No. ${id}</b>`;
    el.style.opacity = 0;
    pillsBox.appendChild(el);
    pillEls[id] = el;
  }
}
buildPills(['30', '25', '28', '27']);

/* ── boot the 3D world ───────────────────────────────────────── */
const qp = new URLSearchParams(location.search).get('q');
const smallScreen = qp === 'low' || (qp !== 'high' && (matchMedia('(max-width: 820px)').matches || (navigator.deviceMemory || 8) <= 2));
world = createWorld(canvas, { quality: smallScreen ? 'low' : 'auto' });
world.setProgressNow(0);

/* ── the aerial → street descent ─────────────────────────────── */
function flyDown() {
  if (stage !== 'aerial' || busy) return;
  busy = true;
  stage = 'dive';
  app.dataset.stage = 'dive';
  stageAerial.style.pointerEvents = 'none';
  cardAerial.style.opacity = '0';
  const t0 = performance.now(), DUR = 2100;
  (function step(now) {
    const p = clamp((now - t0) / DUR, 0, 1);
    world.setProgressNow(T_STREET * easeInOut(p));
    if (p < 1) requestAnimationFrame(step);
    else {
      stage = 'street';
      app.dataset.stage = 'street';
      stageAerial.hidden = true;
      stageStreet.hidden = false;
      busy = false;
    }
  })(t0);
}
$('#btnFly').addEventListener('click', flyDown);
$('#pin').addEventListener('click', flyDown);

/* ── scroll down the street ──────────────────────────────────── */
function onWheel(e) {
  if (stage !== 'street' || busy) return;
  e.preventDefault();
  targetTravel = clamp(targetTravel + e.deltaY * 0.00085, 0, 1);
}
let touchY = 0, touching = false;
function onTouchStart(e) { if (stage !== 'street') return; touching = true; touchY = e.touches[0].clientY; }
function onTouchMove(e) {
  if (!touching || stage !== 'street' || busy) return;
  const y = e.touches[0].clientY;
  targetTravel = clamp(targetTravel + (touchY - y) * 0.0022, 0, 1);
  touchY = y;
}
addEventListener('wheel', onWheel, { passive: false });
addEventListener('touchstart', onTouchStart, { passive: true });
addEventListener('touchmove', onTouchMove, { passive: true });
addEventListener('touchend', () => { touching = false; }, { passive: true });
addEventListener('keydown', e => {
  if (stage !== 'street' || busy) return;
  if (e.key === 'ArrowDown' || e.key === 'PageDown') targetTravel = clamp(targetTravel + .06, 0, 1);
  if (e.key === 'ArrowUp' || e.key === 'PageUp') targetTravel = clamp(targetTravel - .06, 0, 1);
});

/* ── one frame loop: the camera and the pills ────────────────── */
(function loop() {
  travel += (targetTravel - travel) * 0.09;
  if (stage === 'street') {
    world.setProgress(T_STREET + travel * (T_STREET_END - T_STREET));
    for (const id of Object.keys(pillEls)) {
      const p = world.project(id);
      const el = pillEls[id];
      if (!p) { el.style.opacity = 0; continue; }
      const near = clamp(1 - Math.max(0, p.z - 0.90) * 2.4, 0, 1);
      const vis = id === '27' ? (travel > .60 ? 1 : 0) : clamp((travel - .04) * 3, 0, 1);
      el.style.opacity = (near * vis).toFixed(3);
      el.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%)`;
    }
    cardVilla.hidden = travel < .72 || NOCARD;
    scrollHint.classList.toggle('gone', travel > .06);
  } else {
    scrollHint.classList.add('gone');   // the hint belongs to the street only
  }
  requestAnimationFrame(loop);
})();

/* ── enter the villa: the camera carries through the doorway ──── */
function enterVilla() {
  if (stage !== 'street' || busy) return;
  busy = true;
  stage = 'enter';
  app.dataset.stage = 'enter';
  stageStreet.style.pointerEvents = 'none';
  cardVilla.style.opacity = '0';
  cardVilla.hidden = true;
  scrollHint.classList.add('gone');
  const from = T_STREET + travel * (T_STREET_END - T_STREET);
  const t0 = performance.now(), DUR = 2400;
  (function step(now) {
    const p = clamp((now - t0) / DUR, 0, 1);
    world.setProgressNow(from + (1 - from) * easeInOut(p));
    if (p < 1) requestAnimationFrame(step);
    else { openRoom(0); }
  })(t0);
}
$('#btnEnter').addEventListener('click', enterVilla);

/* ── stage 3 : the rooms ─────────────────────────────────────── */
function openRoom(i) {
  roomIndex = i;
  const r = ROOMS[i];
  stage = 'room';
  busy = false;
  app.dataset.stage = 'room';
  stageStreet.hidden = true;
  stageRoom.hidden = false;
  roomName.textContent = r.name;
  roomFloor.textContent = r.floor;
  roomNextLabel.textContent = r.next;
  roomImg.classList.remove('in');
  roomImg.style.backgroundImage = `url("${r.img}")`;
  roomImg.style.opacity = 0;
  roomImg.style.filter = 'blur(14px)';
  requestAnimationFrame(() => {
    roomImg.style.transition = 'opacity .62s ease, filter .62s ease';
    roomImg.style.opacity = 1;
    roomImg.style.filter = 'blur(0px)';
    setTimeout(() => { roomImg.style.transition = ''; roomImg.classList.add('in'); }, 640);
  });
}
function nextRoom() {
  if (stage !== 'room') return;
  if (roomIndex >= ROOMS.length - 1) { openAsk(); return; }
  roomImg.style.transition = 'opacity .34s ease, filter .34s ease';
  roomImg.style.opacity = 0;
  roomImg.style.filter = 'blur(16px)';
  setTimeout(() => openRoom(roomIndex + 1), 300);
}
roomNext.addEventListener('click', nextRoom);

/* ── the reel's closing step: "Is this your home?" ───────────── */
function openAsk() {
  stage = 'ask';
  app.dataset.stage = 'ask';
  stageRoom.hidden = true;
  ask.hidden = false;
  // put the camera back outside the villa, so the card sits over the house
  world.setProgressNow(0.86);
  requestAnimationFrame(() => ask.classList.add('on'));
}
$('#askYes').addEventListener('click', () => { ask.classList.remove('on'); setTimeout(openModal, 260); });
$('#askNo').addEventListener('click', () => { ask.classList.remove('on'); setTimeout(restart, 260); });

/* ── stage 4 : the close ─────────────────────────────────────── */
function openModal() {
  stage = 'modal';
  app.dataset.stage = 'modal';
  modal.hidden = false;
  requestAnimationFrame(() => modal.classList.add('on'));
}
function restart() {
  modal.classList.remove('on');
  ask.classList.remove('on');
  setTimeout(() => {
    modal.hidden = true;
    ask.hidden = true;
    stageRoom.hidden = true;
    stageStreet.hidden = true;
    stageAerial.hidden = false;
    stageAerial.style.pointerEvents = '';
    cardAerial.style.opacity = '';
    cardVilla.style.opacity = '';
    cardVilla.hidden = true;
    travel = targetTravel = 0;
    roomIndex = 0;
    busy = false;
    stage = 'aerial';
    app.dataset.stage = 'aerial';
    world.setProgressNow(0);
  }, 420);
}
$('#btnAgain').addEventListener('click', restart);
$('#btnBook').addEventListener('click', () => {
  const b = $('#btnBook');
  b.querySelector('span').textContent = 'Viewing request sent';
  b.style.background = 'linear-gradient(96deg,#2f7d46,#3f9b58)';
  b.style.boxShadow = '0 12px 26px rgba(30,110,60,.3)';
});

/* ── dev hooks for screenshots (?stage=street&t=.9) ──────────── */
const NOCARD = new URLSearchParams(location.search).has('nocard');
(function applyDevState() {
  const q = new URLSearchParams(location.search);
  const s = q.get('stage');
  if (!s) return;
  if (s === 'street' || s === 'room' || s === 'modal' || s === 'enter' || s === 'ask') {
    stageAerial.hidden = true;
    stage = 'street';
    app.dataset.stage = 'street';
    stageStreet.hidden = false;
    travel = targetTravel = clamp(parseFloat(q.get('t') || '.9'), 0, 1);
    world.setProgressNow(T_STREET + travel * (T_STREET_END - T_STREET));
  }
  if (s === 'enter') { world.setProgressNow(clamp(parseFloat(q.get('p') || '.55'), 0, 1)); stage = 'enter'; app.dataset.stage = 'enter'; }
  if (s === 'room') openRoom(parseInt(q.get('r') || '0', 10));
  if (s === 'modal') { openRoom(3); setTimeout(openModal, 200); }
  if (s === 'ask') { openRoom(3); setTimeout(openAsk, 200); }
})();
