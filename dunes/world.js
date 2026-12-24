/* ─────────────────────────────────────────────────────────────
   Dunes Estate — one continuous 3D world.
   Everything here is procedural geometry built at load time: no
   downloaded models, no photographic textures. The camera travels a
   single spline from high above the estate, down to the street, along
   it, and through the front door of Villa 27.
   ───────────────────────────────────────────────────────────── */
import * as THREE from './vendor/three.module.min.js';
import { RGBELoader } from './vendor/RGBELoader.js';
import { EffectComposer } from './vendor/addons/postprocessing/EffectComposer.js';
import { RenderPass } from './vendor/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './vendor/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from './vendor/addons/postprocessing/OutputPass.js';

/* ── small helpers ───────────────────────────────────────────── */
export function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

function box(w, h, d, x, y, z, tile = 1) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (tile) {
    // per-face planar UVs: one texture tile every `tile` metres
    const uv = g.attributes.uv;
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) {
      const [su, sv] = dims[f];
      for (let i = f * 4; i < f * 4 + 4; i++) {
        uv.setXY(i, uv.getX(i) * su / tile, uv.getY(i) * sv / tile);
      }
    }
    uv.needsUpdate = true;
  }
  g.translate(x, y, z);
  return g;
}

/* concatenate geometries that share an attribute set (position, normal, uv) */
function merge(list) {
  let vCount = 0, iCount = 0;
  for (const g of list) {
    vCount += g.attributes.position.count;
    iCount += g.index ? g.index.count : g.attributes.position.count;
  }
  const pos = new Float32Array(vCount * 3);
  const nor = new Float32Array(vCount * 3);
  const uv = new Float32Array(vCount * 2);
  const idx = new Uint32Array(iCount);
  let vo = 0, io = 0;
  for (const g of list) {
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
    pos.set(p.array, vo * 3);
    if (n) nor.set(n.array, vo * 3);
    if (u) uv.set(u.array, vo * 2);
    const gi = g.index ? g.index.array : null;
    if (gi) { for (let i = 0; i < gi.length; i++) idx[io + i] = gi[i] + vo; io += gi.length; }
    else { for (let i = 0; i < p.count; i++) idx[io + i] = i + vo; io += p.count; }
    vo += p.count;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}

/* palm frond card: a soft leaf silhouette drawn to a canvas, used as alpha */
function frondTexture() {
  const W = 512, H = 256;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.clearRect(0, 0, W, H);
  x.fillStyle = '#ffffff';
  x.strokeStyle = '#ffffff';
  x.lineCap = 'round';
  // rachis
  x.lineWidth = 9;
  x.beginPath(); x.moveTo(4, H / 2); x.quadraticCurveTo(W * 0.6, H / 2 - 6, W - 4, H / 2 + 8); x.stroke();
  // leaflets: wide overlapping blades, so the crown reads as a mass, not a comb
  for (let i = 0; i < 44; i++) {
    const t = i / 43;
    const px = 8 + t * (W - 22);
    const py = H / 2 + Math.sin(t * 3.1) * 4;
    const len = 34 + Math.sin(Math.PI * (0.10 + t * 0.90)) * 112;
    for (const dir of [-1, 1]) {
      const w0 = 13 - t * 5;                       // wide at the rachis, tapering out
      x.beginPath();
      x.moveTo(px - w0 * 0.55, py - dir * 3);
      x.quadraticCurveTo(px + len * 0.34, py + dir * len * 0.36, px + len * 0.80, py + dir * len);
      x.quadraticCurveTo(px + len * 0.46, py + dir * len * 0.52, px + w0 * 0.55, py + dir * 3);
      x.closePath();
      x.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

let skyDome = null;


/* key light bearing: low sun, offset from the camera, so shadows rake the street */
const SUNOFF = new THREE.Vector3(-0.50, 0.60, -0.62);

/* ── palette: warm golden hour ───────────────────────────────── */
const PAL = {
  render: 0xf2e4cf,
  stone:  0xe6d2b4,
  warm:   0xdcc09a,
  glass:  0x2b3742,
  trim:   0x4a3b2c,
  road:   0x585450,
  kerb:   0xe4ded2,
  walk:   0xc9c0b2,
  sand:   0xbfa980,
  lawn:   0x6f8a4a,
  hedge:  0x4c6338,
  trunk:  0x8a7355,
  frond:  0x5f7d3c,
};

function mat(color, rough = 0.9, metal = 0.0) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
}

/* ── PBR sets (CC0, Poly Haven) ──────────────────────────────── */
const TEXDIR = 'img/tex/';
let _loader = null;
function texLoader() { return _loader || (_loader = new THREE.TextureLoader()); }
function tex(name, srgb) {
  const t = texLoader().load(TEXDIR + name + '.jpg');
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function repeatTex(t, u, v) { const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(u, v); return c; }
function pbrTiled(name, { color = 0xffffff, u = 1, v = 1, tile = 4, w = 1, l = 1, normalScale = 1 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 1 });
  m.map = repeatTex(tex(name + '_diff', true), w / tile, l / tile);
  m.roughnessMap = repeatTex(tex(name + '_rough'), w / tile, l / tile);
  m.normalMap = repeatTex(tex(name + '_nor'), w / tile, l / tile);
  m.normalScale.set(normalScale, normalScale);
  return m;
}
function pbr(name, { color = 0xffffff, rough = 1, metal = 0, normalScale = 1, roughMul = 1 } = {}) {
  const m = new THREE.MeshStandardMaterial({
    color,
    map: tex(name + '_diff', true),
    roughnessMap: tex(name + '_rough'),
    normalMap: tex(name + '_nor'),
    roughness: rough, metalness: metal,
  });
  m.normalScale.set(normalScale, normalScale);
  if (roughMul !== 1) m.roughness = roughMul;
  return m;
}

/* roof tiles: staggered courses drawn to a canvas, one metre per tile */
function tileTexture(base = '#b3654a', dark = '#8d4a34') {
  const N = 128, c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d');
  const r = rng(4711);
  g.fillStyle = dark; g.fillRect(0, 0, N, N);
  const rows = 4, h = N / rows;
  for (let row = 0; row < rows; row++) {
    const off = (row % 2) * (N / 8);
    for (let i = -1; i < 4; i++) {
      const x = off + i * (N / 4);
      const sh = 0.86 + r() * 0.24;
      g.fillStyle = base;
      g.globalAlpha = sh;
      g.fillRect(x + 1.5, row * h + 1.5, N / 4 - 3, h - 3);
      g.globalAlpha = 1;
      // a soft highlight along the top of each tile and a shadow under it
      g.fillStyle = 'rgba(255,240,220,0.22)';
      g.fillRect(x + 1.5, row * h + 1.5, N / 4 - 3, 2);
      g.fillStyle = 'rgba(40,24,16,0.35)';
      g.fillRect(x + 1.5, row * h + h - 4, N / 4 - 3, 3);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/* clipped hedge foliage: leaf clumps over a dark green base */
function hedgeTexture() {
  const N = 128, c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d');
  g.fillStyle = '#2c3d20'; g.fillRect(0, 0, N, N);
  const r = rng(991);
  for (let i = 0; i < 900; i++) {
    const x = r() * N, y = r() * N, w = 2 + r() * 5, h = 1.2 + r() * 3.4, a = r() * 6.283;
    const l = 26 + r() * 30;
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = `hsl(${84 + r() * 26}, ${34 + r() * 28}%, ${l}%)`;
    g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, 6.283); g.fill();
    g.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/* ── the world ──────────────────────────────────────────────── */
let LOWPROF = false;
export function buildWorld(renderer) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xffefdb, 300, 1620);

  const groups = {
    render: [], render2: [], render3: [], door: [], roof2: [], stone: [], warm: [], trim: [], glass: [], lawn: [], hedge: [], walk: [], kerb: [], road: [], metal: [], wood: [], roof: [],
    interiorFloor: [], interiorWall: [], rug: [], sofa: [], cushion: [], art: [], cove: [], lamp: [], hallGlass: [], lit: [], litSoft: [], lampGlow: [], timber: [],
  };

  /* sky: a dome we control (the HDRI stays as the environment map for reflections) */
  {
    const skyGeo = new THREE.SphereGeometry(4200, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new THREE.Color(0x8fb8dd).convertSRGBToLinear() },
        hor: { value: new THREE.Color(0xfff1dc).convertSRGBToLinear() },
        sunDir: { value: SUNOFF.clone().normalize() },
        glareDir: { value: new THREE.Vector3(-0.80, 0.12, 0.30).normalize() },
      },
      vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        uniform vec3 top; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 glareDir; varying vec3 vD;
        void main(){
          vec3 d = normalize(vD);
          float h = clamp(d.y, 0.0, 1.0);
          vec3 c = mix(hor, top, smoothstep(0.02, 0.34, h));
          float s = max(dot(d, normalize(sunDir)), 0.0);
          c += vec3(1.0, 0.90, 0.76) * pow(s, 10.0) * 0.26;
          c += vec3(1.0, 0.92, 0.80) * pow(s, 60.0) * 0.95;
          c += vec3(1.0, 0.97, 0.90) * pow(s, 900.0) * 3.2;
          c += vec3(1.0, 0.94, 0.82) * smoothstep(0.10, -0.95, d.x) * smoothstep(0.62, -0.02, d.y) * 0.30;
          float g = max(dot(d, normalize(glareDir)), 0.0);
          c += vec3(1.0, 0.86, 0.68) * pow(g, 6.0) * 0.42;
          c += vec3(1.0, 0.90, 0.74) * pow(g, 40.0) * 1.15;
          c += vec3(1.0, 0.96, 0.88) * pow(g, 700.0) * 5.0;
          c = mix(c, hor, smoothstep(0.06, -0.12, d.y));
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const sky = new THREE.Mesh(skyGeo, skyMat);
    sky.frustumCulled = false;
    sky.renderOrder = -1;
    scene.add(sky);
    skyDome = sky;
  }


  /* sun glare at the end of the street: the haze that sits on the horizon */
  {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g2 = c.getContext('2d');
    const rg = g2.createRadialGradient(128, 128, 0, 128, 128, 128);
    rg.addColorStop(0, 'rgba(255,244,214,1)');
    rg.addColorStop(0.28, 'rgba(255,226,170,0.62)');
    rg.addColorStop(0.62, 'rgba(255,205,150,0.18)');
    rg.addColorStop(1, 'rgba(255,196,140,0)');
    g2.fillStyle = rg; g2.fillRect(0, 0, 256, 256);
    const gt = new THREE.CanvasTexture(c); gt.colorSpace = THREE.SRGBColorSpace;
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(280, 180),
      new THREE.MeshBasicMaterial({ map: gt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.62 }));
    glow.position.set(-150, 34, 210);
    scene.add(glow);
    // a second, wider wash further left, so the left of frame is blown out the
    // way the reel's low sun does it
    const glow2 = new THREE.Mesh(new THREE.PlaneGeometry(420, 260),
      new THREE.MeshBasicMaterial({ map: gt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.34 }));
    glow2.position.set(-290, 72, 420);
    scene.add(glow2);
  }

  /* sun: low and warm, so shadows rake a long way across the street */
  const sun = new THREE.DirectionalLight(0xffe4bd, 6.2);
  sun.position.copy(SUNOFF).multiplyScalar(420);
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xd8e4f0, 0xe8d6b6, 0.80));
  const bounce = new THREE.DirectionalLight(0xffdcb2, 0.85);
  bounce.position.set(140, 26, 30);
  scene.add(bounce);
  const fill = new THREE.DirectionalLight(0xe8e6e0, 0.18);
  fill.position.set(60, 26, -80);
  scene.add(fill);


  /* ── ground, road, kerbs, pavements ─────────────────────────── */
  const Z0 = -60, Z1 = 260;
  const groundGeo = new THREE.PlaneGeometry(2600, 2600);
  groundGeo.rotateX(-Math.PI / 2);
  const ground = new THREE.Mesh(groundGeo, pbrTiled('grassg', { color: 0x8d9c74, tile: 16, w: 2600, l: 2600 }));
  ground.receiveShadow = true;
  ground.position.set(0, -0.08, 400);
  scene.add(ground);

  const roadGeo = new THREE.PlaneGeometry(7.6, Z1 - Z0);
  roadGeo.rotateX(-Math.PI / 2);
  // dark tarmac base colour, so a texture that fails to decode still reads as
  // road instead of letting the grass ground show through
  const roadMat = pbrTiled('asphalt2', { color: 0x9d9d98, tile: 1.5, w: 7.6, l: Z1 - Z0, normalScale: 1.3 });
  roadMat.polygonOffset = true; roadMat.polygonOffsetFactor = -2; roadMat.polygonOffsetUnits = -2;
  const road = new THREE.Mesh(roadGeo, roadMat);
  road.receiveShadow = true;
  road.position.set(0, 0.012, (Z0 + Z1) / 2);
  scene.add(road);

  // painted road markings: a broken centre line and solid edge lines
  {
    const mp = [];
    for (let z = Z0 + 2; z < Z1; z += 7) mp.push(box(0.15, 0.012, 3.4, 0, 0.014, z));
    for (const s of [-1, 1]) mp.push(box(0.13, 0.012, Z1 - Z0 - 2, s * 3.52, 0.014, (Z0 + Z1) / 2));
    const marks = new THREE.Mesh(merge(mp), mat(0xe9e2cf, 0.9));
    marks.receiveShadow = true;
    scene.add(marks);
  }
  // wear: two darker tyre tracks down the carriageway, patches, a scuffed centre
  {
    const wearMat = new THREE.MeshBasicMaterial({ color: 0x5f5f5b, transparent: true, opacity: 0.30, depthWrite: false });
    const wp = [];
    for (const tx of [-1.62, 1.62]) {
      const g2 = new THREE.PlaneGeometry(0.95, Z1 - Z0);
      g2.rotateX(-Math.PI / 2);
      g2.translate(tx, 0.016, (Z0 + Z1) / 2);
      wp.push(g2);
    }
    const g3 = new THREE.PlaneGeometry(0.7, Z1 - Z0);
    g3.rotateX(-Math.PI / 2);
    g3.translate(0, 0.015, (Z0 + Z1) / 2);
    wp.push(g3);
    const wear = new THREE.Mesh(merge(wp), wearMat);
    wear.frustumCulled = false;
    scene.add(wear);
    // irregular patches of newer and older asphalt
    const pw = rng(8842);
    const patchGeo = [];
    for (let i = 0; i < 26; i++) {
      const pz = Z0 + pw() * (Z1 - Z0);
      const px = (pw() - 0.5) * 6.4;
      const a = pw() * Math.PI, sx = 0.7 + pw() * 2.6, sz = 0.5 + pw() * 2.2;
      const g4 = new THREE.PlaneGeometry(sx, sz);
      g4.rotateX(-Math.PI / 2);
      g4.rotateY(a);
      g4.translate(px, 0.017, pz);
      patchGeo.push(g4);
    }
    const patchMat = new THREE.MeshBasicMaterial({ color: 0x777772, transparent: true, opacity: 0.16, depthWrite: false });
    const patches = new THREE.Mesh(merge(patchGeo), patchMat);
    patches.frustumCulled = false;
    scene.add(patches);
  }
  for (const s of [-1, 1]) {
    const kp = [];
    const kw = rng(5511 + (s > 0 ? 7 : 0));
    for (let z = Z0; z < Z1; z += 6.5) {
      const jx = (kw() - 0.5) * 0.05;
      kp.push(box(0.32, 0.16, 6.5, s * 3.96 + jx, 0.08, z + 3.25));
    }
    const k = new THREE.Mesh(merge(kp), pbr('paving', { color: 0xe9e3d5, normalScale: 1.8 }));
    k.receiveShadow = true;
    scene.add(k);
    const p = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, Z1 - Z0), pbrTiled('stone', { color: 0xf4efe3, tile: 1.4, w: 2.3, l: Z1 - Z0 }));
    p.receiveShadow = true;
    p.position.set(s * 5.1, 0.07, (Z0 + Z1) / 2);
    scene.add(p);
  }
  return { scene, sun, groups, Z0, Z1 };
}

