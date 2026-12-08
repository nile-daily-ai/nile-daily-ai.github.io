import * as THREE from './vendor/three.module.min.js';

/* ============================================================
   سيف 3D — مشهد بالوقت الحقيقي (three.js r170, MIT)
   الشخصية مبنية بالكود (procedural) — مفيش موديل خارجي
   ============================================================ */

const stageEl = document.getElementById('stage');
const canvas = document.getElementById('scene');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = gradientTexture('#fdf3e6', '#dcc9ae');
scene.fog = new THREE.Fog(0xe8dccb, 9, 17);

const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
camera.position.set(0, 1.16, 3.05);
camera.lookAt(0, 0.92, 0);

/* ---------- إضاءة ---------- */
const hemi = new THREE.HemisphereLight(0xfff6ea, 0xc8b49b, 1.15);
scene.add(hemi);

const key = new THREE.DirectionalLight(0xfff1dd, 2.6);
key.position.set(2.6, 5.2, 3.4);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.near = 1;
key.shadow.camera.far = 14;
key.shadow.camera.left = -3.2;
key.shadow.camera.right = 3.2;
key.shadow.camera.top = 3.4;
key.shadow.camera.bottom = -1.2;
key.shadow.bias = -0.0016;
key.shadow.radius = 3;
scene.add(key);

const rim = new THREE.DirectionalLight(0xbcd4ff, 1.15);
rim.position.set(-3.4, 2.6, -3.2);
scene.add(rim);

const fill = new THREE.PointLight(0xffd9b0, 6, 9, 2);
fill.position.set(0, 0.6, 3.2);
scene.add(fill);

/* ---------- أرضية ---------- */
const floorMat = new THREE.MeshStandardMaterial({ color: 0xe3d4c1, roughness: 0.95, metalness: 0 });
const floor = new THREE.Mesh(new THREE.CircleGeometry(11, 64), floorMat);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.16;
floor.receiveShadow = true;
scene.add(floor);

const stageDisc = new THREE.Mesh(
  new THREE.CylinderGeometry(2.35, 2.35, 0.16, 64),
  new THREE.MeshStandardMaterial({ color: 0xf6ead9, roughness: 0.85 })
);
stageDisc.position.y = -0.08;
stageDisc.receiveShadow = true;
scene.add(stageDisc);

const stageRing = new THREE.Mesh(
  new THREE.TorusGeometry(2.36, 0.035, 10, 80),
  new THREE.MeshStandardMaterial({ color: 0xdcc4a6, roughness: 0.6 })
);
stageRing.rotation.x = -Math.PI / 2;
stageRing.position.y = 0.005;
scene.add(stageRing);

[[-2.6, 1.7, -4.6, 0.62, 0xffd7c2], [2.9, 2.3, -5.4, 0.8, 0xd7e4ff]]
  .forEach(([x, y, z, r, c]) => {
    const s = new THREE.Mesh(
      new THREE.SphereGeometry(r, 32, 24),
      new THREE.MeshStandardMaterial({ color: c, roughness: 1, metalness: 0 })
    );
    s.position.set(x, y, z);
    scene.add(s);
  });

function gradientTexture(top, bottom) {
  const c = document.createElement('canvas');
  c.width = 8; c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, top);
  grd.addColorStop(1, bottom);
  g.fillStyle = grd; g.fillRect(0, 0, 8, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function resize() {
  const w = stageEl.clientWidth, h = stageEl.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

/* ============================================================
   الشخصية: جسم ناعم مبني بالكود (Lathe + أطراف مخروطية)
   ============================================================ */
const M = {
  skin:      new THREE.MeshStandardMaterial({ color: 0xe9b78d, roughness: 0.62, metalness: 0 }),
  skinDark:  new THREE.MeshStandardMaterial({ color: 0xd8a077, roughness: 0.66 }),
  hair:      new THREE.MeshStandardMaterial({ color: 0x241b17, roughness: 0.45 }),
  eyeWhite:  new THREE.MeshStandardMaterial({ color: 0xfdfaf6, roughness: 0.3 }),
  pupil:     new THREE.MeshStandardMaterial({ color: 0x2b211c, roughness: 0.25 }),
  mouth:     new THREE.MeshStandardMaterial({ color: 0xa9503f, roughness: 0.5 }),
  brow:      new THREE.MeshStandardMaterial({ color: 0x2a1f1a, roughness: 0.55 })
};
const cloth = (c, rough = 0.8, metal = 0) =>
  new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal });

