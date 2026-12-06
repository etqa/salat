// الطفل ثلاثي الأبعاد: هيكل بمفاصل (IK) ووضعيات الصلاة والوضوء والتفاعل
// رسم كرتوني بخطوط محيطة وتظليل متدرج حتى تتميّز الأعضاء بعضها عن بعض
import * as THREE from 'three';

const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const UP = new THREE.Vector3(0, 1, 0);
const L_THIGH = 0.42, L_SHIN = 0.42, L_UP = 0.33, L_FORE = 0.31;
const SH_X = 0.25, SH_Y = 0.45; // موضع الكتف من الوركين

/* ---------- الوضعيات (الوجه نحو +Z ، اليد اليمنى جهة -X) ---------- */
export const base = {
  hip: [0, 0.915, 0], lean: 0, twist: 0, headPitch: 0, headYaw: 0, headRoll: 0,
  handR: [-0.37, 0.76, 0.02], handL: [0.37, 0.76, 0.02],
  elbR: [-0.6, 0, -1], elbL: [0.6, 0, -1],
  fingR: [0, -1, 0], fingL: [0, -1, 0], palmR: [1, 0, 0], palmL: [-1, 0, 0],
  footR: [-0.14, 0.08, 0], footL: [0.14, 0.08, 0],
  kneeR: [0, 0, 1], kneeL: [0, 0, 1],
  toeR: 0, toeL: 0, point: 0, eyes: 1, tongue: 0, mouth: 0, puff: 0, sniff: 0,
};
export const P = (o) => Object.assign({}, base, o);

const sitCommon = {
  hip: [0, 0.31, -0.17], lean: 0.04, headPitch: 0.3,
  handR: [-0.17, 0.28, 0.13], handL: [0.17, 0.28, 0.13],
  elbR: [-1, 0, -0.4], elbL: [1, 0, -0.4],
  fingR: [0, -0.25, 1], fingL: [0, -0.25, 1], palmR: [0, 1, 0], palmL: [0, 1, 0],
  footR: [-0.23, 0.17, -0.25], footL: [0.05, 0.085, -0.2],
  kneeR: [-0.05, -0.3, 1], kneeL: [0.05, -0.3, 1],
  toeR: 1.25, toeL: 0.1,
};

export const POSES = {
  stand: P({}),
  takbir: P({
    handR: [-0.5, 1.6, 0.12], handL: [0.5, 1.6, 0.12], elbR: [-1, -1, 0], elbL: [1, -1, 0],
    fingR: [0, 1, 0], fingL: [0, 1, 0], palmR: [0.2, 0, 1], palmL: [-0.2, 0, 1], headPitch: 0.08,
  }),
  qiyam: P({
    handR: [0.06, 1.19, 0.3], handL: [-0.06, 1.16, 0.25], elbR: [-1, -0.4, -0.1], elbL: [1, -0.4, -0.1],
    fingR: [1, 0.12, 0], fingL: [-1, 0.12, 0], palmR: [0, 0, 1], palmL: [0, 0, 1], headPitch: 0.24,
  }),
  ruku: P({
    hip: [0, 0.895, -0.1], lean: 1.5, headPitch: -0.28,
    handR: [-0.17, 0.53, 0.09], handL: [0.17, 0.53, 0.09], elbR: [-1, 0, -0.1], elbL: [1, 0, -0.1],
    fingR: [0, -1, 0.1], fingL: [0, -1, 0.1], palmR: [0, 0, 1], palmL: [0, 0, 1],
  }),
  kneel: P({
    hip: [0, 0.49, -0.04], lean: 0.35, headPitch: 0.15,
    handR: [-0.3, 0.4, 0.2], handL: [0.3, 0.4, 0.2],
    footR: [-0.14, 0.14, -0.42], footL: [0.14, 0.14, -0.42], kneeR: [0, -0.4, 1], kneeL: [0, -0.4, 1],
    toeR: 1.2, toeL: 1.2,
  }),
  sujud: P({
    hip: [0, 0.48, -0.17], lean: 1.95, headPitch: -0.4,
    handR: [-0.45, 0.07, 0.45], handL: [0.45, 0.07, 0.45], elbR: [-1, 0.75, -0.2], elbL: [1, 0.75, -0.2],
    fingR: [0, 0, 1], fingL: [0, 0, 1], palmR: [0, 1, 0], palmL: [0, 1, 0],
    footR: [-0.14, 0.165, -0.41], footL: [0.14, 0.165, -0.41], kneeR: [-0.05, -0.6, 1], kneeL: [0.05, -0.6, 1],
    toeR: 1.3, toeL: 1.3, eyes: 0.55,
  }),
  jalsa: P(sitCommon),
  tashahhud: P(Object.assign({}, sitCommon, { point: 1, handR: [-0.16, 0.31, 0.15], fingR: [0, 0.05, 1] })),
  tawarruk: P(Object.assign({}, sitCommon, {
    hip: [0.04, 0.235, -0.16], point: 1, handR: [-0.16, 0.28, 0.16], handL: [0.18, 0.23, 0.14],
    footL: [-0.27, 0.075, -0.07], kneeL: [0.35, -0.1, 1], toeL: 0,
  })),
};
// بعد الرفع من الركوع: اليدان على الصدر كالقيام. مع «السدل» تُرسلان في الموضعين
POSES.itidal = P(Object.assign({}, POSES.qiyam, { headPitch: 0.14 }));
POSES.qiyamSadl = P({ headPitch: 0.24 });
POSES.itidalSadl = P({ headPitch: 0.14 });
POSES.salamR = P(Object.assign({}, POSES.tashahhud, { point: 0, headYaw: -1.15, headPitch: 0.08 }));
POSES.salamL = P(Object.assign({}, POSES.salamR, { headYaw: 1.15 }));
const SEATED = new Set(['jalsa', 'tashahhud', 'tawarruk', 'salamR', 'salamL', 'sujud']);