/* ── one villa: massing, glazing, parapet, boundary wall, planting ── */
function villa(g, side, zc, seed, opts = {}) {
  const r = rng(seed);
  const lotW = 26 + r() * 5;
  const front = 10.2 + r() * 1.4;          // house face, well back from the road
  const w = 16 + r() * 6;                   // width along the street
  const d = 10 + r() * 4;                   // depth
  const h1 = 3.7, h2 = 3.5;
  const top = h1 + h2;
  const x0 = side * front;
  const xc = side * (front + d / 2);

  // one white two-storey volume with a flat roof and a thin overhang: the
  // reel's massing is big, plain and white, not a busy beige cottage
  g.render.push(box(d, top, w, xc, top / 2, zc, 3.2));
  g.render.push(box(d + 0.6, 0.3, w + 0.6, xc, top + 0.15, zc, 3.2));
  // a set-back second volume on some plots, so the row is not twins
  if (r() > 0.5) {
    const w2 = w * (0.42 + r() * 0.18), d2 = d * 0.72;
    const x2 = side * (front + d * 0.52);
    g.render.push(box(d2, top * 0.9, w2, x2, top * 0.45, zc + (r() - 0.5) * w * 0.55, 3.2));
    g.render.push(box(d2 + 0.4, 0.26, w2 + 0.4, x2, top * 0.9 + 0.13, zc + (r() - 0.5) * w * 0.2, 3.2));
  }
  // ground floor: a deep, dark glazed bay recessed under the slab
  const gw = w * (0.56 + r() * 0.2);
  const gz = zc - w * 0.16;
  g.metal.push(box(1.0, 0.38, gw + 0.7, x0 - side * 0.5, h1 - 0.19, gz));            // dark soffit
  g.glass.push(box(0.14, h1 * 0.8, gw, x0 + side * 0.24, h1 * 0.44, gz));
  const nMul = Math.max(2, Math.round(gw / 3.0));
  for (let i = 0; i <= nMul; i++) g.metal.push(box(0.14, h1 * 0.82, 0.08, x0 + side * 0.16, h1 * 0.44, gz - gw / 2 + (gw / nMul) * i));
  // upper floor: one long horizontal dark glazing band with a sill and head
  const uw = w * (0.72 + r() * 0.2);
  const uz = zc + (r() - 0.5) * (w - uw) * 0.5;
  // a real recessed balcony: a dark reveal set proud of the face, the glazing
  // pushed back into it, white jambs either side, so the band reads as a deep
  // shaded loggia instead of a window stuck on a flat wall
  const RD = 0.62;
  g.metal.push(box(RD, 1.86, uw + 0.5, x0 - side * (RD / 2 + 0.02), h1 + 1.80, uz));   // dark reveal
  g.render.push(box(RD + 0.06, 1.86, 0.34, x0 - side * (RD / 2), h1 + 1.80, uz - uw / 2 - 0.42));
  g.render.push(box(RD + 0.06, 1.86, 0.34, x0 - side * (RD / 2), h1 + 1.80, uz + uw / 2 + 0.42));
  g.render.push(box(RD + 0.10, 0.16, uw + 1.2, x0 - side * (RD / 2), h1 + 2.80, uz));  // head
  g.render.push(box(RD + 0.16, 0.22, uw + 1.2, x0 - side * (RD / 2), h1 + 0.98, uz));  // balcony floor slab
  g.glass.push(box(0.2, 1.62, uw, x0 + side * (RD - 0.12), h1 + 1.86, uz));
  g.metal.push(box(0.36, 0.18, uw + 0.14, x0 - side * 0.06, h1 + 1.03, uz));
  g.metal.push(box(0.36, 0.2, uw + 0.14, x0 - side * 0.06, h1 + 2.7, uz));
  const nf = 2 + Math.round(r() * 3);
  for (let i = 0; i <= nf; i++) g.metal.push(box(0.28, 1.68, 0.09, x0 - side * 0.06, h1 + 1.86, uz - uw / 2 + (uw / nf) * i));
  // garage: a dark timber slat door flush in the white wall
  const gdw = Math.min(5.4, w * 0.32), gdh = 2.4;
  const gdz = zc + w * 0.3;
  g.metal.push(box(0.06, gdh, gdw, x0 + side * 0.12, gdh / 2, gdz));
  const nGs = Math.max(14, Math.round(gdw / 0.14));
  for (let i = 0; i <= nGs; i++) g.timber.push(box(0.13, gdh - 0.06, 0.085, x0 + side * 0.02, gdh / 2, gdz - gdw / 2 + (gdw / nGs) * i));
  g.render.push(box(0.3, 0.2, gdw + 0.3, x0 - side * 0.05, gdh + 0.12, gdz));
  // stone-clad plinth along the street face and a clad panel beside the garage:
  // the reel's houses sit on a grey stone base, not on white stucco all the way down
  g.stone.push(box(0.34, 0.62, w + 0.2, x0 + side * 0.10, 0.31, zc));
  g.stone.push(box(0.34, 2.55, 2.9, x0 + side * 0.10, 1.27, gdz + gdw / 2 + 1.9));
  // entrance: a recessed porch with a white pier and a dark door leaf
  const edz = zc - w * 0.3;
  g.render.push(box(1.5, h1, 1.7, x0 - side * 0.75, h1 / 2, edz + 1.85));
  g.metal.push(box(1.5, 0.14, 1.7, x0 - side * 0.75, h1 - 0.1, edz + 1.85));
  g.door.push(box(0.12, 2.35, 1.15, x0 + side * 0.18, 1.18, edz));
  g.metal.push(box(0.1, 0.06, 0.5, x0 - side * 0.06, 0.06, edz));
  // roof deck edge, a thin white reveal under the slab
  g.trim.push(box(d + 0.62, 0.06, w + 0.62, xc, top - 0.02, zc));

  // ── boundary: dark timber slat panels between white piers ──
  const wallX = side * 7.0;
  const wallH = 1.95;
  const gap = 5.6;
  const half = (lotW - gap) / 2;
  for (const sgn of [-1, 1]) {
    const z0 = zc + sgn * (gap / 2 + half / 2);
    const nPan = Math.max(2, Math.round(half / 4.4));
    const panW = half / nPan;
    for (let i = 0; i < nPan; i++) {
      const pz = z0 - half / 2 + panW * (i + 0.5);
      g.metal.push(box(0.05, wallH - 0.1, panW, wallX + side * 0.07, wallH / 2, pz));   // shadow gap behind
      const nSlat = Math.max(12, Math.round(panW / 0.155));
      for (let k = 0; k <= nSlat; k++) g.timber.push(box(0.13, wallH - 0.1, 0.09, wallX, wallH / 2, pz - panW / 2 + (panW / nSlat) * k));
      g.timber.push(box(0.15, 0.1, panW, wallX, wallH - 0.05, pz));
      g.timber.push(box(0.15, 0.1, panW, wallX, 0.12, pz));
    }
    for (let i = 0; i <= nPan; i++) g.render.push(box(0.55, wallH + 0.28, 0.55, wallX, (wallH + 0.28) / 2, z0 - half / 2 + panW * i));
  }
  g.render.push(box(0.72, wallH + 0.4, 0.72, wallX, (wallH + 0.4) / 2, zc - gap / 2));
  g.render.push(box(0.72, wallH + 0.4, 0.72, wallX, (wallH + 0.4) / 2, zc + gap / 2));
  if (r() > 0.45) {
    g.timber.push(box(0.11, wallH - 0.25, gap - 1.0, wallX, (wallH - 0.25) / 2, zc));
    g.metal.push(box(0.06, wallH - 0.3, gap - 1.0, wallX + side * 0.05, (wallH - 0.3) / 2, zc));
  }
  // ── verge: a wide bright lawn strip and a low clipped hedge ──
  g.lawn.push(box(2.4, 0.12, lotW - 0.4, side * 5.85, 0.07, zc));
  g.hedge.push(box(0.78, 0.26, lotW - 1.4, side * 6.6, 0.2, zc));
  g.hedge.push(box(0.66, 0.16, lotW - 1.9, side * 6.6, 0.38, zc));
  g.hedge.push(box(0.52, 0.1, lotW - 2.4, side * 6.6, 0.49, zc));
  // driveway apron from the road to the gate
  g.walk.push(box(3.3, 0.09, gap - 0.5, side * 5.45, 0.06, zc));
  return { zc, side, front, w, d, h1 };
}