function mesh(geo, mat) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function lathe(pts, mat, seg = 32) {
  const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg);
  return mesh(g, mat);
}
function tube(rTop, rBot, len, mat, seg = 20) {
  const g = new THREE.CylinderGeometry(rTop, rBot, len, seg, 1, false);
  g.translate(0, -len / 2, 0);
  return mesh(g, mat);
}
function ball(r, mat, seg = 20) {
  return mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), mat);
}

const rig = {};
['root','body','hips','spine','chest','neck','head','shoulderL','shoulderR','elbowL','elbowR',
 'hipL','hipR','kneeL','kneeR','footL','footR'].forEach(k => rig[k] = new THREE.Group());

scene.add(rig.root);
rig.root.add(rig.body);
rig.body.add(rig.hips);
rig.hips.position.y = 0.78;
rig.hips.add(rig.spine);
rig.spine.position.y = 0.06;
rig.spine.add(rig.chest);
rig.chest.position.y = 0.30;
rig.spine.add(rig.neck);
rig.neck.position.y = 0.40;
rig.neck.add(rig.head);
rig.head.position.y = 0.15;
rig.spine.add(rig.shoulderL, rig.shoulderR);
rig.shoulderL.position.set(-0.140, 0.322, 0);
rig.shoulderR.position.set(0.140, 0.322, 0);
rig.shoulderL.add(rig.elbowL);
rig.shoulderR.add(rig.elbowR);
rig.elbowL.position.y = -0.20;
rig.elbowR.position.y = -0.20;
rig.hips.add(rig.hipL, rig.hipR);
rig.hipL.position.set(-0.082, -0.04, 0);
rig.hipR.position.set(0.082, -0.04, 0);
rig.hipL.add(rig.kneeL);
rig.hipR.add(rig.kneeR);
rig.kneeL.position.y = -0.30;
rig.kneeR.position.y = -0.30;
rig.kneeL.add(rig.footL);
rig.kneeR.add(rig.footR);
rig.footL.position.y = -0.34;
rig.footR.position.y = -0.34;

/* ---------- الجسم ---------- */
const BODY_PTS = [
  [0.012, -0.205], [0.088, -0.200], [0.124, -0.160], [0.137, -0.090], [0.142, -0.020],
  [0.145, 0.060], [0.149, 0.140], [0.152, 0.220], [0.158, 0.290], [0.150, 0.340],
  [0.128, 0.385], [0.090, 0.415], [0.056, 0.435], [0.012, 0.446]
];
const torsoMesh = lathe(BODY_PTS, M.skin);
torsoMesh.scale.z = 0.73;
rig.spine.add(torsoMesh);

const neckMesh = mesh(new THREE.CylinderGeometry(0.052, 0.06, 0.13, 18), M.skinDark);
neckMesh.position.y = 0.42;
rig.spine.add(neckMesh);

// دراعات: كتف → كوع → رسغ
[-1, 1].forEach(s => {
  const sh = s < 0 ? rig.shoulderL : rig.shoulderR;
  const el = s < 0 ? rig.elbowL : rig.elbowR;
  sh.add(ball(0.080, M.skin));
  sh.add(tube(0.058, 0.049, 0.19, M.skin));
  el.add(ball(0.050, M.skin));
  el.add(tube(0.048, 0.041, 0.185, M.skin));
  const hand = ball(0.056, M.skin, 18);
  hand.scale.set(0.82, 1.15, 0.95);
  hand.position.y = -0.225;
  el.add(hand);
});

