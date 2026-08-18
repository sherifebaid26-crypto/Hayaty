/* ============================================================
   مكتبة التمارين والبرامج — قسم الجيم
   type: 'w' = بأوزان (وزن × تكرار) | 'b' = وزن الجسم (تكرار) | 't' = بالوقت
   ============================================================ */
'use strict';

const MUSCLES = [
  { k: 'chest', n: 'صدر', e: '💪', c: '#ff5d6c' },
  { k: 'back', n: 'ضهر', e: '🔙', c: '#4f8cff' },
  { k: 'shoulder', n: 'كتف', e: '🏋️', c: '#ffb020' },
  { k: 'biceps', n: 'بايسبس', e: '💪', c: '#a468ff' },
  { k: 'triceps', n: 'ترايسبس', e: '🦾', c: '#ff8b3d' },
  { k: 'legs', n: 'رجل', e: '🦵', c: '#2ecc86' },
  { k: 'abs', n: 'بطن', e: '🔥', c: '#22c8d8' },
  { k: 'cardio', n: 'كارديو', e: '🏃', c: '#ff5d9e' }
];

const EXERCISES = [
  // ===== صدر =====
  { k: 'bench', n: 'بنش بريس (بار)', m: 'chest', t: 'w' },
  { k: 'benchdb', n: 'بنش دمبل', m: 'chest', t: 'w' },
  { k: 'incline', n: 'بنش مايل (علوي)', m: 'chest', t: 'w' },
  { k: 'decline', n: 'بنش مقلوب (سفلي)', m: 'chest', t: 'w' },
  { k: 'fly', n: 'تفتيح دمبل', m: 'chest', t: 'w' },
  { k: 'cablefly', n: 'كابل كروس', m: 'chest', t: 'w' },
  { k: 'pushup', n: 'ضغط (بلانك بوش أب)', m: 'chest', t: 'b' },
  { k: 'pushupdia', n: 'ضغط ماسي (ترايسبس)', m: 'chest', t: 'b' },
  { k: 'dips', n: 'متوازي (ديبس)', m: 'chest', t: 'b' },

  // ===== ضهر =====
  { k: 'deadlift', n: 'ديدليفت', m: 'back', t: 'w' },
  { k: 'pullup', n: 'عقلة (بول أب)', m: 'back', t: 'b' },
  { k: 'chinup', n: 'عقلة قبضة عكسية', m: 'back', t: 'b' },
  { k: 'latpull', n: 'سحب أمامي (لات)', m: 'back', t: 'w' },
  { k: 'row', n: 'تجديف بار', m: 'back', t: 'w' },
  { k: 'rowdb', n: 'تجديف دمبل', m: 'back', t: 'w' },
  { k: 'seatedrow', n: 'تجديف أرضي (كابل)', m: 'back', t: 'w' },
  { k: 'tbar', n: 'تي بار', m: 'back', t: 'w' },
  { k: 'shrug', n: 'شراغ (ترابيس)', m: 'back', t: 'w' },

  // ===== كتف =====
  { k: 'ohp', n: 'ضغط كتف بار', m: 'shoulder', t: 'w' },
  { k: 'ohpdb', n: 'ضغط كتف دمبل', m: 'shoulder', t: 'w' },
  { k: 'latraise', n: 'رفرفة جانبي', m: 'shoulder', t: 'w' },
  { k: 'frontraise', n: 'رفرفة أمامي', m: 'shoulder', t: 'w' },
  { k: 'rearfly', n: 'رفرفة خلفي', m: 'shoulder', t: 'w' },
  { k: 'upright', n: 'سحب عالي', m: 'shoulder', t: 'w' },
  { k: 'arnold', n: 'أرنولد بريس', m: 'shoulder', t: 'w' },

  // ===== بايسبس =====
  { k: 'curl', n: 'بايسبس بار', m: 'biceps', t: 'w' },
  { k: 'curldb', n: 'بايسبس دمبل', m: 'biceps', t: 'w' },
  { k: 'hammer', n: 'هامر', m: 'biceps', t: 'w' },
  { k: 'preacher', n: 'بايسبس بريتشر', m: 'biceps', t: 'w' },
  { k: 'concent', n: 'بايسبس مركّز', m: 'biceps', t: 'w' },

  // ===== ترايسبس =====
  { k: 'pushdown', n: 'ترايسبس كابل', m: 'triceps', t: 'w' },
  { k: 'skull', n: 'سكل كراشر', m: 'triceps', t: 'w' },
  { k: 'overhead', n: 'ترايسبس خلف الراس', m: 'triceps', t: 'w' },
  { k: 'kickback', n: 'كيك باك', m: 'triceps', t: 'w' },
  { k: 'benchdip', n: 'ديبس على البنش', m: 'triceps', t: 'b' },

  // ===== رجل =====
  { k: 'squat', n: 'سكوات', m: 'legs', t: 'w' },
  { k: 'frontsquat', n: 'سكوات أمامي', m: 'legs', t: 'w' },
  { k: 'legpress', n: 'مكنة رجل (ليج بريس)', m: 'legs', t: 'w' },
  { k: 'lunge', n: 'لانجز', m: 'legs', t: 'w' },
  { k: 'legext', n: 'دفع أمامي (اكستنشن)', m: 'legs', t: 'w' },
  { k: 'legcurl', n: 'خلفي رجل (كيرل)', m: 'legs', t: 'w' },
  { k: 'rdl', n: 'ديدليفت روماني', m: 'legs', t: 'w' },
  { k: 'calf', n: 'سمانة', m: 'legs', t: 'w' },
  { k: 'bwsquat', n: 'سكوات بوزن الجسم', m: 'legs', t: 'b' },

  // ===== بطن =====
  { k: 'crunch', n: 'بطن (كرانش)', m: 'abs', t: 'b' },
  { k: 'situp', n: 'بطن كامل (سيت أب)', m: 'abs', t: 'b' },
  { k: 'legraise', n: 'رفع رجل', m: 'abs', t: 'b' },
  { k: 'plank', n: 'بلانك', m: 'abs', t: 't' },
  { k: 'sideplank', n: 'بلانك جانبي', m: 'abs', t: 't' },
  { k: 'russian', n: 'تويست روسي', m: 'abs', t: 'b' },
  { k: 'mountain', n: 'ماونتن كلايمبر', m: 'abs', t: 'b' },
  { k: 'hangleg', n: 'رفع رجل معلق', m: 'abs', t: 'b' },

  // ===== كارديو =====
  { k: 'run', n: 'جري', m: 'cardio', t: 't' },
  { k: 'walk', n: 'مشي', m: 'cardio', t: 't' },
  { k: 'cycle', n: 'عجلة', m: 'cardio', t: 't' },
  { k: 'rope', n: 'نط الحبل', m: 'cardio', t: 't' },
  { k: 'tread', n: 'مشاية', m: 'cardio', t: 't' },
  { k: 'burpee', n: 'بيربي', m: 'cardio', t: 'b' }
];