/* ── palms: one instanced trunk, one instanced crown ────────── */
function palms(scene, spots, frondTex) {
  // trunk: a few stacked segments with a lean, so it is not a straight pole
  const trunkParts = [];
  const SEG = 4, HGT = 12.6;
  for (let i = 0; i < SEG; i++) {
    const t0 = i / SEG, t1 = (i + 1) / SEG;
    const r0 = 0.082 - 0.032 * t0, r1 = 0.082 - 0.032 * t1;
    const seg = new THREE.CylinderGeometry(r1, r0, HGT / SEG + 0.02, 6, 1);
    seg.translate(0.35 * t0 * t0, HGT * (t0 + 0.5 / SEG), 0);
    trunkParts.push(seg);
  }
  const trunkGeo = merge(trunkParts);
  const trunkMat = pbr('stucco', { color: 0xb4a488, normalScale: 1.2 });
  // ringed bark, built once: the stucco map stretched over a 7 m trunk read as one smear
  {
    const tc = document.createElement('canvas'); tc.width = 64; tc.height = 256;
    const tg = tc.getContext('2d');
    tg.fillStyle = '#cabd9f'; tg.fillRect(0, 0, 64, 256);
    for (let y = 0; y < 256; y += 11) {
      tg.fillStyle = 'rgba(122,108,86,' + (0.10 + Math.random() * 0.14).toFixed(3) + ')';
      tg.fillRect(0, y + Math.random() * 3, 64, 1.5 + Math.random() * 2.0);
    }
    for (let i = 0; i < 220; i++) {
      tg.fillStyle = 'rgba(214,204,182,' + (Math.random() * 0.20).toFixed(3) + ')';
      tg.fillRect(Math.random() * 64, Math.random() * 256, 1.5, 6 + Math.random() * 20);
    }
    const ttex = new THREE.CanvasTexture(tc);
    ttex.wrapS = ttex.wrapT = THREE.RepeatWrapping;
    ttex.colorSpace = THREE.SRGBColorSpace;
    ttex.repeat.set(2, 3);
    trunkMat.map = ttex;
    trunkMat.roughness = 0.92;
    trunkMat.needsUpdate = true;
  }
  const trunk = new THREE.InstancedMesh(trunkGeo, trunkMat, spots.length);

  // frond card: a narrow leaf silhouette with pinnae, drawn to a canvas and
  // used as an alpha card. Many cheap cards read as a feathery crown, which
  // solid ribbon geometry cannot do without a huge triangle count.
  const frondCardTex = (() => {
    const W = 512, H = 128;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g2 = c.getContext('2d');
    g2.clearRect(0, 0, W, H);
    const rF = rng(9182);
    // leaflets: overlapping tapered blades along a drooping rachis. Dense enough
    // to read as a mop of foliage at street distance, but each blade narrows to a
    // point so the tip of the frond frays instead of ending on a blunt edge.
    for (let i = 0; i < 700; i++) {
      const t = i / 819;
      const x = 9 + t * (W - 16);
      const env = 0.66 + 0.34 * Math.sin(Math.PI * (0.06 + t * 0.90));
      const len = (H / 2 - 1) * env * (1 - 0.30 * t * t);
      const dy = i % 2 === 0 ? -1 : 1;
      const wid = 1.05 + rF() * 1.35;
      const lift = 0.30 + rF() * 0.34;
      g2.fillStyle = `hsla(${80 + rF() * 24}, ${46 + rF() * 20}%, ${28 + rF() * 26}%, ${0.93 + rF() * 0.07})`;
      g2.beginPath();
      g2.moveTo(x - 2.0, H / 2);
      g2.quadraticCurveTo(x + len * 0.34, H / 2 + dy * (len * lift + wid), x + len * 0.97, H / 2 + dy * len * 0.95);
      g2.quadraticCurveTo(x + len * 0.46, H / 2 + dy * (len * lift - wid * 0.5), x + 2.0, H / 2);
      g2.closePath();
      g2.fill();
    }
    // rachis last, so it reads as a stem over the pinnae
    g2.strokeStyle = 'rgba(74,92,44,0.92)'; g2.lineWidth = 2.6; g2.lineCap = 'round';
    g2.beginPath(); g2.moveTo(6, H / 2); g2.quadraticCurveTo(W * 0.55, H / 2 - 1, W - 5, H / 2 + 3); g2.stroke();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  })();
  // crown: many narrow alpha cards in three arcing tiers, so the silhouette is
  // a dome of drooping fronds rather than a flat fan of blades
  const crownCards = (nf, seed, wide = 1) => {
    const parts = [];
    const pr = rng(seed);
    // three tiers: a crown of fronds that leave the tip nearly level, arc over
    // and hang down at the ends, which is what a coconut palm actually does
    const tiers = [[0, 0.28, 0.10, 0.34, 0.90], [0.28, 0.64, 0.34, 0.72, 1.05], [0.64, 1.0, 0.68, 1.14, 0.98]];
    for (let i = 0; i < nf; i++) {
      const az = (i / nf) * Math.PI * 2 + pr() * 0.34;
      const t01 = i / (nf - 1);
      const tier = tiers[t01 < 0.30 ? 0 : t01 < 0.68 ? 1 : 2];
      const u = (t01 - tier[0]) / (tier[1] - tier[0]);
      const pitch = tier[2] + u * (tier[3] - tier[2]) + (pr() - 0.5) * 0.16;
      const L = (5.1 + pr() * 1.5) * tier[4];
      const W = (0.56 + pr() * 0.30) * wide;
      const q = new THREE.PlaneGeometry(L, W, 5, 1);
      q.rotateX(-Math.PI / 2);            // card lies flat: x along the frond, z across it
      // bend it along its length so the outer half hangs, instead of the whole
      // frond leaving the crown as one straight blade
      const bend = L * (0.12 + pr() * 0.16);
      const pos = q.attributes.position;
      for (let k = 0; k < pos.count; k++) {
        const uu = Math.max(0, (pos.getX(k) + L / 2) / L);
        pos.setY(k, pos.getY(k) - bend * uu * uu);
      }
      q.computeVertexNormals();
      q.translate(L / 2, 0, 0);
      q.rotateZ(-pitch);
      q.rotateY(az);
      q.translate(0.24, HGT - 0.14, 0);
      parts.push(q);
    }
    return merge(parts);
  };
  const crownMat = new THREE.MeshStandardMaterial({ map: frondCardTex, color: 0xaac67f, roughness: 1, metalness: 0, side: THREE.DoubleSide, transparent: true, alphaTest: 0.22, emissive: 0x3a4d1e, emissiveIntensity: 0.82, envMapIntensity: 0.55 });
  const coreGeo = new THREE.SphereGeometry(0.68, 7, 5);
  coreGeo.scale(1, 0.55, 1);
  coreGeo.translate(0.18, HGT - 0.16, 0);
  const core = new THREE.InstancedMesh(coreGeo, new THREE.MeshStandardMaterial({ color: 0x6b8a3c, roughness: 0.95 }), spots.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const cc = new THREE.Color();
  const crownColor = (s) => cc.setHSL(0.224 + s.scale * 0.03, 0.46 + s.scale * 0.16, 0.38 + s.scale * 0.08, THREE.SRGBColorSpace);
  const heroIdx = [], farIdx = [];
  spots.forEach((s, i) => ((s.z > 112 && s.z < 190 && Math.abs(s.x) < 16) ? heroIdx : farIdx).push(i));
  const crownGroup = (geo, idx, name, seed) => {
    const mesh = new THREE.InstancedMesh(geo, crownMat, idx.length);
    mesh.name = name;
    const jr = rng(seed);
    idx.forEach((si, j) => {
      const s2 = spots[si];
      // every crown gets its own twist, so the same card set never repeats
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), s2.rot + jr() * Math.PI * 2);
      const k2 = s2.abs ? s2.abs : 0.78 + s2.scale * 0.45;
      v.set(s2.x, 0, s2.z);
      sc.set(k2 * 0.98, k2 * (0.9 + s2.scale * 0.25) * 0.95, k2 * 0.98);
      m.compose(v, q, sc);
      mesh.setMatrixAt(j, m);
      mesh.setColorAt(j, crownColor(s2));
    });
    mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = false;  // near-opaque card: its shadow only blobs; the gobo casts the bands
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  };
  const crownHero = crownGroup(crownCards(LOWPROF ? 76 : 150, 31), heroIdx, 'palmCrownHero', 517);
  const crownFar = crownGroup(crownCards(LOWPROF ? 48 : 96, 37, 1.35), farIdx, 'palmCrownFar', 613);

  spots.forEach((s, i) => {
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), s.rot);
    const k = s.abs ? s.abs : 0.78 + s.scale * 0.45;
    v.set(s.x, 0, s.z);
    sc.set(k, k * (0.9 + s.scale * 0.25), k);
    m.compose(v, q, sc);
    trunk.setMatrixAt(i, m);
    sc.set(k * 0.86, k * (0.9 + s.scale * 0.25) * 0.86, k * 0.86);
    m.compose(v, q, sc);
    core.setMatrixAt(i, m);
    core.setColorAt(i, crownColor(s));
  });
  core.instanceColor.needsUpdate = true;
  trunk.castShadow = core.castShadow = true;

  const goboCards = (nf, seed) => {
    const parts = [];
    const pr = rng(seed);
    for (let i = 0; i < nf; i++) {
      const az = (i / nf) * Math.PI * 2 + pr() * 0.4;
      const pitch = 0.10 + pr() * 0.95;
      const L = 4.6 + pr() * 1.7;
      const q2 = new THREE.PlaneGeometry(L, 0.52);
      q2.rotateX(-Math.PI / 2);
      q2.translate(L / 2, 0, 0);
      q2.rotateZ(-pitch);
      q2.rotateY(az);
      q2.translate(0.24, HGT - 0.14, 0);
      parts.push(q2);
    }
    return merge(parts);
  };
  const goboMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const gobo = new THREE.InstancedMesh(goboCards(40, 7717), goboMat, spots.length);
  gobo.name = 'palmGobo';
  gobo.castShadow = true;
  gobo.frustumCulled = false;
  gobo.renderOrder = -1;
  spots.forEach((s, i) => {
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), s.rot + 0.3);
    const k = s.abs ? s.abs : 0.78 + s.scale * 0.45;
    v.set(s.x, 0, s.z);
    sc.set(k, k * (0.9 + s.scale * 0.25), k);
    m.compose(v, q, sc);
    gobo.setMatrixAt(i, m);
  });
  scene.add(gobo);
  trunk.frustumCulled = core.frustumCulled = false;
  trunk.receiveShadow = true;
  scene.add(trunk, core);
  return { trunk, crown: crownHero, crownFar, core };
}

/* ── Villa 27: the hero house, with a doorway you can walk through ── */
const V27 = { x: -13, z: 150, w: 17, d: 13, h: 4.6 };

