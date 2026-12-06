// البستان: تفاحة تُقطف وتُؤكل، ووردة تتفتح وتُشمّ وتُقطف، ونحل ومرشّ ماء
import * as THREE from 'three';
import { mat, mesh, ball, P, walkPose } from './kid.js';

const clamp = THREE.MathUtils.clamp;
const rnd = (a, b) => a + Math.random() * (b - a);
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const wrap = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
const front = (o) => P(Object.assign({ elbR: [-1, -0.8, 0], elbL: [1, -0.8, 0], palmR: [0, 0, 1], palmL: [0, 0, 1], fingR: [0.3, 1, 0], fingL: [-0.3, 1, 0] }, o));

export const AREA = { x: 3.1, zMin: -2.5, zMax: 2.4 };
const TREE = new THREE.Vector3(-1.45, 0, -1.45);
const SNIFF_D = 0.74, BLOOM_H = 0.86;

/* ---------- جسيمات صغيرة: قلوب، شرارات، بتلات، أوراق، قطرات ---------- */
const heartShape = (() => {
  const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.9, 0.05, -0.55, 0.75, 0, 0.35); s.bezierCurveTo(0.55, 0.75, 0.9, 0.05, 0, -0.5); return s;
})();
const starShape = (() => {
  const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 0.2 : 0.55; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } s.closePath(); return s;
})();
const GEO = {
  heart: new THREE.ShapeGeometry(heartShape, 8), spark: new THREE.ShapeGeometry(starShape),
  petal: new THREE.CircleGeometry(0.5, 10), leaf: new THREE.CircleGeometry(0.5, 8), drop: new THREE.SphereGeometry(0.5, 8, 6), crumb: new THREE.SphereGeometry(0.5, 6, 5),
};
const SIZE = { heart: 0.2, spark: 0.2, petal: 0.1, leaf: 0.12, drop: 0.045, crumb: 0.04 };
const SQUASH = { petal: [1, 1.7], leaf: [1, 1.6] };

class FX {
  constructor(parent) { this.g = new THREE.Group(); parent.add(this.g); this.list = []; this.mats = {}; }
  mat(c) { return this.mats[c] || (this.mats[c] = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); }
  add(kind, pos, vel, life, color, g = 0, scale = 1) {
    const m = new THREE.Mesh(GEO[kind], this.mat(color)); m.position.copy(pos);
    const sz = SIZE[kind] * scale, sq = SQUASH[kind] || [1, 1]; m.scale.set(sz * sq[0], sz * sq[1], sz);
    m.userData.sz = [m.scale.x, m.scale.y, m.scale.z];
    m.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3)); this.g.add(m);
    this.list.push({ m, vel, life, max: life, g, kind });
  }
  burst(kind, pos, n, color, spread = 1, up = 1, g = 2.2, life = 1.2, scale = 1) {
    for (let i = 0; i < n; i++) {
      const c = Array.isArray(color) ? color[i % color.length] : color;
      this.add(kind, pos, new THREE.Vector3(rnd(-1, 1) * spread, rnd(0.4, 1.4) * up, rnd(-1, 1) * spread), life * rnd(0.7, 1.2), c, g, scale);
    }
  }
  hearts(pos, n = 5) { for (let i = 0; i < n; i++) this.add('heart', pos.clone().add(new THREE.Vector3(rnd(-0.12, 0.12), 0, rnd(-0.12, 0.12))), new THREE.Vector3(rnd(-0.2, 0.2), rnd(0.35, 0.6), rnd(-0.1, 0.1)), 1.6 + i * 0.1, [0xff5a8a, 0xff8fb3, 0xff3b6b][i % 3], 0, rnd(0.8, 1.3)); }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const p = this.list[i]; p.life -= dt;
      if (p.life <= 0 || p.m.position.y < 0.02) { this.g.remove(p.m); this.list.splice(i, 1); continue; }
      p.vel.y -= p.g * dt; p.m.position.addScaledVector(p.vel, dt);
      if (p.kind === 'petal' || p.kind === 'leaf') { p.m.rotation.x += dt * 3; p.m.rotation.z += dt * 2; p.m.position.x += Math.sin(p.life * 6) * dt * 0.25; }
      else if (p.kind !== 'drop') p.m.rotation.z += dt * 4;
      const k = Math.min(1, p.life / (p.max * 0.35), (p.max - p.life) / 0.12 + 0.2);
      p.m.scale.set(p.m.userData.sz[0] * k, p.m.userData.sz[1] * k, p.m.userData.sz[2] * k);
    }
  }
}

/* ---------- نماذج: تفاحة، وردة، شجرة، مرشّ، نحلة ---------- */
const cream = mat(0xfff0c2);
function buildApple(r = 0.15, color = 0xe8383d) {
  const g = new THREE.Group();
  const body = ball(r, mat(color), g, null, 20, 0.008); body.scale.set(1, 0.92, 1);
  const stem = mesh(new THREE.CylinderGeometry(0.011, 0.014, 0.07, 6), mat(0x6b4226), g, null, 0.005); stem.position.y = r * 0.95;
  const leaf = ball(0.045, mat(0x4cbf4f), g, null, 8, 0.005); leaf.scale.set(1.5, 0.25, 0.8); leaf.position.set(0.05, r * 0.98, 0); leaf.rotation.z = 0.4;
  const shine = ball(r * 0.16, mat(0xffffff, { emissive: 0xaaaaaa }), g, null, 8, 0); shine.position.set(-r * 0.45, r * 0.4, r * 0.75);
  g.userData = { body, r, bites: 0 };
  g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  return g;
}