// رجلين: ورك → ركبة → كعب
[-1, 1].forEach(s => {
  const hip = s < 0 ? rig.hipL : rig.hipR;
  const kn = s < 0 ? rig.kneeL : rig.kneeR;
  const ft = s < 0 ? rig.footL : rig.footR;
  hip.add(ball(0.080, M.skin));
  hip.add(tube(0.084, 0.064, 0.30, M.skin));
  kn.add(ball(0.068, M.skin));
  kn.add(tube(0.064, 0.044, 0.335, M.skin));
  ft.add(ball(0.045, M.skin, 16));
  const footGeo = new THREE.CapsuleGeometry(0.056, 0.12, 4, 16);
  footGeo.rotateX(Math.PI / 2);
  footGeo.scale(1.15, 0.95, 1);
  const foot = mesh(footGeo, M.skin);
  foot.position.set(0, -0.055, 0.05);
  ft.add(foot);
});

/* ---------- الرأس ---------- */
const HEAD_R = 0.172;
const headMesh = mesh(new THREE.SphereGeometry(HEAD_R, 40, 28), M.skin);
headMesh.scale.set(1, 1.05, 0.97);
rig.head.add(headMesh);

[-1, 1].forEach(s => {
  const ear = ball(0.032, M.skinDark, 16);
  ear.scale.set(0.5, 1, 0.85);
  ear.position.set(s * 0.168, -0.004, 0);
  rig.head.add(ear);

  const w = ball(0.029, M.eyeWhite, 18);
  w.scale.set(1, 1.06, 0.5);
  w.position.set(s * 0.066, 0.01, 0.146);
  rig.head.add(w);

  const p = ball(0.0165, M.pupil, 16);
  p.scale.z = 0.8;
  p.position.set(s * 0.068, 0.012, 0.168);
  rig.head.add(p);

  const gl = ball(0.0055, M.eyeWhite, 8);
  gl.position.set(s * 0.061, 0.021, 0.179);
  rig.head.add(gl);

  const br = mesh(new THREE.CapsuleGeometry(0.0075, 0.032, 3, 8), M.brow);
  br.rotation.z = Math.PI / 2 + s * 0.18;
  br.position.set(s * 0.068, 0.066, 0.154);
  rig.head.add(br);
});

const nose = ball(0.019, M.skinDark, 14);
nose.scale.set(0.9, 0.85, 0.9);
nose.position.set(0, -0.022, 0.166);
rig.head.add(nose);

const mouth = mesh(new THREE.TorusGeometry(0.03, 0.0075, 8, 22, Math.PI), M.mouth);
mouth.position.set(0, -0.062, 0.158);
mouth.rotation.z = Math.PI;
rig.head.add(mouth);

/* ---------- الشعر: طاقية مائلة + كتلة خلفية ---------- */
const cap = mesh(new THREE.SphereGeometry(HEAD_R * 1.035, 40, 26, 0, Math.PI * 2, 0, Math.PI * 0.50), M.hair);
cap.scale.set(1.0, 1.03, 0.99);
cap.rotation.x = -0.13;
cap.position.y = 0.012;
rig.head.add(cap);

const backHair = ball(HEAD_R * 0.99, M.hair, 26);
backHair.scale.set(1.0, 0.9, 0.82);
backHair.position.set(0, -0.01, -0.062);
rig.head.add(backHair);

[-1, 1].forEach(s => {
  const side = ball(0.038, M.hair, 16);
  side.scale.set(0.5, 1.1, 0.9);
  side.position.set(s * 0.152, 0.038, -0.006);
  rig.head.add(side);
});
const fringe = mesh(new THREE.SphereGeometry(HEAD_R * 0.99, 26, 18, 0, Math.PI, 0, Math.PI * 0.30), M.hair);
fringe.rotation.y = -Math.PI / 2;
fringe.rotation.x = 0.30;
fringe.position.set(0, 0.035, 0.012);
rig.head.add(fringe);

/* ============================================================
   الهدوم
   ============================================================ */
let clothes = [];
function wear(parent, m) { parent.add(m); clothes.push(m); return m; }

