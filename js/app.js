import * as THREE from 'three';
import { Kid, POSES } from './kid.js';
import { World } from './world.js';
import { Garden } from './garden.js';
import * as audio from './audio.js';
import * as C from './content.js';

const $ = (s) => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const dots = (n) => `<span class="dots">${'<i></i>'.repeat(n)}</span>`;

/* ---------- الحفظ ---------- */
const defaults = { gender: 'boy', stars: {}, unlockAll: false, sadl: false, tasbih: 3, birds: true };
const save = Object.assign({}, defaults, (() => { try { return JSON.parse(localStorage.getItem('salah-save')) || {}; } catch (e) { return {}; } })());
save.garden = Object.assign({ apples: 0, flowers: 0 }, save.garden);
const persist = () => { try { localStorage.setItem('salah-save', JSON.stringify(save)); } catch (e) { /* وضع خاص */ } };

/* ---------- المشهد ---------- */
let mode = 'splash';
const canvas = $('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
const world = new World(scene);
const garden = new Garden(scene);
const holder = new THREE.Group(); scene.add(holder);
holder.add(world.rug, world.stool);
let kid = new Kid(save.gender, save.sadl); holder.add(kid.group);

const view = { yaw: 0, targetYaw: 0, drag: 0, pan: 0 };
const camPos = new THREE.Vector3(0, 1.8, 6), camLook = new THREE.Vector3(0, 1, 0);

/* مساحة اللعب غير المغطاة بالواجهة */
function safeArea() {
  const h = innerHeight, w = innerWidth;
  let top = 70, bottom = 0, side = 0;
  const panel = $('#panel');
  if (panel && panel.offsetHeight && !panel.hidden) {
    const r = panel.getBoundingClientRect();
    if (r.width < w * 0.6 && r.height > h * 0.5) side = r.width + 16; else bottom = h - r.top;
  }
  if (mode === 'splash') { top = h * 0.27; bottom = h * 0.25; }
  if (mode === 'garden') { top = 70; bottom = 96; }
  if (side) bottom = 16;
  return { w, h, top, bottom, side };
}

function frame() {
  const { w, h, top, bottom, side } = safeArea();
  if (mode === 'garden') {
    // البستان: كاميرا أبعد تتبع الطفل، والسحب يحرّكها يمينًا ويسارًا
    const freeH = Math.max(h * 0.4, h - top - bottom), tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = THREE.MathUtils.clamp(Math.max(4.5 * h / freeH / (2 * tan), 4.7 * h / w / (2 * tan)), 6.5, 15);
    const kp = kid.group.position;
    camLook.set(kp.x * 0.55 + view.pan, 0.95, kp.z * 0.35 - 0.3);
    camPos.set(camLook.x, 0.95 + dist * 0.3, camLook.z + dist);
    camera.setViewOffset(w, h, 0, (bottom - top) / 2, w, h);
    return;
  }
  const freeH = Math.max(h * 0.35, h - top - bottom), freeW = w - side;
  const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const low = THREE.MathUtils.clamp((0.915 - kid.cur.hip[1]) / 0.6, 0, 1);
  // الركوع والسجود يمدّان الجسم أمامًا: نوسّع الإطار ونحرّك مركزه نحو الرأس
  const ext = Math.max(0, Math.sin(kid.cur.lean)) * 0.95, sy = Math.sin(holder.rotation.y);
  const cx = ext * 0.5 * sy;
  const needH = 2.55 - low * 0.55, needW = 1.55 + low * 0.2 + ext * Math.abs(sy) * 0.8;
  const dist = Math.max(needH * h / freeH / (2 * tan), needW * h / freeW / (2 * tan));
  const cy = 1.07 - low * 0.38;
  camLook.set(cx, cy, 0);
  camPos.set(cx, cy + dist * 0.17, dist);
  // إزاحة الصورة حتى يتوسط الطفل المساحة الحرة
  const offY = (bottom - top) / 2, offX = side ? (document.dir === 'rtl' ? -side / 2 : side / 2) : 0;
  camera.setViewOffset(w, h, offX, offY, w, h);
}

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize(); frame(); camera.position.copy(camPos);
const look = camLook.clone();

/* ---------- جسيمات ---------- */
const drops = [];
const dropGeo = new THREE.SphereGeometry(0.022, 8, 6), dropMat = new THREE.MeshStandardMaterial({ color: 0x6fd3ff, emissive: 0x1b6f99, roughness: 0.1 });
const confGeo = new THREE.PlaneGeometry(0.07, 0.045);
const confMats = [0xff5a6e, 0xffc53d, 0x4fc3f7, 0x9ccc65, 0xba68c8].map((c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
function spawn(geo, mat, pos, vel, life, g, spin) {
  const m = new THREE.Mesh(geo, mat); m.position.copy(pos); scene.add(m);
  drops.push({ m, vel, life, g, spin });
}
function confetti(n = 90, at = new THREE.Vector3(0, 2.5, 0.3)) {
  for (let i = 0; i < n; i++) spawn(confGeo, confMats[i % 5], at, new THREE.Vector3((Math.random() - 0.5) * 2.8, Math.random() * 1.8, (Math.random() - 0.5) * 1.6), 2.4, 2.2, true);
}
let water = null, dropT = 0;

/* ---------- الحلقة ---------- */
const clock = new THREE.Clock();
let chirpT = 3;
function tick() {
  const dt = Math.min(clock.getDelta(), 0.05);
  kid.mouthOpen += (audio.mouthLevel() - kid.mouthOpen) * Math.min(1, dt * 18);
  kid.update(dt);
  world.update(dt, mode === 'home');
  garden.update(dt, kid);
  const kp = kid.group.position;
  world.sunLight.position.set(kp.x + 3, 7, kp.z + 5); world.sunLight.target.position.set(kp.x, 0, kp.z);
  view.yaw += (view.targetYaw + view.drag - view.yaw) * Math.min(1, dt * 4);
  holder.rotation.y = view.yaw;
  frame();
  camera.position.lerp(camPos, Math.min(1, dt * 3.5)); look.lerp(camLook, Math.min(1, dt * 3.5)); camera.lookAt(look);
  if (water) {
    dropT -= dt;
    if (dropT < 0) {
      dropT = 0.045;
      const p = kid.worldOf(pick(water)); p.x += (Math.random() - 0.5) * 0.08; p.y += 0.05;
      spawn(dropGeo, dropMat, p, new THREE.Vector3((Math.random() - 0.5) * 0.4, Math.random() * 0.4, (Math.random() - 0.5) * 0.4), 0.7, 3.2);
      if (Math.random() < 0.25) audio.sfx.drop();
    }
  }
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i]; d.life -= dt;
    d.vel.y -= d.g * dt; if (d.spin) { d.vel.multiplyScalar(1 - dt * 0.8); d.m.rotation.x += dt * 7; d.m.rotation.y += dt * 5; }
    d.m.position.addScaledVector(d.vel, dt);
    if (d.life < 0 || d.m.position.y < 0) { scene.remove(d.m); drops.splice(i, 1); }
  }
  chirpT -= dt;
  if (chirpT < 0) { chirpT = 4 + Math.random() * 7; if (save.birds && (mode === 'home' || mode === 'garden') && world.time === 'day') audio.sfx.chirp(); }
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

/* ---------- اللمس: تفاعل الطفل والبيئة، وتدوير بالسحب ---------- */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let down = null;
const REACT = {
  belly: [['giggle', 'b_belly1'], ['giggle', 'r_tickle'], ['dance', 'r_yay'], ['clap', 'r_love']],
  hand: [['wave', 'b_hand1'], ['wave', 'r_hi'], ['clap', 'r_hands']],
  arm: [['wave', 'r_hi'], ['dance', 'r_yay']],
  leg: [['kick', 'b_leg1'], ['jump', 'r_jump']],
  foot: [['kick', 'b_foot1'], ['jump', 'r_jump'], ['kick', 'r_haha']],
};
/* الوجه: لكل عضو حركة وصورة وجمل تتناوب (تعريف ثم دعابة) */
const FACE = {
  nose: { emote: 'nose', icon: '👃', name: 'أنفي', say: ['b_nose1', 'b_nose2'], sound: 'honk' },
  eye: { emote: 'eye', icon: '👁️', name: 'عيني', say: ['b_eye1', 'b_eye2'], sound: 'squeak' },
  mouth: { emote: 'mouth', icon: '👄', name: 'فمي', say: ['b_mouth1', 'b_mouth2'], sound: 'pop' },
  ear: { emote: 'ear', icon: '👂', name: 'أذني', say: ['b_ear1', 'b_ear2'], sound: 'boing' },
  cheek: { emote: 'cheek', icon: '😊', name: 'خدي', say: ['b_cheek1', 'b_cheek2'], sound: 'squeak' },
  forehead: { emote: 'forehead', icon: '✨', name: 'جبهتي', say: ['b_forehead1'], sound: 'tap' },
  chin: { emote: 'chin', icon: '🤔', name: 'ذقني', say: ['b_chin1'], sound: 'tap' },
  hair: { emote: 'top', icon: '💇', name: 'شعري', say: ['b_hair1'], sound: 'boing' },
  cap: { emote: 'top', icon: '🧢', name: 'طاقيتي', say: ['b_cap1'], sound: 'boing' },
  hijab: { emote: 'top', icon: '🧕', name: 'حجابي', say: ['b_hijab1'], sound: 'tap' },
};
const turns = {};
const next = (key, list) => { turns[key] = (turns[key] ?? -1) + 1; return list[turns[key] % list.length]; };

let bubbleT;
function bubble(icon, name, x, y) {
  const b = $('#bubble');
  b.innerHTML = `<b>${icon}</b><span>${name}</span>`;
  b.style.left = `${THREE.MathUtils.clamp(x + (x > innerWidth / 2 ? -120 : 120), 70, innerWidth - 70)}px`;
  b.style.top = `${THREE.MathUtils.clamp(y - 80, 130, innerHeight - 190)}px`;
  b.hidden = false; b.classList.remove('in'); void b.offsetWidth; b.classList.add('in');
  clearTimeout(bubbleT); bubbleT = setTimeout(() => { b.hidden = true; }, 2600);
}

function touchFace(hit, x, y) {
  const { part, side } = kid.faceAt(hit);
  const f = FACE[part];
  if (!kid.play(f.emote, side)) return;
  kid.look.x = kid.look.y = 0;
  kid.highlight(part);
  audio.sfx[f.sound]();
  bubble(f.icon, f.name, x, y);
  audio.say(next(part, f.say));
}

function react(part) {
  const [emote, line] = next(part, REACT[part]);
  if (!kid.play(emote)) return;
  if (emote === 'jump') audio.sfx.boing(); else audio.sfx.tap();
  audio.say(line);
}
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, d: view.drag, p: view.pan, moved: false }; canvas.setPointerCapture(e.pointerId); audio.unlock(); });
canvas.addEventListener('pointermove', (e) => {
  if (mode === 'home' && !kid.action && !kid.emote) { kid.look.x = THREE.MathUtils.clamp((e.clientX / innerWidth - 0.5) * 0.7, -0.35, 0.35); kid.look.y = THREE.MathUtils.clamp((e.clientY / innerHeight - 0.4) * 0.4, -0.15, 0.2); }
  if (!down) return;
  const dx = e.clientX - down.x;
  if (Math.abs(dx) > 10) down.moved = true;
  if (down.moved) { if (mode === 'garden') view.pan = THREE.MathUtils.clamp(down.p - dx * 0.014, -2.6, 2.6); else view.drag = down.d + dx * 0.012; }
});
canvas.addEventListener('pointerup', (e) => {
  const was = down; down = null;
  setTimeout(() => { if (!down) { kid.look.x = 0; kid.look.y = 0; } }, 1200);
  if (!was || was.moved) return;
  ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  scene.updateMatrixWorld();
  const hits = ray.intersectObjects(mode === 'garden' ? [kid.group, ...garden.tappables, ...world.tappables] : [kid.group, ...world.tappables], true);
  for (const h of hits) {
    const u = h.object.userData;
    if (u.part === 'garden') { if (garden.touch({ kid, audio, hud, newFlow, CANCEL }, h)) return; continue; }
    if (u.part === 'balloon') { audio.sfx.pop(); confetti(26, h.object.getWorldPosition(new THREE.Vector3())); world.popBalloon(h.object); audio.say('r_balloon'); return; }
    if (u.part === 'butterfly') { audio.sfx.star(1); world.butterflies[u.index].boost = 1.5; return; }
    if (u.part) {
      if (!(mode === 'home' || (mode === 'garden' && !garden.busy))) audio.sfx.tap();
      else if (u.part === 'head') touchFace(h, e.clientX, e.clientY);
      else react(u.part);
      return;
    }
  }
});