function heroVilla(g, scene, interior) {
  const { x: x0, z: zc, w, d, h } = V27;
  const xc = x0 - d / 2;

  // street elevation, left to right from the road: garage bay, entrance bay,
  // fully glazed bay. Two clean storeys, stone upper volume, flat parapet.
  const h1 = 3.35, h2 = 3.2;
  const gz0 = zc + 2.8, gz1 = zc + 8.2;      // garage bay (high z reads left)
  const ez0 = zc - 2.6, ez1 = zc + 2.8;      // entrance bay
  const bz0 = zc - 8.6, bz1 = zc - 2.6;      // glazed bay

  // ground floor mass, then the bays cut into its street face
  // ground floor mass, split around the garden elevation's glazed opening so
  // the room behind the glass reads as depth from outside (a solid box would
  // put its own back face behind the glass)
  const goW = ez1 - ez0, goH = 2.55;
  g.stone.push(box(d, h1, ez0 - (zc - w / 2), xc, h1 / 2, (ez0 + (zc - w / 2)) / 2, 2.6));
  g.stone.push(box(d, h1, (zc + w / 2) - ez1, xc, h1 / 2, (ez1 + (zc + w / 2)) / 2, 2.6));
  g.stone.push(box(d, h1 - goH, goW, xc, goH + (h1 - goH) / 2, (ez0 + ez1) / 2, 2.6));
  // garage: opening 5.0 x 2.55 with a stone surround and a slatted timber door
  g.render.push(box(d, h1 - 2.55, gz1 - gz0, xc, 2.55 + (h1 - 2.55) / 2, (gz0 + gz1) / 2));
  g.stone.push(box(0.5, 2.55, 0.24, x0 + 0.1, 1.27, gz0 + 0.12));
  g.stone.push(box(0.5, 2.55, 0.24, x0 + 0.1, 1.27, gz1 - 0.12));
  g.stone.push(box(0.5, 0.3, gz1 - gz0, x0 + 0.1, 2.57, (gz0 + gz1) / 2));
  for (let i = 0; i < 9; i++) g.door.push(box(0.16, 0.235, gz1 - gz0 - 0.6, x0 + 0.34, 0.15 + i * 0.27, (gz0 + gz1) / 2));
  for (let i = 0; i < 8; i++) g.stone.push(box(0.1, 0.035, gz1 - gz0 - 0.6, x0 + 0.28, 0.285 + i * 0.27, (gz0 + gz1) / 2));
  // entrance: recessed glazed screen under a deep canopy on two stone piers
  g.render.push(box(d, h1 - 2.95, ez1 - ez0, xc, 2.95 + (h1 - 2.95) / 2, (ez0 + ez1) / 2));
  // entrance: a dark timber door in a deep reveal, with a narrow side light
  g.trim.push(box(0.14, 2.6, 1.25, x0 + 0.5, 1.3, zc - 0.9));
  g.glass.push(box(0.1, 2.5, 0.85, x0 + 0.52, 1.28, zc - 2.15));
  g.glass.push(box(0.1, 2.5, 0.85, x0 + 0.52, 1.28, zc + 1.55));
  g.trim.push(box(0.16, 2.62, 0.1, x0 + 0.52, 1.31, zc - 0.22));
  g.trim.push(box(0.16, 2.62, 0.1, x0 + 0.52, 1.31, zc + 1.05));
  g.stone.push(box(3.4, 0.3, ez1 - ez0 + 0.5, x0 + 1.55, 3.02, (ez0 + ez1) / 2));
  g.wood.push(box(3.3, 0.09, ez1 - ez0 + 0.3, x0 + 1.5, 2.84, (ez0 + ez1) / 2));
  g.stone.push(box(0.34, 2.95, 0.34, x0 + 3.1, 1.48, ez0 + 0.2));
  g.stone.push(box(0.34, 2.95, 0.34, x0 + 3.1, 1.48, ez1 - 0.2));
  // glazed bay: full height glass in a deep stone reveal with slim mullions
  g.glass.push(box(0.12, 2.75, bz1 - bz0 - 0.4, x0 + 0.5, 1.4, (bz0 + bz1) / 2));
  g.stone.push(box(0.44, 0.3, bz1 - bz0 + 0.2, x0 + 0.28, 2.9, (bz0 + bz1) / 2));
  g.stone.push(box(0.44, 0.18, bz1 - bz0 + 0.2, x0 + 0.28, 0.09, (bz0 + bz1) / 2));
  g.stone.push(box(0.44, 2.9, 0.22, x0 + 0.28, 1.45, bz0 + 0.05));
  g.stone.push(box(0.44, 2.9, 0.22, x0 + 0.28, 1.45, bz1 - 0.05));
  for (const dz of [1.6, 3.1, 4.6]) g.trim.push(box(0.16, 2.8, 0.1, x0 + 0.56, 1.4, bz0 + dz));
  // stone plinth along the street face, so the ground floor sits on a base
  g.stone.push(box(0.5, 0.55, w, x0 + 0.2, 0.28, zc));
  // floor band between the storeys, a slim stone string course
  g.stone.push(box(0.5, 0.22, w, x0 + 0.16, h1 - 0.11, zc));
  // upper volume: stone clad, set back behind a shallow terrace
  const ud = d * 0.82, ux = x0 - ud / 2 - 0.55, uf = ux + ud / 2;
  g.stone.push(box(ud, h2, w * 0.94, ux, h1 + h2 / 2, zc - 0.3, 2.4));
  // long horizontal window band with stone reveals, deeper under the louvres
  const bw = w * 0.34;
  for (const cz of [zc - 6.4, zc - 1.9]) {
    g.glass.push(box(0.14, 1.85, bw, uf - 0.05, h1 + 1.6, cz));
    g.stone.push(box(0.26, 0.16, bw + 0.3, uf - 0.02, h1 + 2.6, cz));
    g.stone.push(box(0.26, 0.14, bw + 0.3, uf - 0.02, h1 + 0.62, cz));
    g.trim.push(box(0.2, 1.95, 0.1, uf - 0.02, h1 + 1.6, cz - bw / 2));
    g.trim.push(box(0.2, 1.95, 0.1, uf - 0.02, h1 + 1.6, cz + bw / 2));
  }
  g.stone.push(box(0.26, 2.1, 0.9, uf - 0.02, h1 + 1.6, zc - 4.15));
  // timber louvre screen over the garage end of the upper volume
  const lz0 = zc + 0.6, lz1 = zc + w * 0.44;
  for (let i = 0; i <= 17; i++) g.wood.push(box(0.12, 2.3, 0.12, uf + 0.12, h1 + 1.6, lz0 + (lz1 - lz0) * i / 17));
  g.wood.push(box(0.13, 0.12, lz1 - lz0, uf + 0.12, h1 + 2.78, (lz0 + lz1) / 2));
  g.wood.push(box(0.13, 0.12, lz1 - lz0, uf + 0.12, h1 + 0.42, (lz0 + lz1) / 2));
  // terrace slab + frameless glass balustrade over the glazed bay
  g.stone.push(box(1.5, 0.2, w * 0.5, uf + 0.75, h1 + 0.05, zc - 3.4));
  g.glass.push(box(0.06, 1.0, w * 0.5, uf + 1.45, h1 + 0.65, zc - 3.4));
  g.trim.push(box(0.1, 0.07, w * 0.5, uf + 1.45, h1 + 1.17, zc - 3.4));
  // balcony over the garage with a glass balustrade
  g.stone.push(box(2.4, 0.22, gz1 - gz0 + 0.6, x0 + 1.2, h1 + 0.11, (gz0 + gz1) / 2));
  g.glass.push(box(0.06, 0.95, gz1 - gz0 + 0.4, x0 + 2.35, h1 + 0.7, (gz0 + gz1) / 2));
  g.trim.push(box(0.12, 0.09, gz1 - gz0 + 0.4, x0 + 2.35, h1 + 1.2, (gz0 + gz1) / 2));
  // stone cladding joints across the upper volume, and framed windows
  {
    const nJ = Math.round(w * 0.94 / 1.15);
    for (let i = 1; i < nJ; i++) {
      const zz = zc - 0.3 - w * 0.47 + (w * 0.94 / nJ) * i;
      g.trim.push(box(0.06, h2 - 0.2, 0.035, uf + 0.01, h1 + h2 / 2, zz));
    }
    g.trim.push(box(0.06, 0.035, w * 0.94, uf + 0.01, h1 + 0.72, zc - 0.3));
    g.trim.push(box(0.06, 0.035, w * 0.94, uf + 0.01, h1 + h2 - 0.18, zc - 0.3));
    // window frames
    for (const cz of [zc - 6.4, zc - 1.9]) {
      g.trim.push(box(0.1, 2.0, 0.07, uf + 0.02, h1 + 1.6, cz - bw / 2 - 0.05));
      g.trim.push(box(0.1, 2.0, 0.07, uf + 0.02, h1 + 1.6, cz + bw / 2 + 0.05));
      g.trim.push(box(0.1, 0.07, bw + 0.17, uf + 0.02, h1 + 2.57, cz));
      g.trim.push(box(0.1, 0.07, bw + 0.17, uf + 0.02, h1 + 0.63, cz));
    }
    // a downpipe at the garage corner and a wall light beside the door
    g.metal.push(box(0.11, h1 + h2, 0.11, x0 + 0.22, (h1 + h2) / 2, gz1 + 0.35));
    g.trim.push(box(0.16, 0.28, 0.12, x0 + 0.24, 2.35, zc + 1.9));
  }
  // projecting roof plate with a dark soffit, so the facade sits in its shade
  g.render.push(box(ud + 1.3, 0.56, w * 0.94 + 1.3, ux + 0.65, h1 + h2 + 0.28, zc - 0.3));
  g.trim.push(box(ud + 1.2, 0.1, w * 0.94 + 1.2, ux + 0.6, h1 + h2 - 0.03, zc - 0.3));
  // flat parapet with a stone coping all round the roof
  const ry = h1 + h2;
  g.render.push(box(ud, 0.5, 0.3, ux, ry + 0.25, zc - 0.3 - w * 0.47));
  g.render.push(box(ud, 0.5, 0.3, ux, ry + 0.25, zc - 0.3 + w * 0.47));
  g.render.push(box(0.3, 0.5, w * 0.94, uf - 0.1, ry + 0.25, zc - 0.3));
  g.stone.push(box(ud + 0.14, 0.1, 0.44, ux, ry + 0.55, zc - 0.3 - w * 0.47));
  g.stone.push(box(ud + 0.14, 0.1, 0.44, ux, ry + 0.55, zc - 0.3 + w * 0.47));
  g.stone.push(box(0.44, 0.1, w * 0.94 + 0.14, uf - 0.1, ry + 0.55, zc - 0.3));
  g.stone.push(box(0.3, 0.12, w * 0.94 + 0.3, uf - 0.02, ry + 0.06, zc - 0.3));

  // warm interior glow behind the ground-floor glass
  for (const [gz, gw] of [[zc - 6.2, 3.2], [zc - 1.2, 2.2], [zc + 1.4, 1.6]]) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(gw, 1.7),
      new THREE.MeshBasicMaterial({ color: 0xffdcae, transparent: true, opacity: 0.55 }));
    pane.rotation.y = Math.PI / 2;
    pane.position.set(x0 - 1.4, 1.9, gz);
    scene.add(pane);
  }
  /* frontage: low stone wall on piers with a dark railing, a drive opening in
     front of the garage and a paved apron back to the road */
  {
    const wx = -6.55;                       // wall line, 6.45 m off the facade
    const wh = 0.70, wallZ0 = 140.4, wallZ1 = 152.3, driveZ0 = 158.7, wallZ2 = 159.4;
    const seg = (z0, z1) => {
      const zc2 = (z0 + z1) / 2, L = z1 - z0;
      g.stone.push(box(0.3, wh, L, wx, wh / 2, zc2));
      g.stone.push(box(0.42, 0.09, L + 0.06, wx, wh + 0.045, zc2));
      // vertical railing bars over the wall
      const n = Math.max(2, Math.round(L / 0.155));
      for (let i = 0; i <= n; i++) g.metal.push(box(0.045, 0.80, 0.045, wx, wh + 0.48, z0 + (L / n) * i));
      g.metal.push(box(0.07, 0.06, L, wx, wh + 0.88, zc2));
      g.metal.push(box(0.06, 0.05, L, wx, wh + 0.16, zc2));
    };
    seg(wallZ0, wallZ1);
    seg(driveZ0, wallZ2);
    for (const pz of [wallZ0, wallZ1, driveZ0, wallZ2]) {
      g.stone.push(box(0.52, 1.10, 0.52, wx, 0.55, pz));
      g.stone.push(box(0.62, 0.1, 0.62, wx, 1.15, pz));
    }
    // paved drive from the road to the garage, and a path to the door
    g.walk.push(box(6.5, 0.07, 5.9, -9.8, 0.05, 155.5));
    g.walk.push(box(6.5, 0.07, 2.1, -9.8, 0.05, 149.9));
    // lawn strip between the pavement and the wall, with ornamental grass tufts
    g.lawn.push(box(1.55, 0.10, wallZ1 - wallZ0, wx + 1.0, 0.05, (wallZ0 + wallZ1) / 2));
    g.lawn.push(box(1.55, 0.10, wallZ2 - driveZ0, wx + 1.0, 0.05, (driveZ0 + wallZ2) / 2));
    g.hedge.push(box(0.55, 0.46, wallZ1 - wallZ0 - 1.2, wx + 0.92, 0.28, (wallZ0 + wallZ1) / 2));
    // clipped planting inside the wall, along the garden edge
    for (let i = 0; i < 12; i++) {
      const zz = wallZ0 + 0.9 + i * 0.95;
      if (zz > wallZ1 - 0.4) break;
      g.hedge.push(box(1.0, 0.5 + (i % 3) * 0.08, 0.85, wx - 0.95, 0.26, zz));
    }
  }

  for (const cz of [zc - 6.4, zc - 1.9]) {
    const pane2 = new THREE.Mesh(new THREE.PlaneGeometry(bw, 1.8),
      new THREE.MeshBasicMaterial({ color: 0xffd9a8, transparent: true, opacity: 0.5 }));
    pane2.rotation.y = Math.PI / 2;
    pane2.position.set(x0 - 2.2, h1 + 1.6, cz);
    scene.add(pane2);
  }
  // planting at the base of the facade, low and clipped
  for (let i = 0; i < 7; i++) {
    const zz = zc - 7.4 + i * 1.4;
    g.hedge.push(box(0.9 + (i % 3) * 0.15, 0.42 + (i % 2) * 0.18, 0.9, x0 + 1.5, 0.24, zz));
  }

  /* the hall behind the door: floor, ceiling, walls, garden beyond.
     Each surface gets its own material so the room reads with contrast
     instead of one flat stone box. */
  const hallD = 8.2, hallZ = 7.6;
  const hx0 = x0, hx1 = x0 - 13, hzc = zc, hz0 = zc - hallZ / 2, hz1 = zc + hallZ / 2;
  const hmid = (hx0 + hx1) / 2;
  // floor: warm oak planks, a rug on top
  g.interiorFloor.push(box(13, 0.08, hallZ, hmid, 0.04, hzc));
  g.rug.push(box(5.2, 0.03, 3.6, hx0 - 5.6, 0.09, hzc));
  // ceiling: plaster with a recessed warm cove
  g.interiorWall.push(box(13, 0.14, hallZ, hmid, 3.12, hzc));
  g.cove.push(box(8.4, 0.06, 1.5, hx0 - 5.2, 3.02, hzc));
  // side walls
  g.interiorWall.push(box(13, 3.1, 0.16, hmid, 1.55, hz0));
  g.interiorWall.push(box(13, 3.1, 0.16, hmid, 1.55, hz1));
  // back wall, split around a full-height glazed opening onto the garden
  const gw = 5.4, gh = 2.55;
  // slim black frames and the glass itself
  // frames sit 10 cm inside the wall plane with 16 cm of depth, and the glass
  // is set a further 14 cm back: nothing shares a plane, so no z-fighting
  g.metal.push(box(0.16, 0.08, gw, hx1 + 0.10, gh - 0.04, hzc));
  g.metal.push(box(0.16, gh, 0.08, hx1 + 0.10, gh / 2, hzc - gw / 2 + 0.04));
  g.metal.push(box(0.16, gh, 0.08, hx1 + 0.10, gh / 2, hzc + gw / 2 - 0.04));
  g.metal.push(box(0.16, gh, 0.07, hx1 + 0.10, gh / 2, hzc));
  g.metal.push(box(0.16, 0.06, gw, hx1 + 0.10, 0.03, hzc));
  g.hallGlass.push(box(0.02, gh - 0.02, gw - 0.02, hx1 + 0.24, gh / 2, hzc));

  // a soft warm spill just inside the glass, so the room glows from the garden
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(gw * 0.96, gh * 0.94),
    new THREE.MeshBasicMaterial({ color: 0xffc07a, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false }));
  spill.rotation.y = Math.PI / 2;
  spill.position.set(hx1 + 0.30, gh / 2, hzc);
  scene.add(spill);
  const spill2 = new THREE.Mesh(new THREE.PlaneGeometry(gw * 1.5, gh * 1.1),
    new THREE.MeshBasicMaterial({ color: 0xffb469, transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false }));
  spill2.rotation.y = Math.PI / 2;
  spill2.position.set(hx1 + 2.6, gh * 0.52, hzc);
  scene.add(spill2);
  // terrace at the garden elevation, then lawn and planting beyond
  g.walk.push(box(4.4, 0.12, 13.0, hx1 - 2.2, 0.06, hzc));
  g.walk.push(box(0.55, 0.09, 6.2, hx1 - 4.5, 0.045, hzc - 1.0));   // two steps down
  g.walk.push(box(0.55, 0.05, 6.2, hx1 - 5.0, 0.025, hzc - 1.0));
  g.lawn.push(box(14, 0.08, 26, hx1 - 11.0, 0.04, hzc + 1.0));
  g.hedge.push(box(1.0, 0.75, 13.0, hx1 - 4.6, 0.38, hzc));
  g.hedge.push(box(12, 0.9, 1.0, hx1 - 12.0, 0.45, hzc - 12.0));
  g.hedge.push(box(2.6, 2.2, 2.6, hx1 - 8.0, 1.1, hzc - 7.4));
  g.wood.push(box(0.3, 3.0, 0.3, hx1 - 8.0, 1.5, hzc - 7.4));
  // planting on the garden elevation: low clipped hedge lines and two trees
  // set wide, so nothing stands between the camera and the glass
  g.hedge.push(box(1.1, 0.85, 12.0, hx1 - 6.6, 0.43, hzc - 0.4));
  g.wood.push(box(0.3, 3.0, 0.3, hx1 - 11.0, 1.5, hzc - 13.5));
  g.hedge.push(box(2.6, 2.2, 2.6, hx1 - 11.0, 2.9, hzc - 13.5));
  g.wood.push(box(0.3, 2.6, 0.3, hx1 - 11.5, 1.3, hzc + 12.5));
  g.hedge.push(box(2.3, 1.9, 2.3, hx1 - 11.5, 2.5, hzc + 12.5));
  // furniture: a low sofa facing the garden, a coffee table, a console, art
  const sx = hx0 - 5.6, sz = hz0 + 1.3;
  g.sofa.push(box(3.0, 0.34, 1.05, sx, 0.26, sz));                  // seat base
  g.sofa.push(box(3.0, 0.62, 0.22, sx, 0.62, sz - 0.42));           // back
  g.sofa.push(box(0.22, 0.5, 1.05, sx - 1.39, 0.55, sz));           // arm
  g.sofa.push(box(0.22, 0.5, 1.05, sx + 1.39, 0.55, sz));           // arm
  for (let i = 0; i < 3; i++) g.sofa.push(box(0.9, 0.16, 0.9, sx - 0.96 + i * 0.96, 0.5, sz + 0.02));
  g.cushion.push(box(0.42, 0.42, 0.14, sx - 0.95, 0.62, sz - 0.3));
  g.cushion.push(box(0.42, 0.42, 0.14, sx + 0.95, 0.62, sz - 0.3));
  g.wood.push(box(1.7, 0.07, 0.95, sx - 0.1, 0.4, sz + 1.9));       // table top
  for (const dx of [-0.72, 0.72]) for (const dz of [-0.36, 0.36]) g.metal.push(box(0.05, 0.4, 0.05, sx - 0.1 + dx, 0.2, sz + 1.9 + dz));
  g.stone.push(box(0.55, 0.06, 0.55, sx - 0.2, 0.46, sz + 1.9));    // a tray on the table
  // console against the back wall and art above it
  g.wood.push(box(2.0, 0.06, 0.42, hx0 - 8.2, 0.82, hz0 + 0.32));
  g.metal.push(box(0.05, 0.8, 0.05, hx0 - 9.1, 0.4, hz0 + 0.32));
  g.metal.push(box(0.05, 0.8, 0.05, hx0 - 7.3, 0.4, hz0 + 0.32));
  g.art.push(box(1.5, 1.05, 0.05, hx0 - 8.2, 1.75, hz0 + 0.18));
  g.trim.push(box(1.62, 1.17, 0.03, hx0 - 8.2, 1.75, hz0 + 0.15));
  g.art.push(box(1.1, 0.8, 0.04, hx0 - 4.4, 1.9, hz1 - 0.12));
  // a plant in the corner and a floor lamp by the sofa
  g.wood.push(box(0.42, 0.44, 0.42, hx0 - 9.9, 0.22, hz1 - 0.6));
  g.hedge.push(box(1.1, 1.5, 1.1, hx0 - 9.9, 1.15, hz1 - 0.6));
  g.metal.push(box(0.05, 1.5, 0.05, sx + 1.7, 0.75, sz - 0.3));
  g.lamp.push(box(0.42, 0.3, 0.42, sx + 1.7, 1.6, sz - 0.3));
  // warm light: a main fitting plus two pools, all low and warm
  // low warm dusk sun raking across the garden elevation, so the wall models
  // with a lit face and a shadowed return instead of flat cream
  const rake = new THREE.SpotLight(0xffb271, 165, 70, 0.62, 0.85, 1.6);
  rake.position.set(hx1 - 14, 7.2, hzc + 16);
  rake.target.position.set(hx1 + 3, 1.2, hzc - 3);
  scene.add(rake, rake.target);
  const gardenFill = new THREE.PointLight(0xffd0a0, 26, 30, 2);
  gardenFill.position.set(hx1 - 6.0, 4.2, hzc);
  scene.add(gardenFill);
  const hallLight = new THREE.PointLight(0xffcf9a, 14, 16, 2);
  hallLight.position.set(hx0 - 4.6, 2.7, hzc);
  scene.add(hallLight);
  const hallLight2 = new THREE.PointLight(0xffd9a8, 4.5, 10, 2);
  hallLight2.position.set(hx0 - 8.6, 2.6, hzc + 0.6);
  scene.add(hallLight2);
  const hallLight3 = new THREE.PointLight(0xffd2a0, 3.6, 9, 2);
  hallLight3.position.set(hx0 - 1.6, 2.4, hzc - 1.2);
  scene.add(hallLight3);
}