function shellPts(dr, y0, y1) {
  return BODY_PTS.filter(p => p[1] >= y0 && p[1] <= y1).map(p => [p[0] + dr, p[1]]);
}
function torsoShell(dr, y0, y1, color, rough = 0.85) {
  const m = lathe(shellPts(dr, y0, y1), cloth(color, rough), 32);
  m.scale.z = 0.73;
  return m;
}
const HIP_PTS = [
  [0.012, -0.215], [0.088, -0.210], [0.120, -0.160], [0.131, -0.090], [0.137, -0.020], [0.140, 0.045]
];
function hipShell(dr, color) {
  const m = lathe(HIP_PTS.map(p => [p[0] + dr, p[1]]), cloth(color, 0.9), 28);
  m.scale.z = 0.76;
  return m;
}
function shoesMesh(color, opt = {}) {
  const g = new THREE.CapsuleGeometry(opt.r || 0.062, opt.len || 0.125, 4, 18);
  g.rotateX(Math.PI / 2);
  g.scale(1.12, 0.95, 1.02);
  const m = mesh(g, cloth(color, opt.rough || 0.55));
  m.position.set(0, opt.y || -0.058, 0.045);
  return m;
}
function soleMesh(color, y = -0.092) {
  const g = new THREE.CapsuleGeometry(0.058, 0.11, 4, 18);
  g.rotateX(Math.PI / 2);
  g.scale(1.14, 0.45, 1.03);
  const m = mesh(g, cloth(color, 0.9));
  m.position.set(0, y, 0.045);
  return m;
}
function ring(color, R, tubeR, y, z = 0) {
  const m = mesh(new THREE.TorusGeometry(R, tubeR, 12, 30), cloth(color, 0.9));
  m.rotation.x = Math.PI / 2;
  m.position.set(0, y, z);
  return m;
}
function box(w, h, d, color, rough = 0.75) {
  return mesh(new THREE.BoxGeometry(w, h, d), cloth(color, rough));
}