/* ---------- الوضوء ---------- */
const front = (o) => P(Object.assign({ elbR: [-1, -0.8, 0], elbL: [1, -0.8, 0], palmR: [0, 0, 1], palmL: [0, 0, 1], fingR: [0.3, 1, 0], fingL: [-0.3, 1, 0] }, o));
const s = Math.sin;
export const ACTIONS = {
  bism: (t) => front({ handR: [-0.14, 1.28, 0.38], handL: [0.14, 1.28, 0.38], headPitch: 0.05 }),
  hands: (t) => front({ handR: [-0.045 + s(t * 9) * 0.03, 1.17 + s(t * 9) * 0.04, 0.42], handL: [0.045 - s(t * 9) * 0.03, 1.17 - s(t * 9) * 0.04, 0.4], headPitch: 0.35, fingR: [1, 0.2, 0.4], fingL: [-1, 0.2, 0.4] }),
  mouth: (t) => front({ handR: [-0.05, 1.56 + Math.max(0, s(t * 5)) * 0.07, 0.37], handL: [0.3, 1.0, 0.12], headPitch: 0.12, eyes: 1, puff: Math.max(0, s(t * 5)) }),
  face: (t) => front({ handR: [-0.15, 1.7 + s(t * 6) * 0.1, 0.36], handL: [0.15, 1.7 + s(t * 6) * 0.1, 0.36], headPitch: 0.1, eyes: 0.1 }),
  arms: (t) => {
    const right = (t % 4) < 2, k = (s(t * 6) + 1) / 2;
    return right
      ? front({ handR: [-0.1, 1.22, 0.5], handL: [-0.12 - k * 0.12, 1.2 + k * 0.03, 0.5 - k * 0.2], headPitch: 0.3, fingR: [0.5, 0, 1], elbR: [-1, -0.5, 0] })
      : front({ handL: [0.1, 1.22, 0.5], handR: [0.12 + k * 0.12, 1.2 + k * 0.03, 0.5 - k * 0.2], headPitch: 0.3, fingL: [-0.5, 0, 1] });
  },
  head: (t) => { const k = s(t * 3.2); return front({ handR: [-0.22, 2.0 - Math.abs(k) * 0.03, 0.1 + k * 0.17], handL: [0.22, 2.0 - Math.abs(k) * 0.03, 0.1 + k * 0.17], elbR: [-1, 0, 0.2], elbL: [1, 0, 0.2], headPitch: 0.15, fingR: [0.5, 0.2, -1], fingL: [-0.5, 0.2, -1], palmR: [0, 1, 0], palmL: [0, 1, 0] }); },
  feet: (t) => {
    const right = (t % 4) < 2, k = s(t * 8) * 0.05;
    const o = { hip: [0, 0.5, -0.15], lean: 0.75, headPitch: 0.05, footR: [-0.16, 0.08, 0.2], footL: [0.16, 0.08, 0.2], kneeR: [-0.2, 0.5, 1], kneeL: [0.2, 0.5, 1] };
    const f = right ? [-0.1, 0.27, 0.3] : [0.1, 0.27, 0.3];
    o[right ? 'footR' : 'footL'] = f;
    o.handR = [f[0] - 0.11 + k, f[1] + 0.07, f[2] + 0.02];
    o.handL = [f[0] + 0.11 + k, f[1] + 0.07, f[2] + 0.02];
    return front(o);
  },
};

/* مشية: تُستعمل في البستان (t بالثواني، rate سرعة الخطوة) */
export function walkPose(t, rate = 7.5) {
  const ph = t * rate, sn = s(ph), cs = Math.cos(ph);
  const lift = (c) => 0.08 + Math.max(0, c) * 0.17;
  return P({
    hip: [0, 0.845 + Math.abs(cs) * 0.035, 0], lean: 0.13, twist: sn * 0.14, headPitch: 0.03 - 0.1, headRoll: sn * 0.04,
    footR: [-0.12, lift(cs), sn * 0.3], footL: [0.12, lift(-cs), -sn * 0.3],
    handR: [-0.37, 0.8 + Math.max(0, -sn) * 0.08, 0.04 - sn * 0.24], handL: [0.37, 0.8 + Math.max(0, sn) * 0.08, 0.04 + sn * 0.24],
    elbR: [-0.7, 0.1, -1], elbL: [0.7, 0.1, -1],
  });
}