/* ── assemble the estate ─────────────────────────────────────── */
export function buildEstate(parts) {
  const { scene, groups, sun } = parts;
  const frondTex = frondTexture();
  const anchors = {};

  // lots down both sides, skipping the hero plot
  const lots = [];
  for (const side of [-1, 1]) {
    for (let z = 26; z <= 232; z += 26) {
      if (side === -1 && Math.abs(z - V27.z) < 21) continue;
      lots.push({ side, z: z + (side > 0 ? 5 : 0) });
    }
  }
  const built = [];
  lots.forEach((l, i) => built.push(villa(groups, l.side, l.z, 1000 + i * 37)));

  // neighbourhood behind the street: two more rows each side
  const rn = rng(4242);
  const ringPools = [];
  for (const ring of [1, 2, 3, 4, 5, 6, 7]) {
    for (const side of [-1, 1]) {
      for (let z = 8; z <= 252; z += 15 + rn() * 4) {
        const off = 27 + ring * (19 + rn() * 5);
        const w = 14 + rn() * 7, d = 11 + rn() * 5, h = 3.4 + rn() * 2.2;
        const x = side * (off + d / 2);
        groups.render.push(box(d, h, w, x, h / 2, z));
        // dark glazing bands break up the cream mass at aerial scale
        groups.glass.push(box(0.14, 1.25, w * 0.46, x - side * (d / 2 + 0.05), h * 0.56, z));
        groups.glass.push(box(0.14, 1.1, w * 0.3, x - side * (d / 2 + 0.05), h + 0.9, z + w * 0.22));
        if (rn() > 0.55) groups.lit.push(box(0.07, 1.0, w * 0.2, x - side * (d / 2 + 0.12), h * 0.55, z + (rn() - 0.5) * w * 0.5));
        if (rn() > 0.4) {
          const h2 = 2.6 + rn() * 1.4;
          groups.render.push(box(d * 0.7, h2, w * 0.7, x + side * d * 0.1, h + h2 / 2, z + (rn() - 0.5) * 3));
        } else {
          // L-shaped massing so the roofs are not all one flat plane
          groups.render.push(box(d * 0.55, h * 0.72, w * 0.5, x + side * d * 0.3, h * 0.36, z + w * 0.28));
        }
        // low courtyard wall along the street edge
        groups.stone.push(box(0.24, 1.15, w + 1.6, x - side * (d / 2 + 3.4), 0.58, z));
        (rn() > 0.5 ? groups.roof2 : groups.roof).push(box(d + 0.3, 0.24, w + 0.3, x, h + 0.12, z));
        // rooftop plant: AC blocks and a stair head, so roofs are not blank planes
        groups.render2.push(box(1.5, 0.9, 1.2, x + (rn() - 0.5) * d * 0.4, h + 0.6, z + (rn() - 0.5) * w * 0.4));
        groups.render2.push(box(0.9, 0.5, 0.9, x + (rn() - 0.5) * d * 0.5, h + 0.4, z + (rn() - 0.5) * w * 0.5));
        groups.stone.push(box(d + 0.5, 0.1, 0.3, x, h + 0.3, z - w / 2));
        groups.stone.push(box(d + 0.5, 0.1, 0.3, x, h + 0.3, z + w / 2));
        groups.lawn.push(box(d + 8, 0.08, w + 6, x, 0.04, z));
        if (rn() > 0.5) groups.hedge.push(box(1.2, 0.7, w + 2, x - side * (d / 2 + 2), 0.4, z));
        if (rn() > 0.45) ringPools.push(box(3.4, 0.07, 6.0, x + side * (d / 2 + 3.4), 0.05, z + (rn() - 0.5) * 4));
      }
    }
  }

  heroVilla(groups, scene, groups.interior = []);

  // ── ground variation: golf fairways, rough, and sand at the edges ──
  {
    const rg2 = rng(6161);
    const bands = [];
    const addBand = (w, l, x, z, color, tile) => {
      const g2 = new THREE.PlaneGeometry(w, l);
      g2.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(g2, pbrTiled('grassg', { color, tile, w, l }));
      m.position.set(x, 0.012 + bands.length * 0.001, z);
      m.receiveShadow = true;
      bands.push(m);
    };
    addBand(64, 520, -78, 150, 0xb2c07e, 16);    // fairway, west
    addBand(54, 460, 82, 130, 0xacba7a, 16);     // fairway, east
    addBand(18, 520, -44, 150, 0x8f9c68, 10);    // rough strip
    addBand(16, 460, 48, 130, 0x88955f, 10);
    for (const m of bands) scene.add(m);
    // sand beyond the course, and a couple of bunkers
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(2600, 900), pbrTiled('grass2', { color: 0xd9c9a6, tile: 18, w: 2600, l: 900 }));
    sand.rotation.x = -Math.PI / 2;
    sand.position.set(0, 0.004, 1500);
    scene.add(sand);
    const bunkers = [];
    for (let i = 0; i < 14; i++) {
      const bx = (rg2() > 0.5 ? 1 : -1) * (72 + rg2() * 50);
      bunkers.push(box(7 + rg2() * 9, 0.02, 5 + rg2() * 8, bx, 0.016, 20 + rg2() * 260));
    }
    const bunkerMesh = new THREE.Mesh(merge(bunkers), pbrTiled('grass2', { color: 0xe4d3ae, tile: 4, w: 9, l: 9 }));
    scene.add(bunkerMesh);
  }

  // ── two more streets either side, so the plan reads as a neighbourhood ──
  {
    const extraRoads = [];
    for (const sx of [-74, 74]) {
      extraRoads.push(box(7.6, 0.02, 300, sx, 0.01, 130));
      extraRoads.push(box(2.2, 0.05, 300, sx - Math.sign(sx) * 5.0, 0.03, 130));
      extraRoads.push(box(2.2, 0.05, 300, sx + Math.sign(sx) * 5.0, 0.03, 130));
    }
    const roadMesh = new THREE.Mesh(merge(extraRoads), pbrTiled('asphalt2', { color: 0xc9c3b8, tile: 2.4, w: 8, l: 8 }));
    roadMesh.receiveShadow = true;
    scene.add(roadMesh);
    // villas either side of those streets
    const re = rng(9911);
    for (const sx of [-74, 74]) {
      for (const side2 of [-1, 1]) {
        for (let row = 0; row < 3; row++) {
        for (let z = 6; z <= 270; z += 17 + re() * 5) {
          const d = 11 + re() * 6, w = 12 + re() * 7, h = 3.6 + re() * 1.8;
          const x = sx + side2 * (9 + row * 21 + d / 2);
          if (Math.abs(x) < 34) continue;   // keep the hero street corridor clear
          groups.render.push(box(d, h, w, x, h / 2, z));
          if (re() > 0.45) {
            const h2 = 2.6 + re() * 1.3;
            groups.render.push(box(d * 0.7, h2, w * 0.7, x + side2 * d * 0.08, h + h2 / 2, z + (re() - 0.5) * 3));
          }
          (re() > 0.5 ? groups.roof2 : groups.roof).push(box(d + 0.3, 0.22, w + 0.3, x, h + 0.11, z));
          groups.render2.push(box(1.4, 0.85, 1.1, x + (re() - 0.5) * d * 0.4, h + 0.56, z + (re() - 0.5) * w * 0.4));
          groups.lawn.push(box(d + 7, 0.08, w + 5, x, 0.04, z));
          if (re() > 0.5) groups.hedge.push(box(1.1, 0.65, w + 2, x - side2 * (d / 2 + 2), 0.36, z));
        }
        }
      }
    }
  }

  // ── distant skyline on the horizon ──
  {
    const rs = rng(3311);
    const towers = [];
    for (let i = 0; i < 34; i++) {
      const x = -760 + rs() * 1520;
      const z = 1350 + rs() * 420;
      const w = 12 + rs() * 22, d = 12 + rs() * 22, h = 26 + rs() * 110;
      towers.push(box(w, h, d, x, h / 2, z));
    }
    const towerMesh = new THREE.Mesh(merge(towers), new THREE.MeshStandardMaterial({ color: 0xd6c9b8, roughness: 0.9 }));
    scene.add(towerMesh);
  }

  // ── the city beyond the estate: a low urban carpet, so the plain is not bare ──
  {
    const rc = rng(4471);
    const blocks = [];
    for (let i = 0; i < 1180; i++) {
      const x = -820 + rc() * 1640;
      const z = -520 + rc() * 1440;
      if (Math.abs(x) < 200 && z > -80 && z < 350) continue;    // the estate itself
      if (z > 700 && Math.abs(x) < 420) continue;               // leave the skyline band open
      const d = 9 + rc() * 22, w = 9 + rc() * 22, h = 3.4 + rc() * (rc() > 0.88 ? 26 : 5.5);
      blocks.push(box(d, h, w, x, h / 2, z));
    }
    const cityMat = new THREE.MeshStandardMaterial({ color: 0xded7c9, roughness: 0.97 });
    scene.add(new THREE.Mesh(merge(blocks), cityMat));
  }

  // ── tree canopies, pools and cross streets: the density an aerial needs ──
  /* canopy map: mottled leaf clumps, so the tree crowns read as foliage at
     aerial distance instead of flat-shaded blobs */
  const canopyTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g2 = c.getContext('2d');
    g2.fillStyle = '#6d8c44'; g2.fillRect(0, 0, 128, 128);
    const rC = rng(90210);
    for (let i = 0; i < 900; i++) {
      const x = rC() * 128, y = rC() * 128, rad = 1.6 + rC() * 4.2;
      const l = 28 + rC() * 34;
      g2.fillStyle = `hsla(${88 + rC() * 26}, ${34 + rC() * 26}%, ${l}%, ${0.5 + rC() * 0.4})`;
      g2.beginPath(); g2.arc(x, y, rad, 0, 6.283); g2.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
    return t;
  })();
  const leafTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 96;
    const g2 = c.getContext('2d');
    g2.clearRect(0, 0, 96, 96);
    const rL = rng(4477);
    for (let i = 0; i < 260; i++) {
      const a = rL() * 6.283, rad = Math.sqrt(rL()) * 44;
      const x = 48 + Math.cos(a) * rad, y = 48 + Math.sin(a) * rad * 0.92;
      const w = 2.2 + rL() * 3.6, h = w * (0.5 + rL() * 0.7);
      g2.save(); g2.translate(x, y); g2.rotate(rL() * 3.14);
      g2.fillStyle = `hsla(${84 + rL() * 30}, ${38 + rL() * 26}%, ${20 + rL() * 22}%, ${0.75 + rL() * 0.25})`;
      g2.beginPath(); g2.ellipse(0, 0, w, h, 0, 0, 6.283); g2.fill();
      g2.restore();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const rT = rng(8123);
  const canopyGeo = merge([
    new THREE.SphereGeometry(1, 4, 3),
    (() => { const g2 = new THREE.SphereGeometry(0.72, 4, 3); g2.translate(0.62, 0.44, 0.26); return g2; })(),
  ]);
  const treeSpots = [];
  for (let i = 0; i < (LOWPROF ? 260 : 660); i++) {
    const side = rT() > 0.5 ? 1 : -1;
    const band = rT();
    const ax = band < 0.16 ? 12.4 + rT() * 3.2 : band < 0.5 ? 29 + rT() * 17 : band < 0.8 ? 47 + rT() * 46 : 95 + rT() * 120;
    const tz = -30 + rT() * 320;
    const x = side * ax;
    if (x < -7 && x > -16 && tz > 132 && tz < 168) continue;   // hero villa frontage stays clear
    if (x < -25 && x > -50 && tz > 128 && tz < 178) continue;   // hero villa's garden stays clear
    treeSpots.push({ x, z: tz, s: (band < 0.16 ? 0.5 : 0.62) + rT() * (band < 0.16 ? 0.55 : 1.05) });
  }
  const canopy = new THREE.InstancedMesh(canopyGeo, new THREE.MeshStandardMaterial({ map: canopyTex, color: 0xffffff, roughness: 0.95 }), treeSpots.length);
  const cardGeo = merge([
    (() => { const q = new THREE.PlaneGeometry(1.55, 1.15); q.translate(0, 0.15, 0); return q; })(),
    (() => { const q = new THREE.PlaneGeometry(1.55, 1.15); q.rotateY(Math.PI / 2); q.translate(0, 0.15, 0); return q; })(),
  ]);
  const cards = new THREE.InstancedMesh(cardGeo, new THREE.MeshStandardMaterial({
    map: leafTex, transparent: true, alphaTest: 0.42, roughness: 0.95, side: THREE.DoubleSide,
  }), treeSpots.length);
  {
    const tm = new THREE.Matrix4(), tq = new THREE.Quaternion(), tv = new THREE.Vector3(), tsv = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
    treeSpots.forEach((t, i) => {
      tq.setFromAxisAngle(up, rT() * 6.283);
      tv.set(t.x, 2.1 * t.s, t.z);
      tsv.set(t.s * (2.6 + rT() * 1.2), t.s * (1.7 + rT() * 1.0), t.s * (2.6 + rT() * 1.2));
      tm.compose(tv, tq, tsv);
      canopy.setMatrixAt(i, tm);
      cards.setMatrixAt(i, tm);
      col.setHSL(0.238 + rT() * 0.04, 0.45 + rT() * 0.20, 0.13 + rT() * 0.085, THREE.SRGBColorSpace);
      canopy.setColorAt(i, col);
      cards.setColorAt(i, col);
    });
    canopy.instanceColor.needsUpdate = true;
    cards.instanceColor.needsUpdate = true;
  }
  canopy.castShadow = true;
  canopy.frustumCulled = false;
  cards.frustumCulled = false;
  scene.add(canopy, cards);

  // private pools in the back gardens
  const waterParts = [];
  for (const v of built) {
    if (rT() > 0.72) continue;
    waterParts.push(box(3.6, 0.07, 6.4, v.side * (v.front + v.d + 4.6), 0.05, v.zc + (rT() - 0.5) * 3));
  }
  const water = new THREE.Mesh(merge(waterParts.concat(ringPools)), new THREE.MeshStandardMaterial({ color: 0x3aa6bd, roughness: 0.06, metalness: 0.25, envMapIntensity: 2.0 }));
  scene.add(water);

  // cross streets so the plan is a network, not one corridor
  const crossParts = [];
  for (const cz of [88, 196]) crossParts.push(box(200, 0.02, 7.4, 0, 0.02, cz));
  const cross = new THREE.Mesh(merge(crossParts), pbrTiled('asphalt2', { color: 0xa8a8a2, tile: 2.6, w: 200, l: 7.4 }));
  cross.receiveShadow = true;
  scene.add(cross);

  // palms along both verges, plus a few in the gardens
  const spots = [];
  const rr = rng(7);
  for (const side of [-1, 1]) {
    for (let z = 14; z < 252; z += 24 + rr() * 8.0) {
      const zz = z + rr() * 2.2;
      // keep the Villa 27 frontage clear: no trunk in the arrival frame
      if (side === -1 && zz > 128 && zz < 172) continue;
      spots.push({ x: side * (7.9 + rr() * 0.8), z: zz, rot: rr() * Math.PI, scale: 0.62 + rr() * 0.5 });
    }
    // a second row right at the kerb: their crowns throw the bands across the road
    for (let z = 30; z < 240; z += 12 + rr() * 2) {
      const zz = z + rr() * 3;
      if (side === -1 && zz > 132 && zz < 168) continue;
      spots.push({ x: side * (5.05 + rr() * 0.3), z: zz, rot: rr() * Math.PI, scale: 0.72 + rr() * 0.4 });
    }
    // verge planting down the two side streets
    for (const sx of [-74, 74]) {
      for (let z = 8; z < 272; z += 22) {
        spots.push({ x: sx + side * (6.4 + rr() * 0.6), z: z + rr() * 2, rot: rr() * Math.PI, scale: 0.7 + rr() * 0.3 });
      }
    }
    // garden palms scattered through the rings
    for (let i = 0; i < (LOWPROF ? 5 : 10); i++) {
      spots.push({ x: side * (30 + rr() * 55), z: -20 + rr() * 300, rot: rr() * Math.PI, scale: 0.6 + rr() * 0.45 });
    }
  }
  // the hero palm in front of Villa 27, and a smaller one at the drive
  spots.push({ x: -9.9, z: 146.0, rot: 0.7, scale: 0.25, abs: 0.70 });
  // garden palms: one at the frame edge of the garden-elevation ending, one
  // further back so the lawn has depth instead of a hard green edge
  spots.push({ x: -31.2, z: 163.8, rot: 1.15, scale: 0.58 });
  spots.push({ x: -40.5, z: 163.0, rot: 2.3, scale: 0.55 });
  palms(scene, spots, frondTex);

  // low planting along both verges: shrub clumps and spiky rosettes
  {
    const rP = rng(5150);
    const clumpGeo = LOWPROF
      ? merge([
          new THREE.SphereGeometry(0.55, 4, 3),
          (() => { const g2 = new THREE.SphereGeometry(0.42, 4, 3); g2.translate(0.42, 0.12, 0.18); return g2; })(),
        ])
      : merge([
          new THREE.SphereGeometry(0.55, 5, 4),
          (() => { const g2 = new THREE.SphereGeometry(0.42, 5, 4); g2.translate(0.42, 0.12, 0.18); return g2; })(),
          (() => { const g3 = new THREE.SphereGeometry(0.38, 6, 5); g3.translate(-0.36, 0.08, -0.26); return g3; })(),
        ]);
    const spotsP = [];
    for (const side of [-1, 1]) {
      for (let z = 22; z < 246; z += 2.6) {
        if (rP() > (LOWPROF ? 0.34 : 0.55)) continue;
        spotsP.push({ x: side * (9.15 + rP() * 0.9), z: z + rP() * 1.2, s: 0.55 + rP() * 0.6 });
      }
      for (let z = 26; z < 244; z += (LOWPROF ? 12 : 7.5)) {
        spotsP.push({ x: side * (8.55 + rP() * 0.25), z: z + rP() * 2, s: 0.45 + rP() * 0.35 });
      }
    }
    const shrubs = new THREE.InstancedMesh(clumpGeo, new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), spotsP.length);
    const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3();
    const up4 = new THREE.Vector3(0, 1, 0), c4 = new THREE.Color();
    spotsP.forEach((p, i) => {
      q4.setFromAxisAngle(up4, rP() * 6.283);
      v4.set(p.x, 0.30 * p.s, p.z);
      s4.set(p.s * (1.1 + rP() * 0.5), p.s * (0.85 + rP() * 0.5), p.s * (1.1 + rP() * 0.5));
      m4.compose(v4, q4, s4);
      shrubs.setMatrixAt(i, m4);
      c4.setHSL(0.235 + rP() * 0.05, 0.40 + rP() * 0.2, 0.17 + rP() * 0.10, THREE.SRGBColorSpace);
      shrubs.setColorAt(i, c4);
    });
    shrubs.instanceColor.needsUpdate = true;
    shrubs.castShadow = true;
    shrubs.frustumCulled = false;
    scene.add(shrubs);
  }

  // street lamps down both verges
  const lampParts = [];
  for (const side of [-1, 1]) {
    for (let z = 30; z < 240; z += 26) {
      const x = side * 5.75;
      lampParts.push(box(0.14, 6.2, 0.14, x, 3.1, z));
      lampParts.push(box(0.5, 0.12, 1.5, x - side * 0.55, 6.2, z));
    }
  }
  const lamps = new THREE.Mesh(merge(lampParts), mat(0x565651, 0.7, 0.3));
  lamps.castShadow = true;
  scene.add(lamps);
  // warm lamp heads, and a few pools of light on the paving at dusk
  for (const side of [-1, 1]) {
    for (let z = 30; z < 240; z += 26) {
      const x = side * 5.75;
      groups.lit.push(box(0.42, 0.1, 1.35, x - side * 0.55, 6.13, z));
      // the glowing head itself, bright enough to bloom, so the source is visible
      groups.lampGlow.push(box(0.3, 0.13, 1.05, x - side * 0.55, 6.11, z));
      groups.lampGlow.push(box(0.16, 0.05, 0.5, x - side * 0.55, 6.04, z));
    }
    for (const z of [98, 166]) {
      const pl = new THREE.PointLight(0xffb877, 16, 21, 2);
      pl.position.set(side * 6.9, 6.0, z);
      scene.add(pl);
    }
  }

  // street signage: a plate on a post at the kerb, the way the reference has them
  {
    const signParts = [];
    const plates = [];
    for (const [sx, sz] of [[-5.65, 64], [5.65, 150], [-5.65, 205]]) {
      signParts.push(box(0.08, 2.5, 0.08, sx, 1.25, sz));
      plates.push(box(0.06, 0.62, 0.95, sx, 2.35, sz));
    }
    const signs = new THREE.Mesh(merge(signParts), mat(0x6a6a66, 0.7, 0.3));
    signs.castShadow = true;
    scene.add(signs);
    const plateMesh = new THREE.Mesh(merge(plates), mat(0x24506b, 0.8, 0.2));
    plateMesh.castShadow = true;
    scene.add(plateMesh);
  }

  // parked cars on the aprons: empty kerbs are what make a street read as a model
  const carColours = [0xe9eae7, 0x2b3238, 0x8b8f93, 0x1e2b3c, 0x6f3b34];
  const carSpots = [];   // the reel's stretch of street has no parked cars

  const carShadowTex = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128;
    const g2 = c.getContext('2d');
    const gd = g2.createRadialGradient(32, 64, 3, 32, 64, 62);
    gd.addColorStop(0, 'rgba(0,0,0,0.66)');
    gd.addColorStop(0.5, 'rgba(0,0,0,0.34)');
    gd.addColorStop(1, 'rgba(0,0,0,0)');
    g2.fillStyle = gd; g2.fillRect(0, 0, 64, 128);
    return new THREE.CanvasTexture(c);
  })();
  const carShadowMat = new THREE.MeshBasicMaterial({ map: carShadowTex, transparent: true, depthWrite: false });
  const carGlassMat = new THREE.MeshStandardMaterial({ color: 0x0c1014, roughness: 0.08, metalness: 0.5 });
  const carTrimMat = new THREE.MeshStandardMaterial({ color: 0x191b1d, roughness: 0.75 });
  const carWheelMat = mat(0x14100e, 0.9);
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xb9bcc0, roughness: 0.35, metalness: 0.7 });
  const headMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.3, 1.7), toneMapped: false });
  const tailMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 0.22, 0.12), toneMapped: false });
  for (const [cx, cz, rot, ci] of carSpots) {
    const L = 4.5, W = 1.86;
    const car = new THREE.Group();
    car.position.set(cx, 0.02, cz);
    car.rotation.y = rot;
    // a paved bay under it, so the car sits on something, not on the lawn
    groups.walk.push(box(2.5, 0.07, 5.6, cx, 0.045, cz));
    // body: a real side profile extruded across the width, so the car has a
    // bonnet, a raked screen and a boot instead of stacked boxes
    const prof = new THREE.Shape();
    // outline run front-to-rear along the bottom with the two wheel arches cut
    // into it, then up the tail, over the roof and down the nose: the arches are
    // what stop a parked car reading as a box on wheels
    const AR = 0.46, WX = 1.40;
    prof.moveTo(L / 2 - 0.28, 0.26);
    prof.lineTo(WX + AR, 0.26);
    prof.absarc(WX, 0.26, AR, 0, Math.PI, false);
    prof.lineTo(-WX + AR, 0.26);
    prof.absarc(-WX, 0.26, AR, 0, Math.PI, false);
    prof.lineTo(-L / 2 + 0.10, 0.26);
    prof.quadraticCurveTo(-L / 2 - 0.02, 0.34, -L / 2 + 0.04, 0.58);
    prof.quadraticCurveTo(-L / 2 + 0.10, 0.78, -L / 2 + 0.28, 0.94);
    prof.quadraticCurveTo(-L / 2 + 0.64, 1.30, -L / 2 + 1.16, 1.33);
    prof.lineTo(L / 2 - 2.55, 1.35);
    prof.quadraticCurveTo(L / 2 - 2.05, 1.34, L / 2 - 1.70, 1.22);
    prof.quadraticCurveTo(L / 2 - 1.34, 0.90, L / 2 - 0.86, 0.82);
    prof.quadraticCurveTo(L / 2 - 0.30, 0.74, L / 2 - 0.06, 0.56);
    prof.quadraticCurveTo(L / 2 + 0.02, 0.32, L / 2 - 0.28, 0.26);
    const bodyGeo = new THREE.ExtrudeGeometry(prof, { depth: W, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 5 });
    bodyGeo.translate(0, 0, -W / 2);
    bodyGeo.rotateY(-Math.PI / 2);
    const body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: carColours[ci], roughness: 0.3, metalness: 0.55 }));
    body.castShadow = true; body.receiveShadow = true;
    car.add(body);
    // glasshouse, inset a touch so it reads as glazing inside the body
    const gp = new THREE.Shape();
    gp.moveTo(L / 2 - 1.75, 0.92);
    gp.quadraticCurveTo(L / 2 - 2.08, 1.24, L / 2 - 2.55, 1.27);
    gp.lineTo(-L / 2 + 1.18, 1.25);
    gp.quadraticCurveTo(-L / 2 + 0.66, 1.22, -L / 2 + 0.30, 0.92);
    gp.lineTo(L / 2 - 1.75, 0.92);
    const glassGeo = new THREE.ExtrudeGeometry(gp, { depth: W * 0.995, bevelEnabled: false, curveSegments: 5 });
    glassGeo.translate(0, 0, -W * 0.4975);
    glassGeo.rotateY(-Math.PI / 2);
    car.add(new THREE.Mesh(glassGeo, carGlassMat));
    const wheelParts = [];
    for (const dx of [-0.88, 0.88]) {
      for (const dz of [-1.40, 1.40]) {
        const w = new THREE.CylinderGeometry(0.37, 0.37, 0.26, 14);
        w.rotateZ(Math.PI / 2);
        w.translate(dx, 0.37, dz);
        wheelParts.push(w);
      }
    }
    const wheelsMesh = new THREE.Mesh(merge(wheelParts), carWheelMat);
    wheelsMesh.castShadow = true;
    car.add(wheelsMesh);
    // alloy rims on the outer face, so the wheel reads as a wheel and not a disc
    const rimParts = [];
    for (const dx of [-0.98, 0.98]) {
      for (const dz of [-1.40, 1.40]) {
        const r = new THREE.CylinderGeometry(0.235, 0.235, 0.03, 12);
        r.rotateZ(Math.PI / 2);
        r.translate(dx, 0.37, dz);
        rimParts.push(r);
      }
    }
    car.add(new THREE.Mesh(merge(rimParts), rimMat));
    // lamps at both ends, so a parked car still reads as a car at dusk
    for (const sx of [-0.6, 0.6]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.05), headMat);
      hl.position.set(sx, 0.74, L / 2 - 0.02); car.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.13, 0.05), tailMat);
      tl.position.set(sx, 0.8, -L / 2 + 0.02); car.add(tl);
    }
    // contact shadow, so the car is planted instead of floating
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(W + 1.3, L + 1.6), carShadowMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.004;
    car.add(sh);
    scene.add(car);
  }

  // manholes and driveway aprons on the road
  const marks = [];
  for (let z = 40; z < 240; z += 46) marks.push(box(0.7, 0.02, 0.7, 2.2, 0.012, z));
  for (let z = 52; z < 240; z += 58) marks.push(box(3.0, 0.02, 0.06, 0, 0.012, z));
  const markMesh = new THREE.Mesh(merge(marks), mat(0x3a3a38, 0.9));
  scene.add(markMesh);

  // (no skyline blocks: the horizon is carried by fog and the desert band)

  // anchors the UI pills ride on
  anchors['28'] = new THREE.Vector3(-13, 6.5, 63);
  anchors['25'] = new THREE.Vector3(13, 6.0, 96);
  anchors['30'] = new THREE.Vector3(-13, 6.2, 121);
  anchors['27'] = new THREE.Vector3(-13, 5.6, 150);

  // merge each material bucket into a single draw call
  /* glass: a vertical sky-to-room gradient baked into the map, so panes read as
     reflecting glass instead of flat panels */
  const glassTex = (() => {
    const c = document.createElement('canvas'); c.width = 4; c.height = 128;
    const g2 = c.getContext('2d');
    const lg = g2.createLinearGradient(0, 0, 0, 128);
    lg.addColorStop(0.00, '#b6d2e2');
    lg.addColorStop(0.26, '#5c7688');
    lg.addColorStop(0.52, '#25313a');
    lg.addColorStop(1.00, '#12181c');
    g2.fillStyle = lg; g2.fillRect(0, 0, 4, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const washMat = (m) => {
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = 'varying vec3 vWPos;\n' + sh.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n  vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'varying vec3 vWPos;\n' + sh.fragmentShader.replace(
        '#include <map_fragment>',
        '#include <map_fragment>\n  float gWash = clamp(smoothstep(-14.0, 15.0, vWPos.x) * 0.64 + smoothstep(0.5, 8.0, vWPos.y) * 0.36, 0.0, 1.0);\n  diffuseColor.rgb *= mix(vec3(1.02, 1.00, 0.97), vec3(0.97, 0.99, 1.04), gWash);');
    };
    m.customProgramCacheKey = () => 'wash1';
    return m;
  };
  const bucketMat = {
    render: washMat(pbr('stucco', { color: 0xfbf9f4, normalScale: 0.85 })),
    render2: washMat(pbr('stucco2', { color: 0xf1ebe0, normalScale: 0.9 })),
    render3: washMat(pbr('stucco2', { color: 0xe4e3dd, normalScale: 1.0 })),
    stone: pbr('stucco2', { color: 0xa9a69f, normalScale: 1.8, roughMul: 1.05 }),
    warm: pbr('stucco2', { color: 0xf3ece0 }),
    trim: pbr('wood', { color: 0x8f7350, roughMul: 0.85 }),
    wood: pbr('paving', { color: 0xb98a5a, roughMul: 0.85 }),
    timber: pbr('wood', { color: 0x5a4633, roughMul: 0.72, normalScale: 1.1 }),
    roof: (() => { const m = pbr('plaster', { color: 0xffffff, normalScale: 1.3, roughMul: 0.9 }); m.map = tileTexture('#b3654a', '#7d4029'); m.color.set(0xffffff); m.roughness = 0.86; return m; })(),
    roof2: (() => { const m = pbr('plaster', { color: 0xffffff, normalScale: 1.5, roughMul: 0.95 }); m.map = tileTexture('#a89583', '#6f6155'); m.color.set(0xffffff); m.roughness = 0.9; return m; })(),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x6f8b9d, roughness: 0.07, metalness: 0.22, envMapIntensity: 2.5, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: 0.62 }),
    lawn: pbr('grassg', { color: 0x9cc063 }),
    hedge: (() => { const m = pbr('grassg', { color: 0xffffff, normalScale: 1.5 }); m.map = hedgeTexture(); m.color.set(0x9dbb6e); m.roughness = 0.94; return m; })(),
    walk: pbr('paving', { color: 0xcfc8bb, normalScale: 1.5 }),
    interior: pbr('stone', { color: 0xe6dcc7, normalScale: 0.55 }),
    interiorFloor: pbr('paving', { color: 0xcdb695, normalScale: 0.35, roughMul: 0.85 }),
    interiorWall: new THREE.MeshStandardMaterial({ color: 0xf1e8d6, roughness: 0.92 }),
    rug: new THREE.MeshStandardMaterial({ color: 0x6b5b48, roughness: 0.98 }),
    sofa: new THREE.MeshStandardMaterial({ color: 0x9a9184, roughness: 0.95 }),
    cushion: new THREE.MeshStandardMaterial({ color: 0xb8794f, roughness: 0.95 }),
    art: new THREE.MeshStandardMaterial({ color: 0x2c2a26, roughness: 0.7 }),
    cove: new THREE.MeshBasicMaterial({ color: 0xffdcb0 }),
    lamp: new THREE.MeshBasicMaterial({ color: 0xffe6c0 }),
    hallGlass: new THREE.MeshPhysicalMaterial({ color: 0x9fb0b6, roughness: 0.06, metalness: 0.0, transparent: true, opacity: 0.10, envMapIntensity: 0.7 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x20242a, roughness: 0.42, metalness: 0.72 }),
    door: pbr('stucco', { color: 0xdad0bb, normalScale: 0.45, roughMul: 0.62 }),
    lit: new THREE.MeshBasicMaterial({ color: 0xc3d2da }),
    litSoft: new THREE.MeshStandardMaterial({ color: 0x8f9aa0, emissive: 0xffe2c0, emissiveIntensity: 0.12, roughness: 1 }),
    lampGlow: new THREE.MeshBasicMaterial({ color: 0xd8d2c4 }),
  };
  for (const key of Object.keys(bucketMat)) {
    const list = groups[key];
    if (!list || !list.length) continue;
    const mesh = new THREE.Mesh(merge(list), bucketMat[key]);
    mesh.name = key;
    mesh.castShadow = key !== 'lawn' && key !== 'walk' && key !== 'lit' && key !== 'litSoft' && key !== 'lampGlow';
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
  return { anchors, sun };
}

