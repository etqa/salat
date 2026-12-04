// الطفل ثلاثي الأبعاد: هيكل بمفاصل (IK) ووضعيات الصلاة والوضوء والتفاعل
import * as THREE from 'three';

const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const UP = new THREE.Vector3(0, 1, 0);
const L_THIGH = 0.42, L_SHIN = 0.42, L_UP = 0.33, L_FORE = 0.31;

/* ---------- الوضعيات (الوجه نحو +Z ، اليد اليمنى جهة -X) ---------- */
const base = {
  hip: [0, 0.915, 0], lean: 0, twist: 0, headPitch: 0, headYaw: 0, headRoll: 0,
  handR: [-0.33, 0.79, 0.03], handL: [0.33, 0.79, 0.03],
  elbR: [-0.5, 0, -1], elbL: [0.5, 0, -1],
  fingR: [0, -1, 0], fingL: [0, -1, 0], palmR: [1, 0, 0], palmL: [-1, 0, 0],
  footR: [-0.13, 0.08, 0], footL: [0.13, 0.08, 0],
  kneeR: [0, 0, 1], kneeL: [0, 0, 1],
  toeR: 0, toeL: 0, point: 0, eyes: 1, tongue: 0,
};
const P = (o) => Object.assign({}, base, o);

const sitCommon = {
  hip: [0, 0.31, -0.17], lean: 0.04, headPitch: 0.3,
  handR: [-0.16, 0.275, 0.12], handL: [0.16, 0.275, 0.12],
  elbR: [-1, 0, -0.4], elbL: [1, 0, -0.4],
  fingR: [0, -0.25, 1], fingL: [0, -0.25, 1], palmR: [0, 1, 0], palmL: [0, 1, 0],
  footR: [-0.23, 0.17, -0.25], footL: [0.05, 0.085, -0.2],
  kneeR: [-0.05, -0.3, 1], kneeL: [0.05, -0.3, 1],
  toeR: 1.25, toeL: 0.1,
};