/* ---------- حركات التفاعل (تُطبَّق فوق وضعية الوقوف) ---------- */
const lift = (p, h, keys = ['hip', 'footR', 'footL', 'handR', 'handL']) => { for (const k of keys) p[k] = [p[k][0], p[k][1] + h, p[k][2]]; };
export const EMOTES = {
  wave: { d: 2.0, f: (p, t) => { const w = s(t * 12); p.handR = [-0.58 + w * 0.15, 1.78, 0.1]; p.elbR = [-1, -0.5, 0]; p.fingR = [w * 0.6, 1, 0]; p.palmR = [0, 0, 1]; p.headRoll = 0.14; p.twist = -0.12; p.mouth = 0.35; p.handL = [0.4, 0.74, 0.05]; } },
  jump: {
    d: 1.5, f: (p, t) => {
      // انحناء ثم قفزة عالية ثم هبوط
      const crouch = t < 0.3 ? s(t / 0.3 * Math.PI / 2) : t > 1.15 ? s((1.5 - t) / 0.35 * Math.PI / 2) * 0.7 : 0;
      const air = t >= 0.3 && t <= 1.15 ? s((t - 0.3) / 0.85 * Math.PI) : 0;
      const h = air * 0.55 - crouch * 0.16;
      p.hip = [0, 0.915 + h, 0]; p.lean = crouch * 0.25;
      p.footR = [-0.14, 0.08 + Math.max(0, air * 0.55), -air * 0.12]; p.footL = [0.14, 0.08 + Math.max(0, air * 0.55), -air * 0.12];
      p.kneeR = [-0.1, 0, 1]; p.kneeL = [0.1, 0, 1];
      if (air > 0) { p.handR = [-0.62, 1.7 + h, 0.1]; p.handL = [0.62, 1.7 + h, 0.1]; p.elbR = [-1, -1, 0]; p.elbL = [1, -1, 0]; p.fingR = [-0.3, 1, 0]; p.fingL = [0.3, 1, 0]; p.palmR = [0, 0, 1]; p.palmL = [0, 0, 1]; p.mouth = 0.8; }
      else { p.handR = [-0.3, 0.62 - crouch * 0.1, -0.2 * crouch]; p.handL = [0.3, 0.62 - crouch * 0.1, -0.2 * crouch]; }
    },
  },
  giggle: { d: 1.9, f: (p, t) => { const sh = s(t * 18); p.hip = [0, 0.915 + Math.abs(sh) * 0.02, 0]; p.twist = sh * 0.1; p.lean = -0.08; p.headPitch = -0.2; p.headRoll = s(t * 12) * 0.2; p.handR = [-0.15, 1.12, 0.3]; p.handL = [0.15, 1.12, 0.3]; p.elbR = [-1, 0, 0]; p.elbL = [1, 0, 0]; p.palmR = [0.5, 0, 1]; p.palmL = [-0.5, 0, 1]; p.fingR = [0.7, 0.4, 0]; p.fingL = [-0.7, 0.4, 0]; p.eyes = 0.15; p.mouth = 0.6 + s(t * 18) * 0.3; } },
  clap: { d: 2.0, f: (p, t) => { const k = Math.abs(s(t * 10)) * 0.15; p.hip = [0, 0.915 + Math.abs(s(t * 10)) * 0.018, 0]; p.handR = [-0.04 - k, 1.3, 0.42]; p.handL = [0.04 + k, 1.3, 0.42]; p.fingR = [0, 1, 0.3]; p.fingL = [0, 1, 0.3]; p.palmR = [1, 0, 0]; p.palmL = [-1, 0, 0]; p.elbR = [-1, -0.6, 0]; p.elbL = [1, -0.6, 0]; p.headRoll = s(t * 5) * 0.1; p.mouth = 0.5; } },
  dance: {
    d: 2.6, f: (p, t) => {
      const a = s(t * 8), b = Math.max(0, s(t * 8)), c = Math.max(0, -s(t * 8));
      p.hip = [a * 0.1, 0.87 + Math.abs(a) * 0.04, 0]; p.twist = a * 0.3; p.lean = 0.05; p.headRoll = -a * 0.16;
      p.footR = [-0.2, 0.08 + c * 0.18, 0.04]; p.footL = [0.2, 0.08 + b * 0.18, 0.04];
      p.handR = [-0.6, 1.4 + a * 0.3, 0.12]; p.handL = [0.6, 1.4 - a * 0.3, 0.12]; p.elbR = [-1, -1, 0]; p.elbL = [1, -1, 0];
      p.fingR = [-0.3, 1, 0]; p.fingL = [0.3, 1, 0]; p.palmR = [0, 0, 1]; p.palmL = [0, 0, 1]; p.mouth = 0.5;
    },
  },
  kick: {
    d: 1.5, f: (p, t) => {
      const ph = t % 0.75, a = s(ph / 0.75 * Math.PI), side = t < 0.75 ? 'R' : 'L';
      p['foot' + side] = [p['foot' + side][0], 0.08 + a * 0.42, a * 0.4]; p['knee' + side] = [0, 0.2, 1];
      p.lean = -a * 0.18; p.hip = [0, 0.915 - a * 0.02, -a * 0.06];
      p.handR = [-0.4, 0.95 + a * 0.2, side === 'R' ? 0.3 * a : -0.3 * a]; p.handL = [0.4, 0.95 + a * 0.2, side === 'R' ? -0.3 * a : 0.3 * a]; p.mouth = 0.3;
    },
  },
  nose: { d: 2.6, f: (p, t) => { p.handR = [-0.04, 1.62, 0.38]; p.elbR = [-1, -0.8, 0]; p.fingR = [0.35, 1, 0]; p.palmR = [0, 0, 1]; p.eyes = t < 1.4 ? 0.12 : 1; p.headRoll = s(t * 12) * 0.07; p.sniff = t < 1.4 ? 1 : 0; } },
  eye: { d: 2.8, f: (p, t) => { const hide = t < 1.3; const x = hide ? 0.12 : 0.46; p.handR = [-x, 1.71, hide ? 0.37 : 0.2]; p.handL = [x, 1.71, hide ? 0.37 : 0.2]; p.elbR = [-1, -0.8, 0]; p.elbL = [1, -0.8, 0]; p.fingR = [hide ? 0.2 : -0.3, 1, 0]; p.fingL = [hide ? -0.2 : 0.3, 1, 0]; p.palmR = [0, 0, 1]; p.palmL = [0, 0, 1]; p.eyes = hide ? 0.1 : 1.25; p.headRoll = hide ? 0 : s(t * 9) * 0.1; p.mouth = hide ? 0 : 0.6; } },
  mouth: { d: 2.8, f: (p, t) => { p.handR = [-0.2, 1.47, 0.31]; p.handL = [0.2, 1.47, 0.31]; p.elbR = [-1, -0.6, 0]; p.elbL = [1, -0.6, 0]; p.fingR = [0.2, 1, 0]; p.fingL = [-0.2, 1, 0]; p.palmR = [0, 0, 1]; p.palmL = [0, 0, 1]; p.tongue = t > 0.5 ? 1 : 0; p.headRoll = s(t * 7) * 0.13; } },
  ear: { d: 2.6, f: (p, t, side) => { const k = side < 0 ? 'R' : 'L'; p['hand' + k] = [side * 0.43, 1.7, 0.1]; p['elb' + k] = [side, -1, 0]; p['fing' + k] = [side * 0.15, 1, 0]; p['palm' + k] = [-side * 0.4, 0, 1]; p.headRoll = -side * 0.14; p.headYaw = -side * 0.25 + s(t * 10) * 0.04; } },
  cheek: { d: 2.4, f: (p, t) => { p.handR = [-0.29, 1.6, 0.28]; p.handL = [0.29, 1.6, 0.28]; p.elbR = [-1, -0.8, 0]; p.elbL = [1, -0.8, 0]; p.fingR = [0, 1, 0]; p.fingL = [0, 1, 0]; p.palmR = [0.4, 0, 1]; p.palmL = [-0.4, 0, 1]; p.eyes = 0.1; p.headRoll = s(t * 8) * 0.16; p.twist = s(t * 8) * 0.1; p.puff = 1; } },
  forehead: { d: 2.4, f: (p, t) => { p.handR = [-0.09, 1.86, 0.34]; p.elbR = [-1, -0.3, 0]; p.fingR = [0.6, 0.6, 0]; p.palmR = [0, 0, 1]; p.headPitch = -0.12; p.headRoll = s(t * 5) * 0.05; } },
  chin: { d: 2.0, f: (p, t) => { p.handR = [-0.05, 1.44, 0.34]; p.elbR = [-1, -0.8, 0]; p.fingR = [0.7, 0.6, 0]; p.palmR = [0, 0, 1]; p.headRoll = 0.12; p.headPitch = -0.06 + s(t * 4) * 0.05; } },
  top: { d: 2.6, f: (p, t) => { p.handR = [-0.28, 1.94, 0.13]; p.handL = [0.28, 1.94, 0.13]; p.elbR = [-1, 0, 0.2]; p.elbL = [1, 0, 0.2]; p.fingR = [0.5, 0.8, 0]; p.fingL = [-0.5, 0.8, 0]; p.palmR = [0, 0, 1]; p.palmL = [0, 0, 1]; p.headRoll = s(t * 6) * 0.1; p.mouth = 0.4; } },
  no: { d: 1.4, f: (p, t) => { p.headYaw = s(t * 12) * 0.4; p.handR = [-0.45, 0.95, 0.2]; p.handL = [0.45, 0.95, 0.2]; p.elbR = [-1, 0, 0]; p.elbL = [1, 0, 0]; p.fingR = [0, 1, 0]; p.fingL = [0, 1, 0]; p.palmR = [0, 0, 1]; p.palmL = [0, 0, 1]; } },
};