function buildFlower({ type, color, stem = BLOOM_H }) {
  const root = new THREE.Group();
  const green = mat(0x3fae4a);
  const st = mesh(new THREE.CylinderGeometry(0.02, 0.028, stem, 8), green, root, null, 0.006); st.position.y = stem / 2; st.castShadow = false;
  [-1, 1].forEach((sd, i) => { const l = ball(0.07, green, root, null, 10, 0.005); l.scale.set(2.3, 0.3, 0.95); l.position.set(sd * 0.09, stem * (0.28 + i * 0.16), 0); l.rotation.z = sd * 0.55; l.castShadow = false; });
  const bloom = new THREE.Group(); bloom.position.y = stem; root.add(bloom);
  const sepal = ball(0.05, green, bloom, null, 10, 0.005); sepal.position.y = -0.02; sepal.scale.set(1, 0.75, 1); sepal.castShadow = false;
  const petals = [];
  const layer = (n, len, wid, t0, t1, y, col, off = 0, ol = 0.005) => {
    const m = mat(col);
    for (let i = 0; i < n; i++) {
      const yaw = new THREE.Group(); yaw.rotation.y = i / n * Math.PI * 2 + off; yaw.position.y = y; bloom.add(yaw);
      const tilt = new THREE.Group(); yaw.add(tilt);
      const pt = ball(1, m, tilt, null, 8, ol); pt.scale.set(wid, len, wid * 0.4); pt.position.y = len * 0.85; pt.castShadow = false;
      petals.push({ tilt, t0, t1 });
    }
  };
  const dark = new THREE.Color(color).multiplyScalar(0.72).getHex(), light = new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.25).getHex();
  if (type === 'rose') { layer(6, 0.085, 0.062, 0.15, 1.15, 0, color); layer(5, 0.065, 0.052, 0.1, 0.75, 0.025, light, 0.5, 0); layer(4, 0.045, 0.042, 0.05, 0.35, 0.05, dark, 0.2, 0); }
  else if (type === 'tulip') { layer(6, 0.12, 0.06, 0.04, 0.5, 0, color); layer(3, 0.09, 0.05, 0.02, 0.3, 0.02, light, 0.3, 0); }
  else if (type === 'daisy') { layer(14, 0.11, 0.03, 0.12, 1.45, 0, 0xffffff, 0, 0.004); const c = ball(0.05, mat(0xffc93c), bloom, null, 10, 0.005); c.scale.y = 0.6; c.position.y = 0.025; c.castShadow = false; }
  else if (type === 'sunflower') { layer(18, 0.17, 0.05, 0.1, 1.5, 0, 0xffc21a, 0, 0.005); const c = ball(0.13, mat(0x6b3f1d), bloom, null, 12, 0.006); c.scale.y = 0.55; c.position.y = 0.03; c.castShadow = false; bloom.rotation.x = 1.15; }
  const hit = new THREE.Mesh(new THREE.SphereGeometry(type === 'sunflower' ? 0.34 : 0.3, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.y = stem; root.add(hit);
  const setOpen = (k) => { petals.forEach((p) => { p.tilt.rotation.x = p.t0 + (p.t1 - p.t0) * k; }); const s = (0.8 + 0.2 * k) * 1.4; bloom.scale.setScalar(s); };
  setOpen(0);
  return { root, bloom, hit, setOpen, stem };
}

function buildTree() {
  const g = new THREE.Group();
  const trunk = mesh(new THREE.CylinderGeometry(0.17, 0.27, 1.7, 12), mat(0x9a6a43), g, 'tree', 0.012); trunk.position.y = 0.85;
  const crown = new THREE.Group(); crown.position.y = 2.15; g.add(crown);
  const greens = [0x3fae4a, 0x57c158, 0x2f9a50, 0x4ab854];
  [[0, 0.25, 0, 1.0], [-0.65, -0.1, 0.15, 0.7], [0.68, -0.05, 0.05, 0.72], [0.1, -0.15, 0.62, 0.62], [-0.15, 0.1, -0.6, 0.65], [0.1, 0.75, 0, 0.6]].forEach(([x, y, z, r], i) => {
    const b = ball(r, mat(greens[i % 4]), crown, 'tree', 22, 0.014); b.position.set(x, y, z);
  });
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.3, 32), new THREE.MeshBasicMaterial({ color: 0x1b3a12, transparent: true, opacity: 0.2, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.012; g.add(shadow);
  g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  return { g, crown };
}

function buildCan() {
  const g = new THREE.Group();
  const body = mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.22, 18), mat(0x4aa8e8), g, null, 0.008); body.position.y = 0.11;
  const rim = mesh(new THREE.TorusGeometry(0.13, 0.015, 8, 18), mat(0x2f86c7), g, null, 0.005); rim.rotation.x = Math.PI / 2; rim.position.y = 0.22;
  const spout = mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.26, 10), mat(0x4aa8e8), g, null, 0.006); spout.position.set(0, 0.2, 0.22); spout.rotation.x = 1.0;
  const rose = mesh(new THREE.CylinderGeometry(0.06, 0.035, 0.05, 12), mat(0x2f86c7), g, null, 0.005); rose.position.set(0, 0.31, 0.33); rose.rotation.x = 1.0;
  const handle = mesh(new THREE.TorusGeometry(0.1, 0.016, 8, 18, Math.PI * 1.2), mat(0x2f86c7), g, null, 0.005); handle.position.set(0, 0.12, -0.14); handle.rotation.y = Math.PI / 2; handle.rotation.z = -0.5;
  const hit = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.2; g.add(hit);
  g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  return { g, hit };
}

