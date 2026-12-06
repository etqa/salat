// البيئة: حديقة ومسجد وسماء تتغير حسب وقت الصلاة
import * as THREE from 'three';

export const TIMES = {
  day: { top: 0x4fb4ff, bot: 0xd9f4ff, sun: 0xfff2d6, si: 2.1, hemi: 1.25, orb: [3.8, 7.6, -22], orbC: 0xffd93b, stars: 0, win: 0 },
  fajr: { top: 0x3b4a8c, bot: 0xffbfa0, sun: 0xffc9a8, si: 1.3, hemi: 0.95, orb: [-5, 2.2, -22], orbC: 0xffa86b, stars: 0.45, win: 0.7 },
  dhuhr: { top: 0x2f9dff, bot: 0xcdeeff, sun: 0xffffff, si: 2.4, hemi: 1.35, orb: [0.5, 9, -22], orbC: 0xffe14d, stars: 0, win: 0 },
  asr: { top: 0x55a8e8, bot: 0xffe6b0, sun: 0xffdc96, si: 2.0, hemi: 1.15, orb: [5, 6, -22], orbC: 0xffc12e, stars: 0, win: 0 },
  maghrib: { top: 0x5b3f8f, bot: 0xff9a56, sun: 0xff9b5e, si: 1.5, hemi: 0.9, orb: [5, 1.8, -22], orbC: 0xff6a3d, stars: 0.25, win: 0.8 },
  isha: { top: 0x0b1440, bot: 0x2f4a86, sun: 0xaecbff, si: 0.95, hemi: 0.85, orb: [3.6, 7.2, -22], orbC: 0xfff6c9, stars: 1, win: 1, moon: true },
};

const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, o));
const add = (parent, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); parent.add(o); return o; };
const sph = (r, w = 20, h = 14) => new THREE.SphereGeometry(r, w, h);
const rnd = (a, b) => a + Math.random() * (b - a);

function rugTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 800;
  const g = c.getContext('2d');
  g.fillStyle = '#b8324f'; g.fillRect(0, 0, 512, 800);
  g.strokeStyle = '#ffd76a'; g.lineWidth = 16; g.strokeRect(24, 24, 464, 752);
  g.strokeStyle = '#fff3cf'; g.lineWidth = 5; g.strokeRect(48, 48, 416, 704);
  // محراب يشير إلى القبلة (أعلى الصورة)
  g.fillStyle = '#1f7a78'; g.beginPath();
  g.moveTo(80, 700); g.lineTo(80, 300); g.quadraticCurveTo(90, 170, 256, 80); g.quadraticCurveTo(422, 170, 432, 300); g.lineTo(432, 700); g.closePath(); g.fill();
  g.strokeStyle = '#ffd76a'; g.lineWidth = 9; g.stroke();
  const star = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = i % 2 ? r * 0.55 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); };
  star(256, 220, 52, '#ffd76a'); star(256, 520, 80, '#2a9390');
  for (let x = 90; x < 460; x += 47) { star(x, 740, 11, '#ffd76a'); star(x, 60, 7, '#ffd76a'); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 8, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}

