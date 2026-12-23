/* ─────────────────────────────────────────────────────────────
   Dunes Estate — one continuous 3D world.
   Everything here is procedural geometry built at load time: no
   downloaded models, no photographic textures. The camera travels a
   single spline from high above the estate, down to the street, along
   it, and through the front door of Villa 27.
   ───────────────────────────────────────────────────────────── */
import * as THREE from './vendor/three.module.min.js';
import { RGBELoader } from './vendor/RGBELoader.js';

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
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const x = c.getContext('2d');
  x.clearRect(0, 0, 128, 128);
  x.fillStyle = '#ffffff';
  x.beginPath();
  x.moveTo(6, 64);
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    x.lineTo(6 + t * 116, 64 - Math.sin(t * Math.PI) * 44 - t * 6);
  }
  for (let i = 12; i >= 0; i--) {
    const t = i / 12;
    x.lineTo(6 + t * 116, 64 + Math.sin(t * Math.PI) * 40 + t * 6);
  }
  x.closePath(); x.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ── palette: warm golden hour ───────────────────────────────── */
const PAL = {
  render: 0xf2e4cf,
  stone:  0xe6d2b4,
  warm:   0xdcc09a,
  glass:  0x2b3742,
  trim:   0x4a3b2c,
  road:   0x585450,
  kerb:   0xd9d2c6,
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

/* ── the world ──────────────────────────────────────────────── */
export function buildWorld(renderer) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xf3d8b6, 150, 820);

  const groups = {
    render: [], stone: [], warm: [], trim: [], glass: [], lawn: [], hedge: [], walk: [], kerb: [], road: [],
  };

  /* sky dome: warm at the horizon, pale blue overhead */
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(900, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new THREE.Color(0x9fc0d8) },
        mid: { value: new THREE.Color(0xf3d9b6) },
        bot: { value: new THREE.Color(0xe8c79c) },
      },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `varying vec3 vP; uniform vec3 top; uniform vec3 mid; uniform vec3 bot;
        void main(){ float h = normalize(vP).y;
          vec3 c = mix(bot, mid, smoothstep(-0.05, 0.16, h));
          c = mix(c, top, smoothstep(0.10, 0.62, h));
          gl_FragColor = vec4(c, 1.0); }`,
    })
  );
  sky.name = 'skydome';
  scene.add(sky);

  /* sun */
  const sun = new THREE.DirectionalLight(0xffd9a8, 2.6);
  sun.position.set(-90, 46, 120);
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xf6e2c4, 0xb59c78, 1.15));
  const fill = new THREE.DirectionalLight(0xffe6c8, 0.5);
  fill.position.set(60, 30, -80);
  scene.add(fill);

  /* ── ground, road, kerbs, pavements ─────────────────────────── */
  const Z0 = -60, Z1 = 260;
  const groundGeo = new THREE.PlaneGeometry(900, 900);
  groundGeo.rotateX(-Math.PI / 2);
  const ground = new THREE.Mesh(groundGeo, pbrTiled('grass', { color: 0xcbb187, tile: 12, w: 900, l: 900 }));
  ground.receiveShadow = true;
  ground.position.set(0, -0.02, 100);
  scene.add(ground);

  const roadGeo = new THREE.PlaneGeometry(9.2, Z1 - Z0);
  roadGeo.rotateX(-Math.PI / 2);
  const road = new THREE.Mesh(roadGeo, pbrTiled('asphalt', { color: 0xa39a92, tile: 6, w: 9.2, l: Z1 - Z0 }));
  road.receiveShadow = true;
  road.position.set(0, 0, (Z0 + Z1) / 2);
  scene.add(road);

  for (const s of [-1, 1]) {
    const k = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, Z1 - Z0), pbr('paving', { color: 0xe6ded0 }));
    k.position.set(s * 4.76, 0.08, (Z0 + Z1) / 2);
    scene.add(k);
    const p = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, Z1 - Z0), pbrTiled('paving', { color: 0xd9d0c0, tile: 2.4, w: 2.3, l: Z1 - Z0 }));
    p.receiveShadow = true;
    p.position.set(s * 6.1, 0.07, (Z0 + Z1) / 2);
    scene.add(p);
  }
  return { scene, sun, groups, Z0, Z1 };
}