/* ---------- الألوان والتظليل ---------- */
const GRAD = (() => {
  const d = new Uint8Array([95, 150, 210, 255]);
  const t = new THREE.DataTexture(d, 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t;
})();
export const mat = (c, o = {}) => new THREE.MeshToonMaterial(Object.assign({ color: c, gradientMap: GRAD }, o));

/* خط محيط: نسخة معكوسة تُدفع على امتداد العمودي (بوحدات العالم) */
const OUT = {};
const outlineMat = (th) => OUT[th] || (OUT[th] = new THREE.ShaderMaterial({
  side: THREE.BackSide, fog: false,
  uniforms: { thick: { value: th }, col: { value: new THREE.Color(0x35200f) } },
  vertexShader: 'uniform float thick; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vec3 n = normalize(normalMatrix*normal); mv.xyz += n*thick; gl_Position = projectionMatrix*mv; }',
  fragmentShader: 'uniform vec3 col; void main(){ gl_FragColor = vec4(col,1.);\n#include <colorspace_fragment>\n}',
}));
export function mesh(geo, m, parent, part, ol = 0.011) {
  const x = new THREE.Mesh(geo, m); x.castShadow = true; x.receiveShadow = false;
  if (part) x.userData.part = part;
  if (ol) { const o = new THREE.Mesh(geo, outlineMat(ol)); o.raycast = () => {}; o.userData.outline = true; x.add(o); }
  parent.add(x); return x;
}
export const ball = (r, m, parent, part, seg = 24, ol) => mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), m, parent, part, ol);

/* قبعة مطرّزة (طاقية) */
function capTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#7fc8e8'; g.lineWidth = 6;
  for (let y = 14; y < 128; y += 36) { g.beginPath(); for (let x = -8; x < 140; x += 16) { g.lineTo(x, y + ((x / 16) % 2 ? 9 : -9)); } g.stroke(); }
  g.fillStyle = '#ffc93c'; for (let x = 8; x < 128; x += 32) { g.beginPath(); g.arc(x, 64, 5, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 1); return t;
}

class Seg { // قطعة طرف بين نقطتين، أطرافها مستديرة
  constructor(r1, r2, m, parent, part) {
    this.cyl = mesh(new THREE.CylinderGeometry(r2, r1, 1, 20, 1, true), m, parent, part);
    this.a = ball(r1, m, parent, part, 18); this.b = ball(r2, m, parent, part, 18);
    this.tmp = new THREE.Vector3();
  }
  set(p, q) {
    this.tmp.subVectors(q, p); const len = this.tmp.length() || 1e-4;
    this.cyl.position.copy(p).addScaledVector(this.tmp, 0.5);
    this.cyl.scale.set(1, len, 1);
    this.cyl.quaternion.setFromUnitVectors(UP, this.tmp.multiplyScalar(1 / len));
    this.a.position.copy(p); this.b.position.copy(q);
  }
}

function ik(root, target, a, b, pole) {
  const dir = new THREE.Vector3().subVectors(target, root);
  let d = dir.length(); dir.normalize();
  d = THREE.MathUtils.clamp(d, Math.abs(a - b) + 0.001, a + b - 0.001);
  const cos = THREE.MathUtils.clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1);
  const perp = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
  const mid = root.clone().addScaledVector(dir, a * cos).addScaledVector(perp, a * Math.sqrt(1 - cos * cos));
  const end = root.clone().addScaledVector(dir, d);
  return [mid, end];
}

const lerpPose = (a, b, k) => {
  const o = {};
  for (const key in base) {
    const x = a[key], y = b[key];
    o[key] = Array.isArray(x) ? [x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, x[2] + (y[2] - x[2]) * k] : x + (y - x) * k;
  }
  return o;
};
const ease = (k) => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

