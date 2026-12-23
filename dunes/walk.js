/* ─────────────────────────────────────────────────────────────
   Dunes Estate — the street, as a camera move.
   One continuous dolly down the street. Each street frame is travelled
   forward through its own depth field, so near palms and walls sweep
   past faster than the houses down the road, and each dolly is chained
   into the next so the street is walked end to end. Scroll drives the
   playhead of the clip; the camera never stops and never dissolves.
   ───────────────────────────────────────────────────────────── */

export const FRAMES = [
  'img/walk/street_01.jpg',
  'img/walk/street_02.jpg',
  'img/walk/street_03.jpg',
  'img/walk/street_04.jpg',
  'img/walk/street_05.jpg',
  'img/walk/street_06.jpg',
  'img/walk/street_07.jpg',
  'img/walk/street_08.jpg',
  'img/walk/street_09.jpg',
  'img/walk/street_10.jpg',
  'img/walk/street_11.jpg',
  'img/walk/street_12.jpg',
  'img/walk/street_13.jpg',
  'img/walk/street_14.jpg',
  'img/walk/street_15.jpg',
  'img/walk/street_16.jpg',
  'img/walk/approach_01.jpg',
];

export const WALK_VIDEO = 'img/walk/street.mp4';

const ANCHORS = {
  '28': { 0: [7.5, 43], 1: [4, 46], 2: [1, 48], 3: [-1.5, 50], 7: [8, 44], 10: [10, 45], 13: [6, 42], 15: [4, 44] },
  '25': { 0: [71, 34], 1: [75, 36], 2: [79, 38], 3: [83, 40], 7: [78, 33], 10: [80, 33], 13: [82, 33], 15: [85, 34] },
  '30': { 0: [40, 41], 1: [37, 43], 2: [34, 45], 3: [31, 47], 7: [44, 40], 10: [40, 41], 13: [36, 41] },
  '27': { 15: [50, 30], 16: [50, 27] },
};

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function warmWalk(){
  const v = document.createElement('video');
  v.preload = 'auto'; v.src = WALK_VIDEO; v.muted = true;
}

export function createWalk(host, { onFrame } = {}) {
  host.querySelectorAll('.walk__layer, .walk__video').forEach(n => n.remove());

  const v = document.createElement('video');
  v.className = 'walk__video';
  v.src = WALK_VIDEO;
  v.preload = 'auto';
  v.muted = true;
  v.playsInline = true;
  v.poster = FRAMES[0];
  v.setAttribute('muted', '');
  v.setAttribute('playsinline', '');
  v.setAttribute('webkit-playsinline', '');
  v.setAttribute('disablepictureinpicture', '');
  host.append(v);

  let travel = 0, dur = 8.5, ready = false;

  function seek() {
    if (!ready) return;
    const t = clamp(travel, 0, 1) * Math.max(0, dur - 0.06);
    if (Math.abs(v.currentTime - t) > 0.004) {
      try { v.currentTime = t; } catch (e) {}
    }
  }

  const onMeta = () => { dur = v.duration || dur; ready = true; seek(); };
  v.addEventListener('loadedmetadata', onMeta);
  v.addEventListener('canplay', onMeta);
  if (v.readyState >= 1) onMeta();

  // some mobile browsers only allow seeking a clip that has been played once
  const unlock = () => {
    const p = v.play();
    if (p && p.then) p.then(() => { v.pause(); seek(); }).catch(() => {});
    else { try { v.pause(); } catch (e) {} }
    host.removeEventListener('touchstart', unlock);
    host.removeEventListener('pointerdown', unlock);
  };
  host.addEventListener('touchstart', unlock, { passive: true });
  host.addEventListener('pointerdown', unlock);

  function anchorsAt(id, pos) {
    const track = ANCHORS[id];
    const frames = Object.keys(track).map(Number).sort((a, b) => a - b);
    if (!frames.length) return null;
    if (pos < frames[0] - .6 || pos > frames[frames.length - 1] + .6) return null;
    let lo = frames[0], hi = frames[frames.length - 1];
    for (let i = 0; i < frames.length - 1; i++) {
      if (pos >= frames[i] && pos <= frames[i + 1]) { lo = frames[i]; hi = frames[i + 1]; break; }
    }
    const a = track[lo], b = track[hi];
    const w = hi === lo ? 0 : clamp((pos - lo) / (hi - lo), 0, 1);
    const edge = clamp(Math.min(pos - (frames[0] - .6), (frames[frames.length - 1] + .6) - pos), 0, 1);
    const cx = 50, cy = 50, push = 1 + .045 * ((pos % 1) || 1);
    const x = a[0] + (b[0] - a[0]) * w, y = a[1] + (b[1] - a[1]) * w;
    return {
      x: cx + (x - cx) * push,
      y: cy + (y - cy) * push,
      opacity: edge,
    };
  }

  function render() {
    seek();
    if (onFrame) {
      const pos = clamp(travel, 0, 1) * (FRAMES.length - 1);
      const out = [];
      for (const id of Object.keys(ANCHORS)) {
        const a = anchorsAt(id, pos);
        if (!a || a.opacity <= .01) continue;
        out.push({ id, x: a.x, y: a.y, opacity: a.opacity });
      }
      onFrame(out, pos);
    }
  }

  function setTravel(t) { travel = clamp(t, 0, 1); render(); }
  function setScale(s) { host.style.setProperty('--walk-scale', s); }
  setTravel(0);

  return {
    frames: FRAMES,
    video: v,
    setTravel,
    setScale,
    getTravel: () => travel,
    render,
  };
}