/* ── one villa: massing, glazing, parapet, boundary wall, planting ── */
function villa(g, side, zc, seed, opts = {}) {
  const r = rng(seed);
  const lotW = 22 + r() * 4;
  const front = 13.0 + r() * 1.8;           // distance from centre line
  const w = 13 + r() * 5;                    // width along the street
  const d = 9 + r() * 5;                     // depth away from the street
  const h1 = 3.9 + r() * 1.1;
  const x0 = side * front;
  const xc = side * (front + d / 2);

  // main mass
  g.render.push(box(d, h1, w, xc, h1 / 2, zc));
  // upper volume, set back and offset, on most villas
  const two = r() > 0.32;
  let h2 = 0;
  if (two) {
    h2 = 2.9 + r() * 0.9;
    const d2 = d * (0.55 + r() * 0.2);
    const w2 = w * (0.5 + r() * 0.3);
    const off = (r() - 0.5) * (w - w2) * 0.8;
    const x2 = side * (front + d2 / 2 + (d - d2) * (0.2 + r() * 0.3));
    g.render.push(box(d2, h2, w2, x2, h1 + h2 / 2, zc + off));
    // upper glazing band
    g.glass.push(box(0.12, h2 * 0.55, w2 * 0.62, x2 - side * (d2 / 2 + 0.05), h1 + h2 * 0.52, zc + off));
  }
  // parapet with a shadow reveal under it
  g.stone.push(box(d + 0.3, 0.26, w + 0.3, xc, h1 + 0.13, zc));
  g.trim.push(box(d + 0.34, 0.1, w + 0.34, xc, h1 - 0.1, zc));
  if (two) g.stone.push(box(d * 0.62, 0.24, w * 0.56, side * (front + d * 0.4), h1 + h2 + 0.12, zc));

  // street facade: glazed ground floor
  const gw = w * (0.45 + r() * 0.22);
  const gz = zc + (r() - 0.5) * (w - gw) * 0.6;
  g.glass.push(box(0.14, h1 * 0.72, gw, x0 - side * 0.06, h1 * 0.42, gz));
  const nMul = Math.max(2, Math.round(gw / 2.4));
  for (let i = 0; i <= nMul; i++) g.trim.push(box(0.18, h1 * 0.74, 0.09, x0 - side * 0.04, h1 * 0.42, gz - gw / 2 + (gw / nMul) * i));
  // warm stone fin / garage volume beside it
  const sw = w - gw - 1.2;
  if (sw > 2) {
    const sz = zc + (gz > zc ? -1 : 1) * (gw / 2 + sw / 2 + 0.5);
    g.warm.push(box(0.5, h1 * 0.92, sw, x0 - side * 0.2, h1 * 0.46, sz));
    g.trim.push(box(0.1, h1 * 0.5, sw * 0.7, x0 - side * 0.46, h1 * 0.3, sz)); // garage door
  }
  // pergola slats over part of the front
  if (r() > 0.55) {
    const pw = w * 0.34;
    for (let i = 0; i < 7; i++) {
      g.trim.push(box(2.2, 0.07, 0.1, x0 - side * 1.1, h1 * 0.86, zc + pw / 2 - i * (pw / 6)));
    }
  }
  // boundary wall with a gate gap
  const wallH = 1.5 + r() * 0.5;
  const gap = 4.2;
  const half = (lotW - gap) / 2;
  g.render.push(box(0.28, wallH, half, side * 11.4, wallH / 2, zc - (gap / 2 + half / 2)));
  g.render.push(box(0.28, wallH, half, side * 11.4, wallH / 2, zc + (gap / 2 + half / 2)));
  // gate posts
  g.trim.push(box(0.4, 2.0, 0.4, side * 11.4, 1.0, zc - gap / 2));
  g.trim.push(box(0.4, 2.0, 0.4, side * 11.4, 1.0, zc + gap / 2));
  // driveway
  g.walk.push(box(front - 11.4, 0.06, gap - 0.6, side * ((front + 11.4) / 2), 0.04, zc));
  // lawn + hedge between wall and street
  g.lawn.push(box(2.6, 0.08, lotW - 1, side * 9.6, 0.05, zc));
  g.hedge.push(box(0.9, 0.75, lotW - 4, side * 10.6, 0.42, zc));
  return { zc, side, front, w, d, h1 };
}