export class World {
  constructor(scene) {
    this.scene = scene; this.t = 0; this.tappables = [];
    this.time = 'day';
    const sky = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() } },
      vertexShader: 'varying vec3 p; void main(){p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying vec3 p; void main(){float h=clamp(normalize(p).y*2.6,0.,1.); gl_FragColor=vec4(mix(bot,top,h),1.); \n#include <colorspace_fragment>\n}',
    });
    this.sky = add(scene, sph(80, 32, 20), sky);
    scene.fog = new THREE.Fog(0xd9f4ff, 24, 70);

    this.hemi = new THREE.HemisphereLight(0xffffff, 0x8fbf6a, 1.2); scene.add(this.hemi);
    this.sunLight = new THREE.DirectionalLight(0xfff2d6, 2); this.sunLight.position.set(3, 7, 5);
    this.sunLight.castShadow = true; this.sunLight.shadow.mapSize.set(1024, 1024);
    Object.assign(this.sunLight.shadow.camera, { left: -3, right: 3, top: 3.5, bottom: -2, near: 1, far: 20 });
    this.sunLight.shadow.bias = -0.0008; this.sunLight.shadow.normalBias = 0.02;
    scene.add(this.sunLight); scene.add(this.sunLight.target);

    this.ground();
    this.mosque(5.2, -17);
    this.nature();
    this.skyThings();
    this.props();
    this.setTime('day', true);
  }

  ground() {
    const g = new THREE.CircleGeometry(60, 64);
    const ground = add(this.scene, g, mat(0x82cf5a)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    const patch = this.patch = add(this.scene, new THREE.CircleGeometry(2.2, 48), mat(0xf4dca6), 0, 0.004, 0); patch.rotation.x = -Math.PI / 2; patch.receiveShadow = true;
    const hills = [[-17, -30, 11, 0x6cc255], [12, -34, 13, 0x5fb84f], [-2, -40, 12, 0x77c862], [28, -24, 10, 0x6cc255], [-30, -14, 10, 0x5fb84f], [30, 6, 10, 0x77c862], [-26, 12, 9, 0x6cc255], [4, 38, 14, 0x5fb84f]];
    hills.forEach(([x, z, r, c]) => { const h = add(this.scene, sph(r, 32, 16), mat(c), x, -r * 0.1, z); h.scale.y = 0.38; });
  }

  mosque(x, z) {
    const m = new THREE.Group(); m.position.set(x, 0, z); m.rotation.y = -0.22; this.scene.add(m);
    const wall = mat(0xfff1d6), dome = mat(0x23a6a0, { roughness: 0.4 }), gold = mat(0xffc93c, { roughness: 0.35, metalness: 0.3 });
    this.winMat = mat(0x6a4a8c, { emissive: 0xffc552, emissiveIntensity: 0 });
    const arch = (parent, w, h, px, py, pz, material) => {
      const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h * 0.6); s.quadraticCurveTo(-w / 2, h * 0.9, 0, h); s.quadraticCurveTo(w / 2, h * 0.9, w / 2, h * 0.6); s.lineTo(w / 2, 0);
      return add(parent, new THREE.ShapeGeometry(s, 12), material, px, py, pz);
    };
    const crescent = (px, py, pz, s = 1) => {
      add(m, new THREE.CylinderGeometry(0.04 * s, 0.04 * s, 0.6 * s, 8), gold, px, py + 0.2 * s, pz);
      const c = add(m, new THREE.TorusGeometry(0.22 * s, 0.065 * s, 8, 24, Math.PI * 1.5), gold, px, py + 0.68 * s, pz); c.rotation.z = Math.PI * 0.75;
    };
    add(m, new THREE.BoxGeometry(5.4, 2.4, 3), wall, 0, 1.2, 0);
    add(m, new THREE.BoxGeometry(5.6, 0.22, 3.2), gold, 0, 2.45, 0);
    const onion = (r, px, py, pz) => {
      const pts = [[0.95, 0], [1.08, 0.3], [1.02, 0.62], [0.74, 0.92], [0.36, 1.12], [0.09, 1.27], [0.001, 1.34]].map((p) => new THREE.Vector2(p[0] * r, p[1] * r));
      add(m, new THREE.LatheGeometry(pts, 28), dome, px, py, pz);
      crescent(px, py + 1.3 * r, pz, Math.min(1, r * 0.8));
    };
    add(m, new THREE.CylinderGeometry(1.2, 1.2, 0.5, 28), wall, 0, 2.75, 0);
    onion(1.3, 0, 3.0, 0); onion(0.55, -1.9, 2.55, 0.5); onion(0.55, 1.9, 2.55, 0.5);
    [-3.4, 3.4].forEach((px) => {
      add(m, new THREE.CylinderGeometry(0.38, 0.46, 4.8, 16), wall, px, 2.4, 0);
      add(m, new THREE.CylinderGeometry(0.6, 0.5, 0.22, 16), gold, px, 4.3, 0);
      add(m, new THREE.CylinderGeometry(0.3, 0.3, 0.8, 16), wall, px, 5.15, 0);
      onion(0.4, px, 5.5, 0);
      arch(m, 0.22, 0.5, px, 3.3, 0.45, this.winMat);
    });
    arch(m, 1.2, 1.75, 0, 0, 1.51, mat(0x9a5b34));
    [-2, -1.15, 1.15, 2].forEach((px) => arch(m, 0.5, 1.0, px, 0.75, 1.51, this.winMat));
  }

  nature() {
    const trunk = mat(0x9a6a43), leaves = [0x3fae4a, 0x57c158, 0x2f9a50, 0x8fd14f].map((c) => mat(c));
    const tree = (x, z, s) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); this.scene.add(g);
      add(g, new THREE.CylinderGeometry(0.13, 0.2, 1.2, 10), trunk, 0, 0.6, 0);
      const l = leaves[Math.floor(rnd(0, 4))];
      const crown = new THREE.Group(); crown.position.y = 1.55; g.add(crown);
      [[0, 0.15, 0, 0.7], [-0.45, -0.15, 0.1, 0.48], [0.47, -0.1, 0, 0.5], [0.05, 0.62, -0.05, 0.46]].forEach(([a, b, c, r]) => add(crown, sph(r), l, a, b, c));
      const fruit = mat(Math.random() < 0.5 ? 0xff5a5f : 0xffb02e);
      for (let i = 0; i < 6; i++) { const a = rnd(-1.2, 1.2); add(crown, sph(0.08, 8, 6), fruit, Math.sin(a) * 0.68, rnd(-0.25, 0.5), Math.cos(a) * 0.68); }
      this.crowns.push(crown);
    };
    this.crowns = [];
    [[-3.6, -6.5, 1.15], [-6.5, -10, 1.4], [-2.4, -12, 1.1], [9.5, -11, 1.5], [-9, -4, 1.2], [8, -4, 1.2], [-11, -14, 1.7], [13, -18, 1.8], [-7.5, 3, 1.1], [7.5, 4, 1.2], [0.5, 11, 1.4], [-5, 9, 1.2]].forEach((t) => tree(...t));

    // أزهار
    const n = 260, dummy = new THREE.Object3D(), col = new THREE.Color();
    const head = new THREE.InstancedMesh(sph(0.07, 10, 8), mat(0xffffff), n);
    const stem = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 5), mat(0x3c9440), n);
    const pal = [0xff6b9a, 0xffd23f, 0xffffff, 0xb583ff, 0xff8a3d];
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2), r = i < 90 ? rnd(2.3, 4.5) : rnd(3, 16);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      dummy.position.set(x, 0.08, z); dummy.scale.setScalar(1); dummy.updateMatrix(); stem.setMatrixAt(i, dummy.matrix);
      dummy.position.y = 0.17; dummy.scale.set(1, 0.6, 1); dummy.updateMatrix(); head.setMatrixAt(i, dummy.matrix);
      head.setColorAt(i, col.setHex(pal[i % pal.length]));
    }
    this.scene.add(stem, head);
    const bush = mat(0x4db552);
    [[-2.8, -2.8], [2.9, -3.3], [-4.6, -1], [4.5, -1.4], [3.4, -8], [7.8, -13]].forEach(([x, z]) => {
      add(this.scene, sph(0.38), bush, x, 0.2, z); add(this.scene, sph(0.27), bush, x + 0.38, 0.13, z + 0.05); add(this.scene, sph(0.26), bush, x - 0.36, 0.12, z + 0.1);
    });
  }

  skyThings() {
    const cloudMat = mat(0xffffff, { emissive: 0x8899aa, emissiveIntensity: 0.35, fog: false });
    this.cloudMat = cloudMat;
    this.clouds = [[-9, 8.5, -26], [3, 10, -30], [12, 7, -27], [-18, 7.5, -20], [19, 9.5, -16], [-3, 12, -34]].map(([x, y, z]) => {
      const g = new THREE.Group(); g.position.set(x, y, z); this.scene.add(g);
      [[0, 0, 1.1], [1.1, -0.2, 0.8], [-1.15, -0.25, 0.75], [0.4, 0.45, 0.75]].forEach(([a, b, r]) => { const s = add(g, sph(r, 16, 10), cloudMat, a, b, 0); s.scale.z = 0.5; });
      return g;
    });
    this.orb = new THREE.Group(); this.scene.add(this.orb);
    this.orbMat = new THREE.MeshBasicMaterial({ color: 0xffd93b, fog: false });
    this.sunBall = add(this.orb, sph(1.05, 28, 20), this.orbMat);
    const cres = new THREE.Shape(); cres.absarc(0, 0, 1.15, Math.PI * 0.35, Math.PI * 1.65, false); cres.quadraticCurveTo(-0.25, 0, Math.cos(Math.PI * 0.35) * 1.15, Math.sin(Math.PI * 0.35) * 1.15);
    this.moon = add(this.orb, new THREE.ShapeGeometry(cres, 40), new THREE.MeshBasicMaterial({ color: 0xfff3b8, fog: false, side: THREE.DoubleSide }));
    this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), transparent: true, opacity: 0.55, depthWrite: false, fog: false }));
    this.glow.scale.set(6, 6, 1); this.orb.add(this.glow);
    const pos = [];
    for (let i = 0; i < 350; i++) { const a = rnd(0, Math.PI * 2), h = rnd(0.08, 0.9); const r = 60; pos.push(Math.cos(a) * r * Math.cos(h), r * Math.sin(h), Math.sin(a) * r * Math.cos(h)); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, fog: false }));
    this.scene.add(this.stars);

    // فراشات
    const wing = new THREE.Shape(); wing.moveTo(0, 0); wing.bezierCurveTo(0.05, 0.2, 0.24, 0.2, 0.18, 0.04); wing.bezierCurveTo(0.22, -0.1, 0.05, -0.13, 0, 0);
    const wg = new THREE.ShapeGeometry(wing, 10);
    this.butterflies = [0xff7ab6, 0xffc83d, 0x7ad7ff, 0xc08bff].map((c, i) => {
      const g = new THREE.Group(); this.scene.add(g);
      const m = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
      const L = new THREE.Group(), R = new THREE.Group();
      const a = add(L, wg, m); a.rotation.x = -Math.PI / 2;
      const b = add(R, wg, m); b.rotation.x = -Math.PI / 2; R.scale.x = -1;
      g.add(L, R); const body = add(g, new THREE.CapsuleGeometry(0.018, 0.12, 3, 6), mat(0x40302a)); body.rotation.x = Math.PI / 2;
      const hit = add(g, sph(0.24, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); hit.userData = { part: 'butterfly', index: i };
      this.tappables.push(hit);
      g.scale.setScalar(1.25);
      return { g, L, R, ph: i * 1.7, cx: [-1.2, 1.25, -2.2, 2.3][i], cy: [2.1, 1.55, 0.9, 2.45][i], cz: [-0.8, -0.4, -2.5, -2][i], speed: 0.5 + i * 0.09, boost: 0 };
    });
    this.balloons = []; this.balloonTimer = 5;
  }

  props() {
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 2.1), mat(0xffffff, { map: rugTexture() }));
    rug.rotation.set(-Math.PI / 2, 0, Math.PI); rug.position.set(0, 0.012, 0.12); rug.receiveShadow = true;
    this.rug = rug;
    const stool = new THREE.Group();
    add(stool, new THREE.CylinderGeometry(0.24, 0.24, 0.1, 24), mat(0xc98a52), 0, 0.3, -0.17);
    add(stool, new THREE.CylinderGeometry(0.15, 0.19, 0.26, 20), mat(0xa86f3f), 0, 0.13, -0.17);
    const basin = add(stool, new THREE.CylinderGeometry(0.42, 0.32, 0.12, 32, 1, true), mat(0x5cc8e8, { side: THREE.DoubleSide, roughness: 0.3 }), 0, 0.06, 0.34);
    basin.castShadow = true;
    const water = add(stool, new THREE.CircleGeometry(0.39, 32), mat(0x9fe6ff, { roughness: 0.1 }), 0, 0.08, 0.34); water.rotation.x = -Math.PI / 2;
    stool.visible = false; this.stool = stool;
  }

  spawnBalloon() {
    const colors = [0xff5a6e, 0xffc53d, 0x4fc3f7, 0x9ccc65, 0xba68c8];
    const c = colors[Math.floor(rnd(0, colors.length))];
    const g = new THREE.Group();
    const b = add(g, sph(0.22), mat(c, { roughness: 0.25, emissive: c, emissiveIntensity: 0.18 })); b.scale.y = 1.2; b.userData = { part: 'balloon', group: g, color: c };
    add(g, new THREE.ConeGeometry(0.05, 0.08, 8), mat(c), 0, -0.29, 0);
    add(g, new THREE.CylinderGeometry(0.004, 0.004, 0.55, 4), mat(0xffffff), 0, -0.6, 0);
    g.position.set((Math.random() < 0.5 ? -1 : 1) * rnd(0.7, 1.25), 0.9, rnd(-1.6, -0.2));
    g.scale.setScalar(0.05);
    this.scene.add(g); this.balloons.push(g); this.tappables.push(b);
  }
  popBalloon(mesh) {
    const g = mesh.userData.group;
    this.scene.remove(g);
    this.balloons = this.balloons.filter((x) => x !== g);
    this.tappables = this.tappables.filter((x) => x !== mesh);
  }

  setTime(name, instant) {
    this.time = name; const p = TIMES[name];
    this.target = p; this.blend = instant ? 1 : 0;
    this.moon.visible = !!p.moon; this.sunBall.visible = !p.moon;
    if (instant) this.applyTime(1);
  }
  applyTime(k) {
    const p = this.target, u = this.sky.material.uniforms, c = new THREE.Color();
    u.top.value.lerp(c.setHex(p.top), k); u.bot.value.lerp(c.setHex(p.bot), k);
    this.scene.fog.color.copy(u.bot.value);
    this.sunLight.color.lerp(c.setHex(p.sun), k);
    this.sunLight.intensity += (p.si - this.sunLight.intensity) * k;
    this.hemi.intensity += (p.hemi - this.hemi.intensity) * k;
    this.orb.position.lerp(new THREE.Vector3(...p.orb), k);
    this.orbMat.color.lerp(c.setHex(p.orbC), k);
    this.glow.material.color.copy(this.orbMat.color);
    this.stars.material.opacity += (p.stars - this.stars.material.opacity) * k;
    this.winMat.emissiveIntensity += (p.win - this.winMat.emissiveIntensity) * k;
    this.cloudMat.emissiveIntensity = 0.1 + 0.25 * Math.min(1, this.hemi.intensity - 0.6);
  }

  update(dt, balloonsOn) {
    this.t += dt;
    if (this.blend < 1) { this.blend += dt / 1.5; this.applyTime(Math.min(1, dt * 2.5)); }
    this.clouds.forEach((c, i) => { c.position.x += dt * (0.12 + i * 0.025); if (c.position.x > 28) c.position.x = -28; });
    this.crowns.forEach((c, i) => { c.rotation.z = Math.sin(this.t * 0.9 + i) * 0.025; });
    const night = this.target.moon;
    this.butterflies.forEach((b) => {
      b.boost = Math.max(0, b.boost - dt);
      b.ph += dt * b.speed * (1 + b.boost * 4);
      const a = b.ph;
      b.g.position.set(b.cx + Math.sin(a) * 0.45, b.cy + Math.sin(a * 2.3) * 0.18 + b.boost * 0.3, b.cz + Math.cos(a * 0.8) * 0.4);
      b.g.rotation.set(0.7, Math.atan2(Math.cos(a) * 0.45, -Math.sin(a * 0.8) * 0.32), 0);
      const f = Math.sin(this.t * 16 + b.cx * 3) * 0.9;
      b.L.rotation.z = f; b.R.rotation.z = -f;
      b.g.visible = !night;
    });
    if (balloonsOn) { this.balloonTimer -= dt; if (this.balloonTimer < 0 && this.balloons.length < 2) { this.spawnBalloon(); this.balloonTimer = 6; } }
    for (const g of [...this.balloons]) {
      g.scale.setScalar(Math.min(1, g.scale.x + dt * 1.5));
      g.position.y += dt * 0.32; g.position.x += Math.sin(this.t * 1.5 + g.position.z * 7) * dt * 0.08;
      if (g.position.y > 4.2 || !balloonsOn) this.popBalloon(g.children[0]);
    }
    this.stars.material.size = 2 + Math.sin(this.t * 3) * 0.5;
  }
}