/* برامج جاهزة */
const PROGRAMS = [
  { k: 'push', n: 'دفع (Push)', e: '💪', d: 'صدر + كتف + ترايسبس',
    ex: ['bench', 'incline', 'ohpdb', 'latraise', 'pushdown', 'skull'] },
  { k: 'pull', n: 'سحب (Pull)', e: '🔙', d: 'ضهر + بايسبس',
    ex: ['deadlift', 'pullup', 'row', 'latpull', 'curl', 'hammer'] },
  { k: 'legs', n: 'رجل (Legs)', e: '🦵', d: 'رجل كاملة + بطن',
    ex: ['squat', 'legpress', 'rdl', 'legcurl', 'calf', 'crunch'] },
  { k: 'upper', n: 'الجزء العلوي', e: '🏋️', d: 'صدر وضهر وكتف وذراع',
    ex: ['bench', 'row', 'ohpdb', 'latpull', 'curl', 'pushdown'] },
  { k: 'full', n: 'الجسم كامل', e: '🔥', d: 'تمرين شامل',
    ex: ['squat', 'bench', 'row', 'ohpdb', 'curl', 'plank'] },
  { k: 'home', n: 'في البيت (بدون أوزان)', e: '🏠', d: 'وزن الجسم بس',
    ex: ['pushup', 'bwsquat', 'situp', 'plank', 'lunge', 'burpee'] },
  { k: 'abs', n: 'بطن مركّز', e: '🔥', d: 'عضلات البطن',
    ex: ['crunch', 'legraise', 'plank', 'russian', 'mountain'] },
  { k: 'cardio', n: 'كارديو', e: '🏃', d: 'حرق وتحمّل',
    ex: ['run', 'rope', 'burpee', 'cycle'] }
];

const exOf = k => EXERCISES.find(x => x.k === k) || { k, n: k, m: 'chest', t: 'w' };
const musOf = k => MUSCLES.find(x => x.k === k) || MUSCLES[0];

/* معادلة إبلي لتقدير أقصى وزن لتكرار واحد (1RM) */
const e1rm = (w, r) => (!w || !r) ? 0 : Math.round(w * (1 + r / 30));

if (typeof module !== 'undefined') module.exports = { MUSCLES, EXERCISES, PROGRAMS, exOf, musOf, e1rm };