function buildBee() {
  const g = new THREE.Group();
  const body = ball(0.07, mat(0xffd23f), g, null, 12, 0.006); body.scale.set(0.8, 0.8, 1.2);
  [-0.03, 0.025].forEach((z) => { const b = mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 14), mat(0x2b1a12), g, null, 0); b.position.z = z; b.scale.set(0.85, 0.85, 1); });
  const head = ball(0.045, mat(0x2b1a12), g, null, 10, 0); head.position.z = 0.085;
  const wm = new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
  const wings = [-1, 1].map((sd) => { const w = new THREE.Mesh(new THREE.CircleGeometry(0.06, 10), wm); w.scale.set(1, 1.6, 1); const p = new THREE.Group(); p.position.set(sd * 0.03, 0.06, 0); p.add(w); w.position.set(sd * 0.05, 0, 0); w.rotation.x = Math.PI / 2; g.add(p); return { p, sd }; });
  const hit = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); g.add(hit);
  g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  return { g, hit, wings };
}

/* ---------- البستان ---------- */
export class Garden {
  constructor(scene) {
    this.root = new THREE.Group(); this.root.visible = false; scene.add(this.root);
    this.fx = new FX(this.root);
    this.tappables = []; this.apples = []; this.flowers = []; this.bees = []; this.sun = [];
    this.t = 0; this.runId = 0; this.busy = false; this.walk = null; this.turn = null; this.shake = 0; this.water = null;

    // أرضية غير مرئية: لمسها يجعل الطفل يمشي إليها
    const gp = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.MeshBasicMaterial({ visible: false }));
    gp.rotation.x = -Math.PI / 2; gp.position.set(0, 0.001, 0); gp.userData = { part: 'garden', kind: 'ground' }; this.root.add(gp); this.tappables.push(gp);