/* ---------- تسلسل قابل للإلغاء ---------- */
let session = 0;
const CANCEL = Symbol('cancel');
function newFlow() {
  const id = ++session;
  const check = () => { if (id !== session) throw CANCEL; };
  const flow = {
    check,
    alive: () => id === session,
    async wait(ms) { await new Promise((r) => setTimeout(r, ms)); check(); },
    async say(k) { const ok = await audio.say(k); check(); return ok; },
    async ayah(a) { const ok = await audio.ayah(a); check(); return ok; },
    /** مفتاح عادي أو سورة */
    async recite(k, onAyah) {
      const list = k === 'fatiha' ? ['001001', '001002', '001003', '001004', '001005', '001006', '001007']
        : k === 'ikhlas' ? ['001001', '112001', '112002', '112003', '112004'] : null;
      if (!list) return flow.say(k);
      const mine = await audio.recordings.get(k); check();
      if (mine) return flow.say(k);
      for (let i = 0; i < list.length; i++) {
        if (onAyah) onAyah(i, list.length);
        const ok = await flow.ayah(list[i]);
        if (ok === 'missing') { toast('📶 التلاوة تحتاج إلى الإنترنت أول مرة'); await flow.wait(1500); return false; }
        if (ok === false) return false;
      }
      return true;
    },
  };
  return flow;
}
const run = (fn) => { const f = newFlow(); fn(f).catch((e) => { if (e !== CANCEL) console.error(e); }); return f; };

