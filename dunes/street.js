import * as THREE from './vendor/three.module.min.js';

/* ─────────────────────────────────────────────────────────────
   Dunes Estate — the street.
   One continuous 3D world: an aerial approach, a street you scroll
   down, and a villa you walk into. Everything here is built from
   code: geometry, canvas textures, no outside assets.
   ───────────────────────────────────────────────────────────── */

const ROAD_HALF = 4.0;      // asphalt half width
const WALK_HALF = 5.6;      // outer edge of the sidewalk
const VILLA_LINE = 15.2;    // villa frontage distance from centre
const VILLA_COUNT = 14;
const TARGET = 6;           // index of villa 27

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);

/* street centre line — a gentle bend, like the reel */
const pathX = z => 3.1 * Math.sin((z + 30) * 0.0215);
const pathYaw = z => Math.atan2(pathX(z + .5) - pathX(z - .5), 1);

/* ── canvas textures ─────────────────────────────────────────── */
function cv(size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return [c, c.getContext('2d')];
}
function noise(ctx, size, amount, alpha) {
  const img = ctx.getImageData(0, 0, size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - .5) * amount;
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
    if (alpha != null) img.data[i + 3] = alpha;
  }
  ctx.putImageData(img, 0, 0);
}
function tex(draw, repeat = 1, size = 256) {
  const [c, ctx] = cv(size);
  draw(ctx, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 4;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const texAsphalt = tex((ctx, s) => {
  ctx.fillStyle = '#8d8983'; ctx.fillRect(0, 0, s, s);
  noise(ctx, s, 26);
  for (let i = 0; i < 220; i++) {
    ctx.fillStyle = `rgba(${20 + Math.random() * 40},${20 + Math.random() * 40},${18 + Math.random() * 38},.5)`;
    ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
  }
}, 22);

const texGrass = tex((ctx, s) => {
  ctx.fillStyle = '#5c8a37'; ctx.fillRect(0, 0, s, s);
  noise(ctx, s, 34);
  for (let i = 0; i < 1400; i++) {
    const g = 110 + Math.random() * 80;
    ctx.strokeStyle = `rgba(${g * .55},${g},${g * .42},.5)`;
    ctx.beginPath();
    const x = Math.random() * s, y = Math.random() * s;
    ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - .5) * 3, y - 2 - Math.random() * 4);
    ctx.stroke();
  }
}, 40);

const texPaver = tex((ctx, s) => {
  ctx.fillStyle = '#c9bfae'; ctx.fillRect(0, 0, s, s);
  noise(ctx, s, 16);
  ctx.strokeStyle = 'rgba(120,112,100,.55)'; ctx.lineWidth = 2;
  const n = 4, step = s / n;
  for (let i = 0; i <= n; i++) {
    ctx.beginPath(); ctx.moveTo(i * step, 0); ctx.lineTo(i * step, s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i * step); ctx.lineTo(s, i * step); ctx.stroke();
  }
}, 6);

const texStone = tex((ctx, s) => {
  ctx.fillStyle = '#ddd0b9'; ctx.fillRect(0, 0, s, s);
  noise(ctx, s, 12);
}, 3);