/* ── palms: one instanced trunk, one instanced crown ────────── */
function palms(scene, spots, frondTex) {
  const trunkGeo = new THREE.CylinderGeometry(0.16, 0.3, 8.4, 7, 1);
  trunkGeo.translate(0, 4.2, 0);
  const trunk = new THREE.InstancedMesh(trunkGeo, mat(PAL.trunk, 0.95), spots.length);
  const crownParts = [];
  for (let i = 0; i < 9; i++) {
    const p = new THREE.PlaneGeometry(3.1, 1.15);
    p.translate(1.55, 0, 0);
    p.rotateZ(-0.35 - (i % 3) * 0.12);
    p.rotateY((i / 9) * Math.PI * 2);
    p.translate(0, 8.35, 0);
    crownParts.push(p);
  }
  const crownGeo = merge(crownParts);
  const crownMat = new THREE.MeshStandardMaterial({
    map: frondTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide,
    color: PAL.frond, roughness: 0.85, emissive: 0x1c2a12, emissiveIntensity: 0.5,
  });
  const crown = new THREE.InstancedMesh(crownGeo, crownMat, spots.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  spots.forEach((s, i) => {
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), s.rot);
    const k = 0.85 + s.scale * 0.35;
    v.set(s.x, 0, s.z); sc.set(k, k, k);
    m.compose(v, q, sc);
    trunk.setMatrixAt(i, m); crown.setMatrixAt(i, m);
  });
  trunk.castShadow = crown.castShadow = true;
  scene.add(trunk, crown);
  return { trunk, crown };
}

/* ── Villa 27: the hero house, with a doorway you can walk through ── */
const V27 = { x: -13, z: 150, w: 17, d: 13, h: 4.6 };