/* ---------- صور الوضعيات (تُرسم من الشخصية نفسها) ---------- */
let thumbs = {};
function makeThumbs() {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(240, 260);
  const s = new THREE.Scene();
  s.add(new THREE.HemisphereLight(0xffffff, 0x8888aa, 1.7));
  const d = new THREE.DirectionalLight(0xffffff, 1.6); d.position.set(2, 4, 3); s.add(d);
  const k = new Kid(save.gender); s.add(k.group); k.group.rotation.y = -1.05;
  const mat = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.03, 1.5), new THREE.MeshStandardMaterial({ color: 0xc8415f }));
  mat.position.y = -0.03; mat.rotation.y = -1.05; s.add(mat);
  const cam = new THREE.PerspectiveCamera(28, 240 / 260, 0.1, 40);
  thumbs = {};
  for (const name of Object.keys(POSES)) {
    if (name.endsWith('Sadl')) continue;
    const pose = POSES[(save.sadl && POSES[name + 'Sadl']) ? name + 'Sadl' : name];
    k.apply(pose);
    const low = pose.hip[1] < 0.6;
    const cy = low ? 0.68 : 1.02;
    cam.position.set(0, cy + 0.85, low ? 3.4 : 4.4); cam.lookAt(0, cy, 0);
    r.render(s, cam);
    const c = document.createElement('canvas'); c.width = 240; c.height = 260;
    const g = c.getContext('2d'); g.drawImage(r.domElement, 0, 0);
    const badge = { itidal: '⬆️', tashahhud: '☝️', tawarruk: '☝️', salamR: '👋', salamL: '👋' }[name];
    if (badge) { g.font = '64px serif'; g.textBaseline = 'top'; g.fillText(badge, 8, 8); }
    thumbs[name] = c.toDataURL('image/png');
  }
  r.dispose(); r.forceContextLoss();
}
const img = (pose) => `<img src="${thumbs[pose]}" alt="${C.NAME_AR[pose] || ''}" draggable="false">`;

