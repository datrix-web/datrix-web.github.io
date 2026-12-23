/* ─────────────────────────────────────────────────────────────
   Dunes Estate — the street, as a photographic walk.
   A run of stills down one street. Scroll moves the camera between
   them: each step cross-fades into the next with a short push, so the
   walk reads as continuous forward motion. Villa numbers are anchored
   to their house in every frame.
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

/* villa number → { frame: [x%, y%] } for the house it belongs to */
const ANCHORS = {
  '28': { 0: [7.5, 43], 1: [4, 46], 2: [1, 48], 3: [-1.5, 50], 7: [8, 44], 10: [10, 45], 13: [6, 42], 15: [4, 44] },
  '25': { 0: [71, 34], 1: [75, 36], 2: [79, 38], 3: [83, 40], 7: [78, 33], 10: [80, 33], 13: [82, 33], 15: [85, 34] },
  '30': { 0: [40, 41], 1: [37, 43], 2: [34, 45], 3: [31, 47], 7: [44, 40], 10: [40, 41], 13: [36, 41] },
  '27': { 15: [50, 30], 16: [50, 27] },
};

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// warm the remaining frames once the first ones are up
export function warmWalk(){ for (const f of FRAMES) { const i = new Image(); i.src = f; } }

export function createWalk(host, { onFrame } = {}) {
  host.querySelectorAll('.walk__layer').forEach(n => n.remove());
  const A = document.createElement('div');
  const B = document.createElement('div');
  A.className = B.className = 'walk__layer';
  host.append(A, B);

  const loaded = new Set();
  function paint(layer, i) {
    const src = FRAMES[i];
    if (!src) return;
    if (layer.dataset.src !== src) {
      layer.dataset.src = src;
      layer.style.backgroundImage = `url("${src}")`;
      if (!loaded.has(src)) {
        loaded.add(src);
        new Image().src = src;
      }
    }
  }

  let travel = 0;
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
    return {
      x: a[0] + (b[0] - a[0]) * w,
      y: a[1] + (b[1] - a[1]) * w,
      opacity: edge,
    };
  }

  function render() {
    const N = FRAMES.length;
    const pos = clamp(travel, 0, 1) * (N - 1);
    const i = Math.min(N - 2, Math.floor(pos));
    let w = clamp(pos - i, 0, 1);
    // the last step is the arrival: dissolve quickly into the approach, then
    // keep pushing in so the camera never freezes on the card
    const arrival = (i === N - 2);
    if (arrival) w = clamp(w / .42, 0, 1);
    paint(A, i); paint(B, i + 1);
    // A pushes in as it dissolves out, B arrives at its resting size
    A.style.transform = `scale(${(1 + .055 * w).toFixed(4)})`;
    const push = arrival && w >= 1 ? .055 + .06 * clamp((pos - (N - 1 - .58)) / .58, 0, 1) : .055 * w;
    B.style.transform = `scale(${(1 + push).toFixed(4)})`;
    A.style.opacity = 1;
    B.style.opacity = w.toFixed(3);

    if (onFrame) {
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
    setTravel,
    setScale,
    getTravel: () => travel,
    render,
  };
}