const OUTFITS = [
  {
    id: 'casual', name: 'كاجوال', swatch: '#2fae9f',
    build() {
      const c = 0x2fae9f;
      wear(rig.spine, torsoShell(0.016, -0.075, 0.395, c));
      wear(rig.spine, ring(0x27907f, 0.064, 0.013, 0.398));
      [rig.shoulderL, rig.shoulderR].forEach(sh => {
        wear(sh, ball(0.082, cloth(c)));
        wear(sh, tube(0.078, 0.070, 0.150, cloth(c))).position.y = 0.018;
      });
      wear(rig.hips, hipShell(0.014, 0x3d5b85));
      [rig.hipL, rig.hipR].forEach(h => wear(h, tube(0.092, 0.076, 0.315, cloth(0x3d5b85, 0.9))));
      [rig.kneeL, rig.kneeR].forEach(k => wear(k, tube(0.076, 0.056, 0.35, cloth(0x3d5b85, 0.9))));
      [rig.footL, rig.footR].forEach(f => {
        wear(f, shoesMesh(0xf8f8f6));
        wear(f, soleMesh(0xcfcfcf));
      });
    }
  },
  {
    id: 'formal', name: 'قميص وبنطلون', swatch: '#eceef2',
    build() {
      const c = 0xf6f6f2;
      wear(rig.spine, torsoShell(0.014, -0.045, 0.398, c, 0.8));
      wear(rig.spine, ring(0xe2e2dc, 0.062, 0.014, 0.402));
      [rig.shoulderL, rig.shoulderR].forEach(sh => {
        wear(sh, ball(0.078, cloth(c, 0.8)));
        wear(sh, tube(0.076, 0.064, 0.215, cloth(c, 0.8))).position.y = 0.018;
        wear(sh, tube(0.059, 0.051, 0.20, cloth(c, 0.8)));
      });
      const knot = box(0.042, 0.036, 0.026, 0xb23a2e, 0.6);
      knot.position.set(0, 0.365, 0.112);
      wear(rig.spine, knot);
      const tie = box(0.042, 0.17, 0.016, 0xb23a2e, 0.6);
      tie.position.set(0, 0.265, 0.118);
      tie.rotation.x = -0.05;
      wear(rig.spine, tie);
      wear(rig.hips, hipShell(0.012, 0x2a3550));
      [rig.hipL, rig.hipR].forEach(h => wear(h, tube(0.090, 0.074, 0.315, cloth(0x2a3550, 0.9))));
      [rig.kneeL, rig.kneeR].forEach(k => wear(k, tube(0.074, 0.054, 0.35, cloth(0x2a3550, 0.9))));
      [rig.footL, rig.footR].forEach(f => {
        wear(f, shoesMesh(0x6b4226, { rough: 0.35, y: -0.062 }));
        wear(f, soleMesh(0x38220f, -0.095));
      });
    }
  },
  {
    id: 'football', name: 'كورة', swatch: '#d62839',
    build() {
      const c = 0xd62839;
      wear(rig.spine, torsoShell(0.018, -0.06, 0.395, c, 0.8));
      wear(rig.spine, ring(0xb01f2e, 0.064, 0.013, 0.398));
      [rig.shoulderL, rig.shoulderR].forEach((sh, i) => {
        wear(sh, ball(0.086, cloth(c, 0.8)));
        wear(sh, tube(0.082, 0.074, 0.150, cloth(c, 0.8))).position.y = 0.020;
        const stripe = box(0.018, 0.07, 0.018, 0xf6f6f6, 0.7);
        stripe.position.set(i ? 0.052 : -0.052, -0.055, 0.052);
        stripe.rotation.z = i ? 0.4 : -0.4;
        wear(sh, stripe);
      });
      wear(rig.hips, hipShell(0.012, 0xf2f2ef));
      [rig.hipL, rig.hipR].forEach(h => wear(h, tube(0.098, 0.086, 0.155, cloth(0xf2f2ef, 0.85))));
      [rig.kneeL, rig.kneeR].forEach(k => wear(k, tube(0.076, 0.058, 0.26, cloth(0xf8f8f4, 0.9))));
      [rig.footL, rig.footR].forEach(f => {
        wear(f, shoesMesh(0x24272c, { rough: 0.4, y: -0.06 }));
        wear(f, soleMesh(0x0d0f11, -0.094));
      });
    }
  },
  {
    id: 'winter', name: 'جاكيت شتوي', swatch: '#b98a5e',
    build() {
      const c = 0xb98a5e;
      wear(rig.spine, torsoShell(0.034, -0.09, 0.395, c, 0.9));
      wear(rig.spine, box(0.016, 0.30, 0.016, 0x8e6742, 0.85)).position.set(0, 0.20, 0.126);
      [rig.shoulderL, rig.shoulderR].forEach(sh => {
        wear(sh, ball(0.094, cloth(c, 0.9)));
        wear(sh, tube(0.092, 0.082, 0.205, cloth(c, 0.9))).position.y = 0.020;
        wear(sh, tube(0.072, 0.062, 0.195, cloth(c, 0.9)));
      });
      const hood = ring(0x8e6742, 0.10, 0.05, 0.40, -0.01);
      hood.scale.set(1, 1, 1.12);
      wear(rig.spine, hood);
      const hoodBack = ball(0.125, cloth(c, 0.9), 22);
      hoodBack.scale.set(1.08, 0.78, 0.66);
      hoodBack.position.set(0, 0.40, -0.12);
      wear(rig.spine, hoodBack);
      const scarf = ring(0xb03a3a, 0.086, 0.044, 0.442);
      scarf.scale.set(1, 1, 1.1);
      wear(rig.spine, scarf);
      const tail = box(0.072, 0.20, 0.026, 0xb03a3a, 0.95);
      tail.position.set(0.052, 0.30, 0.132);
      tail.rotation.z = 0.12;
      wear(rig.spine, tail);
      wear(rig.hips, hipShell(0.012, 0x3b3f46));
      [rig.hipL, rig.hipR].forEach(h => wear(h, tube(0.090, 0.074, 0.315, cloth(0x3b3f46, 0.92))));
      [rig.kneeL, rig.kneeR].forEach(k => wear(k, tube(0.074, 0.054, 0.35, cloth(0x3b3f46, 0.92))));
      [rig.footL, rig.footR].forEach(f => {
        wear(f, shoesMesh(0x4a342a, { rough: 0.45, y: -0.058 }));
        wear(f, soleMesh(0x241812, -0.092));
        const shaft = mesh(new THREE.CylinderGeometry(0.062, 0.058, 0.13, 18), cloth(0x4a342a, 0.5));
        shaft.position.set(0, 0.035, 0.008);
        wear(f, shaft);
      });
    }
  }
];