function heroVilla(g, scene, interior) {
  const { x: x0, z: zc, w, d, h } = V27;
  const xc = x0 - d / 2;

  // ground floor, split so the entrance bay is recessed
  g.render.push(box(d, h, 5.2, xc, h / 2, zc - 5.9));            // left of the door
  g.render.push(box(d, h, 5.2, xc, h / 2, zc + 5.9));            // right of the door
  g.render.push(box(d, h - 2.9, 6.6, xc, 2.9 + (h - 2.9) / 2, zc)); // lintel over the entrance
  // upper volume
  g.render.push(box(d * 0.72, 3.3, w * 0.72, x0 - d * 0.42, h + 1.65, zc - 1.2));
  g.glass.push(box(0.12, 1.9, w * 0.5, x0 - d * 0.06, h + 1.7, zc - 1.2));
  g.stone.push(box(d + 0.4, 0.3, w + 0.4, xc, h + 0.15, zc));

  // entrance: portal frame, canopy, steps
  g.stone.push(box(0.5, 3.1, 0.42, x0 - 0.2, 1.55, zc - 3.3));
  g.stone.push(box(0.5, 3.1, 0.42, x0 - 0.2, 1.55, zc + 3.3));
  g.stone.push(box(1.5, 0.28, 7.4, x0 - 0.55, 2.95, zc));        // canopy
  g.walk.push(box(2.4, 0.12, 5.4, x0 + 1.2, 0.06, zc));          // entrance paving
  // glazed front either side of the door
  g.glass.push(box(0.12, 2.5, 4.4, x0 - 0.04, 1.35, zc - 5.5));
  g.glass.push(box(0.12, 2.5, 4.4, x0 - 0.04, 1.35, zc + 5.5));
  // mullions
  for (const dz of [-7.2, -5.5, -3.8, 3.8, 5.5, 7.2]) g.trim.push(box(0.16, 2.6, 0.1, x0 - 0.02, 1.35, zc + dz));

  // door leaf, standing open inward
  g.trim.push(box(0.08, 2.62, 1.0, x0 - 0.9, 1.31, zc - 1.55));

  // boundary wall + gate for the hero plot
  g.render.push(box(0.3, 1.7, 9.4, -11.4, 0.85, zc - 12.6));
  g.render.push(box(0.3, 1.7, 9.4, -11.4, 0.85, zc + 12.6));
  g.trim.push(box(0.45, 2.2, 0.45, -11.4, 1.1, zc - 7.9));
  g.trim.push(box(0.45, 2.2, 0.45, -11.4, 1.1, zc + 7.9));
  g.walk.push(box(1.6, 0.08, 15.8, -12.2, 0.05, zc));
  g.lawn.push(box(2.6, 0.08, 24, -9.6, 0.05, zc));
  g.hedge.push(box(0.9, 0.8, 16, -10.6, 0.45, zc));

  /* the hall behind the door: floor, ceiling, walls, garden beyond */
  const hallD = 8.2, hallZ = 7.6;
  interior.push(box(11, 0.1, hallZ, x0 - 5.5, 0.05, zc));            // floor
  interior.push(box(11, 0.12, hallZ, x0 - 5.5, 3.15, zc));           // ceiling
  interior.push(box(11, 3.1, 0.16, x0 - 5.5, 1.55, zc - hallZ / 2)); // wall
  interior.push(box(11, 3.1, 0.16, x0 - 5.5, 1.55, zc + hallZ / 2)); // wall
  interior.push(box(0.16, 3.1, hallZ, x0 - 11, 1.55, zc));           // back wall
  interior.push(box(0.14, 2.4, 5.6, x0 - 10.9, 1.35, zc));           // rear glazing
  // a low bench and a console so the hall has depth
  interior.push(box(2.4, 0.42, 0.9, x0 - 7.4, 0.42, zc - 2.4));
  interior.push(box(0.5, 1.0, 2.2, x0 - 9.6, 0.5, zc + 2.6));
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
      if (side === -1 && Math.abs(z - V27.z) < 14) continue;
      lots.push({ side, z: z + (side > 0 ? 5 : 0) });
    }
  }
  lots.forEach((l, i) => villa(groups, l.side, l.z, 1000 + i * 37));

  // neighbourhood behind the street: two more rows each side
  const rn = rng(4242);
  for (const ring of [1, 2]) {
    for (const side of [-1, 1]) {
      for (let z = 10; z <= 250; z += 20 + rn() * 6) {
        const off = 13 + ring * (26 + rn() * 8);
        const w = 12 + rn() * 8, d = 10 + rn() * 6, h = 3.6 + rn() * 1.6;
        const x = side * (off + d / 2);
        groups.render.push(box(d, h, w, x, h / 2, z));
        if (rn() > 0.4) {
          const h2 = 2.6 + rn() * 1.2;
          groups.stone.push(box(d * 0.7, h2, w * 0.7, x + side * d * 0.1, h + h2 / 2, z + (rn() - 0.5) * 3));
        }
        groups.stone.push(box(d + 0.3, 0.24, w + 0.3, x, h + 0.12, z));
        groups.lawn.push(box(d + 8, 0.08, w + 6, x, 0.04, z));
        if (rn() > 0.5) groups.hedge.push(box(1.2, 0.7, w + 2, x - side * (d / 2 + 2), 0.4, z));
      }
    }
  }

  heroVilla(groups, scene, groups.interior = []);

  // palms along both verges, plus a few in the gardens
  const spots = [];
  const rr = rng(7);
  for (const side of [-1, 1]) {
    for (let z = 16; z < 250; z += 11.5) {
      spots.push({ x: side * (8.9 + rr() * 0.5), z: z + rr() * 1.6, rot: rr() * Math.PI, scale: rr() });
    }
  }
  palms(scene, spots, frondTex);

  // distant skyline, hazed by fog
  const skyParts = [];
  const rs = rng(99);
  for (let i = 0; i < 22; i++) {
    const w = 7 + rs() * 11, h = 34 + rs() * 96, d = 7 + rs() * 10;
    skyParts.push(box(w, h, d, -300 + i * 30 + rs() * 10, h / 2, 620 + rs() * 90));
  }
  const skyline = new THREE.Mesh(merge(skyParts), mat(0xb9c3cc, 1));
  scene.add(skyline);

  // anchors the UI pills ride on
  anchors['28'] = new THREE.Vector3(-13, 6.5, 63);
  anchors['25'] = new THREE.Vector3(13, 6.0, 96);
  anchors['30'] = new THREE.Vector3(-13, 6.2, 121);
  anchors['27'] = new THREE.Vector3(-13, 5.6, 150);

  // merge each material bucket into a single draw call
  const bucketMat = {
    render: pbr('stucco', { color: 0xfaf3e8 }),
    stone: pbr('stone', { color: 0xf0e6d6, normalScale: 0.6 }),
    warm: pbr('stucco2', { color: 0xf0dcbe }),
    trim: pbr('wood', { color: 0x7a6248, roughMul: 0.85 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x1d2a33, roughness: 0.06, metalness: 0.1, envMapIntensity: 1.6, clearcoat: 1, clearcoatRoughness: 0.06 }),
    lawn: pbr('grass', { color: 0x86a05a }),
    hedge: pbr('grass', { color: 0x5d7a42 }),
    walk: pbr('paving', { color: 0xe2d9c9 }),
    interior: pbr('stone', { color: 0xf6f0e4, normalScale: 0.4 }),
  };
  for (const key of Object.keys(bucketMat)) {
    const list = groups[key];
    if (!list || !list.length) continue;
    const mesh = new THREE.Mesh(merge(list), bucketMat[key]);
    mesh.castShadow = key !== 'lawn' && key !== 'walk';
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
  return { anchors, sun };
}