export const POSES = {
  stand: P({}),
  takbir: P({
    handR: [-0.46, 1.57, 0.17], handL: [0.46, 1.57, 0.17], elbR: [-1, -1, 0], elbL: [1, -1, 0],
    fingR: [0, 1, 0], fingL: [0, 1, 0], palmR: [0, 0, 1], palmL: [0, 0, 1], headPitch: 0.1,
  }),
  qiyam: P({
    handR: [0.055, 1.17, 0.285], handL: [-0.055, 1.15, 0.235], elbR: [-1, -0.4, -0.1], elbL: [1, -0.4, -0.1],
    fingR: [1, 0.12, 0], fingL: [-1, 0.12, 0], palmR: [0, 0, 1], palmL: [0, 0, 1], headPitch: 0.24,
  }),
  ruku: P({
    hip: [0, 0.895, -0.1], lean: 1.5, headPitch: -0.2,
    handR: [-0.15, 0.53, 0.09], handL: [0.15, 0.53, 0.09], elbR: [-1, 0, -0.1], elbL: [1, 0, -0.1],
    fingR: [0, -1, 0.1], fingL: [0, -1, 0.1], palmR: [0, 0, 1], palmL: [0, 0, 1],
  }),
  kneel: P({
    hip: [0, 0.49, -0.04], lean: 0.35, headPitch: 0.15,
    handR: [-0.28, 0.4, 0.2], handL: [0.28, 0.4, 0.2],
    footR: [-0.14, 0.14, -0.42], footL: [0.14, 0.14, -0.42], kneeR: [0, -0.4, 1], kneeL: [0, -0.4, 1],
    toeR: 1.2, toeL: 1.2,
  }),
  sujud: P({
    hip: [0, 0.48, -0.17], lean: 1.95, headPitch: -0.4,
    handR: [-0.43, 0.06, 0.45], handL: [0.43, 0.06, 0.45], elbR: [-1, 0.75, -0.2], elbL: [1, 0.75, -0.2],
    fingR: [0, 0, 1], fingL: [0, 0, 1], palmR: [0, 1, 0], palmL: [0, 1, 0],
    footR: [-0.14, 0.165, -0.41], footL: [0.14, 0.165, -0.41], kneeR: [-0.05, -0.6, 1], kneeL: [0.05, -0.6, 1],
    toeR: 1.3, toeL: 1.3, eyes: 0.55,
  }),
  jalsa: P(sitCommon),
  tashahhud: P(Object.assign({}, sitCommon, { point: 1, handR: [-0.15, 0.3, 0.14], fingR: [0, 0.05, 1] })),
  tawarruk: P(Object.assign({}, sitCommon, {
    hip: [0.04, 0.235, -0.16], point: 1, handR: [-0.15, 0.27, 0.15], handL: [0.17, 0.22, 0.13],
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
  mouth: (t) => front({ handR: [-0.05, 1.56 + Math.max(0, s(t * 5)) * 0.07, 0.37], handL: [0.3, 1.0, 0.12], headPitch: 0.12, eyes: 1 }),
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

/* ---------- حركات التفاعل ---------- */
const EMOTES = {
  wave: { d: 1.8, f: (p, t) => { p.handR = [-0.55 + s(t * 11) * 0.13, 1.68, 0.14]; p.elbR = [-1, -1, 0]; p.fingR = [s(t * 11) * 0.5, 1, 0]; p.palmR = [0, 0, 1]; p.headRoll = 0.12; } },
  jump: { d: 1.2, f: (p, t) => { const h = Math.abs(s(t * Math.PI / 0.6)) * 0.34; for (const k of ['hip', 'footR', 'footL', 'handR', 'handL']) p[k] = [p[k][0], p[k][1] + h, p[k][2]]; p.handR = [-0.52, 1.65 + h, 0.1]; p.handL = [0.52, 1.65 + h, 0.1]; p.fingR = [-0.3, 1, 0]; p.fingL = [0.3, 1, 0]; } },
  giggle: { d: 1.6, f: (p, t) => { p.twist = s(t * 16) * 0.12; p.headRoll = s(t * 13) * 0.16; p.handR = [-0.12, 1.06, 0.27]; p.handL = [0.12, 1.06, 0.27]; p.elbR = [-1, 0, 0]; p.elbL = [1, 0, 0]; p.eyes = 0.15; } },
  clap: { d: 1.8, f: (p, t) => { const k = Math.abs(s(t * 10)) * 0.13; p.handR = [-0.05 - k, 1.28, 0.4]; p.handL = [0.05 + k, 1.28, 0.4]; p.fingR = [0, 1, 0.3]; p.fingL = [0, 1, 0.3]; p.palmR = [1, 0, 0]; p.palmL = [-1, 0, 0]; p.elbR = [-1, -0.6, 0]; p.elbL = [1, -0.6, 0]; p.headRoll = s(t * 5) * 0.1; } },
  dance: { d: 2.2, f: (p, t) => { const a = s(t * 8); p.hip = [a * 0.07, 0.89 + Math.abs(a) * 0.025, 0]; p.twist = a * 0.25; p.headRoll = -a * 0.14; p.handR = [-0.55, 1.3 + a * 0.25, 0.14]; p.handL = [0.55, 1.3 - a * 0.25, 0.14]; p.elbR = [-1, -1, 0]; p.elbL = [1, -1, 0]; } },
  kick: { d: 1.2, f: (p, t) => { const a = Math.abs(s(t * Math.PI / 0.6)); const side = t < 0.6 ? 'footR' : 'footL'; p[side] = [p[side][0], 0.08 + a * 0.3, a * 0.25]; } },
  nose: { d: 2.6, f: (p, t) => { p.handR = [-0.04, 1.62, 0.38]; p.elbR = [-1, -0.8, 0]; p.fingR = [0.35, 1, 0]; p.palmR = [0, 0, 1]; p.eyes = t < 1.4 ? 0.12 : 1; p.headRoll = s(t * 12) * 0.07; } },
  eye: { d: 2.8, f: (p, t) => { const hide = t < 1.3; const x = hide ? 0.12 : 0.46; p.handR = [-x, 1.71, hide ? 0.37 : 0.2]; p.handL = [x, 1.71, hide ? 0.37 : 0.2]; p.elbR = [-1, -0.8, 0]; p.elbL = [1, -0.8, 0]; p.fingR = [hide ? 0.2 : -0.3, 1, 0]; p.fingL = [hide ? -0.2 : 0.3, 1, 0]; p.palmR = [0, 0, 1]; p.palmL = [0, 0, 1]; p.eyes = hide ? 0.1 : 1.25; p.headRoll = hide ? 0 : s(t * 9) * 0.1; } },
  mouth: { d: 2.8, f: (p, t) => { p.handR = [-0.2, 1.47, 0.31]; p.handL = [0.2, 1.47, 0.31]; p.elbR = [-1, -0.6, 0]; p.elbL = [1, -0.6, 0]; p.fingR = [0.2, 1, 0]; p.fingL = [-0.2, 1, 0]; p.palmR = [0, 0, 1]; p.palmL = [0, 0, 1]; p.tongue = t > 0.5 ? 1 : 0; p.headRoll = s(t * 7) * 0.13; } },
  ear: { d: 2.6, f: (p, t, side) => { const k = side < 0 ? 'R' : 'L'; p['hand' + k] = [side * 0.41, 1.68, 0.1]; p['elb' + k] = [side, -1, 0]; p['fing' + k] = [side * 0.15, 1, 0]; p['palm' + k] = [-side * 0.4, 0, 1]; p.headRoll = -side * 0.14; p.headYaw = -side * 0.25 + s(t * 10) * 0.04; } },
  cheek: { d: 2.4, f: (p, t) => { p.handR = [-0.27, 1.6, 0.28]; p.handL = [0.27, 1.6, 0.28]; p.elbR = [-1, -0.8, 0]; p.elbL = [1, -0.8, 0]; p.fingR = [0, 1, 0]; p.fingL = [0, 1, 0]; p.palmR = [0.4, 0, 1]; p.palmL = [-0.4, 0, 1]; p.eyes = 0.1; p.headRoll = s(t * 8) * 0.16; p.twist = s(t * 8) * 0.1; } },
  forehead: { d: 2.4, f: (p, t) => { p.handR = [-0.09, 1.84, 0.34]; p.elbR = [-1, -0.3, 0]; p.fingR = [0.6, 0.6, 0]; p.palmR = [0, 0, 1]; p.headPitch = -0.12; p.headRoll = s(t * 5) * 0.05; } },
  chin: { d: 2.0, f: (p, t) => { p.handR = [-0.05, 1.43, 0.33]; p.elbR = [-1, -0.8, 0]; p.fingR = [0.7, 0.6, 0]; p.palmR = [0, 0, 1]; p.headRoll = 0.12; p.headPitch = -0.06 + s(t * 4) * 0.05; } },
  top: { d: 2.6, f: (p, t) => { p.handR = [-0.27, 1.92, 0.13]; p.handL = [0.27, 1.92, 0.13]; p.elbR = [-1, 0, 0.2]; p.elbL = [1, 0, 0.2]; p.fingR = [0.5, 0.8, 0]; p.fingL = [-0.5, 0.8, 0]; p.palmR = [0, 0, 1]; p.palmL = [0, 0, 1]; p.headRoll = s(t * 6) * 0.1; } },
  no: { d: 1.2, f: (p, t) => { p.headYaw = s(t * 11) * 0.35; } },
};

/* ---------- أدوات الرسم ---------- */
const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.78, metalness: 0 }, o));
function mesh(geo, m, parent, part) {
  const x = new THREE.Mesh(geo, m); x.castShadow = true; x.receiveShadow = false;
  if (part) x.userData.part = part; parent.add(x); return x;
}
const ball = (r, m, parent, part, seg = 24) => mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), m, parent, part);