    // الشجرة والتفاح
    const tree = buildTree(); tree.g.position.copy(TREE); this.root.add(tree.g); this.tree = tree;
    tree.g.traverse((o) => { if (o.isMesh && o.userData.part === 'tree') { o.userData = { part: 'garden', kind: 'tree' }; this.tappables.push(o); } });
    const cols = [0xe8383d, 0xe8383d, 0xffc93c, 0xe8383d, 0x9bd94f, 0xe8383d, 0xe8383d, 0xff7a3d];
    const spots = [[0.9, 1.78, 0.45], [1.0, 1.55, -0.15], [0.55, 1.62, 0.95], [-0.2, 1.7, 1.0], [-0.95, 1.6, 0.55], [-1.05, 1.82, -0.1], [0.25, 1.5, 1.05], [0.95, 1.95, 0.2]];
    spots.forEach(([x, y, z], i) => {
      const a = buildApple(0.15, cols[i]);
      a.position.set(x, y - 2.15 + 0.0, z); tree.crown.add(a);
      const hit = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); a.add(hit);
      const ap = { g: a, state: 'hang', color: cols[i], timer: 0, home: new THREE.Vector3(x, y - 2.15, z), hit };
      hit.userData = { part: 'garden', kind: 'apple', ref: ap };
      this.apples.push(ap); this.tappables.push(hit);
    });

    // أحواض الزهور
    const beds = [
      { c: [1.6, -0.5], rx: 0.95, rz: 0.78, list: [['rose', 0xe63950, -0.45, -0.2], ['rose', 0xff6b9a, 0.1, -0.45], ['tulip', 0xff8a3d, 0.5, 0.05], ['rose', 0xffc93c, -0.2, 0.3], ['tulip', 0xb583ff, 0.38, 0.42]] },
      { c: [-1.25, 1.0], rx: 0.85, rz: 0.62, list: [['daisy', 0xffffff, -0.35, 0], ['tulip', 0xff5fa8, 0.1, -0.2], ['daisy', 0xffffff, 0.4, 0.1], ['rose', 0xff6b9a, 0.0, 0.28]] },
    ];
    beds.forEach((b, bi) => {
      const soil = new THREE.Mesh(new THREE.CircleGeometry(1, 32), mat(0x8a5a3a)); soil.rotation.x = -Math.PI / 2; soil.scale.set(b.rx, b.rz, 1); soil.position.set(b.c[0], 0.01, b.c[1]); this.root.add(soil);
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const s = ball(0.07, mat(0xb9b2a6), this.root, null, 8, 0.006); s.scale.set(1, 0.7, 1); s.position.set(b.c[0] + Math.cos(a) * b.rx * 1.03, 0.04, b.c[1] + Math.sin(a) * b.rz * 1.03); s.castShadow = false; }
      b.list.forEach(([type, color, dx, dz], i) => {
        const fl = buildFlower({ type, color });
        fl.root.position.set(b.c[0] + dx, 0, b.c[1] + dz);
        this.root.add(fl.root);
        const o = Object.assign(fl, { type, color, state: 'bud', open: 0, target: 0, timer: 0, bed: bi, ph: rnd(0, 6), pos: new THREE.Vector3(b.c[0] + dx, BLOOM_H, b.c[1] + dz) });
        fl.hit.userData = { part: 'garden', kind: 'flower', ref: o };
        this.flowers.push(o); this.tappables.push(fl.hit);
      });
    });
    this.beds = beds;

    // عبّاد الشمس
    [[0.35, -2.25], [1.15, -2.45], [-0.5, -2.35]].forEach(([x, z], i) => {
      const fl = buildFlower({ type: 'sunflower', color: 0xffc21a, stem: 1.55 });
      fl.root.position.set(x, 0, z); this.root.add(fl.root); fl.setOpen(1);
      const o = { ref: fl, wig: 0, ph: i * 1.7 }; fl.hit.userData = { part: 'garden', kind: 'sun', ref: o };
      this.sun.push(o); this.tappables.push(fl.hit);
    });

    // مرشّ الماء
    const can = buildCan(); this.canHome = new THREE.Vector3(0.75, 0, 1.45); can.g.position.copy(this.canHome); can.g.rotation.y = -0.6; this.root.add(can.g);
    can.hit.userData = { part: 'garden', kind: 'can' }; this.tappables.push(can.hit); this.can = can;

    // نحل
    [0, 1].forEach((i) => { const b = buildBee(); this.root.add(b.g); b.hit.userData = { part: 'garden', kind: 'bee', ref: b }; this.tappables.push(b.hit); Object.assign(b, { ph: i * 3, boost: 0 }); this.bees.push(b); });

    // سياج
    const fence = mat(0xfff7e8);
    const nocast = [];
    for (let i = -9; i <= 9; i++) { const p = mesh(new THREE.BoxGeometry(0.2, 0.9, 0.06), fence, this.root, null, 0.008); p.position.set(i * 0.42, 0.45, -3.5); p.castShadow = false; const tip = mesh(new THREE.ConeGeometry(0.14, 0.14, 4), fence, this.root, null, 0.006); tip.position.set(i * 0.42, 0.97, -3.5); tip.rotation.y = Math.PI / 4; tip.castShadow = false; }
    [0.3, 0.7].forEach((y) => { const r = mesh(new THREE.BoxGeometry(7.8, 0.08, 0.05), fence, this.root, null, 0.006); r.position.set(0, y, -3.44); r.castShadow = false; });
  }

  enter(kid) {
    this.root.visible = true; this.cancel(kid);
    kid.group.position.set(0, 0, 0.7); kid.group.rotation.y = 0;
  }
  leave(kid) { this.cancel(kid); this.root.visible = false; kid.group.position.set(0, 0, 0); kid.group.rotation.y = 0; }
  /** يوقف أي تسلسل ويعيد العناصر لحالتها */
  cancel(kid) {
    this.runId++; this.busy = false; this.walk = null; this.turn = null; this.water = null;
    if (kid) { kid.hold(null); kid.look.x = kid.look.y = 0; }
    if (this.can.g.parent !== this.root) { this.root.add(this.can.g); this.can.g.position.copy(this.canHome); this.can.g.rotation.set(0, -0.6, 0); }
    this.apples.forEach((a) => { if (a.state === 'taken') { a.state = 'gone'; a.timer = 0.5; } });
    this.flowers.forEach((f) => { if (f.state === 'taken') { f.state = 'sprout'; f.timer = 0.5; f.root.visible = true; } });
  }

  /* ---------- حركة كل إطار ---------- */
  update(dt, kid) {
    if (!this.root.visible) return;
    this.t += dt; const t = this.t;
    this.fx.update(dt);
    // الأعشاب والأزهار
    this.flowers.forEach((f) => {
      f.ph += dt;
      f.root.rotation.z = Math.sin(f.ph * 1.3) * 0.04; f.root.rotation.x = Math.cos(f.ph * 1.1) * 0.03;
      if (f.state === 'sprout') { f.timer -= dt; const k = clamp(1 - f.timer / 6, 0, 1); f.root.scale.setScalar(0.2 + 0.8 * k); f.open = 0; f.setOpen(0); if (f.timer <= 0) { f.state = 'bud'; f.root.scale.setScalar(1); } }
      else if (f.state === 'bud' || f.state === 'bloom') {
        f.open += (f.target - f.open) * Math.min(1, dt * 4.5); f.setOpen(f.open);
        if (f.state === 'bud') f.bloom.scale.multiplyScalar(1 + Math.sin(t * 5 + f.ph) * 0.05);
      }
    });
    this.sun.forEach((s) => { s.ph += dt; s.wig = Math.max(0, s.wig - dt); s.ref.root.rotation.z = Math.sin(s.ph * 1.2) * 0.03 + Math.sin(t * 22) * s.wig * 0.12; });
    // التفاح
    this.apples.forEach((a) => {
      if (a.state === 'gone') { a.timer -= dt; if (a.timer <= 0) { a.state = 'grow'; a.k = 0; a.g.visible = true; a.g.position.copy(a.home); a.g.scale.setScalar(0.01); this.tree.crown.add(a.g); } }
      else if (a.state === 'grow') { a.k += dt / 3; a.g.scale.setScalar(Math.max(0.01, ease(Math.min(1, a.k)))); if (a.k >= 1) a.state = 'hang'; }
      else if (a.state === 'fall') {
        a.vy -= 9 * dt; a.g.position.y += a.vy * dt;
        if (a.g.position.y <= a.floor) { a.g.position.y = a.floor; if (a.vy < -1.5) { a.vy = -a.vy * 0.35; this.audio && this.audio.sfx.thud(); } else { a.state = 'ground'; } }
      }
    });
    this.tree.crown.rotation.z = Math.sin(t * 0.9) * 0.02 + Math.sin(t * 21) * this.shake * 0.06;
    this.tree.crown.rotation.x = Math.cos(t * 1.1) * 0.015 + Math.cos(t * 19) * this.shake * 0.04;
    this.shake = Math.max(0, this.shake - dt * 0.5);
    // النحل
    const c = this.beds[0].c;
    this.bees.forEach((b, i) => {
      b.boost = Math.max(0, b.boost - dt); b.ph += dt * (1.1 + b.boost * 3);
      const a = b.ph + i * 3;
      b.g.position.set(c[0] + Math.cos(a) * (0.9 + i * 0.3), 1.25 + Math.sin(a * 2.3) * 0.2 + b.boost * 0.4, c[1] + Math.sin(a * 0.9) * (0.7 + i * 0.2));
      b.g.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a * 0.9) * 0.8) + (i ? 0 : 0);
      b.wings.forEach((w) => { w.p.rotation.z = w.sd * (0.4 + Math.sin(t * 60 + i) * 0.5); });
    });
    // مشي الطفل ودورانه
    if (kid) this.moveKid(dt, kid);
    // قطرات المرشّ
    if (this.water) {
      const w = this.water; w.acc += dt * 45;
      while (w.acc > 1) {
        w.acc -= 1; const p = w.can.localToWorld(new THREE.Vector3(0, 0.33, 0.4));
        this.fx.add('drop', p, new THREE.Vector3(w.dir.x * 0.7 + rnd(-0.15, 0.15), rnd(-0.2, 0.1), w.dir.z * 0.7 + rnd(-0.15, 0.15)), 0.9, 0x6fd3ff, 6);
      }
    }
  }

  moveKid(dt, kid) {
    const g = kid.group;
    if (this.walk) {
      const w = this.walk, dx = w.x - g.position.x, dz = w.z - g.position.z, d = Math.hypot(dx, dz);
      if (d < 0.04) { const r = w.resolve; this.walk = null; r(); }
      else {
        const want = Math.atan2(dx, dz), diff = wrap(want - g.rotation.y);
        g.rotation.y += diff * Math.min(1, dt * 10);
        if (Math.abs(diff) < 0.9) {
          const step = Math.min(d, 1.55 * dt);
          g.position.x += Math.sin(g.rotation.y) * step; g.position.z += Math.cos(g.rotation.y) * step;
          if (d < step * 1.5) { g.position.x = w.x; g.position.z = w.z; }
        }
      }
    }
    if (this.turn) {
      const tr = this.turn, diff = wrap(tr.yaw - g.rotation.y);
      g.rotation.y += diff * Math.min(1, dt * 9);
      if (Math.abs(diff) < 0.05) { g.rotation.y = tr.yaw; const r = tr.resolve; this.turn = null; r(); }
    }
    // لا يدخل جذع الشجرة ولا يخرج من البستان
    g.position.x = clamp(g.position.x, -AREA.x, AREA.x); g.position.z = clamp(g.position.z, AREA.zMin, AREA.zMax);
    const tx = g.position.x - TREE.x, tz = g.position.z - TREE.z, td = Math.hypot(tx, tz);
    if (td < 0.55) { g.position.x = TREE.x + tx / (td || 1) * 0.55; g.position.z = TREE.z + tz / (td || 1) * 0.55; }
  }

  /* ---------- أدوات التسلسل ---------- */
  walkTo(f, kid, x, z) {
    x = clamp(x, -AREA.x, AREA.x); z = clamp(z, AREA.zMin, AREA.zMax);
    kid.setAction((t) => walkPose(t), 16);
    return new Promise((res) => { this.walk = { x, z, resolve: res }; }).then(() => f.check());
  }
  faceTo(f, kid, x, z) {
    const yaw = Math.atan2(x - kid.group.position.x, z - kid.group.position.z);
    return new Promise((res) => { this.turn = { yaw, resolve: res }; }).then(() => f.check());
  }
  glance(kid, p, ms = 1800) {
    const d = p.clone().sub(kid.group.position), rel = wrap(Math.atan2(d.x, d.z) - kid.group.rotation.y);
    kid.look.x = clamp(rel * 0.6, -0.4, 0.4); kid.look.y = clamp((1.7 - p.y) * 0.1, -0.15, 0.2);
    setTimeout(() => { kid.look.x = kid.look.y = 0; }, ms);
  }
  /** نقطة وقوف الطفل أمام هدف من الجهة الأقرب إلى المشاهد */
  standBefore(p, dist, sideSign = 0) {
    const d = (sideSign ? new THREE.Vector3(sideSign * 0.92, 0, 0.4) : new THREE.Vector3(0, 0, 1)).normalize().multiplyScalar(dist);
    return new THREE.Vector3(p.x + d.x, 0, p.z + d.z);
  }

  /* ---------- لمسة على شيء في البستان ---------- */
  /** يعيد الوعد، أو null إن لم يكن للمسة أثر */
  touch(ctx, hit) {
    const u = hit.object.userData, { kid } = ctx; this.audio = ctx.audio;
    if (u.kind === 'flower' && u.ref.state === 'bud') { this.bloomFlower(ctx, u.ref); return true; }
    if (u.kind === 'sun') { u.ref.wig = 1.2; ctx.audio.sfx.bloom(); this.fx.burst('spark', u.ref.ref.root.position.clone().add(new THREE.Vector3(0, 1.55, 0.2)), 6, 0xffd93b, 0.8, 1, 1.5, 0.8, 1.2); this.glance(kid, u.ref.ref.root.position.clone().setY(1.5)); return true; }
    if (u.kind === 'bee') { this.beeTap(ctx, u.ref); return true; }
    if (u.kind === 'apple' && !['hang', 'ground'].includes(u.ref.state)) return false;
    if (u.kind === 'flower' && u.ref.state !== 'bloom') return false;
    if (this.busy) return true;
    if (u.kind === 'ground') return this.run(ctx, (c) => this.goTo(c, hit.point));
    if (u.kind === 'apple' && u.ref.state === 'hang') return this.run(ctx, (c) => this.eatHanging(c, u.ref));
    if (u.kind === 'apple' && u.ref.state === 'ground') return this.run(ctx, (c) => this.eatGround(c, u.ref));
    if (u.kind === 'tree') return this.run(ctx, (c) => this.shakeTree(c));
    if (u.kind === 'flower') return this.run(ctx, (c) => this.smellAndPick(c, u.ref));
    if (u.kind === 'can') return this.run(ctx, (c) => this.waterAll(c));
    return false;
  }
  run(ctx, fn) {
    const id = ++this.runId; this.busy = true;
    const c = Object.assign({}, ctx, { f: ctx.newFlow() });
    fn(c).catch((e) => { if (e !== ctx.CANCEL) console.error(e); }).finally(() => {
      if (this.runId !== id) return;
      this.busy = false; this.walk = null; this.turn = null; this.water = null; ctx.kid.hold(null);
    });
    return true;
  }

  async goTo(ctx, p) {
    const { f, kid } = ctx;
    await this.walkTo(f, kid, p.x, p.z);
    kid.setAction(null); kid.look.x = kid.look.y = 0;
  }

  bloomFlower(ctx, fl) {
    fl.state = 'bloom'; fl.target = 1;
    ctx.audio.sfx.bloom();
    const p = fl.pos.clone(); this.fx.burst('spark', p, 8, [0xffd93b, 0xffffff, 0xff8fb3], 0.9, 1, 1.2, 0.9, 1);
    this.fx.burst('petal', p, 5, fl.color, 0.6, 0.8, 1.2, 1.4, 1);
    if (!this.busy) { this.glance(ctx.kid, p); if (ctx.kid.poseName === 'stand' && !ctx.kid.action) ctx.kid.play('clap'); ctx.audio.say('r_bloom'); }
  }

  beeTap(ctx, b) {
    b.boost = 2; ctx.audio.sfx.buzz();
    this.glance(ctx.kid, b.g.position, 1400);
    if (!this.busy) { ctx.audio.say('r_bee'); if (ctx.kid.poseName === 'stand' && !ctx.kid.action) ctx.kid.play('no'); }
  }

  /* ---------- أكل التفاحة ---------- */
  async eatHanging(ctx, ap) {
    const { f, kid, audio } = ctx;
    ap.state = 'taken'; ap.hit.visible = false;
    audio.say('r_apple1');
    const wp = ap.g.getWorldPosition(new THREE.Vector3());
    const out = new THREE.Vector3(wp.x - TREE.x, 0, wp.z - TREE.z).normalize();
    const stand = new THREE.Vector3(wp.x + out.x * 0.45, 0, wp.z + out.z * 0.45);
    await this.walkTo(f, kid, stand.x, stand.z);
    await this.faceTo(f, kid, wp.x, wp.z);
    kid.setAction(this.reachScript(() => ap.g.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, -0.08, 0))), 10);
    await f.wait(1100);
    // قطف
    audio.sfx.pick(); this.fx.burst('leaf', wp, 6, 0x4cbf4f, 0.8, 1, 1.5, 1.2);
    ap.g.visible = false; ap.state = 'gone'; ap.timer = 9 + Math.random() * 4;
    const mine = buildApple(0.15, ap.color); kid.hold(mine);
    await this.eat(ctx, mine);
    ctx.hud.add('apple');
  }

  async eatGround(ctx, ap) {
    const { f, kid, audio } = ctx;
    ap.state = 'taken'; ap.hit.visible = false; audio.say('r_apple1');
    const wp = ap.g.getWorldPosition(new THREE.Vector3());
    const st = this.standBefore(wp, 0.42, wp.x > 0 ? -1 : 1);
    await this.walkTo(f, kid, st.x, st.z);
    await this.faceTo(f, kid, wp.x, wp.z);
    kid.setAction(this.reachScript(() => ap.g.getWorldPosition(new THREE.Vector3())), 10);
    await f.wait(1100);
    audio.sfx.pick(); ap.g.visible = false; ap.state = 'gone'; ap.timer = 9;
    const mine = buildApple(0.15, ap.color); kid.hold(mine);
    await this.eat(ctx, mine);
    ctx.hud.add('apple');
  }

  /** رفع التفاحة إلى الفم، بسم الله، ثلاث قضمات، الحمد لله */
  async eat(ctx, apple) {
    const { f, kid, audio } = ctx;
    const st = { open: 0, chew: 0, nod: 0 };
    await this.faceTo(f, kid, kid.group.position.x + 0.6, kid.group.position.z + 5);
    const rest = [-0.3, 0.95, 0.25], mouth = [-0.05, 1.5, 0.34];
    kid.setAction((t) => {
      const k = ease(clamp(t / 0.7, 0, 1)), hand = lerp3(rest, mouth, k);
      const cp = st.chew ? Math.abs(Math.sin(t * 11)) : 0;
      return front({
        handR: hand, handL: [0.37, 0.8, 0.05], elbR: [-1, -0.9, 0], fingR: [0, 1, 0], palmR: [0.2, 0, 1],
        headPitch: 0.1 + st.nod * 0.2, mouth: st.open, puff: st.chew ? 0.5 + cp * 0.5 : 0, eyes: st.chew ? 0.35 : 1, headRoll: st.chew ? Math.sin(t * 5) * 0.06 : 0,
        hip: [0, 0.915 + (st.chew ? cp * 0.008 : 0), 0],
      });
    }, 12);
    await f.wait(900);
    await f.say('d_eat1');           // بسم الله
    for (let i = 0; i < 3; i++) {
      st.open = 0.9; st.nod = 0; await f.wait(330);
      st.open = 0; st.nod = 1; audio.sfx.crunch(); this.bite(apple, i);
      this.fx.burst('crumb', kid.worldOf('mouth'), 5, 0xfff0c2, 0.5, 0.5, 4, 0.5);
      await f.wait(150); st.nod = 0; st.chew = 1; await f.wait(i < 2 ? 650 : 900); st.chew = 0;
    }
    kid.hold(null);
    st.chew = 0;
    await f.say('d_eat2');           // الحمد لله
    kid.setAction(null);
    this.fx.hearts(kid.worldOf('head').add(new THREE.Vector3(0, 0.3, 0.2)), 6);
    audio.sfx.good();
    await f.wait(500);
    kid.play('jump'); await f.say('r_yum');
    await f.wait(300);
  }
  bite(apple, i) {
    const u = apple.userData, r = u.r; u.bites++;
    u.body.scale.multiplyScalar(0.8);
    const c = ball(r * 0.5, cream, apple, null, 10, 0.004); c.position.set((i % 2 ? 1 : -1) * r * 0.2, r * 0.1 * i, r * (0.55 - i * 0.05)); c.castShadow = false;
  }

  /* ---------- هزّ الشجرة ---------- */
  async shakeTree(ctx) {
    const { f, kid, audio } = ctx;
    const st = this.standBefore(TREE, 1.15, 0); st.z = Math.min(st.z, TREE.z + 1.15);
    await this.walkTo(f, kid, st.x, st.z);
    await this.faceTo(f, kid, TREE.x, TREE.z);
    const sc = { push: 0 };
    kid.setAction((t) => {
      const k = Math.max(0, Math.sin(t * 9));
      return front({ hip: [0, 0.86, -0.02 + k * 0.03], lean: 0.3 + k * 0.2, headPitch: -0.3, handR: [-0.2, 1.15, 0.42 + k * 0.08], handL: [0.2, 1.15, 0.42 + k * 0.08], elbR: [-1, -0.2, 0], elbL: [1, -0.2, 0], fingR: [0, 1, 0.3], fingL: [0, 1, 0.3], mouth: 0.5, footR: [-0.14, 0.08, -0.12], footL: [0.14, 0.08, 0.14] });
    }, 14);
    await f.wait(400);
    audio.sfx.rustle(); this.shake = 1.6;
    const cp = this.tree.crown.getWorldPosition(new THREE.Vector3());
    for (let i = 0; i < 26; i++) this.fx.add('leaf', cp.clone().add(new THREE.Vector3(rnd(-1.1, 1.1), rnd(-0.2, 0.8), rnd(-1, 1))), new THREE.Vector3(rnd(-0.3, 0.3), rnd(-0.1, 0.2), rnd(-0.3, 0.3)), 2.2, [0x57c158, 0x3fae4a, 0x8fd14f][i % 3], 0.35, 1);
    await f.wait(700);
    audio.say('r_shake');
    const hanging = this.apples.filter((a) => a.state === 'hang');
    hanging.sort(() => Math.random() - 0.5).slice(0, 3).forEach((a, i) => {
      setTimeout(() => {
        if (a.state !== 'hang') return;
        const w = a.g.getWorldPosition(new THREE.Vector3());
        this.root.add(a.g); a.g.position.copy(w); a.state = 'fall'; a.vy = 0; a.floor = 0.14;
        a.g.position.x += rnd(-0.1, 0.1);
      }, 150 + i * 330);
    });
    await f.wait(1800);
    kid.setAction(null); await f.wait(400);
    kid.play('giggle'); await f.wait(1700);
  }

  /* ---------- شمّ الوردة وقطفها ---------- */
  async smellAndPick(ctx, fl) {
    const { f, kid, audio } = ctx;
    fl.state = 'taken'; fl.hit.visible = false;
    audio.say('r_flower1');
    const bp = fl.pos.clone();
    const st = this.standBefore(bp, SNIFF_D, bp.x > 0 ? -1 : 1);
    await this.walkTo(f, kid, st.x, st.z);
    await this.faceTo(f, kid, bp.x, bp.z);
    const sn = { grab: 0 };
    kid.setAction(this.sniffScript(() => fl.pos, sn), 7);
    await f.wait(900);
    audio.sfx.sniff(); this.fx.hearts(bp.clone().add(new THREE.Vector3(0, 0.12, 0.05)), 4);
    await f.wait(800);
    audio.say('r_smell');
    audio.sfx.sniff(); this.fx.hearts(bp.clone().add(new THREE.Vector3(0, 0.12, 0.05)), 4);
    await f.wait(1700);
    // قطف
    sn.grab = 1; await f.wait(800);
    audio.sfx.pick(); this.fx.burst('petal', bp, 7, fl.color, 0.7, 0.8, 1.5, 1.3);
    fl.root.visible = true; fl.state = 'sprout'; fl.timer = 7 + Math.random() * 3; fl.root.scale.setScalar(0.2);
    const mine = buildFlower({ type: fl.type, color: fl.color, stem: 0.4 }); mine.setOpen(1); mine.root.userData.holdOffset = [0, -0.04, 0.06]; kid.hold(mine.root);
    kid.setAction((t) => front({ handR: lerp3([-0.3, 0.95, 0.25], [-0.32, 1.42, 0.42], ease(clamp(t / 0.6, 0, 1))), handL: [0.37, 0.8, 0.05], fingR: [0, 1, 0], palmR: [0.2, 0, 1], headPitch: 0.12, mouth: 0.5, headRoll: Math.sin(t * 4) * 0.07, twist: Math.sin(t * 3) * 0.08 }), 10);
    audio.sfx.good(); this.fx.hearts(kid.worldOf('head').add(new THREE.Vector3(0, 0.25, 0.2)), 7);
    await f.say('r_mashallah');
    await f.wait(500);
    this.fx.burst('petal', kid.worldOf('handR'), 9, fl.color, 0.7, 0.9, 1.2, 1.6);
    kid.hold(null); audio.sfx.star(1);
    ctx.hud.add('flower');
    kid.setAction(null); await f.wait(700);
    kid.play('wave'); await f.wait(900);
  }

  /* ---------- سقي الورود ---------- */
  async waterAll(ctx) {
    const { f, kid, audio } = ctx;
    audio.say('r_water');
    const c = this.can;
    const st = this.standBefore(this.canHome, 0.55, 1);
    await this.walkTo(f, kid, st.x, st.z);
    await this.faceTo(f, kid, this.canHome.x, this.canHome.z);
    kid.setAction(this.reachScript(() => c.g.localToWorld(new THREE.Vector3(0, 0.22, 0))), 10);
    await f.wait(800);
    audio.sfx.pick(); c.g.userData.holdOffset = [0.02, 0.02, 0.1]; kid.hold(c.g); c.g.rotation.set(0, 0, 0); c.g.position.set(0.02, 0.0, 0.1); c.g.rotation.y = 0;
    // الحوض الذي فيه أزهار لم تتفتح
    const score = (b) => this.flowers.filter((x) => x.bed === b && x.state !== 'bloom').length;
    const order = [0, 1].sort((a, b) => score(b) - score(a));
    for (const bi of order.slice(0, score(order[0]) && score(order[1]) ? 2 : 1)) {
      const b = this.beds[bi];
      const sp = new THREE.Vector3(b.c[0] + (b.c[0] > 0 ? -1 : 1) * (b.rx + 0.45), 0, b.c[1] + 0.35);
      await this.walkTo(f, kid, sp.x, sp.z);
      await this.faceTo(f, kid, b.c[0], b.c[1]);
      const tilt = { v: 0 };
      kid.setAction((t) => front({ handR: [-0.3, 1.0, 0.45], handL: [0.37, 0.8, 0.05], elbR: [-1, -0.3, 0], fingR: [0, 1, 0.5], palmR: [0.5, 0, 1], headPitch: 0.25, mouth: 0.4, lean: 0.08 }), 10);
      c.g.rotation.x = 0;
      const dir = new THREE.Vector3(b.c[0] - kid.group.position.x, 0, b.c[1] - kid.group.position.z).normalize();
      await f.wait(350);
      this.water = { can: c.g, dir, acc: 0 };
      audio.sfx.splash();
      for (let i = 0; i < 12; i++) { c.g.rotation.x = Math.min(1, i / 4) * 0.7; await f.wait(230); if (i % 4 === 1) audio.sfx.splash(); }
      this.water = null; c.g.rotation.x = 0;
      this.flowers.filter((x) => x.bed === bi).forEach((x, i) => {
        if (x.state === 'bud') { setTimeout(() => this.bloomFlower({ kid, audio }, x), i * 250); }
        else if (x.state === 'sprout') { x.timer = Math.min(x.timer, 1.2); }
      });
      await f.wait(1100);
    }
    // أعد المرشّ
    await this.walkTo(f, kid, st.x, st.z);
    kid.hold(null); this.root.add(c.g); c.g.position.copy(this.canHome); c.g.rotation.set(0, -0.6, 0);
    kid.setAction(null); audio.sfx.good(); await f.wait(500);
    kid.play('clap');
    await f.say('c_1');
  }

  /* ---------- حركات الطفل ---------- */
  /** يد تمتد نحو نقطة في العالم (فوق الرأس أو على الأرض) */
  reachScript(getTarget) {
    return (t, k) => {
      const lt = k.group.worldToLocal(getTarget());
      const hi = clamp((lt.y - 1.3) / 0.6, 0, 1), lo = clamp((1.05 - lt.y) / 0.65, 0, 1);
      return front({
        hip: [0, 0.915 - 0.4 * lo + 0.02 * hi, -0.12 * lo], lean: 0.8 * lo - 0.1 * hi, headPitch: 0.25 * lo - 0.4 * hi,
        handR: [lt.x - 0.02, lt.y - 0.1, lt.z], fingR: [0, 1, 0.5], palmR: [0.9, 0, 0.3], elbR: [-1, -0.5, 0],
        handL: [0.5 - 0.15 * lo, 0.9 + 0.3 * hi - 0.35 * lo, 0.1], elbL: [1, -0.3, 0],
        footR: [-0.14, 0.08 + 0.09 * hi, 0.12 * lo], footL: [0.14, 0.08 + 0.09 * hi, 0.12 * lo], toeR: hi, toeL: hi,
        kneeR: [-0.1 * lo, 0.4 * lo, 1], kneeL: [0.1 * lo, 0.4 * lo, 1], mouth: 0.4, eyes: 1,
      });
    };
  }
  /** انحناء لشمّ الوردة ثم الإمساك بها */
  sniffScript(getBloom, st) {
    return (t, k) => {
      const lt = k.group.worldToLocal(getBloom().clone());
      const g = st.grab, wig = Math.sin(t * 6) * 0.015 * (1 - g);
      return P({
        hip: [0, 0.62, -0.1], lean: 0.9 - 0.15 * g, headPitch: 0.1 - 0.1 * g + wig, eyes: g ? 1 : 0.15, sniff: 1 - g, mouth: 0, twist: 0,
        footR: [-0.14, 0.08, 0.12], footL: [0.14, 0.08, 0.12], kneeR: [-0.15, 0.5, 1], kneeL: [0.15, 0.5, 1],
        handR: g ? [lt.x, lt.y - 0.12, lt.z] : [-0.32, 0.52, 0.34], handL: [0.3, 0.52, 0.34],
        elbR: [-1, 0.2, 0], elbL: [1, 0.2, 0], fingR: g ? [0, 1, 0.4] : [0, -0.3, 1], fingL: [0, -0.3, 1], palmR: g ? [0.9, 0, 0.3] : [0, 1, 0], palmL: [0, 1, 0],
      });
    };
  }
}