/* ============================================================
   تبديل الأوتفيت + الحركة + الأنيميشن
   ============================================================ */
let outfitIndex = 0;
function setOutfit(i) {
  outfitIndex = i;
  clothes.forEach(m => {
    if (m.parent) m.parent.remove(m);
    if (m.geometry) m.geometry.dispose();
  });
  clothes = [];
  OUTFITS[i].build();
  document.getElementById('outfitName').textContent = OUTFITS[i].name;
  document.querySelectorAll('[data-o]').forEach(b =>
    b.setAttribute('aria-pressed', +b.dataset.o === i));
}

const rail = document.getElementById('outfits');
rail.innerHTML = OUTFITS.map((o, i) =>
  `<button class="chip" data-o="${i}"><span class="sw" style="background:${o.swatch}"></span>${o.name}</button>`
).join('');
rail.addEventListener('click', e => {
  const b = e.target.closest('[data-o]');
  if (b) setOutfit(+b.dataset.o);
});

const input = { left: false, right: false };
const state = {
  x: 0, v: 0, facing: 0, targetFacing: 0, phase: 0, walk: 0,
  idle: 0, faceUntil: 0, nodUntil: 0, t: 0
};
const MAX_X = 1.5, SPEED = 1.6;

function setMove(dir, on) {
  if (dir < 0) input.left = on; else input.right = on;
  document.getElementById(dir < 0 ? 'left' : 'right').classList.toggle('on', on);
}

addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') setMove(-1, true);
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') setMove(1, true);
});
addEventListener('keyup', e => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') setMove(-1, false);
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') setMove(1, false);
});

[['left', -1], ['right', 1]].forEach(([id, dir]) => {
  const el = document.getElementById(id);
  const on = e => { e.preventDefault(); setMove(dir, true); hideHint(); };
  const off = e => { e.preventDefault(); setMove(dir, false); };
  el.addEventListener('pointerdown', on);
  el.addEventListener('pointerup', off);
  el.addEventListener('pointerleave', off);
  el.addEventListener('pointercancel', off);
  el.addEventListener('contextmenu', e => e.preventDefault());
});

let hintHidden = false;
function hideHint() {
  if (hintHidden) return;
  hintHidden = true;
  const h = document.getElementById('hint');
  h.style.transition = 'opacity .4s';
  h.style.opacity = '0';
}

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  state.t += dt;
  const t = state.t;

  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  state.v += (dir * SPEED - state.v) * Math.min(1, dt * 9);
  state.x += state.v * dt;
  if (state.x > MAX_X) { state.x = MAX_X; state.v = Math.min(state.v, 0); }
  if (state.x < -MAX_X) { state.x = -MAX_X; state.v = Math.max(state.v, 0); }
  rig.root.position.x = state.x;

  if (Math.abs(state.v) > 0.08) {
    state.targetFacing = state.v > 0 ? Math.PI / 2 : -Math.PI / 2;
    state.idle = 0;
  } else {
    state.idle += dt;
    if (state.idle > 1.1 && t > state.faceUntil) state.targetFacing = 0;
  }
  if (t < state.faceUntil) state.targetFacing = 0;
  state.facing += (state.targetFacing - state.facing) * Math.min(1, dt * 7);
  rig.root.rotation.y = state.facing;

  const moving = Math.abs(state.v) > 0.06;
  state.walk += ((moving ? 1 : 0) - state.walk) * Math.min(1, dt * 8);
  const w = state.walk;
  state.phase += dt * (6.0 + Math.abs(state.v) * 1.5) * w;
  const s = Math.sin(state.phase);

  rig.hipL.rotation.x = -s * 0.55 * w;
  rig.hipR.rotation.x = s * 0.55 * w;
  rig.kneeL.rotation.x = Math.max(0, s) * 0.95 * w;
  rig.kneeR.rotation.x = Math.max(0, -s) * 0.95 * w;
  rig.footL.rotation.x = -Math.max(0, s) * 0.22 * w;
  rig.footR.rotation.x = -Math.max(0, -s) * 0.22 * w;

  rig.shoulderL.rotation.x = s * 0.5 * w;
  rig.shoulderR.rotation.x = -s * 0.5 * w;
  rig.shoulderL.rotation.z = -0.07 - 0.025 * Math.sin(t * 1.4) * (1 - w);
  rig.shoulderR.rotation.z = 0.07 + 0.025 * Math.sin(t * 1.4) * (1 - w);
  rig.elbowL.rotation.x = -0.12 - Math.max(0, s) * 0.32 * w;
  rig.elbowR.rotation.x = -0.12 - Math.max(0, -s) * 0.32 * w;

  rig.body.position.y = Math.abs(Math.sin(state.phase)) * 0.026 * w + 0.004 * Math.sin(t * 1.6) * (1 - w);
  rig.spine.rotation.x = -0.05 * w;
  rig.spine.position.y = 0.06 + 0.003 * Math.sin(t * 1.7);
  rig.head.rotation.y = 0.07 * Math.sin(t * 0.7) * (1 - w);
  rig.head.rotation.x = 0.02 * Math.sin(t * 1.1) * (1 - w) +
    (t < state.nodUntil ? Math.sin((state.nodUntil - t) * 14) * 0.09 : 0);
  rig.neck.rotation.y = -0.03 * Math.sin(t * 0.7) * (1 - w);

  camera.position.x = state.x * 0.17;
  camera.lookAt(state.x * 0.32, 0.92, 0);

  renderer.render(scene, camera);
}


