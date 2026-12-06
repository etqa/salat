// الصوت: مقاطع مسجلة، تلاوة قارئ، تسجيلات الوالدين، ومؤثرات مولّدة
const QURAN = 'https://everyayah.com/data/Minshawy_Teacher_128kbps/';
export const QURAN_FILES = ['001001', '001002', '001003', '001004', '001005', '001006', '001007', '112001', '112002', '112003', '112004'];

let ctx, voiceGain, analyser, data, current = null, quranEl = null;
const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
const buffers = new Map();

export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    voiceGain = ctx.createGain(); analyser = ctx.createAnalyser(); analyser.fftSize = 512;
    data = new Uint8Array(analyser.fftSize);
    voiceGain.connect(analyser); analyser.connect(ctx.destination);
  }
  if (ctx.state !== 'running') ctx.resume();
  // عنصر صوت يُفعَّل بلمسة المستخدم (لازم على آيفون للتشغيل المباشر)
  if (!quranEl) { quranEl = new Audio(SILENCE); quranEl.play().catch(() => {}); }
}

export function mouthLevel() {
  if (!current) return 0;
  if (current.el) return 0.25 + 0.4 * Math.abs(Math.sin(performance.now() / 90));
  analyser.getByteTimeDomainData(data);
  let s = 0; for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; s += v * v; }
  return Math.min(1, Math.sqrt(s / data.length) * 5);
}

export function stop() {
  token++;
  const c = current; current = null;
  if (!c) return;
  try { if (c.src) { c.src.onended = null; c.src.stop(); } if (c.el) c.el.pause(); } catch (e) { /* انتهى */ }
  c.done(false);
}

async function decode(url, blob) {
  if (!blob && buffers.has(url)) return buffers.get(url);
  const ab = blob ? await blob.arrayBuffer() : await (await fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r; })).arrayBuffer();
  const buf = await new Promise((ok, no) => ctx.decodeAudioData(ab, ok, no));
  if (!blob) buffers.set(url, buf);
  return buf;
}

let token = 0;
async function playUrl(url, blob) {
  unlock(); stop();
  const my = ++token;
  const buf = await decode(url, blob);
  if (my !== token) return false;
  return new Promise((res) => {
    const src = ctx.createBufferSource(); src.buffer = buf; src.connect(voiceGain);
    let finished = false;
    const done = (ok) => { if (finished) return; finished = true; clearTimeout(guard); res(ok); };
    const guard = setTimeout(() => { if (current && current.src === src) current = null; done(true); }, buf.duration * 1000 + 1500);
    current = { src, done };
    src.onended = () => { if (current && current.src === src) current = null; done(true); };
    src.start();
  });
}

function playElement(url) {
  stop(); const my = ++token;
  return new Promise((res) => {
    const el = quranEl || new Audio();
    el.src = url;
    let finished = false;
    const done = (ok) => { if (finished) return; finished = true; res(ok); };
    current = { el, done };
    const end = (ok) => () => { if (my !== token) return; current = null; done(ok); };
    el.onended = end(true); el.onerror = end('missing');
    el.play().catch(end('missing'));
  });
}