/* ---------- الواجهة ---------- */
const ui = {
  panel: $('#panel'), title: $('#title'), stars: $('#starCount'), top: $('#topbar'),
  overlay: $('#overlay'), caption: $('#caption'),
};
const totalStars = () => Object.values(save.stars).reduce((a, b) => a + b, 0);
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
function caption(text) { ui.caption.textContent = text || ''; ui.caption.hidden = !text; }
function setPanel(...nodes) { ui.panel.replaceChildren(...nodes); ui.panel.hidden = !nodes.length; ui.panel.scrollTop = 0; }
function button(cls, html, label, onClick) {
  const b = el('button', cls, html); b.type = 'button'; b.setAttribute('aria-label', label);
  b.addEventListener('click', () => { audio.unlock(); onClick(b); }); return b;
}
function strip(items, cls = '') { const s = el('div', 'strip ' + cls); s.append(...items); return s; }
const focusItem = (n) => n && n.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });

let replayFn = () => {};
function reset() {
  session++; audio.stop(); water = null; caption(''); world.stool.visible = false; world.rug.visible = true; world.patch.visible = true;
  garden.leave(kid); view.pan = 0;
  $('#bubble').hidden = true;
  ui.overlay.hidden = true; ui.overlay.replaceChildren(); view.drag = 0; kid.look.x = kid.look.y = 0;
}

function home(greet) {
  reset(); mode = 'home'; view.targetYaw = 0; kid.setPose('stand', 0.9); world.setTime('day');
  document.body.dataset.mode = 'home'; ui.title.textContent = '';
  ui.stars.textContent = totalStars();
  const cards = C.STAGES.map((s, i) => {
    const locked = !save.unlockAll && i > 0 && !save.stars[C.STAGES[i - 1].id] && !save.stars[s.id];
    const got = save.stars[s.id] || 0;
    const b = button('stage' + (locked ? ' locked' : ''), `<b>${locked ? '🔒' : s.icon}</b><span>${s.name}</span><em>${[0, 1, 2].map((j) => `<i class="${j < got ? 'on' : ''}">★</i>`).join('')}</em>`, s.name, () => {
      if (locked) { audio.sfx.bad(); kid.play('no'); audio.say('g_locked'); return; }
      audio.sfx.tap(); start(s.id);
    });
    b.style.setProperty('--c', s.color);
    return b;
  });
  const row = strip(cards, 'stages');
  setPanel(row);
  const next = cards.find((c, i) => !c.classList.contains('locked') && !save.stars[C.STAGES[i].id]);
  if (next) { next.classList.add('next'); setTimeout(() => focusItem(next), 100); }
  replayFn = () => audio.say('g_map');
  run(async (f) => { await f.wait(400); kid.play('wave'); if (greet) await f.say(greet); });
}