/* ============================================================
   الشات (نفس منطق النسخة الأولى — عامية مصرية)
   ============================================================ */
const LINES = {
  greet: ["أهلاً بيك يا صاحبي! نورت 🌞", "إزيك يا باشا؟ عامل إيه النهاردة؟", "سلام! أنا سيف، جاهز نغير اللوك؟", "هاي! إيه الأخبار؟"],
  who: ["أنا سيف، صاحبك اللي بيلبس اللي انت عايزه 😄", "اسمي سيف. مش هخرج من الشاشة دي غير لما نخلص أوتفيتات 😅", "أنا سيف، شخصيتك هنا. بمشي وبغيّر هدومي وبتكلم معاك بالعامية."],
  clothes: ["اللوك ده اسمه «{outfit}» وأنا حاسس إني شيك فيه 😎", "«{outfit}»؟ اختيارك جامد يا معلم 👌", "بصراحة اللبس ده أحلى حاجة لبستها النهاردة.", "جرّب الأوتفيتات التانية فوق، كلها على نفس الجسم."],
  thanks: ["العفو يا حبيبي ❤️", "ولا يهمك، أنا موجود.", "تسلم انت."],
  bye: ["سلام يا صاحبي، ارجعلي بسرعة 👋", "بايباي! هسيب اللبس زي ما هو مستنيك."],
  mood: ["خليك رايق، أنا معاك. تحب نغير اللوك ونغير المزاج؟", "لو زهقان جرّب أوتفيت جديد، الدنيا بتتغير 😄", "أنا سامعك. قولي إيه اللي مضايقك."],
  walk: ["ماشي، جرّب الأسهم تحت وشوفني بمشي 😄", "بمشي يمين وشمال، جرّبني."],
  fallback: ["مش فاهمك أوي يا صاحبي. جرّب تسألني عن اللبس أو تقولي ازيك 😅", "كلامك حلو، بس أنا لسه صغير ومش فاهم كل حاجة.", "هممم... قولي حاجة تانية، أنا هنا 😄", "جرّب: ازيك / انت مين / إيه رأيك في اللبس."]
};
const INTENTS = [
  { id: 'who', k: ['مين انت', 'انت مين', 'اسمك', 'عرفني', 'مين حضرتك', 'انتي مين'] },
  { id: 'walk', k: ['امشي', 'مشي', 'اتحرك', 'تحرك', 'يمين', 'شمال'] },
  { id: 'clothes', k: ['حلو', 'شيك', 'جامد', 'عجبني', 'عاجبني', 'حبيت', 'لبس', 'هدوم', 'اوتفيت', 'ستايل', 'قميص', 'بنطلون', 'جزمة', 'جلابيه', 'بدله', 'تراكسود', 'تيشرت', 'لوك', 'جمال', 'لابس', 'شكل'] },
  { id: 'greet', k: ['ازيك', 'ازايك', 'اهلا', 'هاي', 'هالو', 'سلام', 'صباح', 'مساء', 'نورت', 'اخبارك', 'عامل ايه'] },
  { id: 'thanks', k: ['شكرا', 'متشكر', 'تسلم', 'ميرسي', 'ثانكس'] },
  { id: 'bye', k: ['باي', 'اشوفك', 'تصبح', 'مع السلامه'] },
  { id: 'mood', k: ['زهقان', 'زهق', 'تعبان', 'مبسوط', 'حزين', 'مضايق', 'مخنوق'] }
];
let lastLine = {};
function pick(list, key) {
  let i = Math.floor(Math.random() * list.length);
  if (list.length > 1 && i === lastLine[key]) i = (i + 1) % list.length;
  lastLine[key] = i;
  return list[i];
}
function norm(t) {
  return t.toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[^\u0600-\u06FF\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
}
function detect(text) {
  const t = norm(text);
  for (const it of INTENTS) if (it.k.some(k => t.includes(k))) return it.id;
  return 'fallback';
}

/* نقطة الوصل للموديل الحقيقي: بدّل جسم الدالة دي بـ fetch على سيرفر صغير */
async function getReply(text) {
  const intent = detect(text);
  const line = pick(LINES[intent] || LINES.fallback, intent)
    .replace('{outfit}', OUTFITS[outfitIndex].name);
  await new Promise(r => setTimeout(r, 380 + Math.random() * 520));
  return { text: line };
}

const msgs = document.getElementById('msgs');
function addMsg(who, text) {
  const d = document.createElement('div');
  d.className = 'm ' + who;
  d.textContent = text;
  msgs.appendChild(d);
  msgs.scrollTop = msgs.scrollHeight;
}
function typing(on) {
  let el = msgs.querySelector('.typing');
  if (on && !el) {
    el = document.createElement('div');
    el.className = 'typing';
    el.innerHTML = '<i></i><i></i><i></i>';
    msgs.appendChild(el);
    msgs.scrollTop = msgs.scrollHeight;
  }
  if (!on && el) el.remove();
}
async function send(text) {
  const t = (text || '').trim();
  if (!t) return;
  addMsg('me', t);
  typing(true);
  const res = await getReply(t);
  typing(false);
  addMsg('bot', res.text);
  state.faceUntil = state.t + 2.6;
  state.nodUntil = state.t + 0.95;
}
document.getElementById('form').addEventListener('submit', e => {
  e.preventDefault();
  const el = document.getElementById('inp');
  const v = el.value; el.value = '';
  send(v);
});
document.getElementById('sugg').addEventListener('click', e => {
  const b = e.target.closest('[data-t]');
  if (b) send(b.dataset.t);
});

/* ============================================================
   الإقلاع
   ============================================================ */
const Q = new URLSearchParams(location.search);
setOutfit(Q.has('outfit') ? Math.max(0, Math.min(OUTFITS.length - 1, +Q.get('outfit'))) : 0);

addMsg('sys', 'نسخة تجريبية — الردود محلية، من غير إنترنت');
addMsg('bot', 'أهلاً يا صاحبي! أنا سيف 👋 حرّكني بالأسهم وغيّر هدومي من فوق.');
if (Q.get('demo') === '1') {
  addMsg('me', 'إيه رأيك في اللبس ده؟');
  addMsg('bot', 'اللوك ده اسمه «' + OUTFITS[outfitIndex].name + '» وأنا حاسس إني شيك فيه 😎');
}
if (Q.get('walk') === '1') setMove(1, true);

animate();
requestAnimationFrame(() => {
  document.getElementById('loading').classList.add('hide');
  window.__ready = true;
});