/* ── the camera: one spline, high above the estate to inside the hall ── */
const PATH = [
  { p: [86, 78, -120], l: [0, 0, 165] },          // aerial, high over the estate like a drone
  { p: [52, 46, -20],   l: [0, 2, 128] },
  { p: [10, 15, 26],    l: [0, 2, 92] },
  { p: [1.5, 1.66, 40], l: [-0.8, 1.62, 74] }, // street level, on the road just right of centre
  { p: [1.3, 1.66, 78], l: [-0.6, 1.6, 126] },
  { p: [1.6, 1.66, 112], l: [-1.2, 1.8, 154] },
  { p: [4.2, 1.70, 140], l: [-8, 3.0, 150] },   // crossing to the far kerb, turning to face the villa
  { p: [7.0, 1.88, 150.4], l: [-13, 3.9, 150.2] }, // arrival: head-on from the far kerb, the whole house in frame
  { p: [5.0, 2.25, 147.0], l: [-1.6, 2.1, 172.0] }, // easing back out onto the road
  { p: [3.4, 2.90, 139.5], l: [-2.6, 2.0, 186.0] }, // rising off the kerb, into the road
  { p: [2.4, 3.55, 128.0], l: [-3.0, 1.9, 204.0] }, // settling: down the street at dusk, the villa on the left
];