const texFrond = (() => {
  const S = 256;
  const [c, ctx] = cv(S);
  ctx.clearRect(0, 0, S, S);
  ctx.lineCap = 'round';
  // rachis
  ctx.strokeStyle = '#6f8040';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(S / 2, S - 4); ctx.lineTo(S / 2, 10); ctx.stroke();
  // leaflets fanning out from the stem, drooping as they go
  for (let i = 0; i < 34; i++) {
    const t = i / 34;
    const y = S - 8 - t * (S - 26);
    const len = S * .5 * Math.sin(Math.PI * (.12 + t * .8)) + 8;
    for (const sgn of [-1, 1]) {
      const droop = 18 + t * 40;
      ctx.strokeStyle = i % 5 ? 'rgba(44,72,30,.98)' : 'rgba(78,112,46,.98)';
      ctx.lineWidth = 7 - t * 4;
      ctx.beginPath();
      ctx.moveTo(S / 2, y);
      ctx.quadraticCurveTo(S / 2 + sgn * len * .45, y - 12, S / 2 + sgn * len, y + droop * .45);
      ctx.stroke();
      // a second, shorter stroke gives the leaflet some body
      ctx.lineWidth = 3 - t * 1.6;
      ctx.beginPath();
      ctx.moveTo(S / 2 + sgn * len * .3, y + 2);
      ctx.quadraticCurveTo(S / 2 + sgn * len * .62, y - 4, S / 2 + sgn * len * .92, y + droop * .5);
      ctx.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
})();

/* sky reflection for glazing */
const texReflect = (() => {
  const [c, ctx] = cv(128);
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, 'rgba(206,226,244,.92)');
  g.addColorStop(.42, 'rgba(150,175,196,.5)');
  g.addColorStop(.72, 'rgba(90,104,116,.18)');
  g.addColorStop(1, 'rgba(40,44,48,.05)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();

const texTrunk = tex((ctx, s) => {
  ctx.fillStyle = '#8a7357'; ctx.fillRect(0, 0, s, s);
  noise(ctx, s, 18);
  for (let i = 0; i < 26; i++) {
    const y = Math.random() * s;
    ctx.strokeStyle = 'rgba(72,56,40,.45)';
    ctx.lineWidth = 1 + Math.random() * 2;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y + (Math.random() - .5) * 3); ctx.stroke();
  }
}, 3);

/* ── materials ───────────────────────────────────────────────── */
const M = {
  white: new THREE.MeshStandardMaterial({ color: 0xf7f3ea, roughness: .92, metalness: 0 }),
  stone: new THREE.MeshStandardMaterial({ color: 0xdcc8a9, roughness: .88, map: texStone }),
  stoneDark: new THREE.MeshStandardMaterial({ color: 0xc4b193, roughness: .9 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x2b3540, roughness: .08, metalness: .35, map: texReflect }),
  glassLight: new THREE.MeshStandardMaterial({ color: 0x35414c, roughness: .1, metalness: .3, map: texReflect }),
  reflect: new THREE.MeshBasicMaterial({ map: texReflect, transparent: true, opacity: .55, depthWrite: false }),
  glow: new THREE.MeshBasicMaterial({ color: 0xf6e6cd }),
  wood: new THREE.MeshStandardMaterial({ color: 0x513723, roughness: .78 }),
  woodDark: new THREE.MeshStandardMaterial({ color: 0x3a2a1d, roughness: .8 }),
  slat: new THREE.MeshStandardMaterial({ color: 0x5b4430, roughness: .82 }),
  paleDoor: new THREE.MeshStandardMaterial({ color: 0xe8e2d5, roughness: .8 }),
  asphalt: new THREE.MeshStandardMaterial({ map: texAsphalt, roughness: .92, color: 0xe2ded6 }),
  grass: new THREE.MeshStandardMaterial({ map: texGrass, roughness: 1, color: 0xd9e8c6 }),
  paver: new THREE.MeshStandardMaterial({ map: texPaver, roughness: .9, color: 0xd8d0c1 }),
  curb: new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: .9 }),
  trunk: new THREE.MeshStandardMaterial({ color: 0xa89070, roughness: .95, map: texTrunk }),
  trunkDark: new THREE.MeshStandardMaterial({ color: 0x6a5232, roughness: .95 }),
  frond: new THREE.MeshStandardMaterial({ map: texFrond, transparent: true, alphaTest: .16, side: THREE.DoubleSide, depthWrite: true, roughness: .8, color: 0xdfecc8, emissive: 0x1a2c10, emissiveIntensity: .45 }),
  hedge: new THREE.MeshStandardMaterial({ color: 0x3d5730, roughness: 1 }),
  lamp: new THREE.MeshStandardMaterial({ color: 0x2c2a27, roughness: .6, metalness: .4 }),
};

/* ── the world ───────────────────────────────────────────────── */
export function createStreet(canvas, { onFrame } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xefe4cf, 85, 360);

  const camera = new THREE.PerspectiveCamera(60, 1, .1, 900);
  camera.position.set(0, 1.65, 8);

  /* sky dome */
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(600, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: {
        top: { value: new THREE.Color(0xafd0e8) },
        mid: { value: new THREE.Color(0xfdf7ea) },
        bot: { value: new THREE.Color(0xf7ecd8) },
      },
      vertexShader: `varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
      fragmentShader: `varying float h; uniform vec3 top, mid, bot;
        void main(){ float t = clamp(h*1.15+.06,0.,1.); vec3 c = mix(bot, mid, smoothstep(0.,.12,h)); c = mix(c, top, smoothstep(.14,.68,h)); gl_FragColor = vec4(c,1.); }`,
    })
  );
  scene.add(sky);

  /* light */
  const sun = new THREE.DirectionalLight(0xfff4e2, 2.9);
  sun.position.set(48, 44, 30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -46; sc.right = 46; sc.top = 40; sc.bottom = -34; sc.near = 1; sc.far = 160;
  sun.shadow.bias = -0.0007;
  sun.shadow.normalBias = .03;
  scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight(0xc6dcf0, 0x8c8471, 1.05));
  scene.add(new THREE.AmbientLight(0xfff3e2, .28));

  /* ground */
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), M.grass);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.02, -300);
  ground.receiveShadow = true;
  scene.add(ground);

  /* road, sidewalks, curbs — built along the curve as segments */
  const roadGroup = new THREE.Group();
  scene.add(roadGroup);
  const SEG = 4;
  for (let z = 14; z > -172; z -= SEG) {
    const zc = z - SEG / 2;
    const x = pathX(zc), yaw = pathYaw(zc);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_HALF * 2, SEG + .06), M.asphalt);
    road.rotation.set(-Math.PI / 2, 0, -yaw);
    road.position.set(x, 0.012, zc);
    road.receiveShadow = true;
    roadGroup.add(road);

    for (const s of [-1, 1]) {
      const walk = new THREE.Mesh(new THREE.PlaneGeometry(WALK_HALF - ROAD_HALF, SEG + .06), M.paver);
      walk.rotation.set(-Math.PI / 2, 0, -yaw);
      walk.position.set(x + s * (ROAD_HALF + (WALK_HALF - ROAD_HALF) / 2), 0.05, zc);
      walk.receiveShadow = true;
      roadGroup.add(walk);

      const verge = new THREE.Mesh(new THREE.PlaneGeometry(3.4, SEG + .06), M.grass);
      verge.rotation.set(-Math.PI / 2, 0, -yaw);
      verge.position.set(x + s * (WALK_HALF + 1.7), 0.03, zc);
      verge.receiveShadow = true;
      roadGroup.add(verge);

      const curb = new THREE.Mesh(new THREE.BoxGeometry(.22, .16, SEG + .06), M.curb);
      curb.rotation.y = -yaw;
      curb.position.set(x + s * ROAD_HALF, .08, zc);
      curb.receiveShadow = true; curb.castShadow = true;
      roadGroup.add(curb);
    }
  }

  /* ── villa factory ─────────────────────────────────────────── */
  const villaGeo = {
    box: new THREE.BoxGeometry(1, 1, 1),
    plane: new THREE.PlaneGeometry(1, 1),
    slat: new THREE.BoxGeometry(.1, 1.25, .16),
    pier: new THREE.BoxGeometry(.55, 1.75, .62),
  };
  function box(mat, w, h, d, x, y, z, parent) {
    const m = new THREE.Mesh(villaGeo.box, mat);
    m.scale.set(w, h, d); m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m); return m;
  }
  function plane(mat, w, h, x, y, z, parent) {
    const m = new THREE.Mesh(villaGeo.plane, mat);
    m.scale.set(w, h, 1); m.position.set(x, y, z);
    parent.add(m); return m;
  }

  const villas = [];
  for (let i = 0; i < VILLA_COUNT; i++) {
    const num = 21 + i;
    const z = -4 - i * 11.5;
    const side = i % 2 === 0 ? 1 : -1;          // even index → right side
    const x = pathX(z) + side * VILLA_LINE;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = -side * Math.PI / 2 + pathYaw(z) * 0.6;
    scene.add(g);

    // ground floor + upper mass
    box(M.white, 13.4, 3.7, 11, 0, 1.85, 0, g);
    box(M.stone, 8.8, 3.15, 8.4, 2.1, 5.28, -1.1, g);
    box(M.stoneDark, 9.1, .3, 8.7, 2.1, 6.9, -1.1, g);      // parapet
    box(M.white, 4.2, .5, 11.4, -4.4, 3.95, 0, g);          // lower roof edge

    // glazing + warm interior behind it
    plane(M.glow, 7.4, 2.4, 2.2, 1.9, 5.53, g);
    plane(M.glass, 7.4, 2.4, 2.2, 1.9, 5.62, g);
    plane(M.glow, 6.2, 1.9, 2.1, 5.25, 3.33, g);
    plane(M.glassLight, 6.2, 1.9, 2.1, 5.25, 3.42, g);

    // entrance
    box(M.stoneDark, 2.6, 2.9, .18, -2.1, 1.45, 5.55, g);
    box(M.wood, 1.5, 2.6, .16, -2.1, 1.3, 5.66, g);
    box(M.woodDark, .06, 1.1, .1, -2.62, 1.4, 5.75, g);      // handle
    box(M.stoneDark, .3, .18, .5, -2.1, 2.95, 5.4, g);       // canopy

    // garage
    box(M.paleDoor, 5.2, 2.55, .16, -5.3, 1.3, 5.58, g);
    box(M.stoneDark, 5.6, .22, .3, -5.3, 2.68, 5.52, g);

    // boundary: piers + slats
    for (let k = -2; k <= 2; k++) {
      const px = k * 3.3;
      const pier = new THREE.Mesh(villaGeo.pier, M.stoneDark);
      pier.position.set(px, .88, 8.7);
      pier.castShadow = true; pier.receiveShadow = true;
      g.add(pier);
      if (k < 2) {
        for (let s = 0; s < 11; s++) {
          const slat = new THREE.Mesh(villaGeo.slat, M.slat);
          slat.position.set(px + .32 + s * .27, .78, 8.7);
          slat.castShadow = true;
          g.add(slat);
        }
      }
    }

    // driveway + planting strip
    const drive = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4.6), M.paver);
    drive.rotation.x = -Math.PI / 2;
    drive.position.set(-4.6, .045, 6.4);
    drive.receiveShadow = true; g.add(drive);

    // lawn strip behind the fence
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(12.6, 3.2), M.grass);
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.set(1.2, .035, 7.0);
    lawn.receiveShadow = true; g.add(lawn);

    // window mullions + transom over the glazing
    for (let k = 0; k < 7; k++) {
      box(M.woodDark, .05, 2.4, .05, -1.5 + k * 1.24, 1.9, 5.66, g);
    }
    box(M.woodDark, 7.44, .05, .05, 2.2, 2.62, 5.66, g);
    box(M.reflect, 7.4, 2.4, .01, 2.2, 1.9, 5.67, g);
    box(M.woodDark, 6.22, .05, .05, 2.1, 4.6, 3.46, g);
    for (let k = 0; k < 5; k++) {
      box(M.woodDark, .05, 1.9, .05, -0.9 + k * 1.5, 5.25, 3.46, g);
    }

    // eave shadow line under the roof slabs
    box(M.woodDark, 13.5, .07, 11.1, 0, 3.66, 0, g);
    box(M.woodDark, 8.9, .06, 8.5, 2.1, 5.16, -1.1, g);

    // entry steps + planter
    box(M.stoneDark, 2.8, .16, .5, -2.1, .08, 6.0, g);
    box(M.stoneDark, 3.2, .16, .5, -2.1, .24, 6.28, g);
    box(M.hedge, 1.1, .5, .5, .35, .25, 6.15, g);

    // shrubs along the planting strip
    for (let k = 0; k < 6; k++) {
      const s = new THREE.Mesh(new THREE.IcosahedronGeometry(.32 + Math.random() * .12, 0), M.hedge);
      s.position.set(-.2 + k * 1.9, .3, 7.85);
      s.castShadow = true; s.receiveShadow = true;
      g.add(s);
    }

    // balcony with a glass rail on the target villa
    if (i === TARGET) {
      box(M.stoneDark, 5.2, .18, 2.4, -1.6, 3.72, 4.4, g);
      box(M.glassLight, 5.2, 1.05, .04, -1.6, 4.32, 5.58, g);
      box(M.lamp, .06, 1.1, .06, -4.1, 4.3, 5.6, g);
      box(M.lamp, .06, 1.1, .06, .9, 4.3, 5.6, g);
    }

    villas.push({ i, num, group: g, x, z, side, target: i === TARGET });
  }

  /* ── palms ─────────────────────────────────────────────────── */
  const palmGroup = new THREE.Group();
  scene.add(palmGroup);
  const trunkGeo = new THREE.CylinderGeometry(.16, .34, 6.4, 8, 1);
  const frondGeo = new THREE.PlaneGeometry(1.9, 3.7).translate(0, 1.85, 0);
  const crownGeo = new THREE.SphereGeometry(.4, 8, 6);
  function palm(x, z, scale = 1) {
    const p = new THREE.Group();
    const t = new THREE.Mesh(trunkGeo, M.trunk);
    t.position.y = 3.2; t.castShadow = true; t.receiveShadow = true;
    p.add(t);
    const crown = new THREE.Mesh(crownGeo, M.trunkDark);
    crown.position.y = 6.4; crown.castShadow = true; p.add(crown);
    const N = 15;
    for (let i = 0; i < N; i++) {
      const f = new THREE.Mesh(frondGeo, M.frond);
      const a = (i / N) * Math.PI * 2 + (Math.random() - .5) * .3;
      f.rotation.order = 'YXZ';
      f.rotation.y = a;
      f.rotation.x = .34 + Math.random() * .52;
      f.position.y = 6.35;
      f.scale.setScalar(.82 + Math.random() * .34);
      f.castShadow = true;
      p.add(f);
    }
    // a couple of older fronds hanging under the crown
    for (let i = 0; i < 3; i++) {
      const f = new THREE.Mesh(frondGeo, M.frond);
      f.rotation.order = 'YXZ';
      f.rotation.y = Math.random() * Math.PI * 2;
      f.rotation.x = 1.5 + Math.random() * .3;
      f.position.y = 6.1;
      f.scale.setScalar(.6);
      p.add(f);
    }
    p.position.set(x, 0, z);
    p.scale.setScalar(scale);
    p.rotation.y = Math.random() * Math.PI;
    palmGroup.add(p);
    return p;
  }
  for (const v of villas) {
    const inward = -v.side;
    palm(v.x + inward * 1.2, v.z + 6.6, .95 + Math.random() * .2);
    palm(v.x + inward * 6.2, v.z + 7.2, .8 + Math.random() * .2);
  }
  for (let z = 6; z > -166; z -= 17) {
    palm(pathX(z) + (WALK_HALF + .55), z, .72 + Math.random() * .22);
    palm(pathX(z) - (WALK_HALF + .55), z - 8.5, .72 + Math.random() * .22);
  }

  /* street lamps */
  for (let z = 2; z > -166; z -= 24) {
    for (const s of [-1, 1]) {
      const g = new THREE.Group();
      const post = new THREE.Mesh(new THREE.CylinderGeometry(.07, .09, 5.6, 6), M.lamp);
      post.position.y = 2.8; post.castShadow = true; g.add(post);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, .1, .1), M.lamp);
      arm.position.set(-s * .5, 5.55, 0); g.add(arm);
      const head = new THREE.Mesh(new THREE.BoxGeometry(.5, .12, .24), M.lamp);
      head.position.set(-s * 1.0, 5.45, 0); g.add(head);
      g.position.set(pathX(z) + s * (WALK_HALF + .4), 0, z);
      scene.add(g);
    }
  }

  /* distant haze band + skyline silhouettes */
  const towers = new THREE.Group();
  for (let i = 0; i < 26; i++) {
    const w = 2 + Math.random() * 5, h = 8 + Math.random() * 34;
    const m = new THREE.Mesh(villaGeo.box, new THREE.MeshBasicMaterial({ color: 0xd3d4d2, transparent: true, opacity: .45 }));
    m.scale.set(w, h, w); m.position.set(-150 + i * 12 + Math.random() * 6, h / 2, -262 - Math.random() * 30);
    towers.add(m);
  }
  scene.add(towers);

  /* ── camera choreography ───────────────────────────────────── */
  const cam = {
    mode: 'street',
    travel: 0,
    diveP: 1,
    enterP: 0,
  };
  const streetZ = t => 8 - t * 96;
  const tmp = new THREE.Vector3();

  function placeDive(p) {
    const e = easeInOut(clamp(p, 0, 1));
    const y = lerp(38, 1.65, e);
    const z = lerp(52, 8, e);
    const look = lerp(1, 1.62, e);
    camera.position.set(lerp(pathX(8) * .3, pathX(8), e), y, z);
    camera.fov = lerp(52, 62, e);
    camera.lookAt(0, look, z - lerp(60, 40, e));
    camera.rotation.z = Math.sin(e * Math.PI) * 0.03;
  }
  function placeStreet(t) {
    const z = streetZ(t);
    camera.position.set(pathX(z), 1.66, z);
    const ahead = streetZ(Math.min(1, t + .06));
    camera.lookAt(pathX(ahead), 1.62, ahead);
    camera.fov = 62;
    camera.rotation.z = 0;
  }
  function placeEnter(p) {
    const v = villas[TARGET];
    const doorLocal = new THREE.Vector3(-2.1, 1.6, 5.7);
    const door = v.group.localToWorld(doorLocal.clone());
    const e = easeInOut(clamp(p, 0, 1));
    const from = new THREE.Vector3(pathX(streetZ(1)) + 4.5, 1.66, streetZ(1) + 3);
    const mid = door.clone().add(new THREE.Vector3(v.side * 5.2, .05, 0));
    const end = door.clone().add(new THREE.Vector3(v.side * .55, 0, 0));
    if (e < .62) {
      const k = e / .62;
      camera.position.lerpVectors(from, mid, easeOut(k));
    } else {
      const k = (e - .62) / .38;
      camera.position.lerpVectors(mid, end, easeInOut(k));
    }
    camera.lookAt(door.x, 1.55, door.z);
    camera.fov = lerp(62, 48, e);
    camera.rotation.z = 0;
  }

  /* ── pills: project villa anchors to screen ────────────────── */
  const pills = villas.map(() => ({ x: 0, y: 0, s: 1, visible: false, d: 0 }));
  function projectPills() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    for (const v of villas) {
      const p = new THREE.Vector3(v.x - v.side * 5.5, 4.6, v.z);
      tmp.copy(p).project(camera);
      const d = camera.position.distanceTo(p);
      const vis = tmp.z < 1 && tmp.z > -1 && d < 46 && Math.abs(tmp.x) < 1.25;
      const pill = pills[v.i];
      pill.visible = vis;
      pill.x = (tmp.x * .5 + .5) * w;
      pill.y = (-tmp.y * .5 + .5) * h;
      pill.d = d;
      pill.s = clamp(1.18 - d / 70, .62, 1.12);
    }
  }

  /* ── loop ──────────────────────────────────────────────────── */
  let raf = 0, last = performance.now();
  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (cam.mode === 'dive') placeDive(cam.diveP);
    else if (cam.mode === 'enter') placeEnter(cam.enterP);
    else placeStreet(cam.travel);

    // keep the shadow frustum around the camera
    sun.target.position.set(camera.position.x, 0, camera.position.z - 18);
    sun.position.set(camera.position.x + 44, 52, camera.position.z + 34);
    sun.target.updateMatrixWorld();

    camera.updateMatrixWorld();
    projectPills();
    renderer.render(scene, camera);
    if (onFrame) onFrame(pills, villas);
    raf = requestAnimationFrame(frame);
  }

  resize();
  placeStreet(0);
  raf = requestAnimationFrame(frame);

  return {
    villas,
    pills,
    cam,
    setMode(m) { cam.mode = m; },
    setDive(p) { cam.mode = 'dive'; cam.diveP = p; },
    setTravel(t) { cam.mode = 'street'; cam.travel = clamp(t, 0, 1); },
    setEnter(p) { cam.mode = 'enter'; cam.enterP = clamp(p, 0, 1); },
    dispose() { cancelAnimationFrame(raf); renderer.dispose(); },
  };
}
