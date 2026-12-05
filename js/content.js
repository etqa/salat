// محتوى المراحل. المرجع: «كيفية صلاة النبي ﷺ» للشيخ ابن باز رحمه الله
export const TEXT = {
  d_takbir: 'اللَّهُ أَكْبَرُ',
  d_istiftah: 'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَهَ غَيْرُكَ',
  d_taawwudh: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ',
  d_amin: 'آمِينَ',
  d_ruku: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ',
  d_sami: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ',
  d_rabbana: 'رَبَّنَا وَلَكَ الْحَمْدُ، حَمْدًا كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ',
  d_sujud: 'سُبْحَانَ رَبِّيَ الْأَعْلَى',
  d_jalsa: 'رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي',
  d_tashahhud: 'التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
  d_salawat: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
  d_dua: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، وَمِنْ عَذَابِ جَهَنَّمَ، وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ، وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ',
  d_salam: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ',
  d_bismillah: 'بِسْمِ اللَّهِ',
  d_shahada: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
};

export const STAGES = [
  { id: 'wudu', icon: '💧', name: 'الوضوء', color: '#29b6f6', intro: 'g_wudu' },
  { id: 'times', icon: '🌅', name: 'الأوقات', color: '#ffa726', intro: 'g_times' },
  { id: 'learn', icon: '🧎', name: 'الحركات', color: '#66bb6a', intro: 'g_learn' },
  { id: 'find', icon: '🔍', name: 'أين؟', color: '#ab47bc', intro: 'g_find' },
  { id: 'order', icon: '🧩', name: 'رتّب', color: '#ef5350', intro: 'g_order' },
  { id: 'adhkar', icon: '📿', name: 'الأذكار', color: '#26a69a', intro: 'g_adhkar' },
  { id: 'pray', icon: '🕌', name: 'صلِّ معي', color: '#5c6bc0', intro: 'g_pray' },
];

export const WUDU = [
  { a: 'bism', icon: '🤲', say: ['w_bism'], n: 1, name: 'التسمية' },
  { a: 'hands', icon: '👐', say: ['w_hands'], n: 3, name: 'الكفّان', water: ['handR', 'handL'] },
  { a: 'mouth', icon: '👄', say: ['w_mouth'], n: 3, name: 'الفم والأنف', water: ['handR'] },
  { a: 'face', icon: '😊', say: ['w_face'], n: 3, name: 'الوجه', water: ['handR', 'handL'] },
  { a: 'arms', icon: '💪', say: ['w_arms'], n: 3, name: 'اليدان', water: ['handR', 'handL'] },
  { a: 'head', icon: '💆', say: ['w_head'], n: 1, name: 'الرأس', water: ['handR', 'handL'] },
  { a: 'feet', icon: '🦶', say: ['w_feet'], n: 3, name: 'الرجلان', water: ['handR', 'handL'] },
];

export const TIMES_LIST = [
  { t: 'fajr', icon: '🌄', say: 't_fajr', n: 2, name: 'الفجر' },
  { t: 'dhuhr', icon: '☀️', say: 't_dhuhr', n: 4, name: 'الظهر' },
  { t: 'asr', icon: '🌤️', say: 't_asr', n: 4, name: 'العصر' },
  { t: 'maghrib', icon: '🌇', say: 't_maghrib', n: 3, name: 'المغرب' },
  { t: 'isha', icon: '🌙', say: 't_isha', n: 4, name: 'العشاء' },
];

export const LEARN = [
  { pose: 'stand', intro: 'p_qiyam_niya', dhikr: [] },
  { pose: 'takbir', intro: 'p_takbir', dhikr: ['d_takbir'] },
  { pose: 'qiyam', intro: 'p_qiyam', dhikr: ['fatiha'] },
  { pose: 'ruku', intro: 'p_ruku', dhikr: ['d_ruku'] },
  { pose: 'itidal', intro: 'p_itidal', dhikr: ['d_sami', 'd_rabbana'] },
  { pose: 'sujud', intro: 'p_sujud', dhikr: ['d_sujud'] },
  { pose: 'jalsa', intro: 'p_jalsa', dhikr: ['d_jalsa'] },
  { pose: 'tashahhud', intro: 'p_tashahhud', dhikr: ['d_tashahhud'] },
  { pose: 'salamR', intro: 'p_salam_r', dhikr: ['d_salam'] },
];