export function createWorld(canvas, opts = {}) {
  const quality = opts.quality || 'auto';
  LOWPROF = quality === 'low';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, quality === 'low' ? 1.25 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;

  // golden-hour sky drives ambient light and reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  new RGBELoader().load('img/hdri/golden2.hdr', (hdr) => {
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    // the dome is the visible sky; the HDRI only lights and reflects
    scene.backgroundIntensity = 0.9;
    const env = pmrem.fromEquirectangular(hdr).texture;
    scene.environment = env;

    scene.environmentIntensity = 0.38;
    hdr.dispose(); pmrem.dispose();
  });

  const parts = buildWorld(renderer);
  const { scene, sun } = parts;
  const estate = buildEstate(parts);

  const shadows = quality !== 'low';
  if (shadows) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const c = sun.shadow.camera;
    c.left = -42; c.right = 42; c.top = 42; c.bottom = -42; c.near = 40; c.far = 900;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.03;
    c.updateProjectionMatrix();
    sun.target.position.set(0, 0, 150);
    scene.add(sun.target);
    scene.traverse(o => { if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(mm => { mm.needsUpdate = true; }); } });
  }

  // nothing in the world moves except the camera and the sky dome: freeze every
  // static matrix so the renderer stops recomposing the whole graph each frame
  scene.traverse(o => {
    if (o === skyDome) return;
    if (o.isMesh || o.isInstancedMesh || o.isGroup) { o.matrixAutoUpdate = false; o.updateMatrix(); }
  });

  // warm interior light so the hall reads once the camera is inside
  const porchLight = new THREE.PointLight(0xffe0b0, 1.1, 12, 2);
  porchLight.position.set(-12.0, 2.6, 150);
  scene.add(porchLight);
  const hallLight = new THREE.PointLight(0xffd9a8, 3.5, 26, 2);
  hallLight.position.set(-18, 2.6, 150);
  scene.add(hallLight);

  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 6000);


  let composer = null, bloom = null;
  const NOCOMP = location.search.includes('nocomp');
  if (shadows && !NOCOMP) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.11, 0.5, 1.42);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }
  const posCurve = new THREE.CatmullRomCurve3(PATH.map(k => new THREE.Vector3(...k.p)), false, 'catmullrom', 0.35);
  const lookCurve = new THREE.CatmullRomCurve3(PATH.map(k => new THREE.Vector3(...k.l)), false, 'catmullrom', 0.35);
  const tmpV = new THREE.Vector3(), tmpL = new THREE.Vector3();

  let progress = 0, want = 0;
  let running = true;

  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (composer) composer.setSize(w, h);
  }

  function apply() {
    const t = Math.min(1, Math.max(0, progress));
    posCurve.getPoint(t, tmpV);
    lookCurve.getPoint(t, tmpL);
    camera.position.copy(tmpV);
    camera.lookAt(tmpL);
    if (skyDome) skyDome.position.copy(tmpV);
    // keep the shadow box around the camera so the map stays sharp
    if (shadows) {
      sun.target.position.set(tmpV.x, 0, tmpV.z + 18);
      sun.target.updateMatrixWorld();
      sun.position.set(tmpV.x + SUNOFF.x * 420, SUNOFF.y * 420, tmpV.z + SUNOFF.z * 420);
    }
  }

  function project(id) {
    const v = estate.anchors[id];
    if (!v) return null;
    const p = v.clone().project(camera);
    if (p.z > 1) return null;
    return { x: (p.x * 0.5 + 0.5) * innerWidth, y: (-p.y * 0.5 + 0.5) * innerHeight, z: p.z };
  }

  function frame() {
    if (!running) return;
    progress += (want - progress) * 0.12;
    apply();
    if (composer) composer.render(); else renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  resize();
  apply();
  requestAnimationFrame(frame);
  addEventListener('resize', resize);

  if (location.search.includes('probe')) setTimeout(() => {
    let cast = 0, recv = 0, tot = 0;
    scene.traverse(o => { if (o.isMesh) { tot++; if (o.castShadow) cast++; if (o.receiveShadow) recv++; } });
    const sc = sun.shadow.camera;
    sc.updateMatrixWorld(); sc.updateProjectionMatrix();
    const v = new THREE.Vector3(2, 2, 48).applyMatrix4(sc.matrixWorldInverse).applyMatrix4(sc.projectionMatrix);
    let tris = 0, meshes = 0, inst = 0;
    scene.traverse(o => {
      if (!o.isMesh || !o.geometry) return;
      const g2 = o.geometry;
      const n = (g2.index ? g2.index.count : (g2.attributes.position ? g2.attributes.position.count : 0)) / 3;
      const c = o.isInstancedMesh ? o.count : 1;
      tris += n * c; meshes++; if (o.isInstancedMesh) inst += c;
    });
    const top = [];
    scene.traverse(o => {
      if (!o.isMesh || !o.geometry) return;
      const g3 = o.geometry;
      const n = (g3.index ? g3.index.count : (g3.attributes.position ? g3.attributes.position.count : 0)) / 3;
      const c = o.isInstancedMesh ? o.count : 1;
      top.push([Math.round(n * c), c, (o.name || o.material?.type || '?')]);
    });
    top.sort((a, b) => b[0] - a[0]);
    const byName = {}; scene.traverse(o => { if (!(o.isMesh || o.isInstancedMesh)) return; const g4 = o.geometry; if (!g4) return; const n4 = (g4.index ? g4.index.count : (g4.attributes.position ? g4.attributes.position.count : 0)) / 3; const k4 = o.name || ('anon:' + (o.material && o.material.color ? o.material.color.getHexString() : '?') + (o.isInstancedMesh ? ':inst' + o.count : '')); byName[k4] = (byName[k4] || 0) + Math.round(n4 * (o.isInstancedMesh ? o.count : 1)); }); document.title = JSON.stringify({ byName, top: top.slice(0, 8), tris: Math.round(tris), meshes, inst, cam: [+camera.position.x.toFixed(2), +camera.position.y.toFixed(2), +camera.position.z.toFixed(2)], look: [+tmpL.x.toFixed(1), +tmpL.z.toFixed(1)], i: sun.intensity, p: [sun.position.x|0, sun.position.y|0, sun.position.z|0], cs: sun.castShadow, sm: renderer.shadowMap.enabled, tp: renderer.shadowMap.type, ms: sun.shadow.mapSize.x, alloc: !!sun.shadow.map, cast, recv, tot, calls: renderer.info.render.calls, tri: renderer.info.render.triangles, env: scene.environmentIntensity, exp: renderer.toneMappingExposure, boxNDC: [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(3)], tgt: [sun.target.position.x|0, sun.target.position.z|0] });
  }, 2500);

  return {
    renderer, scene, camera,
    setProgress(t) { want = Math.min(1, Math.max(0, t)); },
    setProgressNow(t) { want = progress = Math.min(1, Math.max(0, t)); apply(); if (composer) composer.render(); else renderer.render(scene, camera); },
    get progress() { return progress; },
    project,
    stop() { running = false; },
  };
}