/* ---------- البستان ---------- */
function showCounts(pop) {
  $('#cApple span').textContent = save.garden.apples; $('#cFlower span').textContent = save.garden.flowers;
  if (pop) { const e = $(pop === 'apple' ? '#cApple' : '#cFlower'); e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
}
const hud = { add(kind) { save.garden[kind === 'apple' ? 'apples' : 'flowers']++; persist(); showCounts(kind); } };
function startGarden() {
  reset(); mode = 'garden'; document.body.dataset.mode = 'garden';
  view.targetYaw = 0; view.pan = 0; world.setTime('day');
  world.rug.visible = false; world.patch.visible = false;
  ui.title.textContent = '🌳 البستان'; setPanel(); showCounts();
  garden.enter(kid); kid.setPose('stand', 0.6);
  replayFn = () => audio.say('g_garden');
  run(async (f) => { await f.wait(500); kid.play('wave'); await f.say('g_garden'); });
}

function start(id) {
  reset(); mode = id; document.body.dataset.mode = 'stage';
  const s = C.STAGES.find((x) => x.id === id);
  ui.title.textContent = `${s.icon} ${s.name}`;
  replayFn = () => audio.say(s.intro);
  GAMES[id](s);
}

function reward(id, stars) {
  save.stars[id] = Math.max(save.stars[id] || 0, stars); persist();
  const i = C.STAGES.findIndex((s) => s.id === id), nxt = C.STAGES[i + 1];
  mode = 'reward'; session++; audio.stop(); water = null; caption(''); world.stool.visible = false; world.rug.visible = true;
  view.targetYaw = 0; view.drag = 0; kid.setPose('stand', 0.8);
  const box = el('div', 'reward');
  const row = el('div', 'bigstars');
  for (let j = 0; j < 3; j++) { const st = el('i', j < stars ? 'on' : '', '★'); st.style.animationDelay = `${0.2 + j * 0.3}s`; row.append(st); if (j < stars) setTimeout(() => audio.sfx.star(j), 250 + j * 300); }
  const actions = el('div', 'actions');
  actions.append(button('round', '🏠', 'الرئيسية', () => home()), button('round', '🔁', 'إعادة', () => start(id)));
  if (nxt) actions.append(button('round go', '▶', 'التالي', () => start(nxt.id)));
  box.append(row, actions);
  ui.overlay.replaceChildren(box); ui.overlay.hidden = false; setPanel();
  document.body.dataset.mode = 'reward';
  confetti(130);
  run(async (f) => {
    await f.wait(900); mode = 'reward'; kid.play('dance');
    await f.say(pick(save.gender === 'girl' ? ['f_1', 'c_2', 'c_3', 'f_4', 'f_5'] : ['c_1', 'c_2', 'c_3', 'c_4', 'c_5']));
    kid.play('jump'); await f.say('r_win');
  });
}

async function cheer(f, emote = 'clap') {
  audio.sfx.good(); confetti(30);
  kid.play(emote);
  await f.say(pick(save.gender === 'girl' ? ['f_1', 'c_2', 'c_3', 'f_4', 'f_5'] : ['c_1', 'c_2', 'c_3', 'c_4', 'c_5']));
}

/* ====================== المراحل ====================== */
const GAMES = {
  wudu(stage) {
    let at = 0, busy = false, wrong = 0;
    world.rug.visible = false;
    const cards = C.WUDU.map((w, i) => button('card', `<b>${w.icon}</b><span>${w.name}</span>${dots(w.n)}`, w.name, (b) => {
      if (busy) return;
      if (i !== at) { if (i > at) { wrong++; audio.sfx.bad(); run((f) => f.say('r_try')); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 500); return; } }
      perform(i);
    }));
    const row = strip(cards); setPanel(row);
    const mark = () => cards.forEach((c, i) => { c.classList.toggle('done', i < at); c.classList.toggle('glow', i === at); });
    function perform(i) {
      busy = true; const w = C.WUDU[i];
      cards[i].classList.add('active'); audio.sfx.tap();
      run(async (f) => {
        world.stool.visible = w.a === 'feet'; view.targetYaw = w.a === 'feet' ? -0.55 : 0;
        kid.setAction(w.a); water = w.water || null;
        caption(w.name);
        for (const k of w.say) await f.say(k);
        if (w.a === 'bism') await f.say('d_bismillah');
        await f.wait(w.a === 'arms' || w.a === 'feet' ? 2200 : 1200);
        water = null; kid.setAction(null); world.stool.visible = false; view.targetYaw = 0; caption('');
        cards[i].classList.remove('active');
        if (i === at) { at++; audio.sfx.star(at % 3); }
        mark(); busy = false;
        if (at < cards.length) { focusItem(cards[at]); return; }
        busy = true;
        await f.wait(600); caption(C.TEXT.d_shahada); kid.setAction('bism'); await f.say('d_shahada'); kid.setAction(null);
        reward('wudu', wrong === 0 ? 3 : wrong < 3 ? 2 : 1);
      });
    }
    mark();
    run((f) => f.say(stage.intro));
  },

  times(stage) {
    const seen = new Set();
    const cards = C.TIMES_LIST.map((t, i) => button('card time', `<b>${t.icon}</b><span>${t.name}</span>${dots(t.n)}`, t.name, (b) => {
      audio.sfx.tap(); world.setTime(t.t);
      cards.forEach((c) => c.classList.remove('active')); b.classList.add('active');
      run(async (f) => {
        kid.setPose('takbir', 0.7); await f.say(t.say);
        kid.setPose('stand', 0.7);
        const lights = b.querySelectorAll('.dots i');
        for (let j = 0; j < t.n; j++) { lights[j].classList.add('on'); audio.sfx.star(j % 3); await f.wait(380); }
        seen.add(i); b.classList.add('done');
        if (seen.size === C.TIMES_LIST.length) { await f.wait(700); reward('times', 3); } else { const n = cards.find((_, k) => !seen.has(k)); cards.forEach((c) => c.classList.toggle('glow', c === n)); focusItem(n); }
      });
    }));
    cards[0].classList.add('glow');
    setPanel(strip(cards));
    run((f) => f.say(stage.intro));
  },

  learn(stage) {
    let i = 0;
    view.targetYaw = -1.15;
    const cards = C.LEARN.map((s, k) => button('thumb', `${img(s.pose)}<span>${C.NAME_AR[s.pose]}</span>`, C.NAME_AR[s.pose], () => { if (k <= max) { i = k; show(); } }));
    let max = 0;
    const next = button('round go', '▶', 'التالي', () => {
      if (i === C.LEARN.length - 1) { reward('learn', 3); return; }
      i++; show();
    });
    const again = button('round', '🔊', 'أعد', () => show());
    const ctl = el('div', 'actions'); ctl.append(again, next);
    setPanel(strip(cards), ctl);
    function show(withIntro) {
      max = Math.max(max, i);
      const s = C.LEARN[i];
      cards.forEach((c, k) => { c.classList.toggle('active', k === i); c.classList.toggle('done', k < max); c.classList.toggle('dim', k > max); });
      focusItem(cards[i]); next.classList.remove('glow'); caption('');
      const pose = s.pose;
      run(async (f) => {
        audio.stop();
        if (withIntro) await f.say(stage.intro);
        kid.setPose(pose);
        await f.say(pose === 'qiyam' && save.sadl ? 'n_qiyam' : s.intro);
        await f.wait(300);
        for (const k of s.dhikr) {
          caption(k === 'fatiha' ? 'سورة الفاتحة' : C.TEXT[k]);
          if (pose === 'salamR') { await f.say(k); kid.setPose('salamL', 0.8); }
          await f.recite(k);
        }
        next.classList.add('glow'); audio.sfx.star(1);
      });
    }
    show(true);
  },

  find(stage) {
    const rounds = shuffle([...C.NAMED]).slice(0, 5);
    let r = 0, wrong = 0, locked = true, target;
    view.targetYaw = -1.0;
    const choices = el('div', 'choices'), prog = el('div', 'progress', '<i></i>'.repeat(rounds.length));
    setPanel(prog, choices);
    const ask = async (f) => { await f.say(C.NAME_KEY[target]); await f.say('g_find_q'); };
    replayFn = () => { if (!locked) run(async (f) => { await ask(f); }); };
    function round(intro) {
      locked = true; target = rounds[r]; kid.setPose('stand', 0.8);
      // تجنّب الصور المتشابهة في نفس السؤال
      const similar = { jalsa: ['tashahhud', 'salamR'], tashahhud: ['jalsa', 'salamR'], salamR: ['jalsa', 'tashahhud'], itidal: ['qiyam'], qiyam: ['itidal'] };
      const others = shuffle(C.NAMED.filter((p) => p !== target && !(similar[target] || []).includes(p))).slice(0, 2);
      choices.replaceChildren(...shuffle([target, ...others]).map((p) => button('pic', img(p), C.NAME_AR[p], (b) => {
        if (locked) return;
        if (p !== target) { wrong++; audio.sfx.bad(); b.classList.add('shake', 'dim'); kid.play('no'); run(async (f) => { await f.say('r_try'); await ask(f); }); return; }
        locked = true; b.classList.add('right'); prog.children[r].classList.add('on');
        run(async (f) => {
          audio.sfx.good(); confetti(30); kid.setPose(p);
          await f.wait(900);
          await f.say(pick(save.gender === 'girl' ? ['f_1', 'c_3', 'f_4'] : ['c_1', 'c_3', 'c_4']));
          await f.wait(400); r++;
          if (r === rounds.length) reward('find', wrong === 0 ? 3 : wrong < 3 ? 2 : 1); else round();
        });
      })));
      run(async (f) => { if (intro) await f.say(stage.intro); locked = false; await ask(f); });
    }
    round(true);
  },

  order(stage) {
    const seq = ['takbir', 'qiyam', 'ruku', 'itidal', 'sujud', 'jalsa', 'tashahhud', 'salamR'];
    let at = 0, wrong = 0;
    view.targetYaw = -1.15;
    const slots = el('div', 'slots', seq.map((_, i) => `<div><em>${i + 1}</em></div>`).join(''));
    const pool = el('div', 'pool');
    pool.append(...shuffle([...seq]).map((p) => button('pic', img(p), C.NAME_AR[p], (b) => {
      if (p !== seq[at]) {
        wrong++; audio.sfx.bad(); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 500);
        const hint = pool.querySelector(`[aria-label="${C.NAME_AR[seq[at]]}"]`);
        if (wrong % 2 === 0 && hint) hint.classList.add('glow');
        run((f) => f.say('r_try')); return;
      }
      const slot = slots.children[at]; slot.innerHTML = img(p); slot.classList.add('on');
      b.remove(); at++; audio.sfx.good(); kid.setPose(p);
      run(async (f) => {
        await f.say(C.NAME_KEY[p]);
        if (at === seq.length) { await f.wait(900); reward('order', wrong === 0 ? 3 : wrong < 4 ? 2 : 1); }
      });
    })));
    setPanel(slots, pool);
    run((f) => f.say(stage.intro));
  },

  adhkar(stage) {
    const heard = new Set(); let rewarded = false;
    view.targetYaw = -0.8;
    const cards = C.ADHKAR.map((a, i) => button('thumb', `${img(a.pose)}<b>${a.icon}</b><span>${a.name}</span>`, a.name, (b) => {
      audio.sfx.tap(); audio.stop();
      cards.forEach((c) => c.classList.remove('active')); b.classList.add('active'); turn.hidden = true;
      run(async (f) => {
        kid.setPose(a.pose);
        await f.wait(500);
        const t0 = performance.now();
        for (const k of a.keys) {
          caption(k === 'fatiha' ? 'سورة الفاتحة' : k === 'ikhlas' ? 'سورة الإخلاص' : C.TEXT[k]);
          if (await f.recite(k) === false) return;
        }
        const len = performance.now() - t0;
        // دور الطفل ليردد
        await f.say('g_repeat');
        turn.hidden = false; turn.style.setProperty('--t', `${Math.min(25, Math.max(3, len / 1000))}s`);
        turn.classList.remove('run'); void turn.offsetWidth; turn.classList.add('run');
        await f.wait(Math.min(25000, Math.max(3000, len)));
        turn.hidden = true; heard.add(i); b.classList.add('done'); caption('');
        await cheer(f);
        if (heard.size >= 5 && !rewarded) { finish.classList.add('glow'); finish.hidden = false; }
      });
    }));
    const turn = el('div', 'turn', '<b>🗣️</b><i></i>'); turn.hidden = true;
    const finish = button('round go', '✔', 'انتهيت', () => { rewarded = true; reward('adhkar', heard.size >= 9 ? 3 : heard.size >= 7 ? 2 : 1); }); finish.hidden = true;
    const ctl = el('div', 'actions'); ctl.append(turn, finish);
    setPanel(strip(cards), ctl);
    run((f) => f.say(stage.intro));
  },

  pray(stage) {
    const cards = C.TIMES_LIST.map((t) => button('card time', `<b>${t.icon}</b><span>${t.name}</span>${dots(t.n)}`, t.name, () => { audio.sfx.tap(); praying(t); }));
    setPanel(strip(cards));
    run((f) => f.say(stage.intro));

    function praying(t) {
      const steps = C.buildPrayer(t.n, { tasbih: save.tasbih });
      let i = 0, paused = false, flow;
      world.setTime(t.t); view.targetYaw = -1.15;
      const rak = el('div', 'rakahs', Array.from({ length: t.n }, (_, k) => `<i>${k + 1}</i>`).join(''));
      const now = el('div', 'now');
      const count = el('div', 'count');
      const bar = el('div', 'bar', '<i></i>');
      const playBtn = button('round go', '⏸', 'إيقاف مؤقت', () => { paused = !paused; playBtn.innerHTML = paused ? '▶' : '⏸'; if (paused) { session++; audio.stop(); } else go(); });
      const jump = (d) => { i = Math.min(steps.length - 1, Math.max(0, i + d)); audio.stop(); if (paused) { session++; show(steps[i]); } else go(); };
      const ctl = el('div', 'actions'); ctl.append(button('round', '⏭', 'التالي', () => jump(1)), playBtn, button('round', '⏮', 'السابق', () => jump(-1)));
      const info = el('div', 'prayinfo'); info.append(now, count);
      setPanel(rak, info, bar, ctl);
      replayFn = () => { if (!paused) go(); else audio.say(steps[i].say); };

      function show(s) {
        if (kid.poseName !== s.pose) kid.setPose(s.pose, 1.1);
        const label = s.say === 'd_sami' ? 'itidal' : s.pose;
        now.innerHTML = `${img(s.pose)}<span>${C.NAME_AR[label]}</span>`;
        count.innerHTML = s.of > 1 ? Array.from({ length: s.of }, (_, k) => `<i class="${k < s.rep ? 'on' : ''}"></i>`).join('') : '';
        [...rak.children].forEach((c, k) => { c.classList.toggle('on', k === s.r - 1); c.classList.toggle('done', k < s.r - 1); });
        bar.firstChild.style.width = `${(i + 1) / steps.length * 100}%`;
        caption(s.say === 'fatiha' ? 'سورة الفاتحة' : s.say === 'ikhlas' ? 'سورة الإخلاص' : C.TEXT[s.say] || '');
      }
      function go() {
        flow = run(async (f) => {
          while (i < steps.length) {
            const s = steps[i];
            show(s);
            await f.wait(s.say === 'd_takbir' ? 150 : 550);
            await f.recite(s.say);
            await f.wait(s.say === 'd_takbir' ? 900 : 450);
            i++;
          }
          await f.wait(800); reward('pray', 3);
        });
      }
      go();
    }
  },
};

