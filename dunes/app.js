import { createWalk, warmWalk, FRAMES } from './walk.js';

const $ = s => document.querySelector(s);
const app = $('#app');
const walkEl = $('#walk');
const doorEl = $('#walkDoor');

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
const easeOut = t => 1 - Math.pow(1 - t, 3);

/* ── the rooms, in walking order ─────────────────────────────── */
const ROOMS = [
  { img: 'img/living.jpg', floor: 'VILLA 27 · GROUND FLOOR', name: 'Living room', next: 'View the dining room' },
  { img: 'img/dining.jpg', floor: 'VILLA 27 · GROUND FLOOR', name: 'Dining room', next: 'View the kitchen' },
  { img: 'img/kitchen.jpg', floor: 'VILLA 27 · GROUND FLOOR', name: 'Kitchen', next: 'View outside' },
  { img: 'img/pool.jpg', floor: 'VILLA 27 · GARDEN', name: 'Pool area', next: 'View the villa details' },
];

let walk = null;
let stage = 'aerial';
let travel = 0;          // 0..1 down the street
let targetTravel = 0;
let entering = false;
let roomIndex = 0;

/* ── the street's villa numbers ──────────────────────────────── */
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

/* ── boot ────────────────────────────────────────────────────── */
function preload(list) {
  return Promise.all(list.map(src => new Promise(res => {
    const i = new Image(); i.onload = i.onerror = res; i.src = src;
  })));
}