/* ---------- تسجيلات الوالدين (IndexedDB) ---------- */
let dbp;
const db = () => dbp || (dbp = new Promise((ok, no) => {
  const r = indexedDB.open('salah-voices', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('v');
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
}));
async function tx(mode, fn) {
  const d = await db();
  return new Promise((ok, no) => { const t = d.transaction('v', mode); const r = fn(t.objectStore('v')); t.oncomplete = () => ok(r.result); t.onerror = () => no(t.error); });
}
export const recordings = {
  get: (k) => tx('readonly', (s) => s.get(k)).catch(() => null),
  set: (k, b) => tx('readwrite', (s) => s.put(b, k)),
  del: (k) => tx('readwrite', (s) => s.delete(k)),
  keys: () => tx('readonly', (s) => s.getAllKeys()).catch(() => []),
};

/** يشغّل مقطعًا بالمفتاح. يعيد true إذا اكتمل. */
export async function say(key) {
  try {
    const mine = await recordings.get(key);
    if (mine) return await playUrl(key, mine);
    return await playUrl(`audio/${key}.mp3`);
  } catch (e) { console.warn('audio', key, e); return true; }
}

/** آية بتلاوة المنشاوي (المصحف المعلم). يعيد 'missing' إن تعذر التحميل */
export async function ayah(id) {
  const url = QURAN + id + '.mp3';
  try { return await playUrl(url); } catch (e) { return playElement(url); }
}

export async function downloadQuran(onStep) {
  const cache = await caches.open('salah-quran');
  let n = 0;
  for (const id of QURAN_FILES) {
    const url = QURAN + id + '.mp3';
    if (!(await cache.match(url))) {
      const r = await fetch(url); if (!r.ok) throw new Error(r.status);
      await cache.put(url, r);
    }
    onStep(++n, QURAN_FILES.length);
  }
}

/* ---------- مؤثرات ---------- */
function tone(freq, start, dur, type = 'sine', vol = 0.18, slide) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
}
/** ضجيج مفلتر قصير (قضمة، شمّ، حفيف) */
function noise(start, dur, vol, freq, q = 1, type = 'bandpass', slide) {
  if (!ctx) return;
  const n = Math.max(1, Math.floor(ctx.sampleRate * dur)), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ctx.createBufferSource(); s.buffer = b;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const t = ctx.currentTime + start;
  if (slide) f.frequency.exponentialRampToValueAtTime(slide, t + dur);
  const g = ctx.createGain(); g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(t);
}
export const sfx = {
  crunch: () => { noise(0, 0.09, 0.7, 2600, 0.8); noise(0.05, 0.12, 0.5, 900, 1.2); tone(160, 0, 0.06, 'square', 0.05, 90); },
  sniff: () => { noise(0, 0.16, 0.55, 1800, 0.7, 'highpass', 3500); noise(0.22, 0.2, 0.6, 1500, 0.7, 'highpass', 3800); },
  rustle: () => { noise(0, 0.5, 0.35, 3200, 0.6, 'highpass'); noise(0.12, 0.4, 0.25, 2400, 0.5, 'bandpass'); },
  thud: () => { tone(120, 0, 0.18, 'sine', 0.3, 50); noise(0, 0.08, 0.3, 300, 1, 'lowpass'); },
  pick: () => { tone(700, 0, 0.06, 'square', 0.08, 300); noise(0, 0.07, 0.35, 2200, 1); tone(1100, 0.08, 0.12, 'sine', 0.1, 1500); },
  bloom: () => [784, 988, 1319, 1568].forEach((f, i) => tone(f, i * 0.07, 0.35, 'sine', 0.1)),
  buzz: () => { tone(220, 0, 0.5, 'sawtooth', 0.045, 260); tone(228, 0, 0.5, 'sawtooth', 0.04, 270); },
  splash: () => { noise(0, 0.45, 0.35, 3000, 0.5, 'highpass'); },
  tap: () => tone(520, 0, 0.12, 'sine', 0.15, 780),
  good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.3, 'triangle')),
  bad: () => { tone(300, 0, 0.18, 'sine', 0.14, 220); tone(240, 0.16, 0.22, 'sine', 0.12, 190); },
  pop: () => { tone(900, 0, 0.09, 'square', 0.12, 120); tone(1500, 0.05, 0.12, 'sine', 0.1); },
  star: (i = 0) => { tone(880 + i * 220, 0, 0.35, 'triangle', 0.16); tone(1320 + i * 330, 0.07, 0.4, 'sine', 0.1); },
  drop: () => tone(700 + Math.random() * 500, 0, 0.07, 'sine', 0.05, 1500),
  boing: () => tone(180, 0, 0.35, 'sine', 0.2, 620),
  honk: () => { tone(310, 0, 0.16, 'sawtooth', 0.1, 290); tone(260, 0.19, 0.24, 'sawtooth', 0.1, 230); },
  squeak: () => { tone(900, 0, 0.1, 'triangle', 0.14, 1800); tone(1700, 0.11, 0.1, 'triangle', 0.1, 1100); },
  chirp: () => { if (!ctx || ctx.state !== 'running') return; const f = 2300 + Math.random() * 1200; for (let i = 0; i < 3; i++) tone(f, i * 0.11, 0.08, 'sine', 0.022, f * 1.35); },
};