/* ====================== ركن الوالدين ====================== */
const RECORDABLE = [['d_istiftah', 'دعاء الاستفتاح'], ['fatiha', 'سورة الفاتحة'], ['ikhlas', 'سورة الإخلاص'], ['d_ruku', 'ذكر الركوع'], ['d_sami', 'سمع الله لمن حمده'], ['d_rabbana', 'ربنا ولك الحمد'], ['d_sujud', 'ذكر السجود'], ['d_jalsa', 'بين السجدتين'], ['d_tashahhud', 'التشهد'], ['d_salawat', 'الصلاة على النبي ﷺ'], ['d_dua', 'الدعاء قبل السلام'], ['d_takbir', 'التكبير'], ['d_salam', 'التسليم'], ['g_welcome', 'الترحيب'], ['c_1', 'التشجيع للولد'], ['f_1', 'التشجيع للبنت']];

/* سؤال بسيط يمنع الصغار من فتح الإعدادات */
function parentGate() {
  reset(); mode = 'parents'; document.body.dataset.mode = 'parents'; setPanel();
  const a = 6 + Math.floor(Math.random() * 4), b = 3 + Math.floor(Math.random() * 7);
  const wrongs = shuffle([a * b - a, a * b + a, a * b - 1, a * b + 2, a * b + 10]).slice(0, 3);
  const box = el('div', 'gate');
  const card = el('div', 'gatecard', `<h2>للكبار فقط 🔒</h2><p dir="ltr">${a} × ${b} = ؟</p>`);
  const row = el('div', 'answers');
  row.append(...shuffle([a * b, ...wrongs]).map((n) => button('answer', String(n), String(n), () => (n === a * b ? parents() : home()))));
  card.append(row, button('wide', 'رجوع', 'رجوع', () => home()));
  box.append(card);
  ui.overlay.replaceChildren(box); ui.overlay.hidden = false;
}