preload(['img/aerial.jpg', 'img/villa.jpg', FRAMES[0], FRAMES[1], FRAMES[2], FRAMES[FRAMES.length - 2], FRAMES[FRAMES.length - 1]]).then(() => {
  walk = createWalk(walkEl, {
    onFrame(items, pos) {
      if (stage !== 'street') return;
      if (!Object.keys(pillEls).length) buildPills(['30', '25', '28', '27']);
      for (const id of Object.keys(pillEls)) {
        const it = items.find(i => i.id === id);
        const el = pillEls[id];
        if (!it) { el.style.opacity = 0; continue; }
        el.style.opacity = it.opacity.toFixed(3);
        el.style.transform = `translate(${it.x}vw,${it.y}vh) translate(-50%,-50%)`;
      }
      cardVilla.hidden = pos < (FRAMES.length - 1) - .55;
      scrollHint.classList.toggle('gone', pos > 2.2);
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
(function loop() {
  travel += (targetTravel - travel) * 0.09;
  if (stage === 'street' && walk) walk.setTravel(travel);
  requestAnimationFrame(loop);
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
  targetTravel = 0.02;
  walkEl.style.opacity = 0;
  walkEl.style.transform = 'scale(1.14)';
  (function step(now) {
    const p = clamp((now - t0) / DUR, 0, 1);
    const e = easeInOut(p);
    // the photograph blows up and blurs away while the street comes up
    const s = 1.04 + e * 2.9;
    img.style.animation = 'none';
    img.style.transform = `scale(${s})`;
    img.style.filter = `blur(${(e * 18).toFixed(2)}px)`;
    img.style.opacity = String(clamp(1 - (p - .28) / .5, 0, 1));
    walkEl.style.opacity = String(clamp((p - .18) / .62, 0, 1));
    walkEl.style.transform = `scale(${(1.14 - .14 * easeOut(p)).toFixed(4)})`;
    walkEl.style.filter = `blur(${(9 * (1 - e)).toFixed(2)}px)`;
    if (p < 1) requestAnimationFrame(step);
    else {
      walkEl.style.filter = 'none';
      walkEl.style.transform = 'none';
      stageAerial.hidden = true;
      stage = 'street';
      app.dataset.stage = 'street';
      stageStreet.hidden = false;
    }
  })(t0);
}
$('#btnFly').addEventListener('click', flyDown);
$('#pin').addEventListener('click', flyDown);

/* ── stage 2 → 3 : walking in ────────────────────────────────── */
function applyEnter(p) {
  const fade = String(clamp(1 - p / .35, 0, 1));
  cardVilla.style.opacity = fade;
  cardVilla.style.transform = `translateY(${(-14 * (1 - parseFloat(fade))).toFixed(1)}px)`;
  pillsBox.style.opacity = fade;
  if (p < .62) {
    // push off the approach; the doorway close-up only starts once we are moving
    const k = p / .62;
    walkEl.style.opacity = '1';
    walkEl.style.transform = `scale(${(1 + .5 * easeOut(k)).toFixed(4)})`;
    doorEl.style.opacity = String(clamp((k - .55) / .45, 0, 1));
    doorEl.style.transform = 'scale(1)';
    doorEl.style.filter = 'none';
  } else {
    // then carry the push through the door itself
    const k = (p - .62) / .38;
    walkEl.style.opacity = '0';
    doorEl.style.opacity = '1';
    doorEl.style.transform = `scale(${(1 + .95 * easeInOut(k)).toFixed(4)})`;
    doorEl.style.filter = `blur(${(k * 16).toFixed(2)}px)`;
  }
}

function resetEnter() {
  doorEl.style.filter = 'none';
  doorEl.style.opacity = 0;
  doorEl.style.transform = 'none';
  walkEl.style.filter = 'none';
  walkEl.style.transform = 'none';
  walkEl.style.opacity = 1;
  walkEl.style.transformOrigin = '50% 50%';
  cardVilla.style.opacity = '';
  cardVilla.style.transform = '';
  pillsBox.style.opacity = '';
}

function enterVilla() {
  if (stage !== 'street' || entering) return;
  entering = true;
  app.dataset.stage = 'enter';
  stageStreet.style.pointerEvents = 'none';
  const t0 = performance.now();
  const DUR = 2200;
  walkEl.style.transformOrigin = '50% 56%';
  (function step(now) {
    const p = clamp((now - t0) / DUR, 0, 1);
    applyEnter(p);
    if (p < 1) requestAnimationFrame(step);
    else { resetEnter(); openRoom(0); }
  })(t0);
}

$('#btnEnter').addEventListener('click', enterVilla);
{ const q = new URLSearchParams(location.search);
  if (q.has('enterP')) { walkEl.style.transformOrigin = '50% 56%'; applyEnter(clamp(parseFloat(q.get('enterP')) || 0, 0, 1)); } }

/* ── stage 3 : the rooms ─────────────────────────────────────── */
function openRoom(i, instant = false) {
  roomIndex = i;
  const r = ROOMS[i];
  stage = 'room';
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
    setTimeout(() => {
      roomImg.style.transition = '';
      roomImg.classList.add('in');
    }, 640);
  });
}
function nextRoom() {
  if (stage !== 'room') return;
  if (roomIndex >= ROOMS.length - 1) { openModal(); return; }
  roomImg.style.transition = 'opacity .34s ease, filter .34s ease';
  roomImg.style.opacity = 0;
  roomImg.style.filter = 'blur(16px)';
  setTimeout(() => openRoom(roomIndex + 1), 300);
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
  walkEl.style.cssText = '';
  doorEl.style.opacity = 0;
  doorEl.style.transform = 'none';
  doorEl.style.filter = 'none';
  if (walk) walk.setTravel(0);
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
    walkEl.style.opacity = 1;
    walkEl.style.transform = 'none';
    walk.setTravel(travel);
    walk.render();
  }
  if (s === 'room') openRoom(parseInt(q.get('r') || '0', 10), true);
  if (s === 'modal') { openRoom(3, true); setTimeout(openModal, 200); }
  if (s === 'enter') {
    const p = clamp(parseFloat(q.get('p') || '.7'), 0, 1);
    walkEl.style.transformOrigin = '50% 62%';
    walkEl.style.transform = `scale(${(1 + 2.1 * p).toFixed(4)})`;
    app.dataset.stage = 'enter';
  }
}