export class Kid {
  constructor(gender = 'boy', sadl = false) {
    this.sadl = sadl;
    this.group = new THREE.Group();
    this.gender = gender;
    this.poseName = 'stand';
    this.cur = lerpPose(base, base, 0);
    this.from = this.cur; this.queue = []; this.k = 1; this.dur = 1;
    this.action = null; this.actionRate = 9; this.emote = null; this.t = 0;
    this.mouthOpen = 0; this.look = { x: 0, y: 0 }; this.blinkT = 2;
    this.build();
    this.apply(this.cur);
  }

  build() {
    const girl = this.gender === 'girl';
    const skin = mat(0xf6c49b);
    const cloth = mat(girl ? 0xf27ba8 : 0x1bb5a3);
    const trim = mat(girl ? 0xffe08a : 0xffd45c);
    const pants = mat(girl ? 0x8e5bb5 : 0x3a6ea5);
    const shoe = mat(girl ? 0xff8fb8 : 0xff7a45), sole = mat(0xffffff);
    const veil = mat(girl ? 0xb48ae8 : 0xffffff);
    const hair = mat(0x4a2c17);
    const dark = mat(0x1d1210);
    const white = mat(0xffffff, { emissive: 0x666666 });
    const G = this.group;

    // الأرجل
    this.legs = [0, 1].map(() => ({
      thigh: new Seg(girl ? 0.095 : 0.115, girl ? 0.088 : 0.098, pants, G, 'leg'),
      shin: new Seg(0.092, 0.068, pants, G, 'leg'),
      foot: new THREE.Group(),
    }));
    this.legs.forEach((l) => {
      G.add(l.foot);
      const f = ball(0.09, shoe, l.foot, 'foot', 20); f.scale.set(0.95, 0.72, 1.6); f.position.set(0, -0.02, 0.075);
      const so = ball(0.09, sole, l.foot, 'foot', 20); so.scale.set(1.0, 0.3, 1.68); so.position.set(0, -0.075, 0.078);
      const sock = mesh(new THREE.CylinderGeometry(0.066, 0.07, 0.07, 16), sole, l.foot, 'foot'); sock.position.set(0, 0.03, -0.005);
    });

    // الذراعان واليدان
    this.arms = [0, 1].map(() => ({
      upper: new Seg(0.1, 0.082, cloth, G, 'arm'),
      fore: new Seg(0.082, 0.066, cloth, G, 'arm'),
      cuff: mesh(new THREE.TorusGeometry(0.064, 0.02, 8, 20), trim, G, 'hand'),
      hand: new THREE.Group(),
    }));
    this.arms.forEach((a, i) => {
      G.add(a.hand);
      const thumbSide = i === 0 ? 1 : -1; // الإبهام جهة الداخل
      const palm = mesh(new THREE.CapsuleGeometry(0.055, 0.045, 6, 14), skin, a.hand, 'hand', 0.008); palm.scale.set(1.0, 1.0, 0.62); palm.position.y = 0.075;
      const thumb = mesh(new THREE.CapsuleGeometry(0.024, 0.04, 4, 10), skin, a.hand, 'hand', 0.007); thumb.position.set(thumbSide * 0.062, 0.06, 0.012); thumb.rotation.z = -thumbSide * 0.75;
      const finger = new THREE.Group(); a.hand.add(finger);
      mesh(new THREE.CapsuleGeometry(0.023, 0.1, 4, 10), skin, finger, 'hand', 0.007).position.y = 0.07;
      finger.position.set(thumbSide * 0.028, 0.115, 0.002); finger.visible = false;
      a.finger = finger;
    });

    // الجذع
    this.torso = new THREE.Group(); G.add(this.torso);
    const profile = [[0.001, -0.1], [0.16, -0.09], [0.215, 0.0], [0.2, 0.18], [0.185, 0.34], [0.19, 0.43], [0.15, 0.51], [0.085, 0.555], [0.001, 0.565]]
      .map((p) => new THREE.Vector2(p[0], p[1]));
    const body = mesh(new THREE.LatheGeometry(profile, 36), cloth, this.torso, 'belly'); body.scale.z = 0.86;
    const hem = mesh(new THREE.TorusGeometry(0.214, 0.024, 10, 44), trim, this.torso, 'belly', 0.008); hem.rotation.x = Math.PI / 2; hem.position.y = 0.0; hem.scale.y = 0.86;
    const collar = mesh(new THREE.TorusGeometry(0.095, 0.026, 10, 24), trim, this.torso, 'belly', 0.008); collar.rotation.x = Math.PI / 2; collar.position.set(0, 0.55, 0.005); collar.scale.y = 0.9;
    if (!girl) {
      const belt = mesh(new THREE.TorusGeometry(0.2, 0.026, 10, 44), mat(0xe8a31c), this.torso, 'belly', 0.008); belt.rotation.x = Math.PI / 2; belt.position.y = 0.14; belt.scale.y = 0.86;
      const placket = mesh(new THREE.CapsuleGeometry(0.014, 0.17, 4, 8), trim, this.torso, 'belly', 0.006); placket.position.set(0, 0.4, 0.172);
      for (let i = 0; i < 3; i++) ball(0.02, white, this.torso, 'belly', 10, 0.005).position.set(0, 0.46 - i * 0.07, 0.185);
    } else {
      this.skirt = new THREE.Group(); G.add(this.skirt);
      const sk = mesh(new THREE.CylinderGeometry(0.235, 0.33, 1, 32, 1, true), mat(0xf27ba8, { side: THREE.DoubleSide }), this.skirt, 'belly');
      sk.position.y = -0.5;
      const sh = mesh(new THREE.TorusGeometry(0.325, 0.025, 8, 44), trim, this.skirt, 'belly', 0.008); sh.rotation.x = Math.PI / 2; sh.position.y = -1;
      const sash = mesh(new THREE.TorusGeometry(0.2, 0.03, 10, 40), mat(0xffffff), this.torso, 'belly', 0.008); sash.rotation.x = Math.PI / 2; sash.position.y = 0.16; sash.scale.y = 0.86;
      const bow = new THREE.Group(); bow.position.set(0, 0.16, 0.18); this.torso.add(bow);
      [-1, 1].forEach((sd) => { const w = ball(0.05, mat(0xffffff), bow, 'belly', 12, 0.006); w.scale.set(1.2, 0.8, 0.6); w.position.x = sd * 0.055; w.rotation.z = sd * 0.4; });
      ball(0.028, mat(0xffe08a), bow, 'belly', 10, 0.005).position.z = 0.012;
    }

    // الرأس والرقبة
    this.head = new THREE.Group(); G.add(this.head);
    const neck = mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.16, 18), skin, this.head, 'head', 0.008); neck.position.y = 0.0;
    const skull = new THREE.Group(); skull.position.y = 0.335; this.head.add(skull); this.skull = skull;
    ball(0.3, skin, skull, 'head', 44, 0.013).scale.set(1, 0.97, 0.97);

    this.eyes = [-1, 1].map((side) => {
      const e = new THREE.Group(); e.position.set(side * 0.108, 0.012, 0.268); e.rotation.y = side * 0.3; skull.add(e);
      const w = ball(0.062, white, e, 'head', 22, 0.006); w.scale.set(1, 1.2, 0.45);
      const pupil = new THREE.Group(); e.add(pupil);
      const iris = ball(0.04, mat(girl ? 0x7a4b9a : 0x7a4a26), pupil, 'head', 18, 0); iris.scale.set(1, 1.2, 0.45); iris.position.z = 0.017;
      const pu = ball(0.022, dark, pupil, 'head', 14, 0); pu.scale.set(1, 1.2, 0.4); pu.position.z = 0.025;
      ball(0.014, white, pupil, 'head', 8, 0).position.set(0.014, 0.018, 0.036);
      ball(0.007, white, pupil, 'head', 6, 0).position.set(-0.012, -0.014, 0.034);
      e.userData.pupil = pupil;
      const brow = mesh(new THREE.TorusGeometry(0.05, 0.011, 6, 16, Math.PI * 0.6), hair, skull, 'head', 0.005);
      brow.position.set(side * 0.112, 0.082, 0.274); brow.rotation.set(-0.15, side * 0.33, Math.PI * 0.2);
      if (girl) { // رموش
        const lash = mesh(new THREE.TorusGeometry(0.058, 0.009, 6, 14, Math.PI * 0.75), dark, skull, 'head', 0.004);
        lash.position.set(side * 0.112, 0.058, 0.271); lash.rotation.set(-0.1, side * 0.32, Math.PI * 0.13);
      }
      const ear = ball(0.064, skin, skull, 'head', 14, 0.009); ear.userData.face = 'ear'; (this.ears = this.ears || []).push(ear); ear.position.set(side * 0.295, -0.01, 0); ear.scale.z = 0.7; ear.visible = !girl;
      const cheek = mesh(new THREE.CircleGeometry(0.05, 20), new THREE.MeshBasicMaterial({ color: 0xff6f7d, transparent: true, opacity: 0.4 }), skull, 'head', 0);
      (this.cheeks = this.cheeks || []).push(cheek);
      cheek.position.set(side * 0.18, -0.085, 0.245); cheek.rotation.set(0.28, side * 0.62, 0); cheek.castShadow = false;
      const puff = ball(0.075, skin, skull, 'head', 16, 0.008); puff.position.set(side * 0.16, -0.11, 0.21); puff.scale.setScalar(0.001);
      (this.puffs = this.puffs || []).push(puff);
      return e;
    });
    this.nose = ball(0.032, mat(0xeaa87c), skull, 'head', 12, 0.005); this.nose.position.set(0, -0.05, 0.288);
    this.tongue = ball(0.04, mat(0xff6f8b), skull, 'head', 16, 0.005); this.tongue.scale.set(0.9, 1.15, 0.45); this.tongue.position.set(0, -0.155, 0.268); this.tongue.visible = false;
    this.smile = mesh(new THREE.TorusGeometry(0.064, 0.013, 8, 24, Math.PI * 0.8), mat(0x9c3b3b), skull, 'head', 0.003);
    this.smile.position.set(0, -0.092, 0.274); this.smile.rotation.set(0.35, 0, Math.PI * 1.1);
    this.mouth = ball(0.05, mat(0x6e1f28), skull, 'head', 18, 0.004); this.mouth.position.set(0, -0.135, 0.255); this.mouth.visible = false;
    const teeth = ball(0.034, white, this.mouth, 'head', 10, 0); teeth.scale.set(1.2, 0.35, 0.5); teeth.position.set(0, 0.55, 0.5); this.teeth = teeth;

    if (girl) {
      const open = 0.9;
      const hg = new THREE.SphereGeometry(0.335, 48, 32, 0, Math.PI * 2, open, Math.PI - open); hg.rotateX(Math.PI / 2);
      const hood = mesh(hg, mat(0xb48ae8, { side: THREE.DoubleSide }), skull, 'head', 0.012); hood.position.set(0, 0.012, -0.004); hood.userData.face = 'hijab'; this.cover = [hood];
      const rim = mesh(new THREE.TorusGeometry(0.335 * Math.sin(open), 0.024, 10, 48), veil, skull, 'head', 0.008); rim.position.set(0, 0.012, 0.335 * Math.cos(open) - 0.004); rim.userData.face = 'hijab';
      const cape = mesh(new THREE.CylinderGeometry(0.15, 0.27, 0.27, 32, 1, true), mat(0xb48ae8, { side: THREE.DoubleSide }), this.torso, 'belly', 0.01);
      cape.position.set(0, 0.46, 0); cape.scale.z = 0.88;
      const fl = new THREE.Group(); fl.position.set(0.23, 0.2, 0.15); fl.rotation.y = 0.5; skull.add(fl); this.flower = fl;
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; ball(0.034, trim, fl, 'head', 10, 0.005).position.set(Math.cos(a) * 0.042, Math.sin(a) * 0.042, 0); }
      ball(0.026, white, fl, 'head', 10, 0.005).position.z = 0.016;
    } else {
      const h = this.hairCap = mesh(new THREE.SphereGeometry(0.315, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.52), hair, skull, 'head', 0.01); h.rotation.x = -0.6;
      const cap = mesh(new THREE.SphereGeometry(0.328, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.31), new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: GRAD, map: capTexture() }), skull, 'head', 0.01); cap.rotation.x = -0.22; cap.userData.face = 'cap'; this.cover = [cap];
      const band = mesh(new THREE.TorusGeometry(0.328 * Math.sin(Math.PI * 0.31), 0.02, 8, 48), trim, cap, 'head', 0.007); band.rotation.x = Math.PI / 2; band.position.y = 0.328 * Math.cos(Math.PI * 0.31); band.userData.face = 'cap';
      this.fringe = [];
      for (let i = -2; i <= 2; i++) { const f = ball(0.054, hair, skull, 'head', 14, 0.007); f.position.set(i * 0.064, 0.2 - Math.abs(i) * 0.012, 0.212 - Math.abs(i) * 0.018); f.userData.face = 'hair'; this.fringe.push(f); }
    }
  }

  apply(p) {
    const hip = V(p.hip);
    const tq = new THREE.Quaternion().setFromEuler(new THREE.Euler(p.lean, p.twist, 0, 'YXZ'));
    this.torso.position.copy(hip); this.torso.quaternion.copy(tq);
    const neck = new THREE.Vector3(0, 0.55, 0).applyQuaternion(tq).add(hip);
    this.head.position.copy(neck);
    this.head.quaternion.copy(tq).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(p.headPitch + this.look.y, p.headYaw + this.look.x, p.headRoll, 'YXZ')));

    const knees = new THREE.Vector3();
    for (let i = 0; i < 2; i++) {
      const R = i === 0, side = R ? -1 : 1;
      const a = this.arms[i];
      const sh = new THREE.Vector3(side * SH_X, SH_Y, 0).applyQuaternion(tq).add(hip);
      const [elb, wr] = ik(sh, V(R ? p.handR : p.handL), L_UP, L_FORE, V(R ? p.elbR : p.elbL));
      a.upper.set(sh, elb); a.fore.set(elb, wr);
      const fdir = new THREE.Vector3().subVectors(wr, elb).normalize();
      a.cuff.position.copy(wr); a.cuff.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), fdir);
      const y = V(R ? p.fingR : p.fingL).normalize();
      const z = V(R ? p.palmR : p.palmL); z.addScaledVector(y, -z.dot(y));
      if (z.lengthSq() < 1e-4) z.set(0, 0, 1).addScaledVector(y, -y.z);
      z.normalize();
      const x = new THREE.Vector3().crossVectors(y, z);
      a.hand.position.copy(wr); a.hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
      a.finger.visible = R && p.point > 0.5;

      const l = this.legs[i];
      const hj = new THREE.Vector3(side * 0.12, 0, 0).add(hip);
      const [knee, ankle] = ik(hj, V(R ? p.footR : p.footL), L_THIGH, L_SHIN, V(R ? p.kneeR : p.kneeL));
      l.thigh.set(hj, knee); l.shin.set(knee, ankle);
      l.foot.position.copy(ankle); l.foot.rotation.set(R ? p.toeR : p.toeL, 0, 0);
      knees.addScaledVector(knee, 0.5);
    }
    if (this.skirt) {
      const up = THREE.MathUtils.clamp((p.hip[1] - 0.6) / 0.3, 0, 1);
      const dir = knees.clone().sub(hip); const toKnee = dir.length(); dir.normalize();
      this.skirt.position.copy(hip).y += 0.02;
      this.skirt.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
      const len = toKnee * (1 - up) * 0.8 + 0.68 * up;
      const wide = 0.82 + 0.18 * up;
      this.skirt.scale.set(wide, len, wide * 0.9);
    }
    if (this.tongue) this.tongue.visible = p.tongue > 0.5;
    const open = Math.max(0.08, p.eyes * (this.blinkT < 0.13 ? 0.08 : 1));
    this.eyes.forEach((e) => { e.scale.y = open; });
    const pf = Math.max(0.001, p.puff); this.puffs.forEach((c) => c.scale.setScalar(pf));
  }

  /** الانتقال إلى وضعية (مع وضعيات وسيطة طبيعية) */
  setPose(name, dur = 1.1) {
    const prev = this.poseName; this.poseName = name; this.action = null; this.emote = null;
    this.queue = [];
    const low = (n) => SEATED.has(n);
    if (low(prev) !== low(name)) this.queue.push({ pose: POSES.kneel, dur: dur * 0.7 });
    this.queue.push({ pose: POSES[(this.sadl && POSES[name + 'Sadl']) ? name + 'Sadl' : name], dur: this.queue.length ? dur * 0.8 : dur });
    this.next();
  }
  next() {
    const n = this.queue.shift(); if (!n) return;
    this.from = this.cur; this.to = n.pose; this.k = 0; this.dur = n.dur;
  }
  /** name: اسم حركة جاهزة، أو دالة (t, kid) تُرجع وضعية كاملة، أو null للعودة إلى الوقوف */
  setAction(name, rate = 9) {
    this.emote = null; this.queue = [];
    if (!name) { this.actionRate = 9; this.setPose('stand', 0.5); return; }
    this.action = name; this.actionRate = rate; this.t = 0; this.poseName = 'stand';
  }
  play(name, side = -1) {
    if (this.poseName !== 'stand' || this.action || this.k < 1) return false;
    this.emote = { name, side, t: 0 }; return true;
  }

  /** أي عضو لمسه الطفل في الوجه؟ يعتمد على موضع اللمسة على الرأس */
  faceAt(hit) {
    const p = this.skull.worldToLocal(hit.point.clone());
    const side = p.x < 0 ? -1 : 1, x = Math.abs(p.x), y = p.y, front = p.z > 0.12;
    const tag = hit.object.userData.face;
    let part;
    if (tag === 'ear' || tag === 'cap' || tag === 'hair') part = tag;
    else if (this.gender === 'boy' && x > 0.24 && y < 0.11 && y > -0.12) part = 'ear';
    else if (tag === 'hijab') part = 'hijab';
    else if (!front) part = y > 0.1 ? (this.gender === 'girl' ? 'hijab' : 'hair') : 'cheek';
    else if (y > 0.2) part = this.gender === 'girl' ? 'hijab' : 'hair';
    else if (y > 0.095) part = 'forehead';
    else if (y > -0.03) part = x < 0.042 ? 'nose' : 'eye';
    else if (y > -0.085) part = x < 0.062 ? 'nose' : 'cheek';
    else if (y > -0.2) part = x < 0.1 ? 'mouth' : 'cheek';
    else part = 'chin';
    return { part, side };
  }

  /** تكبير العضو الملموس لحظةً ليعرفه الطفل */
  highlight(part) { this.hl = { part, t: 0 }; }
  animateHighlight(dt) {
    const h = this.hl; if (!h) return;
    h.t += dt;
    const done = h.t > 1.6;
    const k = done ? 0 : Math.abs(Math.sin(h.t * Math.PI * 2.5)) * (1 - h.t / 1.6);
    if (h.part === 'nose') { this.nose.scale.setScalar(1 + k * 1.3); this.nose.material.color.setHex(0xeaa87c).lerp(new THREE.Color(0xff3b3b), done ? 0 : Math.min(1, 1.4 - h.t)); }
    else if (h.part === 'eye') this.eyes.forEach((e) => { e.scale.x = e.scale.z = 1 + k * 0.5; e.scale.y *= 1 + k * 0.5; });
    else if (h.part === 'ear' && this.ears) this.ears.forEach((e) => e.scale.set(1 + k * 0.8, 1 + k * 0.8, 0.7 + k * 0.5));
    else if (h.part === 'cheek') this.cheeks.forEach((c) => { c.scale.setScalar(1 + k * 0.9); c.material.opacity = 0.4 + k * 0.55; });
    else if (h.part === 'mouth') { this.smile.scale.setScalar(1 + k * 0.7); this.mouth.scale.multiplyScalar(1 + k * 0.4); }
    else if (h.part === 'cap' || h.part === 'hijab') { this.cover.forEach((c) => c.scale.setScalar(1 + k * 0.07)); if (this.flower) this.flower.scale.setScalar(1 + k); }
    else if (h.part === 'hair' && this.fringe) this.fringe.forEach((f) => f.scale.setScalar(1 + k * 0.6));
    if (done) this.hl = null;
  }

  update(dt) {
    this.t += dt;
    this.blinkT -= dt; if (this.blinkT < 0) this.blinkT = 2 + Math.random() * 3;
    let p;
    if (this.action) {
      const goal = typeof this.action === 'function' ? this.action(this.t, this) : ACTIONS[this.action](this.t);
      this.cur = lerpPose(this.cur, goal, Math.min(1, dt * this.actionRate));
      p = this.cur;
    } else {
      if (this.k < 1) {
        this.k = Math.min(1, this.k + dt / this.dur);
        this.cur = lerpPose(this.from, this.to, ease(this.k));
        if (this.k >= 1) this.next();
      }
      p = lerpPose(this.cur, this.cur, 0);
      const br = Math.sin(this.t * 2.2) * 0.006;
      p.hip = [p.hip[0], p.hip[1] + br * 0.5, p.hip[2]];
      if (this.poseName === 'stand') { p.handR = [p.handR[0] - br, p.handR[1] + br, p.handR[2]]; p.handL = [p.handL[0] + br, p.handL[1] + br, p.handL[2]]; p.headRoll += Math.sin(this.t * 0.9) * 0.03; }
      if (this.emote) {
        this.emote.t += dt;
        const e = EMOTES[this.emote.name];
        if (this.emote.t >= e.d) this.emote = null;
        else {
          const q = lerpPose(p, p, 0); e.f(q, this.emote.t, this.emote.side);
          const w = Math.min(1, this.emote.t / 0.18, (e.d - this.emote.t) / 0.25);
          p = lerpPose(p, q, w);
        }
      }
    }
    const m = Math.max(this.mouthOpen, p.mouth);
    this.mouth.visible = m > 0.08; this.smile.visible = !this.mouth.visible;
    this.mouth.scale.set(0.85 + m * 0.2, 0.15 + m * 0.7, 0.45);
    this.apply(p);
    this.eyes.forEach((e) => { e.scale.x = e.scale.z = 1; });
    this.nose.scale.setScalar(1 + p.sniff * (0.25 + 0.25 * Math.sin(this.t * 22)));
    this.animateHighlight(dt);
    this.eyes.forEach((e) => e.userData.pupil.position.set(this.look.x * 0.025, -this.look.y * 0.02, 0));
  }

  worldOf(part) {
    const o = part === 'handR' ? this.arms[0].hand : part === 'handL' ? this.arms[1].hand : part === 'footR' ? this.legs[0].foot : part === 'footL' ? this.legs[1].foot : part === 'nose' ? this.nose : part === 'mouth' ? this.mouth : this.head;
    return o.getWorldPosition(new THREE.Vector3());
  }
  /** يدٌ تحمل شيئًا (تفاحة، وردة...) */
  hold(obj, hand = 'R') {
    const h = this.arms[hand === 'R' ? 0 : 1].hand;
    if (this.held) this.held.removeFromParent();
    this.held = obj;
    if (obj) { const o = obj.userData.holdOffset || [0, 0.1, 0.07]; obj.position.set(o[0], o[1], o[2]); h.add(obj); }
  }
}