async function parents() {
  reset(); mode = 'parents';
  const box = el('div', 'sheet');
  const head = el('div', 'sheethead', '<h2>ركن الوالدين</h2>');
  head.append(button('round small', '✕', 'إغلاق', () => { stopRec(); home(); }));
  box.append(head);

  const check = (label, key, after) => {
    const l = el('label', 'row', `<span>${label}</span>`); const i = el('input'); i.type = 'checkbox'; i.checked = !!save[key];
    i.onchange = () => { save[key] = i.checked; persist(); if (after) after(); }; l.append(i); return l;
  };
  box.append(check('فتح كل المراحل', 'unlockAll'), check('إرسال اليدين في القيام (السدل)', 'sadl', () => { kid.sadl = save.sadl; makeThumbs(); }), check('أصوات العصافير', 'birds'));
  const tl = el('label', 'row', '<span>عدد التسبيح في الركوع والسجود</span>');
  const sel = el('select'); sel.innerHTML = '<option value="1">مرة</option><option value="3">ثلاثًا</option>'; sel.value = String(save.tasbih);
  sel.onchange = () => { save.tasbih = +sel.value; persist(); }; tl.append(sel); box.append(tl);

  const dl = button('wide', '⬇ تحميل التلاوة للعمل بدون إنترنت', 'تحميل التلاوة', async () => {
    try { await audio.downloadQuran((n, t) => { dl.textContent = `جارٍ التحميل ${n}/${t}`; }); dl.textContent = '✔ التلاوة محفوظة'; }
    catch (e) { dl.textContent = 'تعذر التحميل — تحقق من الاتصال'; }
  });
  box.append(dl);

  box.append(el('h3', null, '🎙 سجّل بصوتك'), el('p', null, 'تسجيلك يحل محل الصوت الآلي، ويبقى في هذا الجهاز فقط.'));
  // تُعرض الصفحة فورًا، ثم تُقرأ التسجيلات المحفوظة دون تعطيل الفتح
  ui.overlay.replaceChildren(box); ui.overlay.hidden = false; setPanel();
  document.body.dataset.mode = 'parents';
  const have = new Set();
  const marks = {};
  audio.recordings.keys().then((keys) => keys.forEach((k) => { if (marks[k]) marks[k](); }));
  for (const [key, label] of RECORDABLE) {
    const row = el('div', 'row', `<span>${label}</span>`);
    const acts = el('div', 'minis');
    const rec = button('mini', '⏺', `تسجيل ${label}`, async () => {
      if (recorder) { stopRec(); return; }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = []; const mr = new MediaRecorder(stream); recorder = mr;
        mr.ondataavailable = (e) => chunks.push(e.data);
        mr.onstop = async () => { stream.getTracks().forEach((t) => t.stop()); recorder = null; rec.textContent = '⏺'; rec.classList.remove('rec'); await audio.recordings.set(key, new Blob(chunks, { type: mr.mimeType })); del.hidden = false; row.classList.add('has'); };
        mr.start(); rec.textContent = '⏹'; rec.classList.add('rec');
      } catch (e) { toast('لم يُسمح باستخدام الميكروفون'); }
    });
    const play = button('mini', '▶', `استماع ${label}`, () => run(async (f) => { await f.recite(key); }));
    const del = button('mini', '🗑', `حذف تسجيل ${label}`, async () => { await audio.recordings.del(key); del.hidden = true; row.classList.remove('has'); });
    del.hidden = !have.has(key);
    marks[key] = () => { del.hidden = false; row.classList.add('has'); };
    acts.append(rec, play, del); row.append(acts); box.append(row);
  }
  box.append(el('h3', null, 'ملاحظات'), el('p', null, 'صفة الصلاة مبنية على رسالة «كيفية صلاة النبي ﷺ» للشيخ ابن باز رحمه الله. في بعض الهيئات خلاف معتبر بين المذاهب؛ علّم طفلك ما يعتمده أهل العلم في بلدك.<br>التلاوة: الشيخ محمد صديق المنشاوي (المصحف المعلم) من everyayah.com. أذكار الصلاة بصوت الأستاذ حمد الدريهم (صوتيات حصن المسلم). أصوات الإرشاد والتشجيع مولّدة آليًا.'));
  box.append(button('wide danger', 'مسح تقدم الطفل', 'مسح التقدم', (b) => {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'اضغط مرة أخرى للتأكيد'; return; }
    save.stars = {}; persist(); home();
  }));
}
let recorder = null;
function stopRec() { if (recorder && recorder.state !== 'inactive') recorder.stop(); }

