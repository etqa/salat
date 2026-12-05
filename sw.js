// يُخزّن اللعبة كاملة لتعمل بدون إنترنت. غيّر رقم النسخة عند أي تعديل.
const VERSION = 'salah-20261205072822';
const FILES = [
"audio/b_belly1.mp3",
"audio/b_cap1.mp3",
"audio/b_cheek1.mp3",
"audio/b_cheek2.mp3",
"audio/b_chin1.mp3",
"audio/b_ear1.mp3",
"audio/b_ear2.mp3",
"audio/b_eye1.mp3",
"audio/b_eye2.mp3",
"audio/b_foot1.mp3",
"audio/b_forehead1.mp3",
"audio/b_hair1.mp3",
"audio/b_hand1.mp3",
"audio/b_hijab1.mp3",
"audio/b_leg1.mp3",
"audio/b_mouth1.mp3",
"audio/b_mouth2.mp3",
"audio/b_nose1.mp3",
"audio/b_nose2.mp3",
"audio/c_1.mp3",
"audio/c_2.mp3",
"audio/c_3.mp3",
"audio/c_4.mp3",
"audio/c_5.mp3",
"audio/d_amin.mp3",
"audio/d_bismillah.mp3",
"audio/d_dua.mp3",
"audio/d_istiftah.mp3",
"audio/d_jalsa.mp3",
"audio/d_rabbana.mp3",
"audio/d_ruku.mp3",
"audio/d_salam.mp3",
"audio/d_salawat.mp3",
"audio/d_sami.mp3",
"audio/d_shahada.mp3",
"audio/d_sujud.mp3",
"audio/d_taawwudh.mp3",
"audio/d_takbir.mp3",
"audio/d_tashahhud.mp3",
"audio/f_1.mp3",
"audio/f_4.mp3",
"audio/f_5.mp3",
"audio/g_adhkar.mp3",
"audio/g_choose.mp3",
"audio/g_find.mp3",
"audio/g_find_q.mp3",
"audio/g_learn.mp3",
"audio/g_locked.mp3",
"audio/g_map.mp3",
"audio/g_order.mp3",
"audio/g_pray.mp3",
"audio/g_repeat.mp3",
"audio/g_times.mp3",
"audio/g_welcome.mp3",
"audio/g_wudu.mp3",
"audio/n_itidal.mp3",
"audio/n_jalsa.mp3",
"audio/n_qiyam.mp3",
"audio/n_ruku.mp3",
"audio/n_salam.mp3",
"audio/n_sujud.mp3",
"audio/n_takbir.mp3",
"audio/n_tashahhud.mp3",
"audio/p_itidal.mp3",
"audio/p_jalsa.mp3",
"audio/p_qiyam.mp3",
"audio/p_qiyam_niya.mp3",
"audio/p_ruku.mp3",
"audio/p_salam_r.mp3",
"audio/p_sujud.mp3",
"audio/p_takbir.mp3",
"audio/p_tashahhud.mp3",
"audio/r_balloon.mp3",
"audio/r_haha.mp3",
"audio/r_hands.mp3",
"audio/r_hi.mp3",
"audio/r_jump.mp3",
"audio/r_love.mp3",
"audio/r_tickle.mp3",
"audio/r_try.mp3",
"audio/r_win.mp3",
"audio/r_yay.mp3",
"audio/t_asr.mp3",
"audio/t_dhuhr.mp3",
"audio/t_fajr.mp3",
"audio/t_isha.mp3",
"audio/t_maghrib.mp3",
"audio/w_arms.mp3",
"audio/w_bism.mp3",
"audio/w_face.mp3",
"audio/w_feet.mp3",
"audio/w_hands.mp3",
"audio/w_head.mp3",
"audio/w_mouth.mp3",
"icons/icon-180.png",
"icons/icon-192.png",
"icons/icon-512.png",
"icons/icon-maskable.png",
"js/app.js",
"js/audio.js",
"js/content.js",
"js/kid.js",
"js/world.js",
"manifest.webmanifest",
"style.css",
"vendor/baloo-bhaijaan-2-arabic-800-normal.woff2",
"vendor/baloo-bhaijaan-2-latin-800-normal.woff2",
"vendor/three.module.min.js"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(['./', ...FILES].map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('salah-') && k !== VERSION && k !== 'salah-quran').map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const quran = url.hostname === 'everyayah.com';
  if (!quran && url.origin !== location.origin) return;
  e.respondWith((async () => {
    // فتح الصفحة (بأي اسم) يأخذ النسخة المخزنة من الجذر، لأن Cloudflare يعيد توجيه index.html
    const hit = await caches.match(e.request.mode === 'navigate' && !quran ? './' : e.request, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(e.request);
    if (quran && res.status === 200 && res.type !== 'opaque') {
      const c = await caches.open('salah-quran'); c.put(e.request, res.clone());
    }
    return res;
  })());
});