/* ── the camera: one spline, high above the estate to inside the hall ── */
const PATH = [
  { p: [96, 62, -46], l: [0, 0, 120] },       // aerial, looking down the estate
  { p: [42, 34, 4],     l: [0, 3, 108] },
  { p: [10, 15, 26],    l: [0, 2, 92] },
  { p: [0.8, 1.68, 40], l: [0.8, 1.5, 90] }, // street level
  { p: [0.9, 1.68, 78], l: [0.9, 1.5, 128] },
  { p: [0.6, 1.68, 116], l: [0.4, 1.6, 166] },
  { p: [-1.6, 1.66, 140], l: [-11, 1.8, 149] }, // turning to the villa
  { p: [-6.2, 1.66, 146.6], l: [-13, 1.7, 150] },
  { p: [-11.0, 1.64, 149.2], l: [-20, 1.6, 150] },
  { p: [-15.0, 1.62, 149.6], l: [-24, 1.5, 150] }, // through the door
  { p: [-20.0, 1.60, 149.6], l: [-27, 1.4, 150] },
];

export function createWorld(canvas, opts = {}) {
  const quality = opts.quality || 'auto';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, quality === 'low' ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  // golden-hour sky drives ambient light and reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  new RGBELoader().load('img/hdri/golden.hdr', (hdr) => {
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    const env = pmrem.fromEquirectangular(hdr).texture;
    scene.environment = env;
    scene.background = env;
    if (scene.getObjectByName('skydome')) scene.getObjectByName('skydome').visible = false;
    scene.environmentIntensity = 0.85;
    hdr.dispose(); pmrem.dispose();
  });

  const parts = buildWorld(renderer);
  const { scene, sun } = parts;
  const estate = buildEstate(parts);

  const shadows = quality !== 'low';
  if (shadows) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const c = sun.shadow.camera;
    c.left = -70; c.right = 70; c.top = 70; c.bottom = -70; c.near = 1; c.far = 420;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.03;
  }

  // warm interior light so the hall reads once the camera is inside
  const porchLight = new THREE.PointLight(0xffe0b0, 26, 16, 2);
  porchLight.position.set(-12.0, 2.6, 150);
  scene.add(porchLight);
  const hallLight = new THREE.PointLight(0xffd9a8, 22, 26, 2);
  hallLight.position.set(-18, 2.6, 150);
  scene.add(hallLight);

  const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 1400);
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
  }

  function apply() {
    const t = Math.min(1, Math.max(0, progress));
    posCurve.getPoint(t, tmpV);
    lookCurve.getPoint(t, tmpL);
    camera.position.copy(tmpV);
    camera.lookAt(tmpL);
    // keep the shadow box around the camera so the map stays sharp
    if (shadows) {
      sun.target.position.set(tmpV.x, 0, tmpV.z + 18);
      sun.target.updateMatrixWorld();
      sun.position.set(tmpV.x - 90, 46, tmpV.z + 130);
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
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  resize();
  apply();
  requestAnimationFrame(frame);
  addEventListener('resize', resize);

  return {
    renderer, scene, camera,
    setProgress(t) { want = Math.min(1, Math.max(0, t)); },
    setProgressNow(t) { want = progress = Math.min(1, Math.max(0, t)); apply(); renderer.render(scene, camera); },
    get progress() { return progress; },
    project,
    stop() { running = false; },
  };
}