class Seg { // قطعة طرف بين نقطتين، أطرافها مستديرة
  constructor(r1, r2, m, parent, part) {
    this.cyl = mesh(new THREE.CylinderGeometry(r2, r1, 1, 18, 1, true), m, parent, part);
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
    this.action = null; this.emote = null; this.t = 0;
    this.mouthOpen = 0; this.look = { x: 0, y: 0 }; this.blinkT = 2;
    this.build();
    this.apply(this.cur);
  }

  build() {
    const girl = this.gender === 'girl';
    const skin = mat(0xf2bd91, { roughness: 0.7 });
    const cloth = mat(girl ? 0xf27ba8 : 0x18a999);
    const trim = mat(girl ? 0xffe08a : 0xffd45c);
    const pants = mat(girl ? 0x8e5bb5 : 0x2f5d8a);
    const veil = mat(girl ? 0x9b6fd6 : 0xffffff);
    const hair = mat(0x4a2c17);
    const dark = mat(0x2a1a12, { roughness: 0.3 });
    const white = mat(0xffffff, { roughness: 0.3, emissive: 0x555555 });
    const G = this.group;

    // الأرجل والذراعان
    this.legs = [0, 1].map(() => ({
      thigh: new Seg(girl ? 0.09 : 0.115, girl ? 0.085 : 0.095, pants, G, 'leg'),
      shin: new Seg(0.095, 0.07, pants, G, 'leg'),
      foot: new THREE.Group(),
    }));
    this.legs.forEach((l) => {
      G.add(l.foot);
      const m = girl ? pants : skin;
      const f = ball(0.085, m, l.foot, 'foot', 20); f.scale.set(0.95, 0.72, 1.55); f.position.set(0, -0.02, 0.07);
    });
    this.arms = [0, 1].map(() => ({
      upper: new Seg(0.095, 0.077, cloth, G, 'arm'),
      fore: new Seg(0.077, 0.062, cloth, G, 'arm'),
      cuff: mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 20), trim, G, 'hand'),
      hand: new THREE.Group(),
    }));
    this.arms.forEach((a, i) => {
      G.add(a.hand);
      const palm = ball(0.074, skin, a.hand, 'hand', 18); palm.scale.set(0.95, 1.15, 0.58); palm.position.y = 0.055;
      const thumb = ball(0.03, skin, a.hand, 'hand', 12); thumb.scale.set(1, 1.5, 1); thumb.position.set(i === 0 ? 0.065 : -0.065, 0.045, 0.005);
      const finger = new THREE.Group(); a.hand.add(finger);
      mesh(new THREE.CapsuleGeometry(0.022, 0.09, 4, 10), skin, finger, 'hand').position.y = 0.065;
      finger.position.set(i === 0 ? 0.03 : -0.03, 0.09, 0); finger.visible = false;
      a.finger = finger;
    });

    // الجذع
    this.torso = new THREE.Group(); G.add(this.torso);
    const profile = [[0.001, -0.1], [0.17, -0.085], [0.225, 0.02], [0.205, 0.2], [0.2, 0.34], [0.205, 0.43], [0.16, 0.52], [0.08, 0.57], [0.001, 0.58]]
      .map((p) => new THREE.Vector2(p[0], p[1]));
    const body = mesh(new THREE.LatheGeometry(profile, 32), cloth, this.torso, 'belly'); body.scale.z = 0.86;
    const hem = mesh(new THREE.TorusGeometry(0.215, 0.022, 8, 40), trim, this.torso, 'belly'); hem.rotation.x = Math.PI / 2; hem.position.y = 0.0; hem.scale.y = 0.86;
    if (!girl) {
      const placket = mesh(new THREE.CapsuleGeometry(0.014, 0.17, 4, 8), trim, this.torso, 'belly'); placket.position.set(0, 0.39, 0.172);
      for (let i = 0; i < 3; i++) ball(0.02, white, this.torso, 'belly', 10).position.set(0, 0.45 - i * 0.07, 0.186);
    } else {
      this.skirt = new THREE.Group(); G.add(this.skirt);
      const sk = mesh(new THREE.CylinderGeometry(0.235, 0.32, 1, 28, 1, true), mat(0xf27ba8, { side: THREE.DoubleSide }), this.skirt, 'belly');
      sk.position.y = -0.5;
      const sh = mesh(new THREE.TorusGeometry(0.31, 0.022, 8, 40), trim, this.skirt, 'belly'); sh.rotation.x = Math.PI / 2; sh.position.y = -1;
    }

    // الرأس
    this.head = new THREE.Group(); G.add(this.head);
    const skull = new THREE.Group(); skull.position.y = 0.3; this.head.add(skull); this.skull = skull;
    ball(0.3, skin, skull, 'head', 40).scale.set(1, 0.97, 0.97);
    mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.12, 16), skin, this.head, 'head').position.y = 0.02;

    this.eyes = [-1, 1].map((side) => {
      const e = new THREE.Group(); e.position.set(side * 0.105, 0.015, 0.272); e.rotation.y = side * 0.3; skull.add(e);
      const w = ball(0.058, white, e, 'head', 20); w.scale.set(1, 1.18, 0.45);
      const pupil = new THREE.Group(); e.add(pupil);
      const p = ball(0.037, dark, pupil, 'head', 18); p.scale.set(1, 1.15, 0.45); p.position.z = 0.017;
      ball(0.012, white, pupil, 'head', 8).position.set(0.012, 0.016, 0.036);
      e.userData.pupil = pupil;
      const brow = mesh(new THREE.TorusGeometry(0.05, 0.009, 6, 16, Math.PI * 0.6), hair, skull, 'head');
      brow.position.set(side * 0.11, 0.07, 0.276); brow.rotation.set(-0.15, side * 0.33, Math.PI * 0.2);
      const ear = ball(0.062, skin, skull, 'head', 14); ear.userData.face = 'ear'; (this.ears = this.ears || []).push(ear); ear.position.set(side * 0.295, -0.01, 0); ear.scale.z = 0.7; ear.visible = !girl;
      const cheek = mesh(new THREE.CircleGeometry(0.045, 20), new THREE.MeshBasicMaterial({ color: 0xff6f7d, transparent: true, opacity: 0.35 }), skull, 'head');
      (this.cheeks = this.cheeks || []).push(cheek);
      cheek.position.set(side * 0.175, -0.082, 0.248); cheek.rotation.set(0.28, side * 0.62, 0); cheek.castShadow = false;
      return e;
    });
    this.nose = ball(0.03, mat(0xeaa87c), skull, 'head', 12); this.nose.position.set(0, -0.05, 0.288);
    this.tongue = ball(0.04, mat(0xff6f8b), skull, 'head', 16); this.tongue.scale.set(0.9, 1.15, 0.45); this.tongue.position.set(0, -0.155, 0.268); this.tongue.visible = false;
    this.smile = mesh(new THREE.TorusGeometry(0.062, 0.012, 8, 24, Math.PI * 0.8), mat(0x9c3b3b), skull, 'head');
    this.smile.position.set(0, -0.092, 0.274); this.smile.rotation.set(0.35, 0, Math.PI * 1.1);
    this.mouth = ball(0.05, mat(0x6e1f28), skull, 'head', 18); this.mouth.position.set(0, -0.135, 0.255); this.mouth.visible = false;

    if (girl) {
      const open = 0.9;
      const hg = new THREE.SphereGeometry(0.335, 48, 32, 0, Math.PI * 2, open, Math.PI - open); hg.rotateX(Math.PI / 2);
      const hood = mesh(hg, mat(0x9b6fd6, { side: THREE.DoubleSide }), skull, 'head'); hood.position.set(0, 0.012, -0.004); hood.userData.face = 'hijab'; this.cover = [hood];
      const rim = mesh(new THREE.TorusGeometry(0.335 * Math.sin(open), 0.022, 10, 48), veil, skull, 'head'); rim.position.set(0, 0.012, 0.335 * Math.cos(open) - 0.004); rim.userData.face = 'hijab';
      const cape = mesh(new THREE.CylinderGeometry(0.15, 0.27, 0.27, 32, 1, true), mat(0x9b6fd6, { side: THREE.DoubleSide }), this.torso, 'belly');
      cape.position.set(0, 0.47, 0); cape.scale.z = 0.88;
      const fl = new THREE.Group(); fl.position.set(0.22, 0.2, 0.17); skull.add(fl); this.flower = fl;
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; ball(0.032, trim, fl, 'head', 10).position.set(Math.cos(a) * 0.04, Math.sin(a) * 0.04, 0); }
      ball(0.024, white, fl, 'head', 10).position.z = 0.015;
    } else {
      const h = this.hairCap = mesh(new THREE.SphereGeometry(0.315, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.52), hair, skull, 'head'); h.rotation.x = -0.6;
      const cap = mesh(new THREE.SphereGeometry(0.325, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.31), veil, skull, 'head'); cap.rotation.x = -0.22; cap.userData.face = 'cap'; this.cover = [cap];
      const band = mesh(new THREE.TorusGeometry(0.325 * Math.sin(Math.PI * 0.31), 0.018, 8, 48), trim, cap, 'head'); band.rotation.x = Math.PI / 2; band.position.y = 0.325 * Math.cos(Math.PI * 0.31); band.userData.face = 'cap';
      this.fringe = [];
      for (let i = -2; i <= 2; i++) { const f = ball(0.052, hair, skull, 'head', 14); f.position.set(i * 0.062, 0.2 - Math.abs(i) * 0.012, 0.212 - Math.abs(i) * 0.018); f.userData.face = 'hair'; this.fringe.push(f); }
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
      const sh = new THREE.Vector3(side * 0.215, 0.44, 0).applyQuaternion(tq).add(hip);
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
  setAction(name) {
    this.emote = null; this.queue = [];
    if (!name) { this.setPose('stand', 0.5); return; }
    this.action = name; this.t = 0; this.poseName = 'stand';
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
    else if (h.part === 'cheek') this.cheeks.forEach((c) => { c.scale.setScalar(1 + k * 0.9); c.material.opacity = 0.35 + k * 0.6; });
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
      this.cur = lerpPose(this.cur, ACTIONS[this.action](this.t), Math.min(1, dt * 9));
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
          const w = Math.min(1, this.emote.t / 0.2, (e.d - this.emote.t) / 0.25);
          p = lerpPose(p, q, w);
        }
      }
    }
    const m = this.mouthOpen;
    this.mouth.visible = m > 0.08; this.smile.visible = !this.mouth.visible;
    this.mouth.scale.set(0.85 + m * 0.2, 0.15 + m * 0.7, 0.45);
    this.apply(p);
    this.eyes.forEach((e) => { e.scale.x = e.scale.z = 1; });
    this.animateHighlight(dt);
    this.eyes.forEach((e) => e.userData.pupil.position.set(this.look.x * 0.025, -this.look.y * 0.02, 0));
  }

  worldOf(part) {
    const o = part === 'handR' ? this.arms[0].hand : part === 'handL' ? this.arms[1].hand : part === 'footR' ? this.legs[0].foot : part === 'footL' ? this.legs[1].foot : this.head;
    return o.getWorldPosition(new THREE.Vector3());
  }
}