/* ====================== البداية ====================== */
function setGender(g) {
  save.gender = g; persist();
  holder.remove(kid.group); kid = new Kid(g, save.sadl); holder.add(kid.group);
  makeThumbs();
  $('#whoBtn').textContent = g === 'girl' ? '👧' : '👦';
}

function chooser() {
  reset(); mode = 'splash'; document.body.dataset.mode = 'splash';
  setPanel();
  const box = el('div', 'chooser');
  const row = el('div', 'actions');
  const keep = save.gender;
  for (const g of ['boy', 'girl']) {
    save.gender = g; makeThumbs();
    row.append(button('pic who', img('stand'), g === 'boy' ? 'ولد' : 'بنت', () => { audio.sfx.good(); setGender(g); home('g_welcome'); }));
  }
  save.gender = keep; makeThumbs();
  box.append(row); ui.overlay.replaceChildren(box); ui.overlay.hidden = false;
  run((f) => f.say('g_choose'));
}

$('#playBtn').addEventListener('click', () => { audio.unlock(); audio.sfx.good(); $('#splash').remove(); chooser(); });
$('#gardenBtn').addEventListener('click', () => { audio.unlock(); audio.sfx.good(); startGarden(); });
$('#homeBtn').addEventListener('click', () => { audio.sfx.tap(); home(); });
$('#sayBtn').addEventListener('click', () => { audio.unlock(); replayFn(); });
$('#whoBtn').addEventListener('click', () => { audio.sfx.tap(); chooser(); });
$('#parentBtn').addEventListener('click', () => { audio.unlock(); audio.sfx.tap(); parentGate(); });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  const pause = document.querySelector('[aria-label="إيقاف مؤقت"]');
  if (mode === 'pray' && pause && pause.textContent === '⏸') pause.click();
  audio.stop();
});

makeThumbs();
$('#whoBtn').textContent = save.gender === 'girl' ? '👧' : '👦';
$('#playBtn').disabled = false;
document.body.dataset.mode = 'splash';
tick();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  // عند وصول نسخة جديدة: أعد التحميل مرة واحدة إن كنا ما زلنا في شاشة البداية
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && mode === 'splash' && $('#splash')) location.reload(); });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