export const NAMED = ['takbir', 'qiyam', 'ruku', 'itidal', 'sujud', 'jalsa', 'tashahhud', 'salamR'];
export const NAME_KEY = { takbir: 'n_takbir', qiyam: 'n_qiyam', ruku: 'n_ruku', itidal: 'n_itidal', sujud: 'n_sujud', jalsa: 'n_jalsa', tashahhud: 'n_tashahhud', salamR: 'n_salam' };
export const NAME_AR = { stand: 'الوقوف', takbir: 'التكبير', qiyam: 'القيام', ruku: 'الركوع', itidal: 'الرفع', sujud: 'السجود', jalsa: 'الجلوس', tashahhud: 'التشهد', tawarruk: 'التشهد', salamR: 'السلام', salamL: 'السلام' };

export const ADHKAR = [
  { pose: 'takbir', keys: ['d_takbir'], icon: '🙌', name: 'تكبيرة الإحرام' },
  { pose: 'qiyam', keys: ['d_istiftah'], icon: '✨', name: 'دعاء الاستفتاح' },
  { pose: 'qiyam', keys: ['d_taawwudh', 'fatiha', 'd_amin'], icon: '📖', name: 'الفاتحة' },
  { pose: 'qiyam', keys: ['ikhlas'], icon: '⭐', name: 'الإخلاص' },
  { pose: 'ruku', keys: ['d_ruku'], icon: '🙇', name: 'الركوع' },
  { pose: 'itidal', keys: ['d_sami', 'd_rabbana'], icon: '🧍', name: 'الرفع' },
  { pose: 'sujud', keys: ['d_sujud'], icon: '🤲', name: 'السجود' },
  { pose: 'jalsa', keys: ['d_jalsa'], icon: '🧎', name: 'بين السجدتين' },
  { pose: 'tashahhud', keys: ['d_tashahhud'], icon: '☝️', name: 'التشهد' },
  { pose: 'tashahhud', keys: ['d_salawat'], icon: '💚', name: 'الصلاة على النبي ﷺ' },
  { pose: 'tashahhud', keys: ['d_dua'], icon: '🛡️', name: 'الدعاء قبل السلام' },
  { pose: 'salamR', keys: ['d_salam'], icon: '👋', name: 'التسليم' },
];

/** خطوات صلاة كاملة بعدد ركعات n */
export function buildPrayer(n, { tasbih = 3 } = {}) {
  const q = 'qiyam';
  const out = [];
  let r = 1;
  const S = (pose, say = null, extra = {}) => out.push(Object.assign({ pose, say, r }, extra));
  const times = (pose, key, c) => { for (let i = 1; i <= c; i++) S(pose, key, { rep: i, of: c }); };
  for (r = 1; r <= n; r++) {
    if (r === 1) {
      S('stand', 'p_qiyam_niya');
      S('takbir', 'd_takbir');
      S(q, 'd_istiftah');
      S(q, 'd_taawwudh');
    }
    S(q, 'fatiha');
    S(q, 'd_amin');
    if (r <= 2) S(q, 'ikhlas');
    S('takbir', 'd_takbir');
    times('ruku', 'd_ruku', tasbih);
    S('takbir', 'd_sami');
    S('itidal', 'd_rabbana');
    S('sujud', 'd_takbir');
    times('sujud', 'd_sujud', tasbih);
    S('jalsa', 'd_takbir');
    S('jalsa', 'd_jalsa');
    S('sujud', 'd_takbir');
    times('sujud', 'd_sujud', tasbih);
    if (r === n) {
      const sit = n > 2 ? 'tawarruk' : 'tashahhud';
      S(sit, 'd_takbir');
      S(sit, 'd_tashahhud');
      S(sit, 'd_salawat');
      S(sit, 'd_dua');
      S('salamR', 'd_salam');
      S('salamL', 'd_salam');
    } else if (r === 2) {
      S('tashahhud', 'd_takbir');
      S('tashahhud', 'd_tashahhud');
      S('tashahhud', 'd_salawat');
      S('takbir', 'd_takbir');
    } else {
      S(q, 'd_takbir');
    }
  }
  return out;
}
