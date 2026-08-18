/* ============================================================
   حياتي — مدير الحياة اليومية | كل البيانات محلية على جهازك
   ============================================================ */
'use strict';

/* ---------- تخزين ---------- */
const KEY = 'hayaty_v1';
const DEF = {
  tasks: [], tx: [], rems: [], habits: [], notes: [],
  salah: {},          // { 'YYYY-MM-DD': { fajr:1|2, dhuhr:.. } }  1=فرادى 2=جماعة
  quran: { page: 0, log: {}, goal: 5 },   // page=آخر صفحة وصلها، log={تاريخ:صفحات}
  azkar: {},          // { 'YYYY-MM-DD': { sabah:{0:3,1:1}, tasbih:33 } }
  sunan: {},          // { 'YYYY-MM-DD': { fajr2:1, witr:1 } }
  health: {},         // { 'YYYY-MM-DD': { water:5, sleep:7, weight:80, mood:3 } }
  meds: [],           // [{id,name,time,days,log:[]}]
  debts: [],          // [{id,who,amt,type:'owe'|'lent',date,due,note,paid}]
  goals: [],          // [{id,name,target,saved,emoji,due}]
  fixed: [],          // [{id,name,amt,day,cat,type,last}]
  pomo: { work: 25, brk: 5, log: {}, total: 0 },
  courses: [],        // [{id,name,src,total,done,unit,note,fin,rate}]
  books: [],          // [{id,name,author,pages,read,status,rate,note}]
  study: {},          // { 'YYYY-MM-DD': minutes }
  studyGoal: 60,
  reviews: {},        // { 'YYYY-MM-DD'(friday): {seen:1, note:''} }
  gym: [],            // [{id,date,name,dur,ex:[{k,sets:[{w,r,t}]}]}]
  live: null,         // الجلسة الجارية
  body: {},           // { 'YYYY-MM-DD': {weight,chest,waist,arm,thigh,hip} }
  restSec: 90,
  cats: { out: [], in: [] },   // فئات مخصصة يضيفها المستخدم
  wallets: [],                 // [{id,name,e,c}] المحفظة الافتراضية بتتعمل أول مرة
  qada: { counts: {}, log: {} },  // counts={fajr:12,..} log={'YYYY-MM-DD':{fajr:2}}
  bk: { last: '', snooze: '' },   // آخر نسخة احتياطية
  set: { name: '', cur: 'ج.م', budget: 0, theme: 'dark', city: 'دمنهور', athan: true }
};
let D = load();

function load() {
  try {
    const r = JSON.parse(localStorage.getItem(KEY));
    if (!r || typeof r !== 'object') return structuredClone(DEF);
    // أي حقل ناقص أو null أو نوعه غلط يرجع لقيمته الافتراضية — يحمي من ملف ناقص أو قديم
    Object.keys(DEF).forEach(k => {
      const d = DEF[k], v = r[k];
      if (v == null) { delete r[k]; return; }
      if (Array.isArray(d) !== Array.isArray(v)) { delete r[k]; return; }
      if (!Array.isArray(d) && typeof d === 'object' && typeof v !== 'object') delete r[k];
      if (typeof d === 'number' && typeof v !== 'number') delete r[k];
    });
    return Object.assign(structuredClone(DEF), r, {
      set: Object.assign({}, DEF.set, r.set || {}),
      quran: Object.assign({}, DEF.quran, r.quran || {}),
      pomo: Object.assign({}, DEF.pomo, r.pomo || {}),
      cats: Object.assign({ out: [], in: [] }, r.cats || {}),
      qada: Object.assign({ counts: {}, log: {} }, r.qada || {}),
      bk: Object.assign({ last: '', snooze: '' }, r.bk || {}),
      studyGoal: r.studyGoal || DEF.studyGoal
    });
  } catch (e) { return structuredClone(DEF); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { toast('مساحة التخزين ممتلئة!'); } }
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- أدوات ---------- */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const iso = d => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
const TODAY = () => iso(new Date());
const TOM = () => { const d = new Date(); d.setDate(d.getDate() + 1); return iso(d); };
const MON = () => TODAY().slice(0, 7);

function money(n) {
  n = Number(n) || 0;
  const s = Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
  return (n < 0 ? '-' : '') + s + ' ' + D.set.cur;
}
function toast(m) {
  const t = $('#toast'); t.textContent = m; t.classList.add('on');
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2200);
}
const AR_D = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const AR_D3 = ['أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'];
const AR_M = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

function dLabel(s) {
  if (!s) return 'بدون تاريخ';
  if (s === TODAY()) return 'اليوم';
  if (s === TOM()) return 'بكرة';
  const y = new Date(); y.setDate(y.getDate() - 1);
  if (s === iso(y)) return 'إمبارح';
  const d = new Date(s + 'T00:00');
  return `${AR_D[d.getDay()]} ${d.getDate()} ${AR_M[d.getMonth()]}`;
}
function tLabel(t) {
  if (!t) return '';
  let [h, m] = t.split(':').map(Number);
  const ap = h < 12 ? 'ص' : 'م'; let hh = h % 12; if (hh === 0) hh = 12;
  return `${hh}:${String(m).padStart(2, '0')} ${ap}`;
}

/* ---------- فئات ---------- */
const CATS = {
  out: [
    { k: 'food', n: 'أكل وشرب', e: '🍔', c: '#ff8b3d' },
    { k: 'trans', n: 'مواصلات', e: '🚗', c: '#4f8cff' },
    { k: 'bills', n: 'فواتير', e: '🧾', c: '#a468ff' },
    { k: 'shop', n: 'تسوق', e: '🛍️', c: '#ff5d9e' },
    { k: 'health', n: 'صحة', e: '💊', c: '#2ecc86' },
    { k: 'edu', n: 'تعليم', e: '📚', c: '#22c8d8' },
    { k: 'home', n: 'بيت', e: '🏠', c: '#ffb020' },
    { k: 'fun', n: 'ترفيه', e: '🎮', c: '#ff5d6c' },
    { k: 'gift', n: 'هدايا وصدقة', e: '🎁', c: '#65d46e' },
    { k: 'other', n: 'أخرى', e: '📦', c: '#8b97a8' }
  ],
  in: [
    { k: 'salary', n: 'مرتب', e: '💼', c: '#2ecc86' },
    { k: 'free', n: 'عمل حر', e: '💻', c: '#4f8cff' },
    { k: 'biz', n: 'تجارة', e: '📈', c: '#a468ff' },
    { k: 'gifti', n: 'هدية', e: '🎁', c: '#ff5d9e' },
    { k: 'otheri', n: 'أخرى', e: '➕', c: '#8b97a8' }
  ]
};
// الفئات = المدمجة + اللي المستخدم عملها
function allCats(t) { return CATS[t].concat(((D.cats || {})[t] || [])); }
const cat = (t, k) => allCats(t).find(c => c.k === k) || CATS[t][CATS[t].length - 1];

/* ---------- المحافظ ---------- */
const DEFWAL = { id: 'cash', name: 'كاش', e: '💵', c: '#2ecc86' };
function wallets() { const w = (D.wallets || []); return w.length ? w : [DEFWAL]; }
function walOf(id) { return wallets().find(w => w.id === id) || wallets()[0]; }
// رصيد محفظة = الداخل - الخارج (الحركات القديمة من غير محفظة بتتحسب على الأولى)
function walBal(id) {
  const first = wallets()[0].id;
  return D.tx.reduce((s, t) => {
    const w = t.wal || first;
    if (w !== id) return s;
    return s + (t.type === 'in' ? (+t.amt || 0) : -(+t.amt || 0));
  }, 0);
}

const PRI = { high: { n: 'مهم جدًا', c: 't-h' }, mid: { n: 'متوسط', c: 't-m' }, low: { n: 'عادي', c: 't-l' } };
const NCOL = ['#4f8cff', '#2ecc86', '#ffb020', '#ff5d9e', '#a468ff', '#22c8d8'];

/* ============ حسابات ============ */
function calcMoney() {
  let tin = 0, tout = 0, min = 0, mout = 0;
  const m = MON();
  D.tx.forEach(t => {
    const a = Number(t.amt) || 0;
    if (t.type === 'in') { tin += a; if (t.date.startsWith(m)) min += a; }
    else { tout += a; if (t.date.startsWith(m)) mout += a; }
  });
  return { tin, tout, net: tin - tout, min, mout, mnet: min - mout };
}
const todayTasks = () => D.tasks.filter(t => t.date === TODAY());
const lateTasks = () => D.tasks.filter(t => !t.done && t.date && t.date < TODAY());

/* ============ تنقّل ============ */
let PAGE = 'home';
function go(p) {
  PAGE = p;
  $$('.page').forEach(x => x.classList.toggle('on', x.id === 'p-' + p));
  $$('nav button').forEach(b => b.classList.toggle('on', b.dataset.p === p || (p === 'reader' && b.dataset.p === 'salah') || (['rem','note','learn','review','gym','exdet','cal'].includes(p) && b.dataset.p === 'more')));
  if (p !== 'reader') document.body.classList.remove('reading');
  const T = { home: ['حياتي', ''], task: ['مهامي', 'نظّم يومك خطوة بخطوة'], money: ['فلوسي', 'كل جنيه له مكان'], salah: ['صلاتي', 'حافظ على صلاتك ووردك'], rem: ['منبهاتي', 'مواعيدك وعاداتك'], note: ['ملاحظاتي', 'أفكارك في مكان واحد'],
    health: ['صحتي', 'جسمك أمانة'], more: ['المزيد', 'كل أقسام التطبيق'], reader: ['', ''],
    learn: ['تعلّمي', 'كورساتك وكتبك وساعات مذاكرتك'], review: ['المراجعة الأسبوعية', 'ملخص أسبوعك'],
    gym: ['الجيم', 'سجّل تمرينك وتابع تطورك'], exdet: ['', ''],
    search: ['بحث', 'دوّر في كل حاجة'], cal: ['التقويم', 'شهرك كله في نظرة'] };
  if (!T[p]) return;
  $('#hdT').textContent = T[p][0];
  if (p === 'home') headerHome(); else $('#hdS').textContent = T[p][1];
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
}
function headerHome() {
  const d = new Date(), h = d.getHours();
  const g = h < 5 ? 'ليلة هادية' : h < 12 ? 'صباح الخير' : h < 17 ? 'نهارك سعيد' : h < 21 ? 'مساء الخير' : 'مساء الخير';
  const nm = D.set.name ? '، ' + D.set.name : '';
  $('#hdT').textContent = g + nm + ' 👋';
  $('#hdS').textContent = `${AR_D[d.getDay()]} ${d.getDate()} ${AR_M[d.getMonth()]} ${d.getFullYear()}`;
}

/* ============ رسم ============ */
function render() {
  if (PAGE === 'home') rHome();
  if (PAGE === 'task') rTasks();
  if (PAGE === 'money') rMoney();
  if (PAGE === 'salah') rSalah();
  if (PAGE === 'health') rHealth();
  if (PAGE === 'more') rMore();
  if (PAGE === 'learn') rLearn();
  if (PAGE === 'review') rReview();
  if (PAGE === 'gym') rGym();
  if (PAGE === 'exdet') rExDet();
  if (PAGE === 'reader') rReader();
  if (PAGE === 'rem') rRem();
  if (PAGE === 'note') rNotes();
  if (PAGE === 'search') rSearch();
  if (PAGE === 'cal') rCal();
}
const EMPTY = (e, b, s) => `<div class="empty"><span class="e">${e}</span><b>${b}</b>${s || ''}</div>`;

/* ---- الرئيسية ---- */
function rHome() {
  headerHome();
  const bkEl = $('#homeBk'); if (bkEl) bkEl.innerHTML = backupWarnHTML();
  const M = calcMoney();
  $('#hBal').textContent = money(M.mnet);
  $('#hBal').style.color = M.mnet < 0 ? '#ffc9cd' : '#fff';
  $('#hSub').textContent = `الرصيد الكلي: ${money(M.net)}`;
  $('#hIn').textContent = money(M.min);
  $('#hOut').textContent = money(M.mout);

  const tt = todayTasks(), td = tt.filter(t => t.done).length;
  const hh = D.habits, hd = hh.filter(h => (h.log || []).includes(TODAY())).length;
  $('#sTask').textContent = `${td}/${tt.length}`;
  $('#sHab').textContent = `${hd}/${hh.length}`;
  $('#sRem').textContent = D.rems.filter(r => r.on !== false).length;

  const pd = dayCount();
  const tot = tt.length + hh.length + 5, don = td + hd + pd;
  const pc = tot ? Math.round(don / tot * 100) : 0;
  $('#pcT').textContent = pc + '%';
  $('#pbT').style.width = pc + '%';
  $('#pcMsg').textContent = tot === 5 && don === 0 ? 'ابدأ يومك بالصلاة 🕌'
    : pc === 100 ? '🎉 خلّصت كل حاجة! يوم عظيم' : pc >= 60 ? '💪 شغل ممتاز، كمّل!' : pc > 0 ? '👍 بداية كويسة' : 'ابدأ بأول خطوة 🚀';

  // القادم اليوم
  const now = new Date().getHours() * 60 + new Date().getMinutes();
  const dw = new Date().getDay();
  let up = [];
  D.rems.filter(r => r.on !== false).forEach(r => {
    const act = r.rep === 'daily' || (r.rep === 'days' && (r.days || []).includes(dw)) || (r.rep === 'once' && r.date === TODAY());
    if (!act) return;
    const [h, m] = r.time.split(':').map(Number);
    up.push({ t: h * 60 + m, e: '⏰', n: r.title, s: tLabel(r.time), c: '#a468ff', past: h * 60 + m < now });
  });
  tt.filter(t => t.time && !t.done).forEach(t => {
    const [h, m] = t.time.split(':').map(Number);
    up.push({ t: h * 60 + m, e: '✅', n: t.title, s: tLabel(t.time), c: '#4f8cff', past: h * 60 + m < now });
  });
  up.sort((a, b) => (a.past - b.past) || (a.t - b.t));
  $('#upNext').innerHTML = up.length ? up.slice(0, 4).map(u => `
    <div class="item" style="${u.past ? 'opacity:.5' : ''}">
      <div class="avat" style="background:${u.c}22;color:${u.c}">${u.e}</div>
      <div style="flex:1;min-width:0"><div class="tt">${esc(u.n)}</div><div class="st">${u.s}${u.past ? ' · فات' : ''}</div></div>
    </div>`).join('') : EMPTY('🌤️', 'مفيش مواعيد النهاردة');

  const tsk = tt.filter(t => !t.done).concat(lateTasks()).slice(0, 4);
  $('#topTasks').innerHTML = tsk.length ? tsk.map(taskHTML).join('') : EMPTY('☑️', 'مفيش مهام مفتوحة', '<span class="muted">اضغط + لإضافة مهمة</span>');

  rHomeSalah(); rHomeDaily(); rHomeReview();

  const rt = [...D.tx].sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id)).slice(0, 4);
  $('#recTx').innerHTML = rt.length ? rt.map(txHTML).join('') : EMPTY('💳', 'مفيش حركات مالية', '<span class="muted">سجّل أول مصروف أو دخل</span>');
}

/* ---- المهام ---- */
function taskHTML(t) {
  const p = PRI[t.pri] || PRI.mid;
  const late = !t.done && t.date && t.date < TODAY();
  return `<div class="item ${t.done ? 'done' : ''}" data-tid="${t.id}">
    <div class="chk ${t.done ? 'on' : ''}" data-act="tgT" data-id="${t.id}">✔</div>
    <div style="flex:1;min-width:0">
      <div class="tt">${esc(t.title)}</div>
      <div class="st">
        <span class="tag ${p.c}">${p.n}</span>
        <span style="${late ? 'color:var(--bad);font-weight:700' : ''}">${late ? '⚠ ' : '📅 '}${dLabel(t.date)}</span>
        ${t.time ? '<span>🕐 ' + tLabel(t.time) + '</span>' : ''}
      </div>
      ${t.note ? `<div class="muted" style="margin-top:5px">${esc(t.note)}</div>` : ''}
    </div>
    <button class="x" data-act="delT" data-id="${t.id}">✕</button>
  </div>`;
}
let TKF = 'today';
function rTasks() {
  $('#tkA').textContent = D.tasks.filter(t => !t.done).length;
  $('#tkD').textContent = D.tasks.filter(t => t.done).length;
  $('#tkL').textContent = lateTasks().length;

  const t7 = new Date(); t7.setDate(t7.getDate() + 7); const w = iso(t7);
  let L = D.tasks.filter(t => {
    if (TKF === 'today') return t.date === TODAY();
    if (TKF === 'tom') return t.date === TOM();
    if (TKF === 'week') return t.date >= TODAY() && t.date <= w;
    if (TKF === 'late') return !t.done && t.date && t.date < TODAY();
    if (TKF === 'done') return t.done;
    return true;
  });
  const ord = { high: 0, mid: 1, low: 2 };
  L.sort((a, b) => (a.done - b.done) || (a.date || 'z').localeCompare(b.date || 'z') || (ord[a.pri] - ord[b.pri]) || (a.time || 'z').localeCompare(b.time || 'z'));
  const msg = { today: 'مفيش مهام النهاردة', tom: 'بكرة فاضي', week: 'الأسبوع فاضي', late: 'مفيش مهام متأخرة 🎉', done: 'لسه مخلّصتش حاجة', all: 'مفيش مهام' };
  $('#tkList').innerHTML = L.length ? L.map(taskHTML).join('') : EMPTY('📋', msg[TKF], '<span class="muted">اضغط + للإضافة</span>');
}

/* ---- الفلوس ---- */
function txHTML(t) {
  const c = cat(t.type, t.cat), inc = t.type === 'in';
  return `<div class="item">
    <div class="avat" style="background:${c.c}22;color:${c.c}">${c.e}</div>
    <div style="flex:1;min-width:0">
      <div class="tt">${esc(t.title || c.n)}</div>
      <div class="st"><span>${c.n}</span><span>· ${dLabel(t.date)}</span></div>
    </div>
    <div class="amt" style="color:${inc ? 'var(--ok)' : 'var(--bad)'}">${inc ? '+' : '−'}${(Number(t.amt) || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}</div>
    <button class="x" data-act="delX" data-id="${t.id}">✕</button>
  </div>`;
}
let MF = 'all';
function rMoney() {
  if (MNTAB === 'debts') return rDebts();
  if (MNTAB === 'goals') return rGoals();
  if (MNTAB === 'fixed') return rFixed();
  if (MNTAB === 'rep') return rReport();
  if (MNTAB === 'wal') return rWallets();
  const M = calcMoney();
  $('#mIn').textContent = money(M.tin);
  $('#mOut').textContent = money(M.tout);
  $('#mNet').textContent = money(M.net);
  $('#mNet').style.color = M.net < 0 ? 'var(--bad)' : 'var(--ok)';
  const dd = new Date().getDate();
  $('#mAvg').textContent = money(M.mout / dd);

  // ميزانية
  const b = Number(D.set.budget) || 0;
  if (b > 0) {
    const p = Math.min(100, M.mout / b * 100);
    const col = p >= 100 ? 'var(--bad)' : p >= 75 ? 'var(--warn)' : 'var(--ok)';
    $('#budBar').style.width = p + '%'; $('#budBar').style.background = col;
    $('#budTxt').innerHTML = `صرفت <b style="color:${col}">${money(M.mout)}</b> من ${money(b)}`;
    const left = b - M.mout;
    $('#budLeft').innerHTML = left >= 0 ? `باقي <b style="color:var(--ok)">${money(left)}</b>` : `<b style="color:var(--bad)">تعدّيت ${money(-left)}</b>`;
  } else {
    $('#budBar').style.width = '0'; $('#budTxt').textContent = 'لم تحدد ميزانية شهرية'; $('#budLeft').textContent = '';
  }

  // شارت 7 أيام
  const days = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(iso(d)); }
  const vals = days.map(d => D.tx.filter(t => t.type === 'out' && t.date === d).reduce((s, t) => s + (+t.amt || 0), 0));
  const mx = Math.max(...vals, 1);
  $('#chart7').innerHTML = days.map((d, i) => {
    const dt = new Date(d + 'T00:00');
    return `<div title="${money(vals[i])}">
      <div class="lb" style="font-size:9px;direction:ltr">${vals[i] ? Math.round(vals[i]) : ''}</div>
      <div class="b" style="height:${Math.max(3, vals[i] / mx * 78)}%;${d === TODAY() ? '' : 'opacity:.62'}"></div>
      <div class="lb">${AR_D3[dt.getDay()]}</div></div>`;
  }).join('');

  // فئات
  const m = MON(), o = D.tx.filter(t => t.type === 'out' && t.date.startsWith(m));
  const tot = o.reduce((s, t) => s + (+t.amt || 0), 0);
  const g = {}; o.forEach(t => g[t.cat] = (g[t.cat] || 0) + (+t.amt || 0));
  const arr = Object.entries(g).sort((a, b) => b[1] - a[1]);
  $('#catBox').innerHTML = arr.length ? arr.map(([k, v]) => {
    const c = cat('out', k), p = tot ? v / tot * 100 : 0;
    return `<div class="cbar"><div class="r1"><span>${c.e} ${c.n}</span><span class="sp"></span><b style="direction:ltr">${money(v)}</b><span class="muted" style="margin-right:8px">${p.toFixed(0)}%</span></div>
      <div class="t"><i style="width:${p}%;background:${c.c}"></i></div></div>`;
  }).join('') : EMPTY('📊', 'مفيش مصروفات الشهر ده');

  let L = D.tx.slice();
  if (MF === 'out') L = L.filter(t => t.type === 'out');
  if (MF === 'in') L = L.filter(t => t.type === 'in');
  if (MF === 'mon') L = L.filter(t => t.date.startsWith(MON()));
  L.sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id));
  $('#txList').innerHTML = L.length ? L.map(txHTML).join('') : EMPTY('🧾', 'مفيش حركات', '<span class="muted">اضغط + لتسجيل حركة</span>');
}

/* ---- المنبهات والعادات ---- */
function rRem() {
  const perm = ('Notification' in window) ? Notification.permission : 'denied';
  $('#notifCard').style.display = (perm === 'granted' || perm === 'denied') ? 'none' : 'block';

  const dw = new Date().getDay();
  const S = [...D.rems].sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  $('#remList').innerHTML = S.length ? S.map(r => {
    const on = r.on !== false;
    const rp = r.rep === 'daily' ? 'كل يوم' : r.rep === 'days' ? (r.days || []).map(d => AR_D3[d]).join('، ') : dLabel(r.date);
    return `<div class="item" style="${on ? '' : 'opacity:.5'}">
      <div class="avat" style="background:#a468ff22;color:#a468ff">⏰</div>
      <div style="flex:1;min-width:0">
        <div class="tt">${esc(r.title)}</div>
        <div class="st"><b style="color:var(--acc);direction:ltr">${tLabel(r.time)}</b><span>· ${rp}</span></div>
      </div>
      <div class="sw ${on ? 'on' : ''}" data-act="tgR" data-id="${r.id}"></div>
      <button class="x" data-act="delR" data-id="${r.id}">✕</button>
    </div>`;
  }).join('') : EMPTY('⏰', 'مفيش منبهات', '<span class="muted">اضغط + لإضافة منبه</span>');

  const last7 = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); last7.push(iso(d)); }
  $('#habList').innerHTML = D.habits.length ? D.habits.map(h => {
    const log = h.log || [], on = log.includes(TODAY());
    let st = 0; for (let i = 0; ; i++) { const d = new Date(); d.setDate(d.getDate() - i); const s = iso(d); if (log.includes(s)) st++; else if (i > 0) break; else if (i === 0) continue; }
    return `<div class="card" style="margin-bottom:9px">
      <div class="row">
        <div class="chk ${on ? 'on' : ''}" data-act="tgH" data-id="${h.id}">✔</div>
        <div style="flex:1;min-width:0">
          <div class="tt" style="font-size:14.5px;font-weight:650">${esc(h.emoji || '🔥')} ${esc(h.title)}</div>
          <div class="st" style="font-size:11.5px;color:var(--dim);margin-top:3px">🔥 ${st} يوم متتالي · ${log.length} مرة إجمالًا</div>
        </div>
        <button class="x" data-act="delH" data-id="${h.id}">✕</button>
      </div>
      <div class="hgrid">${last7.map(d => {
        const dt = new Date(d + 'T00:00');
        return `<span class="${log.includes(d) ? 'on' : ''} ${d === TODAY() ? 'tod' : ''}">${AR_D3[dt.getDay()]}</span>`;
      }).join('')}</div>
    </div>`;
  }).join('') : EMPTY('🔥', 'مفيش عادات', '<span class="muted">ابدأ عادة جديدة من زر +</span>');
}

/* ---- ملاحظات ---- */
function rNotes() {
  const q = ($('#nSearch').value || '').trim().toLowerCase();
  let L = D.notes.slice().sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.id.localeCompare(a.id));
  if (q) L = L.filter(n => (n.title + ' ' + n.body).toLowerCase().includes(q));
  $('#noteList').innerHTML = L.length ? L.map(n => `
    <div class="note" style="background:${n.color}14;border-color:${n.color}44">
      <div class="row" style="align-items:flex-start">
        <div style="flex:1;min-width:0">
          <div class="nt">${n.pin ? '📌 ' : ''}${esc(n.title || 'بدون عنوان')}</div>
          <div class="nb">${esc(n.body)}</div>
          <div class="muted" style="margin-top:7px;font-size:11px">${dLabel(n.date)}</div>
        </div>
        <button class="x" data-act="pinN" data-id="${n.id}">${n.pin ? '📌' : '📍'}</button>
        <button class="x" data-act="delN" data-id="${n.id}">✕</button>
      </div>
    </div>`).join('') : EMPTY('📝', q ? 'مفيش نتائج' : 'مفيش ملاحظات', q ? '' : '<span class="muted">اضغط + لكتابة ملاحظة</span>');
}

/* ============ Sheet ============ */
function openSheet(html) { $('#shBody').innerHTML = html; $('#ov').classList.add('on'); $('#sheet').classList.add('on'); }
function closeSheet() { $('#ov').classList.remove('on'); $('#sheet').classList.remove('on'); }
$('#ov').onclick = closeSheet;

/* --- اختيار النوع --- */
function sheetAdd() {
  const all = [
    ['task', '✅', 'مهمة', '#4f8cff'], ['tx', '💰', 'مصروف / دخل', '#2ecc86'],
    ['rem', '⏰', 'منبه', '#a468ff'], ['hab', '🔥', 'عادة يومية', '#ffb020'],
    ['note', '📝', 'ملاحظة', '#22c8d8'], ['debt', '🤝', 'دين أو سلفة', '#ff5d6c'],
    ['goal', '🎯', 'هدف ادخار', '#2ecc86'], ['fixed', '🔁', 'مصروف ثابت', '#ffb020'],
    ['med', '💊', 'دواء', '#4f8cff'], ['course', '🎓', 'كورس', '#4f8cff'], ['book', '📚', 'كتاب', '#ff8b3d'],
    ['gym', '🏋️', 'تمرين جيم', '#22c8d8']
  ];
  const pri = { money: ['tx', 'debt', 'goal', 'fixed'], health: ['med', 'hab', 'task'], salah: ['hab', 'task', 'rem'],
    note: ['note', 'task'], task: ['task', 'rem'], learn: ['course', 'book', 'task'], gym: ['gym', 'task'] }[PAGE];
  const L = pri ? all.slice().sort((a, b) => (pri.indexOf(b[0]) > -1 ? 1 : 0) - (pri.indexOf(a[0]) > -1 ? 1 : 0)) : all;
  openSheet(`<div class="sh-t">تحب تضيف إيه؟</div>
  <div class="grid2" style="gap:9px">
    ${L.map(([k, e, n, c]) => `<button class="card" data-new="${k}" style="text-align:center;padding:17px 10px">
        <div style="font-size:25px">${e}</div><div style="font-size:13px;font-weight:750;margin-top:7px;color:${c}">${n}</div></button>`).join('')}
  </div>`);
}

/* --- مهمة --- */
function sheetTask() {
  openSheet(`<div class="sh-t">✅ مهمة جديدة</div>
    <label>اسم المهمة</label><input id="f_t" placeholder="مثال: أذاكر ساعتين">
    <label>الأولوية</label>
    <div class="seg" id="f_p">${Object.entries(PRI).map(([k, v], i) => `<button data-v="${k}" class="${k === 'mid' ? 'on' : ''}">${v.n}</button>`).join('')}</div>
    <div class="grid2"><div><label>التاريخ</label><input type="date" id="f_d" value="${TODAY()}"></div>
    <div><label>الوقت (اختياري)</label><input type="time" id="f_tm"></div></div>
    <label>ملاحظة (اختياري)</label><textarea id="f_n" style="min-height:60px"></textarea>
    <button class="btn" id="f_ok">حفظ المهمة</button>`);
  seg('#f_p');
  $('#f_ok').onclick = () => {
    const t = $('#f_t').value.trim(); if (!t) return toast('اكتب اسم المهمة');
    D.tasks.push({ id: uid(), title: t, pri: segv('#f_p'), date: $('#f_d').value, time: $('#f_tm').value, note: $('#f_n').value.trim(), done: false });
    save(); closeSheet(); render(); toast('اتضافت المهمة ✅');
  };
  setTimeout(() => $('#f_t').focus(), 300);
}

/* --- معاملة --- */
function sheetTx() {
  openSheet(`<div class="sh-t">💰 حركة مالية</div>
    <div class="seg" id="f_ty"><button data-v="out" class="on">⬆️ مصروف</button><button data-v="in">⬇️ دخل</button></div>
    <label>المبلغ (${D.set.cur})</label>
    <input type="number" inputmode="decimal" id="f_a" placeholder="0" style="font-size:24px;font-weight:800;text-align:center;direction:ltr">
    <label>الفئة <span style="float:left"><button id="f_cat" style="background:none;border:0;color:var(--acc);font-family:inherit;font-size:11.5px;font-weight:700">🏷️ فئاتي</button></span></label>
    <div class="chips" id="f_c"></div>
    ${wallets().length > 1 ? `<label>المحفظة</label><div class="chips" id="f_w">${wallets().map((w, i) =>
      `<button class="chip ${i === 0 ? 'on' : ''}" data-v="${w.id}">${w.e} ${esc(w.name)}</button>`).join('')}</div>` : ''}
    <label>البيان (اختياري)</label><input id="f_ti" placeholder="مثال: غدا من برّه">
    <label>التاريخ</label><input type="date" id="f_d" value="${TODAY()}">
    <button class="btn" id="f_ok">حفظ الحركة</button>`);
  const fill = ty => {
    $('#f_c').innerHTML = allCats(ty).map((c, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-v="${c.k}">${c.e} ${c.n}</button>`).join('');
    $$('#f_c .chip').forEach(b => b.onclick = () => { $$('#f_c .chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); });
  };
  if ($('#f_w')) $('#f_w').onclick = e => { const b = e.target.closest('.chip'); if (!b) return;
    $$('#f_w .chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); };
  $('#f_cat').onclick = () => sheetCats();
  fill('out');
  seg('#f_ty', v => fill(v));
  $('#f_ok').onclick = () => {
    const a = parseFloat($('#f_a').value); if (!a || a <= 0) return toast('اكتب مبلغ صحيح');
    const c = $('#f_c .chip.on'); const ty = segv('#f_ty');
    const wsel = $('#f_w .chip.on');
    D.tx.push({ id: uid(), type: ty, amt: a, cat: c ? c.dataset.v : CATS[ty][0].k, title: $('#f_ti').value.trim(), date: $('#f_d').value,
      wal: wsel ? wsel.dataset.v : wallets()[0].id });
    save(); closeSheet(); render(); toast(ty === 'in' ? 'اتسجّل الدخل ⬇️' : 'اتسجّل المصروف ⬆️');
  };
  setTimeout(() => $('#f_a').focus(), 300);
}

/* --- منبه --- */
function sheetRem() {
  openSheet(`<div class="sh-t">⏰ منبه جديد</div>
    <label>اسم المنبه</label><input id="f_t" placeholder="مثال: شرب دوا / اجتماع">
    <label>الوقت</label><input type="time" id="f_tm" value="08:00" style="font-size:20px;font-weight:800;text-align:center">
    <label>التكرار</label>
    <div class="seg" id="f_r"><button data-v="daily" class="on">كل يوم</button><button data-v="days">أيام محددة</button><button data-v="once">مرة واحدة</button></div>
    <div id="f_dw" style="display:none"><label>اختر الأيام</label>
      <div class="days" id="f_days">${AR_D3.map((d, i) => `<button data-v="${i}">${d}</button>`).join('')}</div></div>
    <div id="f_dd" style="display:none"><label>التاريخ</label><input type="date" id="f_d" value="${TODAY()}"></div>
    <button class="btn" id="f_ok">حفظ المنبه</button>`);
  seg('#f_r', v => { $('#f_dw').style.display = v === 'days' ? 'block' : 'none'; $('#f_dd').style.display = v === 'once' ? 'block' : 'none'; });
  $$('#f_days button').forEach(b => b.onclick = () => b.classList.toggle('on'));
  $('#f_ok').onclick = () => {
    const t = $('#f_t').value.trim(); if (!t) return toast('اكتب اسم المنبه');
    const rep = segv('#f_r');
    const days = $$('#f_days button.on').map(b => +b.dataset.v);
    if (rep === 'days' && !days.length) return toast('اختر يوم على الأقل');
    D.rems.push({ id: uid(), title: t, time: $('#f_tm').value, rep, days, date: rep === 'once' ? $('#f_d').value : '', on: true, fired: '' });
    save(); closeSheet(); render(); toast('اتضاف المنبه ⏰');
    if ('Notification' in window && Notification.permission === 'default') askNotif();
  };
  setTimeout(() => $('#f_t').focus(), 300);
}

/* --- عادة --- */
function sheetHab() {
  const EM = ['🔥', '💧', '🏃', '📖', '🕌', '🏋️', '🧘', '💤', '🥗', '💊', '✍️', '🚭'];
  openSheet(`<div class="sh-t">🔥 عادة يومية</div>
    <label>اسم العادة</label><input id="f_t" placeholder="مثال: قراءة 10 صفحات">
    <label>أيقونة</label><div class="chips" id="f_e">${EM.map((e, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-v="${e}" style="font-size:19px;padding:8px 13px">${e}</button>`).join('')}</div>
    <button class="btn" id="f_ok">ابدأ العادة</button>`);
  $$('#f_e .chip').forEach(b => b.onclick = () => { $$('#f_e .chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); });
  $('#f_ok').onclick = () => {
    const t = $('#f_t').value.trim(); if (!t) return toast('اكتب اسم العادة');
    D.habits.push({ id: uid(), title: t, emoji: ($('#f_e .chip.on') || {}).dataset?.v || '🔥', log: [] });
    save(); closeSheet(); render(); toast('يلا نبدأ! 🔥');
  };
  setTimeout(() => $('#f_t').focus(), 300);
}

/* --- ملاحظة --- */
function sheetNote() {
  openSheet(`<div class="sh-t">📝 ملاحظة جديدة</div>
    <label>العنوان</label><input id="f_t" placeholder="عنوان الملاحظة">
    <label>المحتوى</label><textarea id="f_b" style="min-height:130px" placeholder="اكتب هنا..."></textarea>
    <label>اللون</label><div class="chips" id="f_c">${NCOL.map((c, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-v="${c}" style="background:${c}22;border-color:${c};width:46px;height:38px"></button>`).join('')}</div>
    <button class="btn" id="f_ok">حفظ الملاحظة</button>`);
  $$('#f_c .chip').forEach(b => b.onclick = () => { $$('#f_c .chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); });
  $('#f_ok').onclick = () => {
    const t = $('#f_t').value.trim(), b = $('#f_b').value.trim();
    if (!t && !b) return toast('اكتب حاجة الأول');
    D.notes.push({ id: uid(), title: t, body: b, color: ($('#f_c .chip.on') || {}).dataset?.v || NCOL[0], date: TODAY(), pin: false });
    save(); closeSheet(); render(); toast('اتحفظت 📝');
  };
  setTimeout(() => $('#f_t').focus(), 300);
}

/* --- ميزانية --- */
function sheetBudget() {
  openSheet(`<div class="sh-t">🎯 ميزانية الشهر</div>
    <label>الحد الأقصى للمصروف (${D.set.cur})</label>
    <input type="number" inputmode="decimal" id="f_b" value="${D.set.budget || ''}" placeholder="0" style="font-size:24px;font-weight:800;text-align:center;direction:ltr">
    <div class="muted" style="margin-top:9px">هننبهك لما توصل 75% و 100% من الميزانية.</div>
    <button class="btn" id="f_ok">حفظ</button>
    <button class="btn g" id="f_z">إلغاء الميزانية</button>`);
  $('#f_ok').onclick = () => { D.set.budget = parseFloat($('#f_b').value) || 0; save(); closeSheet(); render(); toast('اتحفظت الميزانية 🎯'); };
  $('#f_z').onclick = () => { D.set.budget = 0; save(); closeSheet(); render(); toast('اتلغت الميزانية'); };
}

/* --- الإعدادات --- */
function sheetSet() {
  const M = calcMoney();
  openSheet(`<div class="sh-t">⚙️ الإعدادات</div>
    <label>اسمك</label><input id="s_n" value="${esc(D.set.name)}" placeholder="اكتب اسمك">
    <label>العملة</label><input id="s_c" value="${esc(D.set.cur)}" placeholder="ج.م">
    <label>مدينة مواقيت الصلاة</label>
    <select id="s_city">${CITIES.map(c => `<option ${c.n === D.set.city ? 'selected' : ''}>${c.n}</option>`).join('')}</select>
    <button class="btn" id="s_ok">حفظ</button>

    <div class="sec" style="margin-top:22px">🏷️ الفئات والمحافظ</div>
    <div class="grid2" style="gap:9px">
      <button class="btn g" id="s_cats" style="margin:0">🏷️ فئاتي</button>
      <button class="btn g" id="s_wal" style="margin:0">👛 محافظي</button>
    </div>

    <div class="sec" style="margin-top:22px">💾 النسخ الاحتياطي</div>
    <div class="card">
      <div class="row" style="gap:9px;margin-bottom:11px">
        <span style="font-size:17px">${(D.bk || {}).last ? (DAYSAGO(D.bk.last) >= 7 ? '⚠️' : '✅') : '⚠️'}</span>
        <div style="flex:1"><div style="font-size:12.5px;font-weight:700">${(D.bk || {}).last
          ? (DAYSAGO(D.bk.last) === 0 ? 'أخدت نسخة النهاردة' : 'آخر نسخة من ' + DAYSAGO(D.bk.last) + ' يوم')
          : 'لسه ما أخدتش نسخة خالص'}</div>
          <div class="muted" style="font-size:11px;margin-top:2px">بياناتك على جهازك بس — صدّرها كل أسبوع عشان متضيعش</div></div>
      </div>
      <div class="grid2" style="gap:9px">
        <button class="btn" id="s_ex" style="margin:0;background:var(--ok)">⬇️ تصدير</button>
        <button class="btn g" id="s_im" style="margin:0">⬆️ استيراد</button>
      </div>
      <input type="file" id="s_f" accept=".json" style="display:none">
      <div class="muted" style="font-size:10.5px;text-align:center;margin-top:10px">التطبيق هيفكّرك لوحده كل 7 أيام</div>
    </div>

    <div class="sec">📈 إحصائياتك</div>
    <div class="card">
      ${[['المهام', D.tasks.length], ['المكتملة', D.tasks.filter(t => t.done).length], ['الحركات المالية', D.tx.length], ['المنبهات', D.rems.length], ['العادات', D.habits.length], ['الملاحظات', D.notes.length], ['صافي الرصيد', money(M.net)],
      ['صلوات النهاردة', dayCount() + '/5'], ['أيام كاملة متتالية', salahStreak()], ['صفحة القرآن', (D.quran.page || 0) + '/604'],
      ['نوافل النهاردة', Object.keys(snDay()).length + '/8'], ['ديون مفتوحة', D.debts.filter(x => !x.paid).length],
      ['أهداف ادخار', D.goals.length], ['جلسات تركيز', D.pomo.total || 0], ['كورسات', D.courses.length], ['كتب', D.books.length],
      ['ساعات مذاكرة', (Object.values(D.study).reduce((a, b) => a + b, 0) / 60).toFixed(1)],
      ['تمارين الجيم', D.gym.length], ['أرقام قياسية', Object.keys(allPRs()).length],
      ['صلوات قضيتها', qadaDoneAll()], ['فئات مخصصة', ((D.cats || {}).out || []).length + ((D.cats || {}).in || []).length]]
      .map(([k, v]) => `<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span class="muted">${k}</span><span class="sp"></span><b style="direction:ltr">${v}</b></div>`).join('')}
    </div>
    <button class="btn r" id="s_del" style="margin-top:20px">🗑️ مسح كل البيانات</button>
    <div class="muted" style="text-align:center;margin-top:16px;font-size:11px">حياتي · إصدار 1.0 · يعمل بدون إنترنت</div>`);

  $('#s_ok').onclick = () => {
    D.set.name = $('#s_n').value.trim();
    D.set.cur = $('#s_c').value.trim() || 'ج.م';
    D.set.city = $('#s_city').value;
    save(); closeSheet(); render(); toast('اتحفظت الإعدادات ✅');
  };
  $('#s_ex').onclick = () => { doBackup(); closeSheet(); };
  $('#s_cats').onclick = () => sheetCats();
  $('#s_wal').onclick = () => { closeSheet(); MNTAB = 'wal'; syncTabs('money', 'wal'); go('money'); };
  $('#s_im').onclick = () => $('#s_f').click();
  $('#s_f').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const j = JSON.parse(r.result);
        if (!j.tasks && !j.tx) throw 0;
        D = Object.assign(structuredClone(DEF), j, { set: Object.assign({}, DEF.set, j.set || {}),
          quran: Object.assign({}, DEF.quran, j.quran || {}), pomo: Object.assign({}, DEF.pomo, j.pomo || {}),
          cats: Object.assign({ out: [], in: [] }, j.cats || {}),
          qada: Object.assign({ counts: {}, log: {} }, j.qada || {}),
          bk: Object.assign({ last: '', snooze: '' }, j.bk || {}),
          studyGoal: j.studyGoal || DEF.studyGoal });
        save(); closeSheet(); applyTheme(); render(); toast('اترجعت البيانات ✅');
      } catch (x) { toast('الملف مش صالح ❌'); }
    };
    r.readAsText(f);
  };
  $('#s_del').onclick = () => {
    if (confirm('متأكد؟ هيتمسح كل شيء نهائيًا ولا يمكن التراجع.')) {
      if (confirm('تأكيد أخير — امسح كل البيانات؟')) {
        localStorage.removeItem(KEY); D = structuredClone(DEF); save(); closeSheet(); applyTheme(); render(); toast('اتمسح كل شيء');
      }
    }
  };
}

/* --- helpers segment --- */
function seg(sel, cb) {
  $$(sel + ' button').forEach(b => b.onclick = () => {
    $$(sel + ' button').forEach(x => x.classList.remove('on'));
    b.classList.add('on'); if (cb) cb(b.dataset.v);
  });
}
const segv = sel => ($(sel + ' button.on') || {}).dataset?.v;

/* ============ أحداث ============ */
document.addEventListener('click', e => {
  const nb = e.target.closest('nav button'); if (nb) return go(nb.dataset.p);
  const nw = e.target.closest('[data-new]'); if (nw) {
    closeSheet();
    setTimeout(() => ({ task: sheetTask, tx: sheetTx, rem: sheetRem, hab: sheetHab, note: sheetNote,
      debt: sheetDebt, goal: sheetGoal, fixed: sheetFixed, med: sheetMed,
      course: sheetCourse, book: sheetBook, gym: startWorkout })[nw.dataset.new](), 230);
    return;
  }
  const tb = e.target.closest('#tkTabs .tab'); if (tb) { $$('#tkTabs .tab').forEach(x => x.classList.remove('on')); tb.classList.add('on'); TKF = tb.dataset.f; return rTasks(); }
  const mb = e.target.closest('#mTabs .tab'); if (mb) { $$('#mTabs .tab').forEach(x => x.classList.remove('on')); mb.classList.add('on'); MF = mb.dataset.f; return rMoney(); }

  const a = e.target.closest('[data-act]'); if (!a) return;
  const id = a.dataset.id;
  switch (a.dataset.act) {
    case 'tgT': {
      const t = D.tasks.find(x => x.id === id); if (!t) break;
      t.done = !t.done; save(); render(); if (t.done) toast('برافو! ✅');
      break;
    }
    case 'delT': if (confirm('حذف المهمة؟')) { D.tasks = D.tasks.filter(x => x.id !== id); save(); render(); toast('اتحذفت'); } break;
    case 'delX': if (confirm('حذف الحركة؟')) { D.tx = D.tx.filter(x => x.id !== id); save(); render(); toast('اتحذفت'); } break;
    case 'tgR': { const r = D.rems.find(x => x.id === id); r.on = r.on === false; save(); render(); break; }
    case 'delR': if (confirm('حذف المنبه؟')) { D.rems = D.rems.filter(x => x.id !== id); save(); render(); toast('اتحذف'); } break;
    case 'tgH': {
      const h = D.habits.find(x => x.id === id); h.log = h.log || [];
      const t = TODAY();
      if (h.log.includes(t)) h.log = h.log.filter(d => d !== t);
      else { h.log.push(t); toast('👏 تمام! استمر'); }
      save(); render(); break;
    }
    case 'delH': if (confirm('حذف العادة وسجلها؟')) { D.habits = D.habits.filter(x => x.id !== id); save(); render(); toast('اتحذفت'); } break;
    case 'pinN': { const n = D.notes.find(x => x.id === id); n.pin = !n.pin; save(); render(); break; }
    case 'delN': if (confirm('حذف الملاحظة؟')) { D.notes = D.notes.filter(x => x.id !== id); save(); render(); toast('اتحذفت'); } break;
  }
});
$('#fab').onclick = sheetAdd;
$('#bSet').onclick = sheetSet;
$('#bBudget').onclick = sheetBudget;
$('#nSearch').oninput = rNotes;

/* ============ الثيم ============ */
function applyTheme() {
  document.documentElement.dataset.theme = D.set.theme;
  $('#bTheme').textContent = D.set.theme === 'dark' ? '🌙' : '☀️';
  document.querySelector('meta[name=theme-color]').content = D.set.theme === 'dark' ? '#0e1117' : '#f4f6fb';
}
$('#bTheme').onclick = () => { D.set.theme = D.set.theme === 'dark' ? 'light' : 'dark'; save(); applyTheme(); };

/* ============ الإشعارات ============ */
function askNotif() {
  if (!('Notification' in window)) return toast('متصفحك مش بيدعم الإشعارات');
  Notification.requestPermission().then(p => {
    rRem();
    toast(p === 'granted' ? 'اتفعّلت الإشعارات 🔔' : 'مرفوضة — فعّلها من إعدادات المتصفح');
  });
}
$('#bNotif').onclick = askNotif;

function fire(title, body) {
  try {
    if ('Notification' in window && Notification.permission === 'granted') {
      if (navigator.serviceWorker?.ready) {
        navigator.serviceWorker.ready.then(r => r.showNotification(title, { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', vibrate: [200, 100, 200], tag: title })).catch(() => new Notification(title, { body }));
      } else new Notification(title, { body });
    }
  } catch (e) { }
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  toast('🔔 ' + title);
}

let lastBudAlert = '';
function tick() {
  const now = new Date();
  const stamp = TODAY() + ' ' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  const hm = stamp.slice(11), dw = now.getDay();
  let ch = false;
  D.rems.forEach(r => {
    if (r.on === false || r.time !== hm || r.fired === stamp) return;
    const act = r.rep === 'daily' || (r.rep === 'days' && (r.days || []).includes(dw)) || (r.rep === 'once' && r.date === TODAY());
    if (!act) return;
    r.fired = stamp; ch = true;
    fire('⏰ ' + r.title, 'حان موعد المنبه — ' + tLabel(r.time));
  });
  D.tasks.forEach(t => {
    if (t.done || t.date !== TODAY() || !t.time || t.time !== hm || t.fired === stamp) return;
    t.fired = stamp; ch = true;
    fire('✅ ' + t.title, 'موعد المهمة دلوقتي');
  });
  if (ch) save();

  // تنبيه الميزانية
  const b = Number(D.set.budget) || 0;
  if (b > 0) {
    const p = calcMoney().mout / b * 100;
    const lv = p >= 100 ? '100' : p >= 75 ? '75' : '';
    const k = MON() + lv;
    if (lv && lastBudAlert !== k) {
      lastBudAlert = k;
      if (lv === '100') fire('🚨 تعدّيت الميزانية!', 'صرفت أكتر من حد الشهر — خُد بالك');
      else fire('⚠️ 75% من الميزانية', 'باقي ربع الميزانية بس');
    }
  }
  athanTick();
  if (PAGE === 'home' && now.getSeconds() < 12) rHome();
  if (PAGE === 'salah') rSalah();
}
setInterval(tick, 10000);


if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
}
// تحديث عند العودة للتطبيق
document.addEventListener('visibilitychange', () => { if (!document.hidden) { D = load(); applyTheme(); render(); } });

/* ============================================================
                     🕌 الصلاة والقرآن
   ============================================================ */
function cityObj() { return CITIES.find(c => c.n === D.set.city) || CITIES[0]; }
function ptimes(date) { const c = cityObj(); return SALAH.times(date || new Date(), c.lat, c.lng); }
const mins = t => { const [a, b] = t.split(':').map(Number); return a * 60 + b; };
const nowM = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

/* الصلاة القادمة + العدّاد */
function nextPrayer() {
  const T = ptimes(), n = nowM();
  for (const p of PRAYERS) {
    const m = mins(T[p.k]);
    if (m > n) return { ...p, time: T[p.k], left: m - n, tomorrow: false };
  }
  const tm = new Date(); tm.setDate(tm.getDate() + 1);
  const T2 = ptimes(tm);
  return { ...PRAYERS[0], time: T2.fajr, left: 1440 - n + mins(T2.fajr), tomorrow: true };
}
/* الصلاة الحالية (اللي وقتها داخل) */
function currentPrayer() {
  const T = ptimes(), n = nowM();
  let cur = null;
  for (const p of PRAYERS) if (n >= mins(T[p.k])) cur = p;
  return cur;
}
const leftTxt = m => {
  const h = Math.floor(m / 60), mm = m % 60;
  return h > 0 ? `${h} س ${mm} د` : `${mm} دقيقة`;
};

/* سجل الصلاة: 0=لأ 1=فرادى 2=جماعة */
const sLog = d => (D.salah[d || TODAY()] || {});
function setPray(k, v) {
  const d = TODAY();
  D.salah[d] = D.salah[d] || {};
  if (v === 0) delete D.salah[d][k]; else D.salah[d][k] = v;
  if (!Object.keys(D.salah[d]).length) delete D.salah[d];
  save();
}
const dayCount = d => Object.keys(sLog(d)).length;
const jamCount = d => Object.values(sLog(d)).filter(v => v === 2).length;

function salahStreak() {
  let st = 0;
  for (let i = 0; ; i++) {
    const dt = new Date(); dt.setDate(dt.getDate() - i);
    const s = iso(dt);
    if (dayCount(s) === 5) st++;
    else if (i === 0) continue;   // النهاردة لسه ما خلصش
    else break;
  }
  return st;
}
function salah30() {
  let tot = 0;
  for (let i = 0; i < 30; i++) { const d = new Date(); d.setDate(d.getDate() - i); tot += dayCount(iso(d)); }
  return Math.round(tot / 150 * 100);
}

/* ---------- رسم صفحة الصلاة ---------- */
function rSalah() {
  const T = ptimes(), np = nextPrayer(), cur = currentPrayer(), n = nowM(), L = sLog();

  $('#nextP').innerHTML = `
    <div class="lab">الصلاة القادمة${np.tomorrow ? ' (بكرة)' : ''}</div>
    <div class="row" style="align-items:flex-end">
      <div><div class="pn">${np.e} ${np.n}</div>
        <div style="font-size:13px;opacity:.9;direction:ltr;text-align:right">${tLabel(np.time)}</div></div>
      <span class="sp"></span>
      <div style="text-align:left"><div class="lab">باقي</div><div class="cd">${leftTxt(np.left)}</div></div>
    </div>
    <div class="hr"></div>
    <div class="loc">📍 ${esc(D.set.city)} · الشروق ${tLabel(T.sunrise)} · القبلة ${SALAH.qibla(cityObj().lat, cityObj().lng).toFixed(0)}°
      <span class="sp"></span><button data-act="city">تغيير</button></div>`;

  $('#prList').innerHTML = PRAYERS.map(p => {
    const st = L[p.k] || 0, m = mins(T[p.k]);
    const isNow = cur && cur.k === p.k && !st;
    const past = m < n;
    return `<div class="pray ${isNow ? 'now' : ''} ${past && !st ? 'pass' : ''}">
      <div class="chk ${st ? 'on' : ''}" data-act="tgP" data-k="${p.k}">✔</div>
      <div style="flex:1;min-width:0">
        <div class="nm">${p.e} ${p.n}</div>
        <div class="sub">${st === 2 ? '🕌 صليتها جماعة' : st === 1 ? '✅ صليتها' : past ? '⏳ لسه ما صليتهاش' : 'لسه ما جاش وقتها'}</div>
      </div>
      <button class="jm ${st === 2 ? 'on' : ''}" data-act="jam" data-k="${p.k}">جماعة</button>
      <div class="pt" style="color:${st ? 'var(--ok)' : past ? 'var(--dim)' : p.c}">${tLabel(T[p.k])}</div>
    </div>`;
  }).join('');

  const done = dayCount();
  $('#prPc').textContent = `${done}/5`;
  $('#prBar').style.width = (done / 5 * 100) + '%';
  $('#prStreak').textContent = salahStreak() + ' يوم';
  $('#pr30').textContent = salah30() + '%';
  $('#prJam').textContent = jamCount() + '/5';

  // شبكة الأسبوع
  const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(iso(d)); }
  $('#prWeek').innerHTML = `<div class="wk">
    <div class="hd"><div class="d"></div>${PRAYERS.map(p => `<div class="c">${p.n}</div>`).join('')}</div>
    ${days.map(d => {
      const l = D.salah[d] || {}, dt = new Date(d + 'T00:00');
      return `<div class="rw ${d === TODAY() ? 'tod' : ''}"><div class="d">${AR_D3[dt.getDay()]} ${dt.getDate()}</div>
        ${PRAYERS.map(p => `<div class="c ${l[p.k] ? 'on' : ''}">${l[p.k] === 2 ? '🕌' : l[p.k] ? '✓' : ''}</div>`).join('')}</div>`;
    }).join('')}</div>`;

  if (SLTAB === 'quran') rQuran();
  if (SLTAB === 'azkar') rAzkar();
  if (SLTAB === 'sunan') rSunan();
  if (SLTAB === 'qada') rQada();
}

/* ---------- القرآن ---------- */
function rQuran() {
  const Q = D.quran, pg = Q.page || 0;
  const pc = pg / 604 * 100;
  const todayRead = (Q.log || {})[TODAY()] || 0;
  const goal = Q.goal || 5;
  const left = 604 - pg;
  const daysLeft = goal > 0 ? Math.ceil(left / goal) : 0;
  const endDate = new Date(); endDate.setDate(endDate.getDate() + daysLeft);

  $('#quranBox').innerHTML = `
  <div class="qhero">
    <div class="t">وصلت لصفحة</div>
    <div class="v">${pg} <span style="font-size:15px;opacity:.8">من 604</span></div>
    <div class="s">${pg > 0 ? `📖 ${surahOf(pg)} · الجزء ${juzOf(pg)}` : 'ابدأ ختمتك — بسم الله'}</div>
    <div class="qbar"><i style="width:${pc}%"></i></div>
    <div class="s" style="margin-top:7px">أنجزت ${pc.toFixed(1)}% · باقي ${left} صفحة</div>
    <div class="qrow">
      <button data-act="qm">− صفحة</button>
      <button data-act="qp">+ صفحة</button>
      <button data-act="qset">✏️ تحديد</button>
    </div>
  </div>
  <div class="card" style="margin-top:10px">
    <div class="row"><span class="muted">📅 ورد النهاردة</span><span class="sp"></span>
      <b style="color:${todayRead >= goal ? 'var(--ok)' : 'var(--txt)'}">${todayRead} / ${goal} صفحة</b></div>
    <div class="bar"><i style="width:${Math.min(100, todayRead / goal * 100)}%;background:${todayRead >= goal ? 'var(--ok)' : '#b8863f'}"></i></div>
    <div class="row" style="margin-top:10px">
      <span class="muted" style="font-size:11.5px">${left > 0 ? `🎯 هتختم خلال ~${daysLeft} يوم (${dLabel(iso(endDate))})` : '🎉 مبروك ختمت القرآن!'}</span>
      <span class="sp"></span><button class="tag t-n" data-act="qgoal" style="padding:5px 11px">الهدف</button></div>
  </div>
  <div class="card" style="margin-top:10px">
    <div class="muted" style="margin-bottom:3px">الأجزاء الـ30</div>
    <div class="jz">${Array.from({ length: 30 }, (_, i) => {
      const j = i + 1, endPg = j < 30 ? JUZ_START[j] - 1 : 604;
      return `<span class="${pg >= endPg ? 'on' : ''} ${juzOf(pg) === j && pg > 0 ? 'cur' : ''}">${j}</span>`;
    }).join('')}</div>
  </div>`;
}

/* ---------- كارت الصلاة في الرئيسية ---------- */
function rHomeSalah() {
  const box = $('#homeSalah'); if (!box) return;
  const T = ptimes(), np = nextPrayer(), L = sLog(), done = dayCount(), n = nowM();
  box.innerHTML = `<div class="card">
    <div class="row">
      <div class="avat" style="background:rgba(18,168,155,.18);color:#12a89b;width:44px;height:44px;font-size:20px">${np.e}</div>
      <div style="flex:1;min-width:0">
        <div style="font-size:15px;font-weight:800">${np.n} — ${tLabel(np.time)}</div>
        <div class="muted" style="margin-top:2px">باقي ${leftTxt(np.left)} · صليت ${done} من 5</div>
      </div>
      <div style="text-align:left"><div style="font-size:19px;font-weight:900;color:${done === 5 ? 'var(--ok)' : 'var(--txt)'}">${done}/5</div></div>
    </div>
    <div class="row" style="gap:5px;margin-top:11px">
      ${PRAYERS.map(p => {
        const st = L[p.k] || 0, past = mins(T[p.k]) < n;
        return `<button class="c" data-act="tgP" data-k="${p.k}" style="flex:1;padding:9px 0;border-radius:10px;font-size:10.5px;font-weight:700;
          border:1px solid ${st ? 'var(--ok)' : 'var(--line)'};
          background:${st ? 'rgba(46,204,134,.16)' : past ? 'var(--card2)' : 'transparent'};
          color:${st ? 'var(--ok)' : past ? 'var(--bad)' : 'var(--dim)'}">${st === 2 ? '🕌' : st ? '✓' : ''} ${p.n}</button>`;
      }).join('')}
    </div>
  </div>`;
}

/* ---------- اختيار المدينة ---------- */
function sheetCity() {
  openSheet(`<div class="sh-t">📍 اختر مدينتك</div>
    <div class="muted" style="margin-bottom:10px">المواقيت محسوبة بطريقة الهيئة المصرية العامة للمساحة (الفجر 19.5° · العشاء 17.5°) — نفس المعتمد في مصر.</div>
    <input id="c_s" placeholder="🔍 ابحث عن مدينة...">
    <div id="c_l" style="margin-top:11px;max-height:46vh;overflow-y:auto"></div>
    <label style="margin-top:16px">🔔 تنبيه وقت الأذان</label>
    <div class="row card" style="padding:12px 13px">
      <span style="flex:1;font-size:13.5px">يجيلي إشعار عند دخول وقت كل صلاة</span>
      <div class="sw ${D.set.athan !== false ? 'on' : ''}" id="c_a"></div>
    </div>`);
  const draw = (q = '') => {
    const L = CITIES.filter(c => c.n.includes(q));
    $('#c_l').innerHTML = L.map(c => `<button class="item" data-city="${esc(c.n)}" style="width:100%;text-align:right;
      ${c.n === D.set.city ? 'border-color:var(--acc);background:rgba(79,140,255,.10)' : ''}">
      <div class="avat" style="background:rgba(18,168,155,.16);color:#12a89b">🕌</div>
      <div style="flex:1"><div class="tt">${c.n}</div>
        <div class="st">${(() => { const t = SALAH.times(new Date(), c.lat, c.lng); return `الفجر ${t.fajr} · المغرب ${t.maghrib}`; })()}</div></div>
      ${c.n === D.set.city ? '<span style="color:var(--acc);font-size:17px">✓</span>' : ''}</button>`).join('')
      || EMPTY('🔍', 'مفيش مدينة بالاسم ده');
    $$('#c_l [data-city]').forEach(b => b.onclick = () => {
      D.set.city = b.dataset.city; save(); closeSheet(); render(); toast('اتغيرت المدينة لـ ' + b.dataset.city);
    });
  };
  draw();
  $('#c_s').oninput = e => draw(e.target.value.trim());
  $('#c_a').onclick = () => { D.set.athan = D.set.athan === false; $('#c_a').classList.toggle('on', D.set.athan !== false); save(); };
}

/* ---------- تحديد الصفحة / الهدف ---------- */
function sheetQPage() {
  openSheet(`<div class="sh-t">📖 وصلت لصفحة كام؟</div>
    <input type="number" inputmode="numeric" id="q_p" value="${D.quran.page || ''}" min="0" max="604" placeholder="0"
      style="font-size:26px;font-weight:800;text-align:center;direction:ltr">
    <div class="muted" id="q_i" style="text-align:center;margin-top:9px">—</div>
    <label>أو اختر من السور</label>
    <select id="q_s"><option value="">— اختر سورة —</option>
      ${SURAHS.map(([n, p], i) => `<option value="${p}">${i + 1}. ${n} (ص ${p})</option>`).join('')}</select>
    <button class="btn" id="q_ok">حفظ</button>
    <button class="btn g" id="q_z">🔄 ابدأ ختمة جديدة</button>`);
  const upd = () => {
    const v = +$('#q_p').value || 0;
    $('#q_i').textContent = v > 0 && v <= 604 ? `${surahOf(v)} · الجزء ${juzOf(v)}` : 'اكتب رقم بين 1 و 604';
  };
  upd(); $('#q_p').oninput = upd;
  $('#q_s').onchange = e => { if (e.target.value) { $('#q_p').value = e.target.value; upd(); } };
  $('#q_ok').onclick = () => {
    const v = Math.max(0, Math.min(604, +$('#q_p').value || 0));
    D.quran.page = v; save(); closeSheet(); render(); toast('اتحفظت — صفحة ' + v);
  };
  $('#q_z').onclick = () => {
    if (confirm('تبدأ ختمة جديدة من أول المصحف؟')) { D.quran.page = 0; save(); closeSheet(); render(); toast('ختمة جديدة — بالتوفيق 📖'); }
  };
}
function sheetQGoal() {
  openSheet(`<div class="sh-t">🎯 وردك اليومي</div>
    <label>كام صفحة في اليوم؟</label>
    <input type="number" inputmode="numeric" id="g_v" value="${D.quran.goal || 5}" min="1" max="100"
      style="font-size:26px;font-weight:800;text-align:center;direction:ltr">
    <div class="chips" style="margin-top:10px">
      ${[[2, 'راحة'], [5, 'معتدل'], [10, 'شهرين'], [20, 'شهر'], [604 / 30 | 0, 'ختمة/شهر']].map(([v, l]) =>
      `<button class="chip" data-g="${v}">${v} صفحة · ${l}</button>`).join('')}
    </div>
    <div class="muted" id="g_i" style="margin-top:12px">—</div>
    <button class="btn" id="g_ok">حفظ الهدف</button>`);
  const upd = () => {
    const v = +$('#g_v').value || 1, left = 604 - (D.quran.page || 0);
    $('#g_i').textContent = `بالمعدل ده هتختم خلال ~${Math.ceil(left / v)} يوم`;
  };
  upd(); $('#g_v').oninput = upd;
  $$('[data-g]').forEach(b => b.onclick = () => { $('#g_v').value = b.dataset.g; upd(); });
  $('#g_ok').onclick = () => { D.quran.goal = Math.max(1, +$('#g_v').value || 5); save(); closeSheet(); render(); toast('اتحفظ الهدف 🎯'); };
}

/* ---------- أحداث الصلاة والقرآن ---------- */
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a) return;
  const k = a.dataset.k;
  switch (a.dataset.act) {
    case 'tgP': {
      const cu = sLog()[k] || 0;
      setPray(k, cu ? 0 : 1);
      render(); if (!cu) toast('تقبّل الله 🤍');
      break;
    }
    case 'jam': {
      const cu = sLog()[k] || 0;
      setPray(k, cu === 2 ? 1 : 2);
      render(); if (cu !== 2) toast('🕌 جماعة — أجرها 27 ضعف');
      break;
    }
    case 'city': sheetCity(); break;
    case 'qp': {
      const p = Math.min(604, (D.quran.page || 0) + 1);
      D.quran.page = p;
      D.quran.log = D.quran.log || {};
      D.quran.log[TODAY()] = (D.quran.log[TODAY()] || 0) + 1;
      save(); render();
      if (p === 604) toast('🎉 مبروك! ختمت القرآن');
      else if ((D.quran.log[TODAY()] || 0) === (D.quran.goal || 5)) toast('✅ خلّصت وردك النهاردة');
      break;
    }
    case 'qm': {
      if ((D.quran.page || 0) <= 0) break;
      D.quran.page--;
      D.quran.log = D.quran.log || {};
      if (D.quran.log[TODAY()] > 0) D.quran.log[TODAY()]--;
      save(); render(); break;
    }
    case 'qset': sheetQPage(); break;
    case 'qgoal': sheetQGoal(); break;
  }
});

/* ---------- تنبيه الأذان ---------- */
let athanFired = {};
function athanTick() {
  if (D.set.athan === false) return;
  const T = ptimes(), n = nowM(), d = TODAY();
  PRAYERS.forEach(p => {
    const key = d + p.k;
    if (mins(T[p.k]) === n && !athanFired[key]) {
      athanFired[key] = 1;
      fire('🕌 حان وقت ' + p.n, `${tLabel(T[p.k])} — ${D.set.city} · حي على الصلاة`);
    }
  });
  if (Object.keys(athanFired).length > 40) athanFired = {};
}



/* ============================================================
        📿 الأذكار · السنن · صحتي · بومودورو · ديون · ادخار
   ============================================================ */
let SLTAB = 'pray', MNTAB = 'over', HLTAB = 'today';
function subTab(sel, attr, val, setter) {
  $$(sel + ' .tab').forEach(b => b.classList.toggle('on', b.dataset[attr] === val));
  setter(val);
}

/* ---------- حديث ودعاء اليوم ---------- */
function dailyCards() {
  const h = hadithOfDay(), d = duaOfDay();
  return `<div class="dcard h"><div class="lb">📜 حديث اليوم</div><div class="tx">«${esc(h.t)}»</div><div class="sr">${esc(h.s)}</div></div>
    <div class="dcard d"><div class="lb">🤲 دعاء اليوم</div><div class="tx">${esc(d.t)}</div><div class="sr">${esc(d.s)}</div></div>`;
}
function rHomeDaily() { const b = $('#homeDaily'); if (b) b.innerHTML = `<div class="sec">📜 نور يومك</div>` + dailyCards(); }

/* ---------- الأذكار ---------- */
const azDay = () => (D.azkar[TODAY()] = D.azkar[TODAY()] || {});
function packDone(k) {
  const pk = AZ_PACKS.find(x => x.k === k); if (!pk) return 0;
  const l = (azDay()[k]) || {};
  return pk.items.filter((it, i) => (l[i] || 0) >= it.c).length;
}
function rAzkar() {
  $('#dayCards').innerHTML = dailyCards();

  $('#packList').innerHTML = AZ_PACKS.map(p => {
    const dn = packDone(p.k), tot = p.items.length, full = dn === tot;
    return `<button class="pack" data-act="openPack" data-k="${p.k}" style="${full ? 'border-color:var(--ok)' : ''}">
      <div class="ic" style="background:${p.c}22;color:${p.c}">${p.e}</div>
      <div style="flex:1;min-width:0"><div class="nm">${p.n} ${full ? '✅' : ''}</div><div class="hi">${p.hint} · ${tot} ذكر</div></div>
      <div class="pg" style="color:${full ? 'var(--ok)' : 'var(--dim)'}">${dn}/${tot}</div>
      <span style="color:var(--dim2);font-size:19px;line-height:1;unicode-bidi:isolate">❮</span></button>`;
  }).join('');

  $('#miscList').innerHTML = AZ_MISC.map((g, gi) => `
    <button class="pack" data-act="openMisc" data-i="${gi}">
      <div class="ic" style="background:var(--card2)">${g.i}</div>
      <div style="flex:1;min-width:0"><div class="nm">${g.g}</div><div class="hi">${g.a.length} دعاء</div></div>
      <span style="color:var(--dim2);font-size:19px;line-height:1;unicode-bidi:isolate">❮</span></button>`).join('');

  const A = azDay();
  $('#counterBox').innerHTML = [
    ['tasbih', 'سُبْحَانَ اللَّهِ', '📿', 33], ['hamd', 'الْحَمْدُ لِلَّهِ', '🤍', 33],
    ['akbar', 'اللَّهُ أَكْبَرُ', '☝️', 33], ['salawat', 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّد', '🕌', 100],
    ['istighfar', 'أَسْتَغْفِرُ اللَّهَ', '💚', 100]
  ].map(([k, n, e, mx]) => {
    const v = A[k] || 0, dn = v >= mx;
    return `<div class="zk">
      <div style="font-size:19px">${e}</div>
      <div style="flex:1;min-width:0"><div style="font-size:14px;font-weight:700">${n}</div>
        <div class="muted" style="font-size:11px;margin-top:2px">${dn ? '✅ كمّلت' : 'الهدف ' + mx}</div></div>
      <button class="m" data-act="cnm" data-k="${k}">−</button>
      <div class="cnt" style="color:${dn ? 'var(--ok)' : 'var(--acc)'}">${v}/${mx}</div>
      <button class="p" data-act="cnp" data-k="${k}" data-max="${mx}">+</button></div>`;
  }).join('');
}

/* ---------- قارئ الأذكار ---------- */
let RD = null;   // {type:'pack'|'misc', k, i}
function openReader(type, key) {
  RD = { type, key };
  go('reader');
}
function rdItems() {
  if (!RD) return { title: '', sub: '', items: [], track: false };
  if (RD.type === 'pack') {
    const p = AZ_PACKS.find(x => x.k === RD.key);
    return { title: p.e + ' ' + p.n, sub: p.hint, items: p.items, track: true, k: p.k };
  }
  const g = AZ_MISC[RD.key];
  return { title: g.i + ' ' + g.g, sub: 'أدعية مأثورة', items: g.a, track: false };
}
function rReader() {
  const R = rdItems();
  $('#rdTitle').textContent = R.title;
  const L = R.track ? (azDay()[R.k] || {}) : {};
  const dn = R.track ? R.items.filter((it, i) => (L[i] || 0) >= it.c).length : 0;
  $('#rdSub').textContent = R.track ? `${dn} من ${R.items.length} مكتمل` : R.sub;
  $('#rdBar').style.width = R.track ? (dn / R.items.length * 100) + '%' : '0';
  $('#rdReset').style.display = R.track ? '' : 'none';

  document.body.classList.add('reading');
  $('#rdList').innerHTML = R.items.map((it, i) => {
    const c = R.track ? (L[i] || 0) : 0, done = R.track && c >= it.c;
    const rem = it.c - c;
    return `<div class="zkr ${done ? 'done' : ''}">
      <div class="txt">${esc(it.t).replace(/﴿◆﴾/g, '<span class="vs">✵</span>')}</div>
      <div class="src">${it.c > 1 ? `🔁 تُقال ${it.c} مرات · ` : ''}${esc(it.s)}</div>
      ${R.track ? `<div class="ctl">
        <button class="tap" data-act="rdTap" data-i="${i}">${done ? '✅ تمّت' : it.c > 1 ? `اضغط للعدّ (${rem} باقي)` : 'قرأتها ✔'}</button>
        ${it.c > 1 ? `<div class="rem">${c}/${it.c}</div>` : ''}
        ${c > 0 ? `<button class="rst" data-act="rdRst" data-i="${i}">↺</button>` : ''}
      </div>` : ''}
    </div>`;
  }).join('');
  if (R.track && dn === R.items.length) $('#rdList').innerHTML += `<div class="dn-badge">🎉 تمّت الأذكار كاملة — تقبّل الله منك</div>`;
}

/* ---------- السنن والنوافل ---------- */
const snDay = d => (D.sunan[d || TODAY()] || {});
function rSunan() {
  const L = snDay(), dn = Object.keys(L).length;
  $('#snPc').textContent = `${dn}/${SUNAN.length}`;
  $('#snBar').style.width = (dn / SUNAN.length * 100) + '%';
  const rk = SUNAN.filter(x => L[x.k]).reduce((a, x) => a + x.r, 0);
  $('#snMsg').textContent = dn === 0 ? 'ابدأ بالرواتب المؤكدة 🌙' : dn === SUNAN.length ? '🎉 ما شاء الله! كل النوافل' : `صليت ${rk} ركعة نافلة النهاردة 🤍`;

  $('#sunanList').innerHTML = SUNAN.map(x => {
    const on = !!L[x.k];
    return `<div class="sun ${on ? 'on' : ''}">
      <div class="chk ${on ? 'on' : ''}" data-act="tgS" data-k="${x.k}">✔</div>
      <div style="flex:1;min-width:0"><div style="font-size:14.5px;font-weight:700">${x.e} ${x.n}</div>
        <div class="muted" style="font-size:11px;margin-top:3px">${x.t} · ${x.s}</div></div>
      <div class="rk">${x.r === 1 ? 'وتر' : x.r + ' ركعات'}</div></div>`;
  }).join('');

  const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(iso(d)); }
  $('#snWeek').innerHTML = `<div class="wk">
    <div class="hd"><div class="d"></div>${SUNAN.map(x => `<div class="c" style="font-size:13px">${x.e}</div>`).join('')}</div>
    ${days.map(d => { const l = snDay(d), dt = new Date(d + 'T00:00');
      return `<div class="rw ${d === TODAY() ? 'tod' : ''}"><div class="d">${AR_D3[dt.getDay()]} ${dt.getDate()}</div>
        ${SUNAN.map(x => `<div class="c ${l[x.k] ? 'on' : ''}">${l[x.k] ? '✓' : ''}</div>`).join('')}</div>`; }).join('')}</div>`;
}

/* ---------- صحتي ---------- */
const hlDay = d => (D.health[d || TODAY()] || {});
function setHl(k, v) {
  const d = TODAY(); D.health[d] = D.health[d] || {};
  if (v === 0 || v === '' || v == null) delete D.health[d][k]; else D.health[d][k] = v;
  save();
}
const MOODS = ['😞', '😕', '😐', '🙂', '😄'];
function rHealth() {
  if (HLTAB === 'pomo') return rPomo();
  if (HLTAB === 'meds') return rMeds();
  const H = hlDay(), w = H.water || 0;
  $('#wTxt').textContent = `${w} / 8 كوب`;
  $('#wGrid').innerHTML = Array.from({ length: 8 }, (_, i) =>
    `<span class="${i < w ? 'on' : ''}" data-act="wtr" data-i="${i}">${i < w ? '💧' : '🥛'}</span>`).join('');
  if ($('#slInp') !== document.activeElement) $('#slInp').value = H.sleep || '';
  if ($('#wtInp') !== document.activeElement) $('#wtInp').value = H.weight || '';
  $('#mdRow').innerHTML = MOODS.map((m, i) =>
    `<button class="${H.mood === i + 1 ? 'on' : ''}" data-act="mood" data-v="${i + 1}">${m}</button>`).join('');

  const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(iso(d)); }
  const bars = (vals, unit, col) => {
    const mx = Math.max(...vals, 1);
    return days.map((d, i) => { const dt = new Date(d + 'T00:00');
      return `<div><div class="lb" style="font-size:9px;direction:ltr">${vals[i] || ''}</div>
        <div class="b" style="height:${Math.max(3, vals[i] / mx * 78)}%;background:${col};${d === TODAY() ? '' : 'opacity:.62'}"></div>
        <div class="lb">${AR_D3[dt.getDay()]}</div></div>`; }).join('');
  };
  $('#wChart').innerHTML = bars(days.map(d => hlDay(d).water || 0), '', 'linear-gradient(180deg,#22c8d8,#4f8cff)');
  $('#sChart').innerHTML = bars(days.map(d => hlDay(d).sleep || 0), '', 'linear-gradient(180deg,#a468ff,#4f8cff)');

  const wts = days.map(d => hlDay(d).weight).filter(Boolean);
  const first = wts[0], last = wts[wts.length - 1];
  $('#wtBox').innerHTML = wts.length ? `<div class="row"><span class="muted">⚖️ آخر وزن</span><span class="sp"></span>
      <b style="direction:ltr;font-size:17px">${last} كجم</b></div>
    ${wts.length > 1 ? `<div class="row" style="margin-top:7px"><span class="muted">التغيّر خلال الأسبوع</span><span class="sp"></span>
      <b style="direction:ltr;color:${last <= first ? 'var(--ok)' : 'var(--warn)'}">${last > first ? '+' : ''}${(last - first).toFixed(1)} كجم</b></div>` : ''}`
    : `<div class="muted">سجّل وزنك عشان تتابع التغيّر</div>`;
}

/* ---------- بومودورو ---------- */
let PM = { on: false, brk: false, left: 0, tid: null };
function pmFmt(s) { const m = Math.floor(s / 60), ss = s % 60; return String(m).padStart(2, '0') + ':' + String(ss).padStart(2, '0'); }
function rPomo() {
  const P = D.pomo, todayN = (P.log || {})[TODAY()] || 0;
  const total = PM.brk ? P.brk * 60 : P.work * 60;
  const left = PM.left || total;
  $('#pomoBox').className = 'pomo' + (PM.brk ? ' brk' : '');
  $('#pomoBox').innerHTML = `
    <div class="md">${PM.brk ? '☕ وقت الراحة' : '🎯 وقت التركيز'}</div>
    <div class="tm">${pmFmt(left)}</div>
    <div class="md" style="opacity:.8">${PM.on ? 'شغّال...' : 'متوقف'}</div>
    <div class="dots">${'●'.repeat(Math.min(todayN, 8))}${'○'.repeat(Math.max(0, 4 - todayN))}</div>
    <div class="rw">
      <button data-act="pmGo">${PM.on ? '⏸️ إيقاف مؤقت' : '▶️ ابدأ'}</button>
      <button data-act="pmRst">↺ إعادة</button>
      <button data-act="pmSkip">${PM.brk ? '⏭️ للتركيز' : '⏭️ للراحة'}</button>
    </div>`;
  $('#pmToday').textContent = todayN;
  $('#pmMin').textContent = todayN * P.work;
  $('#pmAll').textContent = P.total || 0;
  $('#pmW').textContent = P.work; $('#pmB').textContent = P.brk;
}
function pmTick() {
  if (!PM.on) return;
  PM.left--;
  if (PM.left <= 0) {
    PM.on = false;
    if (!PM.brk) {
      D.pomo.log = D.pomo.log || {};
      D.pomo.log[TODAY()] = (D.pomo.log[TODAY()] || 0) + 1;
      D.pomo.total = (D.pomo.total || 0) + 1;
      D.study[TODAY()] = (D.study[TODAY()] || 0) + D.pomo.work;
      save();
      fire('🎉 خلصت جلسة تركيز!', `${D.pomo.work} دقيقة شغل — خد راحة ${D.pomo.brk} دقايق`);
      PM.brk = true; PM.left = D.pomo.brk * 60;
    } else {
      fire('☕ خلصت الراحة', 'يلا نرجع نركّز 🎯');
      PM.brk = false; PM.left = D.pomo.work * 60;
    }
  }
  if (PAGE === 'health' && HLTAB === 'pomo') rPomo();
}
setInterval(pmTick, 1000);

/* ---------- الأدوية ---------- */
function rMeds() {
  const t = TODAY();
  $('#medList').innerHTML = D.meds.length ? D.meds.map(m => {
    const on = (m.log || []).includes(t);
    return `<div class="item ${on ? '' : ''}" style="${on ? 'border-color:var(--ok)' : ''}">
      <div class="chk ${on ? 'on' : ''}" data-act="tgMed" data-id="${m.id}">✔</div>
      <div style="flex:1;min-width:0"><div class="tt">💊 ${esc(m.name)}</div>
        <div class="st"><b style="color:var(--acc);direction:ltr">${tLabel(m.time)}</b>${m.note ? '<span>· ' + esc(m.note) + '</span>' : ''}</div></div>
      <button class="x" data-act="delMed" data-id="${m.id}">✕</button></div>`;
  }).join('') : EMPTY('💊', 'مفيش أدوية', '<span class="muted">اضغط + لإضافة دواء</span>');
}

/* ---------- الديون ---------- */
function rDebts() {
  const owe = D.debts.filter(d => d.type === 'owe'), lent = D.debts.filter(d => d.type === 'lent');
  const sum = a => a.filter(x => !x.paid).reduce((s, x) => s + (+x.amt || 0), 0);
  $('#dbOut').textContent = money(sum(owe));
  $('#dbIn').textContent = money(sum(lent));
  const row = d => {
    const late = d.due && !d.paid && d.due < TODAY();
    return `<div class="dbt ${d.paid ? 'paid' : ''}" style="${late ? 'border-color:var(--bad)' : ''}">
      <div class="chk ${d.paid ? 'on' : ''}" data-act="tgDebt" data-id="${d.id}">✔</div>
      <div style="flex:1;min-width:0"><div class="nm" style="font-size:14.5px;font-weight:700">${esc(d.who)}</div>
        <div class="st" style="font-size:11.5px;color:var(--dim);margin-top:3px">
          ${d.paid ? '✅ اتسدّد' : d.due ? `<span style="${late ? 'color:var(--bad);font-weight:700' : ''}">${late ? '⚠ متأخر — ' : '📅 '}${dLabel(d.due)}</span>` : '📅 بدون موعد'}
          ${d.note ? ' · ' + esc(d.note) : ''}</div></div>
      <div class="amt" style="color:${d.type === 'owe' ? 'var(--bad)' : 'var(--ok)'}">${(+d.amt).toLocaleString('en-US')}</div>
      <button class="x" data-act="delDebt" data-id="${d.id}">✕</button></div>`;
  };
  const srt = a => a.slice().sort((x, y) => (x.paid ? 1 : 0) - (y.paid ? 1 : 0) || (x.due || 'z').localeCompare(y.due || 'z'));
  $('#dbOutList').innerHTML = owe.length ? srt(owe).map(row).join('') : EMPTY('🙂', 'مش مديون لحد', '<span class="muted">الحمد لله</span>');
  $('#dbInList').innerHTML = lent.length ? srt(lent).map(row).join('') : EMPTY('🤝', 'مفيش فلوس ليك عند حد');
}

/* ---------- أهداف الادخار ---------- */
function rGoals() {
  $('#goalList').innerHTML = D.goals.length ? D.goals.map(g => {
    const p = Math.min(100, (g.saved || 0) / g.target * 100), full = (g.saved || 0) >= g.target;
    return `<div class="goal" style="${full ? 'border-color:var(--ok)' : ''}">
      <div class="tp">
        <div class="avat" style="background:rgba(46,204,134,.15);color:var(--ok)">${g.emoji || '🎯'}</div>
        <div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:750">${esc(g.name)} ${full ? '🎉' : ''}</div>
          <div class="muted" style="margin-top:3px;direction:ltr;text-align:right">${money(g.saved || 0)} / ${money(g.target)}</div></div>
        <span class="pill" style="${full ? 'background:rgba(46,204,134,.18);color:var(--ok)' : ''}">${p.toFixed(0)}%</span>
        <button class="x" data-act="delGoal" data-id="${g.id}">✕</button>
      </div>
      <div class="bar" style="height:9px"><i style="width:${p}%;background:${full ? 'var(--ok)' : 'linear-gradient(90deg,#2ecc86,#22c8d8)'}"></i></div>
      <div class="row" style="margin-top:10px;gap:8px">
        <button class="tag t-l" data-act="gAdd" data-id="${g.id}" style="padding:8px 14px;flex:1;text-align:center">➕ أضف مبلغ</button>
        <button class="tag t-n" data-act="gSub" data-id="${g.id}" style="padding:8px 14px">➖ سحب</button>
      </div>
      ${g.due ? `<div class="muted" style="margin-top:8px;font-size:11px">🗓️ الموعد: ${dLabel(g.due)}</div>` : ''}
    </div>`;
  }).join('') : EMPTY('🎯', 'مفيش أهداف ادخار', '<span class="muted">اضغط + وحدد هدفك</span>');
}

/* ---------- المصروفات الثابتة ---------- */
function applyFixed() {
  const t = new Date(), m = MON(), dd = t.getDate();
  let n = 0;
  D.fixed.forEach(f => {
    if (f.last === m) return;
    if (dd < f.day) return;
    D.tx.push({ id: uid(), type: f.type || 'out', amt: f.amt, cat: f.cat, title: f.name + ' (ثابت)', date: `${m}-${String(f.day).padStart(2, '0')}` });
    f.last = m; n++;
  });
  if (n) { save(); toast(`📌 اتسجّل ${n} مصروف ثابت`); }
}
function rFixed() {
  const tot = D.fixed.filter(f => (f.type || 'out') === 'out').reduce((s, f) => s + (+f.amt || 0), 0);
  $('#fxTot').textContent = money(tot);
  $('#fixedList').innerHTML = D.fixed.length ? D.fixed.map(f => {
    const c = cat(f.type || 'out', f.cat), done = f.last === MON();
    return `<div class="item">
      <div class="avat" style="background:${c.c}22;color:${c.c}">${c.e}</div>
      <div style="flex:1;min-width:0"><div class="tt">${esc(f.name)}</div>
        <div class="st"><span>يوم ${f.day} من كل شهر</span><span>· ${done ? '✅ اتسجّل الشهر ده' : '⏳ لسه'}</span></div></div>
      <div class="amt" style="color:${(f.type || 'out') === 'in' ? 'var(--ok)' : 'var(--bad)'}">${(+f.amt).toLocaleString('en-US')}</div>
      <button class="x" data-act="delFx" data-id="${f.id}">✕</button></div>`;
  }).join('') : EMPTY('🔁', 'مفيش مصروفات ثابتة', '<span class="muted">زي الإيجار والاشتراكات</span>');
}

/* ---------- صفحة المزيد ---------- */
function rMore() {
  const items = [
    ['rem', '⏰', 'منبهاتي', 'مواعيد وعادات يومية', '#a468ff', D.rems.length + ' منبه'],
    ['note', '📝', 'ملاحظاتي', 'أفكارك في مكان واحد', '#22c8d8', D.notes.length + ' ملاحظة'],
    ['__debts', '🤝', 'الديون والسلف', 'مين ليه عندك وانت لمين', '#ff5d6c', D.debts.filter(d => !d.paid).length + ' مفتوح'],
    ['__goals', '🎯', 'أهداف الادخار', 'حصالة لكل هدف', '#2ecc86', D.goals.length + ' هدف'],
    ['__fixed', '🔁', 'المصروفات الثابتة', 'تتسجّل تلقائي كل شهر', '#ffb020', D.fixed.length + ' بند'],
    ['__pomo', '⏱️', 'مؤقت التركيز', 'بومودورو للمذاكرة', '#e74c3c', ((D.pomo.log || {})[TODAY()] || 0) + ' جلسة'],
    ['__meds', '💊', 'أدويتي', 'مواعيد الأدوية', '#4f8cff', D.meds.length + ' دواء'],
    ['__sunan', '🌙', 'السنن والنوافل', 'الرواتب وقيام الليل', '#a468ff', Object.keys(snDay()).length + '/8'],
    ['learn', '🎓', 'تعلّمي', 'كورسات وكتب وساعات مذاكرة', '#4f8cff', (D.courses.filter(c => !c.fin).length + D.books.filter(b => b.status === 'act').length) + ' جاري'],
    ['review', '📋', 'المراجعة الأسبوعية', 'ملخص أسبوعك كل جمعة', '#ff5d9e', 'جمعة'],
    ['gym', '🏋️', 'الجيم', 'تمارينك وأوزانك وأرقامك', '#22c8d8', gymWeek() + ' الأسبوع'],
    ['cal', '📅', 'التقويم', 'شهرك كله في صفحة واحدة', '#ff8b3d', AR_M[new Date().getMonth()]],
    ['__qada', '🔄', 'الصلوات الفائتة', 'عدّاد القضاء', '#65d46e', qadaTotal() + ' متبقي'],
    ['__widget', '📱', 'شاشة الودجت', 'دعاء وحديث ومواقيت الصلاة', '#ffd76a', 'افتح']
  ];
  $('#moreList').innerHTML = items.map(([k, e, n, h, c, badge]) =>
    `<button class="pack" data-act="goMore" data-k="${k}">
      <div class="ic" style="background:${c}22;color:${c}">${e}</div>
      <div style="flex:1;min-width:0"><div class="nm">${n}</div><div class="hi">${h}</div></div>
      <span class="pill" style="font-size:10.5px;padding:4px 10px;border-radius:20px;background:var(--card2);color:var(--dim)">${badge}</span>
      <span style="color:var(--dim2);font-size:19px;line-height:1;unicode-bidi:isolate">❮</span></button>`).join('');
}

/* ---------- Sheets الجديدة ---------- */
function sheetDebt() {
  openSheet(`<div class="sh-t">🤝 دين أو سلفة</div>
    <div class="seg" id="d_t"><button data-v="owe" class="on">📤 عليّا (مديون)</button><button data-v="lent">📥 ليّا (مدايِن)</button></div>
    <label>اسم الشخص</label><input id="d_w" placeholder="مثال: محمد">
    <label>المبلغ (${D.set.cur})</label><input type="number" inputmode="decimal" id="d_a" placeholder="0" style="font-size:22px;font-weight:800;text-align:center;direction:ltr">
    <label>موعد السداد (اختياري)</label><input type="date" id="d_d">
    <label>ملاحظة</label><input id="d_n" placeholder="سبب الدين">
    <button class="btn" id="d_ok">حفظ</button>`);
  seg('#d_t');
  $('#d_ok').onclick = () => {
    const w = $('#d_w').value.trim(), a = parseFloat($('#d_a').value);
    if (!w) return toast('اكتب اسم الشخص');
    if (!a || a <= 0) return toast('اكتب مبلغ صحيح');
    D.debts.push({ id: uid(), type: segv('#d_t'), who: w, amt: a, due: $('#d_d').value, note: $('#d_n').value.trim(), date: TODAY(), paid: false });
    save(); closeSheet(); render(); toast('اتسجّل ✅');
  };
  setTimeout(() => $('#d_w').focus(), 300);
}
function sheetGoal() {
  const EM = ['🎯', '🏠', '🚗', '✈️', '💍', '📱', '💻', '🎓', '🕋', '👶'];
  openSheet(`<div class="sh-t">🎯 هدف ادخار</div>
    <label>اسم الهدف</label><input id="g_n" placeholder="مثال: عمرة / موبايل جديد">
    <label>المبلغ المطلوب (${D.set.cur})</label><input type="number" inputmode="decimal" id="g_t" placeholder="0" style="font-size:22px;font-weight:800;text-align:center;direction:ltr">
    <label>عندك دلوقتي كام؟ (اختياري)</label><input type="number" inputmode="decimal" id="g_s" placeholder="0" style="direction:ltr;text-align:center">
    <label>أيقونة</label><div class="chips" id="g_e">${EM.map((e, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-v="${e}" style="font-size:19px;padding:8px 13px">${e}</button>`).join('')}</div>
    <label>موعد مستهدف (اختياري)</label><input type="date" id="g_d">
    <button class="btn" id="g_ok">ابدأ الهدف</button>`);
  $$('#g_e .chip').forEach(b => b.onclick = () => { $$('#g_e .chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); });
  $('#g_ok').onclick = () => {
    const n = $('#g_n').value.trim(), t = parseFloat($('#g_t').value);
    if (!n) return toast('اكتب اسم الهدف');
    if (!t || t <= 0) return toast('اكتب المبلغ المطلوب');
    D.goals.push({ id: uid(), name: n, target: t, saved: parseFloat($('#g_s').value) || 0, emoji: ($('#g_e .chip.on') || {}).dataset?.v || '🎯', due: $('#g_d').value });
    save(); closeSheet(); render(); toast('يلا نوفّر! 🎯');
  };
  setTimeout(() => $('#g_n').focus(), 300);
}
function sheetGoalAmt(id, sub) {
  const g = D.goals.find(x => x.id === id); if (!g) return;
  openSheet(`<div class="sh-t">${sub ? '➖ سحب من' : '➕ إضافة إلى'} ${esc(g.name)}</div>
    <div class="muted" style="margin-bottom:8px">الحالي: ${money(g.saved || 0)} من ${money(g.target)}</div>
    <label>المبلغ (${D.set.cur})</label>
    <input type="number" inputmode="decimal" id="a_v" placeholder="0" style="font-size:24px;font-weight:800;text-align:center;direction:ltr">
    ${sub ? '' : `<div class="row card" style="padding:12px 13px;margin-top:12px">
      <span style="flex:1;font-size:13px">سجّله كمصروف كمان</span><div class="sw on" id="a_tx"></div></div>`}
    <button class="btn" id="a_ok">حفظ</button>`);
  if (!sub) $('#a_tx').onclick = () => $('#a_tx').classList.toggle('on');
  $('#a_ok').onclick = () => {
    const v = parseFloat($('#a_v').value); if (!v || v <= 0) return toast('اكتب مبلغ صحيح');
    g.saved = Math.max(0, (g.saved || 0) + (sub ? -v : v));
    if (!sub && $('#a_tx').classList.contains('on'))
      D.tx.push({ id: uid(), type: 'out', amt: v, cat: 'other', title: 'ادخار: ' + g.name, date: TODAY() });
    save(); closeSheet(); render();
    toast(g.saved >= g.target ? '🎉 مبروك! وصلت للهدف' : sub ? 'اتسحب' : 'اتضاف للحصالة 💰');
  };
  setTimeout(() => $('#a_v').focus(), 300);
}
function sheetFixed() {
  openSheet(`<div class="sh-t">🔁 مصروف ثابت</div>
    <div class="seg" id="x_t"><button data-v="out" class="on">⬆️ مصروف</button><button data-v="in">⬇️ دخل</button></div>
    <label>الاسم</label><input id="x_n" placeholder="مثال: إيجار البيت / اشتراك النت">
    <label>المبلغ (${D.set.cur})</label><input type="number" inputmode="decimal" id="x_a" placeholder="0" style="font-size:22px;font-weight:800;text-align:center;direction:ltr">
    <label>يوم كام في الشهر؟</label><input type="number" inputmode="numeric" id="x_d" value="1" min="1" max="28" style="direction:ltr;text-align:center">
    <label>الفئة</label><div class="chips" id="x_c"></div>
    <button class="btn" id="x_ok">حفظ</button>`);
  const fill = ty => {
    $('#x_c').innerHTML = allCats(ty).map((c, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-v="${c.k}">${c.e} ${c.n}</button>`).join('');
    $$('#x_c .chip').forEach(b => b.onclick = () => { $$('#x_c .chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); });
  };
  fill('out'); seg('#x_t', fill);
  $('#x_ok').onclick = () => {
    const n = $('#x_n').value.trim(), a = parseFloat($('#x_a').value);
    if (!n) return toast('اكتب الاسم');
    if (!a || a <= 0) return toast('اكتب مبلغ صحيح');
    const ty = segv('#x_t');
    D.fixed.push({ id: uid(), name: n, amt: a, day: Math.min(28, Math.max(1, +$('#x_d').value || 1)), cat: ($('#x_c .chip.on') || {}).dataset?.v || allCats(ty)[0].k, type: ty, last: '' });
    save(); applyFixed(); closeSheet(); render(); toast('اتضاف ✅');
  };
  setTimeout(() => $('#x_n').focus(), 300);
}
function sheetMed() {
  openSheet(`<div class="sh-t">💊 دواء جديد</div>
    <label>اسم الدواء</label><input id="m_n" placeholder="مثال: فيتامين د">
    <label>الوقت</label><input type="time" id="m_t" value="09:00" style="font-size:19px;font-weight:800;text-align:center">
    <label>ملاحظة (اختياري)</label><input id="m_o" placeholder="مثال: بعد الأكل">
    <button class="btn" id="m_ok">حفظ</button>`);
  $('#m_ok').onclick = () => {
    const n = $('#m_n').value.trim(); if (!n) return toast('اكتب اسم الدواء');
    D.meds.push({ id: uid(), name: n, time: $('#m_t').value, note: $('#m_o').value.trim(), log: [] });
    D.rems.push({ id: uid(), title: '💊 ' + n, time: $('#m_t').value, rep: 'daily', days: [], date: '', on: true, fired: '', med: 1 });
    save(); closeSheet(); render(); toast('اتضاف الدواء + منبه يومي ✅');
  };
  setTimeout(() => $('#m_n').focus(), 300);
}
function sheetPomoSet(f) {
  const isW = f === 'work';
  openSheet(`<div class="sh-t">⏱️ ${isW ? 'مدة جلسة التركيز' : 'مدة الراحة'}</div>
    <input type="number" inputmode="numeric" id="p_v" value="${isW ? D.pomo.work : D.pomo.brk}" min="1" max="120"
      style="font-size:26px;font-weight:800;text-align:center;direction:ltr">
    <div class="chips" style="margin-top:10px">${(isW ? [15, 25, 30, 45, 50] : [5, 10, 15, 20]).map(v => `<button class="chip" data-v="${v}">${v} دقيقة</button>`).join('')}</div>
    <button class="btn" id="p_ok">حفظ</button>`);
  $$('.chip[data-v]').forEach(b => b.onclick = () => { $('#p_v').value = b.dataset.v; });
  $('#p_ok').onclick = () => {
    const v = Math.max(1, Math.min(120, +$('#p_v').value || 25));
    if (isW) D.pomo.work = v; else D.pomo.brk = v;
    PM.on = false; PM.left = 0; save(); closeSheet(); render(); toast('اتحفظ ✅');
  };
}

/* ---------- أحداث القسم الجديد ---------- */
document.addEventListener('click', e => {
  // sub tabs
  const st = e.target.closest('#slTabs .tab');
  if (st) { SLTAB = st.dataset.s; $$('#slTabs .tab').forEach(x => x.classList.toggle('on', x === st));
    $$('#p-salah .sub').forEach(x => x.style.display = x.id === 's-' + SLTAB ? '' : 'none'); return rSalah(); }
  const mt = e.target.closest('#mnTabs .tab');
  if (mt) { MNTAB = mt.dataset.m; $$('#mnTabs .tab').forEach(x => x.classList.toggle('on', x === mt));
    $$('#p-money .sub').forEach(x => x.style.display = x.id === 'm-' + MNTAB ? '' : 'none'); return rMoney(); }
  const ht = e.target.closest('#hlTabs .tab');
  if (ht) { HLTAB = ht.dataset.h; $$('#hlTabs .tab').forEach(x => x.classList.toggle('on', x === ht));
    $$('#p-health .sub').forEach(x => x.style.display = x.id === 'h-' + HLTAB ? '' : 'none'); return rHealth(); }

  const a = e.target.closest('[data-act]'); if (!a) return;
  const k = a.dataset.k, id = a.dataset.id, i = +a.dataset.i;
  switch (a.dataset.act) {
    case 'openPack': openReader('pack', k); break;
    case 'openMisc': openReader('misc', +a.dataset.i); break;
    case 'rdTap': {
      const R = rdItems(); if (!R.track) break;
      const A = azDay(); A[R.k] = A[R.k] || {};
      const it = R.items[i], c = A[R.k][i] || 0;
      if (c < it.c) { A[R.k][i] = c + 1; if (navigator.vibrate) navigator.vibrate(16); }
      save(); rReader();
      const nd = R.items.filter((x, j) => (A[R.k][j] || 0) >= x.c).length;
      if (nd === R.items.length) toast('🎉 تمّت الأذكار — تقبّل الله');
      break;
    }
    case 'rdRst': { const R = rdItems(); const A = azDay(); if (A[R.k]) { delete A[R.k][i]; save(); rReader(); } break; }
    case 'cnp': { const A = azDay(); const mx = +a.dataset.max;
      A[k] = Math.min(mx, (A[k] || 0) + 1); if (A[k] === mx) toast('✅ كمّلت ' + mx);
      if (navigator.vibrate) navigator.vibrate(16); save(); rAzkar(); break; }
    case 'cnm': { const A = azDay(); A[k] = Math.max(0, (A[k] || 0) - 1); save(); rAzkar(); break; }
    case 'tgS': { const d = TODAY(); D.sunan[d] = D.sunan[d] || {};
      if (D.sunan[d][k]) delete D.sunan[d][k]; else { D.sunan[d][k] = 1; toast('تقبّل الله 🤍'); }
      if (!Object.keys(D.sunan[d]).length) delete D.sunan[d];
      save(); rSunan(); break; }
    case 'wtr': { const cur = hlDay().water || 0; setHl('water', i + 1 === cur ? i : i + 1);
      if (navigator.vibrate) navigator.vibrate(14); rHealth(); break; }
    case 'mood': setHl('mood', hlDay().mood === +a.dataset.v ? 0 : +a.dataset.v); rHealth(); break;
    case 'pmGo': { if (!PM.left) PM.left = (PM.brk ? D.pomo.brk : D.pomo.work) * 60; PM.on = !PM.on; rPomo(); break; }
    case 'pmRst': PM.on = false; PM.left = (PM.brk ? D.pomo.brk : D.pomo.work) * 60; rPomo(); break;
    case 'pmSkip': PM.on = false; PM.brk = !PM.brk; PM.left = (PM.brk ? D.pomo.brk : D.pomo.work) * 60; rPomo(); break;
    case 'pmSet': sheetPomoSet(a.dataset.f); break;
    case 'tgMed': { const m = D.meds.find(x => x.id === id); m.log = m.log || [];
      const t = TODAY(); if (m.log.includes(t)) m.log = m.log.filter(x => x !== t); else { m.log.push(t); toast('✅ اتأخد'); }
      save(); rMeds(); break; }
    case 'delMed': if (confirm('حذف الدواء؟')) { D.meds = D.meds.filter(x => x.id !== id); save(); render(); } break;
    case 'tgDebt': { const d = D.debts.find(x => x.id === id); d.paid = !d.paid; save(); render(); if (d.paid) toast('✅ اتسدّد'); break; }
    case 'delDebt': if (confirm('حذف؟')) { D.debts = D.debts.filter(x => x.id !== id); save(); render(); } break;
    case 'gAdd': sheetGoalAmt(id, false); break;
    case 'gSub': sheetGoalAmt(id, true); break;
    case 'delGoal': if (confirm('حذف الهدف؟')) { D.goals = D.goals.filter(x => x.id !== id); save(); render(); } break;
    case 'delFx': if (confirm('حذف البند الثابت؟')) { D.fixed = D.fixed.filter(x => x.id !== id); save(); render(); } break;
    case 'goMore': {
      if (k === '__widget') { location.href = 'widget.html'; return; }
      if (!k.startsWith('__')) return go(k);
      const map = { __debts: ['money', 'debts'], __goals: ['money', 'goals'], __fixed: ['money', 'fixed'],
        __pomo: ['health', 'pomo'], __meds: ['health', 'meds'], __sunan: ['salah', 'sunan'], __qada: ['salah', 'qada'] };
      const [pg, tab] = map[k];
      if (pg === 'money') { MNTAB = tab; $$('#mnTabs .tab').forEach(x => x.classList.toggle('on', x.dataset.m === tab)); $$('#p-money .sub').forEach(x => x.style.display = x.id === 'm-' + tab ? '' : 'none'); }
      if (pg === 'health') { HLTAB = tab; $$('#hlTabs .tab').forEach(x => x.classList.toggle('on', x.dataset.h === tab)); $$('#p-health .sub').forEach(x => x.style.display = x.id === 'h-' + tab ? '' : 'none'); }
      if (pg === 'salah') { SLTAB = tab; $$('#slTabs .tab').forEach(x => x.classList.toggle('on', x.dataset.s === tab)); $$('#p-salah .sub').forEach(x => x.style.display = x.id === 's-' + tab ? '' : 'none'); }
      go(pg); break;
    }
  }
});
$('#rdBack').onclick = () => { SLTAB = 'azkar'; $$('#slTabs .tab').forEach(x => x.classList.toggle('on', x.dataset.s === 'azkar'));
  $$('#p-salah .sub').forEach(x => x.style.display = x.id === 's-azkar' ? '' : 'none'); go('salah'); };
$('#rdReset').onclick = () => { const R = rdItems(); if (R.track && confirm('إعادة عدّ الأذكار من الأول؟')) { delete azDay()[R.k]; save(); rReader(); } };
$('#slInp').onchange = e => { setHl('sleep', parseFloat(e.target.value) || 0); rHealth(); };
$('#wtInp').onchange = e => { setHl('weight', parseFloat(e.target.value) || 0); rHealth(); };

/* ============================================================
              🎓 تعلّمي — كورسات · كتب · ساعات مذاكرة
   ============================================================ */
let LNTAB = 'over', CSF = 'act', BKF = 'act';

const stMin = d => D.study[d || TODAY()] || 0;
const hrs = m => (m / 60).toFixed(m % 60 === 0 ? 0 : 1);
function studyStreak() {
  let st = 0;
  for (let i = 0; ; i++) {
    const d = new Date(); d.setDate(d.getDate() - i);
    if (stMin(iso(d)) > 0) st++;
    else if (i === 0) continue; else break;
  }
  return st;
}
const last7 = () => { const a = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); a.push(iso(d)); } return a; };

function rLearn() {
  if (LNTAB === 'courses') return rCourses();
  if (LNTAB === 'books') return rBooks();
  if (LNTAB === 'log') return rStudyLog();

  const wk = last7().reduce((s, d) => s + stMin(d), 0);
  const allMin = Object.values(D.study).reduce((a, b) => a + b, 0);
  const ac = D.courses.filter(c => !c.fin), ab = D.books.filter(b => b.status === 'act');
  $('#lnHero').innerHTML = `
    <div class="lb">ساعات المذاكرة هذا الأسبوع</div>
    <div class="bg">${hrs(wk)} <span style="font-size:15px;opacity:.8">ساعة</span></div>
    <div class="sb">النهاردة ${hrs(stMin())} ساعة · الإجمالي ${hrs(allMin)} ساعة</div>
    <div class="hr"></div>
    <div class="fx">
      <div><div class="k">🎓 تقدم الكورسات</div><div class="v">${ac.length ? Math.round(ac.reduce((s, c) => s + (c.done / c.total * 100), 0) / ac.length) : 0}%</div></div>
      <div><div class="k">📚 صفحات اتقرت</div><div class="v">${D.books.reduce((s, b) => s + (b.read || 0), 0)}</div></div>
    </div>`;
  $('#lnC').textContent = ac.length;
  $('#lnB').textContent = ab.length;
  $('#lnS').textContent = studyStreak();

  const days = last7(), vals = days.map(d => stMin(d)), mx = Math.max(...vals, 1);
  $('#lnChart').innerHTML = days.map((d, i) => {
    const dt = new Date(d + 'T00:00');
    return `<div><div class="lb" style="font-size:9px;direction:ltr">${vals[i] ? hrs(vals[i]) : ''}</div>
      <div class="b" style="height:${Math.max(3, vals[i] / mx * 78)}%;${d === TODAY() ? '' : 'opacity:.62'}"></div>
      <div class="lb">${AR_D3[dt.getDay()]}</div></div>`;
  }).join('');

  const act = [...ac.map(c => ({ ...c, _t: 'c' })), ...ab.map(b => ({ ...b, _t: 'b' }))];
  $('#lnActive').innerHTML = act.length ? act.map(x => x._t === 'c' ? crsHTML(x) : bookHTML(x)).join('')
    : EMPTY('🎓', 'مفيش حاجة جارية', '<span class="muted">ضيف كورس أو كتاب من زر +</span>');
}

/* ---------- كورسات ---------- */
function crsHTML(c) {
  const p = Math.min(100, (c.done || 0) / c.total * 100), fin = !!c.fin;
  const unit = c.unit === 'hr' ? 'ساعة' : 'درس';
  return `<div class="crs ${fin ? 'fin' : ''}">
    <div class="tp">
      <div class="avat" style="background:rgba(79,140,255,.16);color:var(--acc)">${fin ? '🎉' : '🎓'}</div>
      <div style="flex:1;min-width:0">
        <div class="nm">${esc(c.name)}</div>
        <div class="pv">${c.src ? esc(c.src) + ' · ' : ''}${c.done || 0} من ${c.total} ${unit}${fin && c.rate ? ' · ' + '★'.repeat(c.rate) : ''}</div>
      </div>
      <span class="pill" style="font-size:11px;font-weight:800;padding:4px 10px;border-radius:20px;background:${fin ? 'rgba(46,204,134,.18)' : 'var(--card2)'};color:${fin ? 'var(--ok)' : 'var(--dim)'}">${p.toFixed(0)}%</span>
      <button class="x" data-act="delCrs" data-id="${c.id}">✕</button>
    </div>
    <div class="bar" style="height:9px"><i style="width:${p}%;background:${fin ? 'var(--ok)' : 'linear-gradient(90deg,var(--acc),var(--pur))'}"></i></div>
    ${fin ? '' : `<div class="btns">
      <button data-act="crsM" data-id="${c.id}">−</button>
      <button class="pr" data-act="crsP" data-id="${c.id}">+ ${unit}</button>
      <button data-act="crsSet" data-id="${c.id}">✏️</button>
    </div>`}</div>`;
}
function rCourses() {
  let L = D.courses.filter(c => CSF === 'all' ? 1 : CSF === 'done' ? c.fin : !c.fin);
  $('#csList').innerHTML = L.length ? L.map(crsHTML).join('')
    : EMPTY('🎓', CSF === 'done' ? 'لسه ما خلّصتش كورس' : 'مفيش كورسات', '<span class="muted">اضغط + لإضافة كورس</span>');
}

/* ---------- كتب ---------- */
const BST = { act: 'بقراه', done: 'خلصته', want: 'نفسي أقراه' };
function bookHTML(b) {
  const p = b.pages ? Math.min(100, (b.read || 0) / b.pages * 100) : 0, fin = b.status === 'done';
  return `<div class="crs ${fin ? 'fin' : ''}">
    <div class="tp">
      <div class="avat" style="background:rgba(255,139,61,.16);color:#ff8b3d">${fin ? '✅' : b.status === 'want' ? '🔖' : '📖'}</div>
      <div style="flex:1;min-width:0">
        <div class="nm">${esc(b.name)}</div>
        <div class="pv">${b.author ? esc(b.author) + ' · ' : ''}${b.status === 'want' ? BST.want : `${b.read || 0} من ${b.pages} صفحة`}${fin && b.rate ? ' · <span class="stars">' + '★'.repeat(b.rate) + '</span>' : ''}</div>
      </div>
      ${b.status !== 'want' ? `<span class="pill" style="font-size:11px;font-weight:800;padding:4px 10px;border-radius:20px;background:${fin ? 'rgba(46,204,134,.18)' : 'var(--card2)'};color:${fin ? 'var(--ok)' : 'var(--dim)'}">${p.toFixed(0)}%</span>` : ''}
      <button class="x" data-act="delBk" data-id="${b.id}">✕</button>
    </div>
    ${b.status !== 'want' ? `<div class="bar" style="height:9px"><i style="width:${p}%;background:${fin ? 'var(--ok)' : 'linear-gradient(90deg,#ff8b3d,#ffb020)'}"></i></div>` : ''}
    ${fin ? '' : b.status === 'want' ? `<div class="btns"><button class="pr" data-act="bkStart" data-id="${b.id}">📖 ابدأ القراءة</button></div>`
      : `<div class="btns">
      <button data-act="bkM" data-id="${b.id}">−</button>
      <button class="pr" data-act="bkP" data-id="${b.id}">+ صفحات</button>
      <button data-act="bkSet" data-id="${b.id}">✏️</button>
    </div>`}</div>`;
}
function rBooks() {
  const L = D.books.filter(b => b.status === BKF);
  $('#bkList').innerHTML = L.length ? L.map(bookHTML).join('')
    : EMPTY('📚', BKF === 'done' ? 'لسه ما خلّصتش كتاب' : BKF === 'want' ? 'مفيش كتب في القائمة' : 'مفيش كتب بتقراها', '<span class="muted">اضغط + لإضافة كتاب</span>');
}

/* ---------- سجل الساعات ---------- */
function rStudyLog() {
  const t = stMin(), g = D.studyGoal || 60;
  $('#lgToday').textContent = hrs(t) + ' ساعة';
  $('#lgBar').style.width = Math.min(100, t / g * 100) + '%';
  $('#lgBar').style.background = t >= g ? 'var(--ok)' : 'linear-gradient(90deg,var(--acc),var(--pur))';
  $('#lgMsg').textContent = t >= g ? '🎉 حققت هدف النهاردة!' : `الهدف ${hrs(g)} ساعة · باقي ${hrs(g - t)}`;

  const days = Object.keys(D.study).filter(d => D.study[d] > 0).sort().reverse().slice(0, 30);
  $('#lgList').innerHTML = days.length ? days.map(d => {
    const dt = new Date(d + 'T00:00'), m = D.study[d], g2 = D.studyGoal || 60;
    return `<div class="item">
      <div class="avat" style="background:rgba(79,140,255,.16);color:var(--acc)">${m >= g2 ? '🎯' : '⏳'}</div>
      <div style="flex:1;min-width:0"><div class="tt">${AR_D[dt.getDay()]} ${dt.getDate()} ${AR_M[dt.getMonth()]}</div>
        <div class="st">${dLabel(d)}</div></div>
      <div class="amt" style="color:${m >= g2 ? 'var(--ok)' : 'var(--txt)'}">${hrs(m)} س</div>
      <button class="x" data-act="delSt" data-d="${d}">✕</button></div>`;
  }).join('') : EMPTY('⏳', 'مفيش جلسات', '<span class="muted">سجّل جلستك الأولى فوق</span>');
}

/* ---------- Sheets ---------- */
function sheetCourse(edit) {
  const c = edit ? D.courses.find(x => x.id === edit) : null;
  openSheet(`<div class="sh-t">🎓 ${c ? 'تعديل الكورس' : 'كورس جديد'}</div>
    <label>اسم الكورس</label><input id="c_n" value="${c ? esc(c.name) : ''}" placeholder="مثال: كورس بايثون">
    <label>المصدر (اختياري)</label><input id="c_s" value="${c ? esc(c.src || '') : ''}" placeholder="يوتيوب / Coursera / أكاديمية">
    <label>الوحدة</label>
    <div class="seg" id="c_u"><button data-v="lesson" class="${!c || c.unit !== 'hr' ? 'on' : ''}">دروس</button><button data-v="hr" class="${c && c.unit === 'hr' ? 'on' : ''}">ساعات</button></div>
    <div class="grid2"><div><label>الإجمالي</label><input type="number" inputmode="numeric" id="c_t" value="${c ? c.total : ''}" placeholder="0" style="direction:ltr;text-align:center"></div>
    <div><label>خلصت كام؟</label><input type="number" inputmode="numeric" id="c_d" value="${c ? (c.done || 0) : 0}" placeholder="0" style="direction:ltr;text-align:center"></div></div>
    <button class="btn" id="c_ok">${c ? 'حفظ' : 'ابدأ الكورس'}</button>
    ${c ? `<button class="btn g" id="c_fin">🎉 خلّصت الكورس</button>` : ''}`);
  seg('#c_u');
  $('#c_ok').onclick = () => {
    const n = $('#c_n').value.trim(), t = +$('#c_t').value || 0;
    if (!n) return toast('اكتب اسم الكورس');
    if (t <= 0) return toast('اكتب العدد الإجمالي');
    const d = Math.max(0, Math.min(t, +$('#c_d').value || 0));
    if (c) { Object.assign(c, { name: n, src: $('#c_s').value.trim(), total: t, done: d, unit: segv('#c_u') }); }
    else D.courses.push({ id: uid(), name: n, src: $('#c_s').value.trim(), total: t, done: d, unit: segv('#c_u'), fin: false, rate: 0 });
    save(); closeSheet(); render(); toast(c ? 'اتحفظ ✅' : 'يلا نتعلّم! 🎓');
  };
  if (c) $('#c_fin').onclick = () => { closeSheet(); setTimeout(() => sheetRate('c', c.id), 250); };
  setTimeout(() => $('#c_n').focus(), 300);
}
function sheetBook(edit) {
  const b = edit ? D.books.find(x => x.id === edit) : null;
  openSheet(`<div class="sh-t">📚 ${b ? 'تعديل الكتاب' : 'كتاب جديد'}</div>
    <label>اسم الكتاب</label><input id="b_n" value="${b ? esc(b.name) : ''}" placeholder="مثال: فن اللامبالاة">
    <label>المؤلف (اختياري)</label><input id="b_a" value="${b ? esc(b.author || '') : ''}" placeholder="اسم الكاتب">
    <div class="grid2"><div><label>عدد الصفحات</label><input type="number" inputmode="numeric" id="b_p" value="${b ? b.pages : ''}" placeholder="0" style="direction:ltr;text-align:center"></div>
    <div><label>قريت كام؟</label><input type="number" inputmode="numeric" id="b_r" value="${b ? (b.read || 0) : 0}" placeholder="0" style="direction:ltr;text-align:center"></div></div>
    <label>الحالة</label>
    <div class="seg" id="b_s"><button data-v="act" class="${!b || b.status === 'act' ? 'on' : ''}">بقراه</button><button data-v="want" class="${b && b.status === 'want' ? 'on' : ''}">نفسي أقراه</button></div>
    <button class="btn" id="b_ok">${b ? 'حفظ' : 'أضف الكتاب'}</button>
    ${b ? `<button class="btn g" id="b_fin">✅ خلّصت الكتاب</button>` : ''}`);
  seg('#b_s');
  $('#b_ok').onclick = () => {
    const n = $('#b_n').value.trim(); if (!n) return toast('اكتب اسم الكتاب');
    const pg = +$('#b_p').value || 0, rd = Math.max(0, Math.min(pg || 99999, +$('#b_r').value || 0));
    if (b) Object.assign(b, { name: n, author: $('#b_a').value.trim(), pages: pg, read: rd, status: segv('#b_s') });
    else D.books.push({ id: uid(), name: n, author: $('#b_a').value.trim(), pages: pg, read: rd, status: segv('#b_s'), rate: 0 });
    save(); closeSheet(); render(); toast(b ? 'اتحفظ ✅' : 'قراءة ممتعة 📖');
  };
  if (b) $('#b_fin').onclick = () => { closeSheet(); setTimeout(() => sheetRate('b', b.id), 250); };
  setTimeout(() => $('#b_n').focus(), 300);
}
function sheetRate(type, id) {
  const o = type === 'c' ? D.courses.find(x => x.id === id) : D.books.find(x => x.id === id);
  openSheet(`<div class="sh-t">${type === 'c' ? '🎉 خلّصت الكورس!' : '✅ خلّصت الكتاب!'}</div>
    <div class="muted" style="margin-bottom:12px">${esc(o.name)}</div>
    <label>تقييمك</label>
    <div class="chips" id="r_s">${[1, 2, 3, 4, 5].map(v => `<button class="chip" data-v="${v}" style="font-size:17px;padding:9px 14px">${'★'.repeat(v)}</button>`).join('')}</div>
    <button class="btn" id="r_ok">تم ✔</button>`);
  $$('#r_s .chip').forEach(bb => bb.onclick = () => { $$('#r_s .chip').forEach(x => x.classList.remove('on')); bb.classList.add('on'); });
  $('#r_ok').onclick = () => {
    const r = +($('#r_s .chip.on') || {}).dataset?.v || 0;
    if (type === 'c') { o.fin = true; o.done = o.total; o.rate = r; }
    else { o.status = 'done'; o.read = o.pages || o.read; o.rate = r; }
    save(); closeSheet(); render(); toast('مبروك! 🎉 إنجاز جديد');
  };
}
function sheetAmount(title, label, cb, def) {
  openSheet(`<div class="sh-t">${title}</div>
    <label>${label}</label>
    <input type="number" inputmode="numeric" id="q_v" value="${def || ''}" placeholder="0" style="font-size:26px;font-weight:800;text-align:center;direction:ltr">
    <button class="btn" id="q_o">حفظ</button>`);
  $('#q_o').onclick = () => { const v = +$('#q_v').value || 0; closeSheet(); cb(v); };
  setTimeout(() => $('#q_v').focus(), 300);
}

/* ============================================================
                📋 المراجعة الأسبوعية (كل جمعة)
   ============================================================ */
function weekRange(end) {
  const e = end ? new Date(end + 'T00:00') : new Date();
  const a = []; for (let i = 6; i >= 0; i--) { const d = new Date(e); d.setDate(e.getDate() - i); a.push(iso(d)); }
  return a;
}
function weekStats(days) {
  const inRange = d => days.includes(d);
  const tasks = D.tasks.filter(t => inRange(t.date));
  const tDone = tasks.filter(t => t.done).length;
  let sIn = 0, sJam = 0;
  days.forEach(d => { sIn += Object.keys(D.salah[d] || {}).length; sJam += Object.values(D.salah[d] || {}).filter(v => v === 2).length; });
  const sunan = days.reduce((s, d) => s + Object.keys(D.sunan[d] || {}).length, 0);
  const azk = days.reduce((s, d) => {
    const a = D.azkar[d] || {};
    return s + AZ_PACKS.filter(p => { const l = a[p.k] || {}; return p.items.every((it, i) => (l[i] || 0) >= it.c); }).length;
  }, 0);
  const money = { in: 0, out: 0 };
  D.tx.forEach(t => { if (inRange(t.date)) { if (t.type === 'in') money.in += +t.amt || 0; else money.out += +t.amt || 0; } });
  const study = days.reduce((s, d) => s + (D.study[d] || 0), 0);
  const water = days.reduce((s, d) => s + ((D.health[d] || {}).water || 0), 0);
  const slp = days.map(d => (D.health[d] || {}).sleep).filter(Boolean);
  const pomo = days.reduce((s, d) => s + ((D.pomo.log || {})[d] || 0), 0);
  const gw = D.gym.filter(w => days.includes(w.date));
  const gymVol = gw.reduce((s, w) => s + wkVolume(w), 0);
  const gymPR = gw.reduce((s, w) => s + (w.prs || 0), 0);
  const habits = days.reduce((s, d) => s + D.habits.filter(h => (h.log || []).includes(d)).length, 0);
  return {
    tasks: tasks.length, tDone, salah: sIn, sJam, sunan, azkar: azk,
    mIn: money.in, mOut: money.out, study, water,
    sleep: slp.length ? (slp.reduce((a, b) => a + b, 0) / slp.length) : 0,
    pomo, habits, habitMax: D.habits.length * 7,
    gym: gw.length, gymVol, gymPR
  };
}
function reviewScore(S) {
  let pts = 0, max = 0;
  max += 35; pts += Math.min(35, S.salah);                       // صلوات
  max += 20; pts += S.tasks ? Math.round(S.tDone / S.tasks * 20) : 20;
  max += 15; pts += Math.min(15, Math.round(S.study / 60 * 3));   // 5 ساعات = كامل
  max += 10; pts += Math.min(10, S.azkar);
  max += 10; pts += Math.min(10, Math.round(S.sunan / 2));
  max += 10; pts += S.habitMax ? Math.round(S.habits / S.habitMax * 10) : 10;
  max += 10; pts += Math.min(10, S.gym * 3);
  return Math.max(0, Math.min(100, Math.round(pts / max * 100)));
}
function lastFriday() {
  const d = new Date();
  const diff = (d.getDay() - 5 + 7) % 7;   // 5 = الجمعة
  d.setDate(d.getDate() - diff);
  return iso(d);
}
const isFriday = () => new Date().getDay() === 5;

function rHomeReview() {
  const box = $('#homeReview'); if (!box) return;
  const fr = lastFriday(), seen = (D.reviews[fr] || {}).seen;
  if (!isFriday() || seen) { box.innerHTML = ''; return; }
  box.innerHTML = `<div class="banner" data-act="openRv">
    <div style="font-size:24px">📋</div>
    <div style="flex:1;min-width:0"><b style="font-size:14.5px">مراجعة الأسبوع جاهزة</b>
      <div class="muted" style="margin-top:3px">النهاردة الجمعة — شوف ملخص أسبوعك</div></div>
    <span style="color:var(--pur);font-size:19px">❮</span></div>`;
}

function rReview() {
  const days = weekRange(), S = weekStats(days), sc = reviewScore(S);
  const fr = lastFriday();
  D.reviews[fr] = D.reviews[fr] || {}; D.reviews[fr].seen = 1; save();

  const grade = sc >= 85 ? ['ممتاز', '🏆'] : sc >= 70 ? ['كويس جدًا', '🌟'] : sc >= 50 ? ['كويس', '👍'] : sc >= 30 ? ['محتاج تركيز', '💪'] : ['أسبوع جديد بداية جديدة', '🌱'];
  const d0 = new Date(days[0] + 'T00:00'), d6 = new Date(days[6] + 'T00:00');
  const row = (ic, col, name, val, sub, pct) => `<div class="rvrow">
      <div class="ic" style="background:${col}22;color:${col}">${ic}</div>
      <div style="flex:1;min-width:0"><div style="font-size:14px;font-weight:700">${name}</div>
        ${sub ? `<div class="muted" style="font-size:11.5px;margin-top:2px">${sub}</div>` : ''}
        ${pct != null ? `<div class="rvbar"><i style="width:${pct}%;background:${col}"></i></div>` : ''}</div>
      <div class="v" style="color:${col}">${val}</div></div>`;

  const tips = [];
  if (S.salah < 30) tips.push('🕌 حاول تحافظ على الخمس صلوات — بدايتها الفجر');
  if (S.sJam < 7) tips.push('🕌 جرّب تصلي في الجماعة أكتر — الأجر 27 ضعف');
  if (S.study < 300) tips.push('📚 خصّص ساعة مذاكرة يوميًا — البومودورو هيساعدك');
  if (S.azkar < 7) tips.push('📿 أذكار الصباح والمساء ما بتاخدش 5 دقايق');
  if (S.mOut > S.mIn && S.mIn > 0) tips.push('💰 مصروفك أكتر من دخلك الأسبوع ده — راجع الفئات');
  if (S.water < 40) tips.push('💧 اشرب مية أكتر — الهدف 8 كوبايات يوميًا');
  if (S.tasks && S.tDone / S.tasks < .6) tips.push('✅ قلّل عدد المهام اليومية وركّز على الأهم');
  if (S.gym === 0) tips.push('🏋️ ما تمرنتش الأسبوع ده — ابدأ بتمرين خفيف');
  else if (S.gym < 3) tips.push('🏋️ حاول توصل 3-4 تمارين في الأسبوع');
  if (!tips.length) tips.push('🎉 ما شاء الله — أسبوع متوازن، حافظ على المستوى ده!');

  $('#rvBox').innerHTML = `
    <div class="rvh">
      <div class="t">${grade[1]} أسبوعك كان ${grade[0]}</div>
      <div class="s">${d0.getDate()} ${AR_M[d0.getMonth()]} — ${d6.getDate()} ${AR_M[d6.getMonth()]} ${d6.getFullYear()}</div>
      <div class="sc">${sc}<span style="font-size:19px;opacity:.8">/100</span></div>
    </div>

    <div class="sec">🕌 العبادات</div>
    ${row('🕌', '#2ecc86', 'الصلوات', S.salah + '/35', `منها ${S.sJam} في جماعة`, S.salah / 35 * 100)}
    ${row('🌙', '#a468ff', 'السنن والنوافل', S.sunan, 'ركعات نافلة الأسبوع', Math.min(100, S.sunan / 56 * 100))}
    ${row('📿', '#ffb020', 'حزم الأذكار', S.azkar, 'حزمة كاملة الأسبوع', Math.min(100, S.azkar / 14 * 100))}

    <div class="sec">📈 الإنتاجية</div>
    ${row('✅', '#4f8cff', 'المهام', `${S.tDone}/${S.tasks}`, S.tasks ? Math.round(S.tDone / S.tasks * 100) + '% إنجاز' : 'مفيش مهام', S.tasks ? S.tDone / S.tasks * 100 : 0)}
    ${row('⏳', '#22c8d8', 'ساعات المذاكرة', hrs(S.study) + ' س', `${S.pomo} جلسة تركيز`, Math.min(100, S.study / 600 * 100))}
    ${row('🔥', '#ff8b3d', 'العادات', S.habits + (S.habitMax ? '/' + S.habitMax : ''), 'مرة اتنفذت', S.habitMax ? S.habits / S.habitMax * 100 : 0)}

    <div class="sec">💰 الفلوس</div>
    ${row('⬇️', '#2ecc86', 'الدخل', money(S.mIn), '', null)}
    ${row('⬆️', '#ff5d6c', 'المصروف', money(S.mOut), `المتوسط ${money(S.mOut / 7)} يوميًا`, null)}
    ${row(S.mIn - S.mOut >= 0 ? '💚' : '⚠️', S.mIn - S.mOut >= 0 ? '#2ecc86' : '#ff5d6c', 'الصافي', money(S.mIn - S.mOut), '', null)}

    <div class="sec">🏋️ الجيم</div>
    ${row('🏋️', '#22c8d8', 'تمارين الأسبوع', S.gym, S.gymVol ? `الحجم ${Math.round(S.gymVol).toLocaleString('en-US')} كجم` : 'ما تمرنتش', Math.min(100, S.gym / 4 * 100))}
    ${S.gymPR ? row('🏆', '#ffb020', 'أرقام قياسية جديدة', S.gymPR, 'كسرت رقمك القديم!', null) : ''}

    <div class="sec">💪 الصحة</div>
    ${row('💧', '#22c8d8', 'المياه', S.water + ' كوب', `المتوسط ${(S.water / 7).toFixed(1)} يوميًا`, Math.min(100, S.water / 56 * 100))}
    ${row('😴', '#a468ff', 'متوسط النوم', S.sleep ? S.sleep.toFixed(1) + ' س' : '—', S.sleep >= 7 ? 'نوم كافي 👍' : S.sleep ? 'حاول تنام أكتر' : 'ما سجلتش', null)}

    <div class="sec">💡 نصايح للأسبوع الجاي</div>
    <div class="card">${tips.map(t => `<div style="padding:9px 0;border-bottom:1px solid var(--line);font-size:13.5px;line-height:1.65">${t}</div>`).join('')}</div>

    <div class="sec">✍️ ملاحظاتك على الأسبوع</div>
    <textarea id="rvNote" placeholder="إيه اللي مشي كويس؟ وإيه اللي محتاج يتحسّن؟" style="min-height:96px">${esc((D.reviews[fr] || {}).note || '')}</textarea>
    <button class="btn" id="rvSave">حفظ المراجعة</button>
    <div class="muted" style="text-align:center;margin-top:12px;font-size:11.5px">📅 المراجعة بتتحدث كل جمعة تلقائيًا</div>`;

  $('#rvSave').onclick = () => {
    D.reviews[fr] = D.reviews[fr] || {};
    D.reviews[fr].note = $('#rvNote').value.trim();
    D.reviews[fr].score = sc;
    save(); toast('اتحفظت المراجعة ✅');
  };
}

/* ---------- أحداث تعلّمي والمراجعة ---------- */
document.addEventListener('click', e => {
  const lt = e.target.closest('#lnTabs .tab');
  if (lt) { LNTAB = lt.dataset.l; $$('#lnTabs .tab').forEach(x => x.classList.toggle('on', x === lt));
    $$('#p-learn .sub').forEach(x => x.style.display = x.id === 'l-' + LNTAB ? '' : 'none'); return rLearn(); }
  const cf = e.target.closest('#csF .tab');
  if (cf) { CSF = cf.dataset.c; $$('#csF .tab').forEach(x => x.classList.toggle('on', x === cf)); return rCourses(); }
  const bf = e.target.closest('#bkF .tab');
  if (bf) { BKF = bf.dataset.b; $$('#bkF .tab').forEach(x => x.classList.toggle('on', x === bf)); return rBooks(); }

  const a = e.target.closest('[data-act]'); if (!a) return;
  const id = a.dataset.id;
  switch (a.dataset.act) {
    case 'crsP': { const c = D.courses.find(x => x.id === id); c.done = Math.min(c.total, (c.done || 0) + 1); save(); render();
      if (c.done >= c.total) setTimeout(() => sheetRate('c', c.id), 200); break; }
    case 'crsM': { const c = D.courses.find(x => x.id === id); c.done = Math.max(0, (c.done || 0) - 1); save(); render(); break; }
    case 'crsSet': sheetCourse(id); break;
    case 'delCrs': if (confirm('حذف الكورس؟')) { D.courses = D.courses.filter(x => x.id !== id); save(); render(); } break;
    case 'bkP': { const b = D.books.find(x => x.id === id);
      sheetAmount('📖 قريت كام صفحة؟', 'عدد الصفحات اللي قريتها دلوقتي', v => {
        b.read = Math.min(b.pages || 99999, (b.read || 0) + v); save(); render();
        if (b.pages && b.read >= b.pages) setTimeout(() => sheetRate('b', b.id), 200); else if (v) toast('👏 كمّل');
      }, 10); break; }
    case 'bkM': { const b = D.books.find(x => x.id === id); b.read = Math.max(0, (b.read || 0) - 10); save(); render(); break; }
    case 'bkSet': sheetBook(id); break;
    case 'bkStart': { const b = D.books.find(x => x.id === id); b.status = 'act'; save(); BKF = 'act';
      $$('#bkF .tab').forEach(x => x.classList.toggle('on', x.dataset.b === 'act')); render(); toast('قراءة ممتعة 📖'); break; }
    case 'delBk': if (confirm('حذف الكتاب؟')) { D.books = D.books.filter(x => x.id !== id); save(); render(); } break;
    case 'lgAdd': { const m = +a.dataset.m;
      if (m === 0) sheetAmount('⏳ سجّل جلسة', 'كام دقيقة ذاكرت؟', v => { if (v > 0) { D.study[TODAY()] = (D.study[TODAY()] || 0) + v; save(); render(); toast('اتسجّلت ✅'); } }, 45);
      else { D.study[TODAY()] = (D.study[TODAY()] || 0) + m; save(); render(); toast(`+${m} دقيقة ⏳`); }
      break; }
    case 'lgGoal': sheetAmount('🎯 هدف المذاكرة اليومي', 'كام دقيقة في اليوم؟', v => { D.studyGoal = Math.max(1, v || 60); save(); render(); toast('اتحفظ الهدف 🎯'); }, D.studyGoal || 60); break;
    case 'delSt': if (confirm('حذف جلسات اليوم ده؟')) { delete D.study[a.dataset.d]; save(); render(); } break;
    case 'openRv': go('review'); break;
  }
});

/* تذكير المراجعة يوم الجمعة */
function reviewTick() {
  if (!isFriday()) return;
  const fr = lastFriday();
  const r = D.reviews[fr] || {};
  if (r.notified || r.seen) return;
  const h = new Date().getHours();
  if (h < 18) return;                       // بعد العصر/المغرب
  D.reviews[fr] = Object.assign(r, { notified: 1 }); save();
  fire('📋 مراجعة الأسبوع', 'شوف ملخص أسبوعك ونصايح للأسبوع الجاي');
}
setInterval(reviewTick, 60000);

/* ============ إقلاع ============
   ملاحظة: بيشتغل بعد ما كل الملف يتحمّل، عشان أي كود يتضاف بعدين ما يكسرش الإقلاع */
function boot() { applyTheme(); applyFixed(); go('home'); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else setTimeout(boot, 0);

/* ============================================================
                  🏋️ الجيم — تمارين وأوزان وأرقام
   ============================================================ */
let GYTAB = 'today', EXK = null;

/* ---- حسابات ---- */
// صياغة عربية سليمة للعدد: تمرين / تمرينين / 3 تمارين
function nWk(n) { return n === 0 ? 'ولا تمرين' : n === 1 ? 'تمرين واحد' : n === 2 ? 'تمرينين' : n <= 10 ? n + ' تمارين' : n + ' تمرين'; }
function nSet(n) { return n === 1 ? 'ست واحد' : n === 2 ? 'ستّين' : n <= 10 ? n + ' ستات' : n + ' ست'; }
function nMin(n) { return n < 1 ? 'أقل من دقيقة' : n === 1 ? 'دقيقة' : n === 2 ? 'دقيقتين' : n <= 10 ? n + ' دقايق' : n + ' دقيقة'; }

function wkVolume(w) {
  return (w.ex || []).reduce((s, e) => s + (e.sets || []).reduce((a, st) =>
    a + ((+st.w || 0) * (+st.r || 0)), 0), 0);
}
const wkSets = w => (w.ex || []).reduce((s, e) => s + (e.sets || []).length, 0);
const gymWeek = () => { const d = last7(); return D.gym.filter(w => d.includes(w.date)).length; };
function gymStreak() {
  const dates = [...new Set(D.gym.map(w => w.date))].sort().reverse();
  if (!dates.length) return 0;
  let st = 0;
  for (let i = 0; ; i++) {
    const d = new Date(); d.setDate(d.getDate() - i);
    if (dates.includes(iso(d))) st++;
    else if (i === 0) continue; else break;
  }
  return st;
}
/* أفضل رقم لكل تمرين */
function allPRs() {
  const pr = {};
  D.gym.forEach(w => (w.ex || []).forEach(e => {
    const t = exOf(e.k).t;
    (e.sets || []).forEach(st => {
      const cur = pr[e.k];
      if (t === 'w') {
        const v = +st.w || 0; if (!v) return;
        if (!cur || v > cur.w || (v === cur.w && (+st.r || 0) > cur.r))
          pr[e.k] = { w: v, r: +st.r || 0, date: w.date, e1: e1rm(v, +st.r || 0) };
      } else if (t === 'b') {
        const v = +st.r || 0; if (!v) return;
        if (!cur || v > cur.r) pr[e.k] = { w: 0, r: v, date: w.date };
      } else {
        const v = +st.t || 0; if (!v) return;
        if (!cur || v > cur.t) pr[e.k] = { t: v, date: w.date };
      }
    });
  }));
  return pr;
}
/* هل الست ده رقم قياسي؟ (قبل الحفظ) */
function isPR(exk, st, exclLive) {
  const t = exOf(exk).t, pr = allPRs()[exk];
  if (!pr) return true;
  if (t === 'w') return (+st.w || 0) > pr.w || ((+st.w || 0) === pr.w && (+st.r || 0) > pr.r);
  if (t === 'b') return (+st.r || 0) > pr.r;
  return (+st.t || 0) > (pr.t || 0);
}
/* آخر أداء للتمرين */
function lastPerf(exk) {
  for (let i = D.gym.length - 1; i >= 0; i--) {
    const e = (D.gym[i].ex || []).find(x => x.k === exk);
    if (e && e.sets && e.sets.length) return { sets: e.sets, date: D.gym[i].date };
  }
  return null;
}

/* ---- عرض الست ---- */
function setTxt(exk, st) {
  const t = exOf(exk).t;
  if (t === 'w') return `${st.w || 0} كجم × ${st.r || 0}`;
  if (t === 'b') return `${st.r || 0} تكرار`;
  const sec = +st.t || 0;
  return sec >= 60 ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} دقيقة` : `${sec} ثانية`;
}

/* ---- الصفحة الرئيسية للجيم ---- */
function rGym() {
  if (GYTAB === 'hist') return rGymHist();
  if (GYTAB === 'pr') return rGymPR();
  if (GYTAB === 'body') return rBody();

  // جلسة جارية
  $('#gyLive').innerHTML = D.live ? `<div class="live">
    <div class="t">🔴 تمرين شغال: ${esc(D.live.name)}</div>
    <div class="s">${(D.live.ex || []).length} تمرين · ${nSet(wkSets(D.live))} · ${Math.round(wkVolume(D.live)).toLocaleString('en-US')} كجم حجم</div>
    <div class="rw">
      <button data-act="gyOpen">📝 كمّل التمرين</button>
      <button data-act="gyFin">✅ إنهاء</button>
    </div></div>` : '';

  const wk = last7(), vols = wk.map(d => D.gym.filter(w => w.date === d).reduce((s, w) => s + wkVolume(w), 0));
  const totVol = vols.reduce((a, b) => a + b, 0);
  const all = D.gym.length, prs = Object.keys(allPRs()).length;
  $('#gyHero').innerHTML = `
    <div class="lb">حجم التدريب هذا الأسبوع</div>
    <div class="bg">${Math.round(totVol).toLocaleString('en-US')} <span style="font-size:15px;opacity:.8">كجم</span></div>
    <div class="sb">${nWk(gymWeek())} الأسبوع ده · ${all} إجمالًا</div>
    <div class="hr"></div>
    <div class="fx">
      <div><div class="k">🏆 أرقام قياسية</div><div class="v">${prs}</div></div>
      <div><div class="k">📊 متوسط الحجم</div><div class="v">${all ? Math.round(D.gym.reduce((s, w) => s + wkVolume(w), 0) / all).toLocaleString('en-US') : 0} كجم</div></div>
    </div>`;
  $('#gyW').textContent = gymWeek();
  $('#gyS').textContent = gymStreak();
  $('#gyP').textContent = prs;

  const mx = Math.max(...vols, 1);
  $('#gyChart').innerHTML = wk.map((d, i) => {
    const dt = new Date(d + 'T00:00');
    return `<div><div class="lb" style="font-size:9px;direction:ltr">${vols[i] ? Math.round(vols[i] / 1000) + 'k' : ''}</div>
      <div class="b" style="height:${Math.max(3, vols[i] / mx * 78)}%;background:linear-gradient(180deg,#22c8d8,#1f6f78);${d === TODAY() ? '' : 'opacity:.62'}"></div>
      <div class="lb">${AR_D3[dt.getDay()]}</div></div>`;
  }).join('');

  $('#gyProg').innerHTML = PROGRAMS.map(p => `
    <button class="pack" data-act="gyStart" data-p="${p.k}">
      <div class="ic" style="background:rgba(34,200,216,.16);color:#22c8d8">${p.e}</div>
      <div style="flex:1;min-width:0"><div class="nm">${p.n}</div><div class="hi">${p.d} · ${p.ex.length} تمارين</div></div>
      <span style="color:var(--dim2);font-size:19px;line-height:1;unicode-bidi:isolate">❮</span></button>`).join('')
    + `<button class="pack" data-act="gyStart" data-p="" style="border-style:dashed">
      <div class="ic" style="background:var(--card2)">➕</div>
      <div style="flex:1;min-width:0"><div class="nm">تمرين فاضي</div><div class="hi">اختار تمارينك بنفسك</div></div>
      <span style="color:var(--dim2);font-size:19px;line-height:1;unicode-bidi:isolate">❮</span></button>`;
}

/* ---- بدء تمرين ---- */
function startWorkout(progKey) {
  if (D.live && !confirm('في تمرين شغال — تبدأ واحد جديد وتلغي القديم؟')) return;
  const pg = PROGRAMS.find(p => p.k === progKey);
  D.live = { id: uid(), date: TODAY(), name: pg ? pg.n : 'تمرين حر', start: Date.now(),
    ex: pg ? pg.ex.map(k => ({ k, sets: [] })) : [] };
  save(); GYTAB = 'today';
  go('gym'); openLive();
}
function openLive() { EXK = '__live'; go('exdet'); }

/* ---- شاشة التمرين الجاري ---- */
function rExDet() {
  if (EXK === '__live') return rLiveWorkout();
  const ex = exOf(EXK), m = musOf(ex.m);
  $('#exTitle').textContent = ex.n;
  $('#exSub').textContent = m.e + ' ' + m.n;

  const hist = [];
  D.gym.forEach(w => { const e = (w.ex || []).find(x => x.k === EXK); if (e && e.sets.length) hist.push({ date: w.date, sets: e.sets }); });
  hist.reverse();
  const pr = allPRs()[EXK];

  const vols = hist.slice(0, 10).reverse().map(h => h.sets.reduce((s, st) => s + (+st.w || 0) * (+st.r || 0), 0));
  const best = hist.slice(0, 10).reverse().map(h => Math.max(0, ...h.sets.map(st => +st.w || +st.r || +st.t || 0)));
  const mx = Math.max(...best, 1);

  $('#exBox').innerHTML = `
    ${pr ? `<div class="prbig"><div class="t">🏆 ${ex.t === 'w' ? pr.w + ' كجم × ' + pr.r : ex.t === 'b' ? pr.r + ' تكرار' : setTxt(EXK, pr)}</div>
      <div class="s">أفضل رقم ليك · ${dLabel(pr.date)}${ex.t === 'w' && pr.e1 ? ' · 1RM تقديري ' + pr.e1 + ' كجم' : ''}</div></div>` : ''}
    ${hist.length > 1 ? `<div class="card"><div class="muted" style="margin-bottom:4px">📈 تطور ${ex.t === 'w' ? 'أعلى وزن' : 'أعلى تكرار'}</div>
      <div class="chart">${best.map((v, i) => `<div><div class="lb" style="font-size:9px;direction:ltr">${v || ''}</div>
        <div class="b" style="height:${Math.max(3, v / mx * 78)}%;background:linear-gradient(180deg,${m.c},${m.c}88)"></div>
        <div class="lb">${i + 1}</div></div>`).join('')}</div></div>` : ''}
    <div class="sec">📋 آخر الجلسات</div>
    ${hist.length ? hist.slice(0, 15).map(h => `<div class="exc">
      <div class="hd"><div class="avat" style="background:${m.c}22;color:${m.c}">📅</div>
        <div style="flex:1"><div class="nm" style="font-size:14px">${dLabel(h.date)}</div>
          <div class="mt">${h.sets.length} ستات · حجم ${Math.round(h.sets.reduce((s, st) => s + (+st.w || 0) * (+st.r || 0), 0)).toLocaleString('en-US')} كجم</div></div></div>
      <div class="sets">${h.sets.map((st, i) => `<div class="setrow"><div class="no">${i + 1}</div>
        <span class="val">${setTxt(EXK, st)}</span></div>`).join('')}</div></div>`).join('')
      : EMPTY('📋', 'لسه ما عملتش التمرين ده')}`;
}

function rLiveWorkout() {
  const L = D.live;
  if (!L) { go('gym'); return; }
  $('#exTitle').textContent = '🔴 ' + L.name;
  const mins = Math.round((Date.now() - (L.start || Date.now())) / 60000);
  $('#exSub').textContent = `${nMin(mins)} · ${nSet(wkSets(L))} · ${Math.round(wkVolume(L)).toLocaleString('en-US')} كجم`;

  $('#exBox').innerHTML = (L.ex || []).map((e, ei) => {
    const ex = exOf(e.k), m = musOf(ex.m), lp = lastPerf(e.k), pr = allPRs()[e.k];
    return `<div class="exc">
      <div class="hd">
        <div class="avat" style="background:${m.c}22;color:${m.c}">${m.e}</div>
        <div style="flex:1;min-width:0"><div class="nm">${ex.n}</div>
          <div class="mt">${m.n}${pr ? ' · 🏆 ' + (ex.t === 'w' ? pr.w + ' كجم × ' + pr.r : ex.t === 'b' ? pr.r + ' تكرار' : setTxt(e.k, pr)) : ''}</div></div>
        <button class="x" data-act="gyDelEx" data-i="${ei}">✕</button>
      </div>
      ${lp ? `<div class="muted" style="font-size:11px;margin-top:8px">آخر مرة (${dLabel(lp.date)}): ${lp.sets.map(st => setTxt(e.k, st)).join(' · ')}</div>` : ''}
      <div class="sets">${(e.sets || []).map((st, si) => `<div class="setrow">
        <div class="no">${si + 1}</div>
        <span class="val">${setTxt(e.k, st)}</span>
        ${st.pr ? '<span class="pr">🏆 رقم جديد</span>' : ''}
        <span class="sp" style="flex:1"></span>
        <button class="x" data-act="gyDelSet" data-i="${ei}" data-s="${si}">✕</button></div>`).join('')}</div>
      <button class="addset" data-act="gyAddSet" data-i="${ei}">➕ ضيف ست</button>
    </div>`;
  }).join('') + `
    <button class="btn g" data-act="gyAddEx" style="margin-top:6px">➕ ضيف تمرين</button>
    <button class="btn" data-act="gyFin">✅ إنهاء التمرين وحفظه</button>
    <button class="btn g" data-act="gyCancel" style="color:var(--bad)">🗑️ إلغاء التمرين</button>`;
}

/* ---- إضافة ست ---- */
function sheetAddSet(ei) {
  const e = D.live.ex[ei], ex = exOf(e.k), lp = lastPerf(e.k);
  const prev = (e.sets || [])[e.sets.length - 1] || (lp ? lp.sets[lp.sets.length - 1] : null);
  const pr = allPRs()[e.k];
  openSheet(`<div class="sh-t">${ex.n}</div>
    ${pr ? `<div class="muted" style="margin-bottom:10px">🏆 رقمك القياسي: ${ex.t === 'w' ? pr.w + ' كجم × ' + pr.r : ex.t === 'b' ? pr.r + ' تكرار' : setTxt(e.k, pr)}</div>` : ''}
    ${ex.t === 'w' ? `<div class="grid2">
      <div><label>الوزن (كجم)</label><input type="number" inputmode="decimal" step="0.5" id="s_w" value="${prev ? prev.w : ''}" placeholder="0" style="font-size:23px;font-weight:800;text-align:center;direction:ltr"></div>
      <div><label>التكرار</label><input type="number" inputmode="numeric" id="s_r" value="${prev ? prev.r : ''}" placeholder="0" style="font-size:23px;font-weight:800;text-align:center;direction:ltr"></div></div>
      <div class="chips" style="margin-top:10px">${[-5, -2.5, 2.5, 5].map(v => `<button class="chip" data-w="${v}">${v > 0 ? '+' : ''}${v} كجم</button>`).join('')}</div>
      <div class="muted" id="s_i" style="margin-top:10px">—</div>`
      : ex.t === 'b' ? `<label>عدد التكرارات</label>
      <input type="number" inputmode="numeric" id="s_r" value="${prev ? prev.r : ''}" placeholder="0" style="font-size:27px;font-weight:800;text-align:center;direction:ltr">
      <div class="chips" style="margin-top:10px">${[5, 10, 15, 20, 25, 30].map(v => `<button class="chip" data-r="${v}">${v}</button>`).join('')}</div>`
      : `<label>المدة (ثانية)</label>
      <input type="number" inputmode="numeric" id="s_t" value="${prev ? prev.t : ''}" placeholder="0" style="font-size:27px;font-weight:800;text-align:center;direction:ltr">
      <div class="chips" style="margin-top:10px">${[30, 45, 60, 90, 120, 300, 600].map(v => `<button class="chip" data-t="${v}">${v >= 60 ? (v / 60) + ' د' : v + ' ث'}</button>`).join('')}</div>`}
    <button class="btn" id="s_ok">✔ سجّل الست</button>`);

  const upd = () => {
    if (ex.t !== 'w') return;
    const w = +$('#s_w').value || 0, r = +$('#s_r').value || 0;
    const one = e1rm(w, r);
    let msg = one ? `1RM تقديري: ${one} كجم` : '—';
    if (w && r && isPR(e.k, { w, r })) msg += ' · 🏆 ده هيبقى رقم قياسي!';
    $('#s_i').textContent = msg;
  };
  if (ex.t === 'w') {
    $('#s_w').oninput = upd; $('#s_r').oninput = upd; upd();
    $$('.chip[data-w]').forEach(b => b.onclick = () => { $('#s_w').value = Math.max(0, (+$('#s_w').value || 0) + parseFloat(b.dataset.w)); upd(); });
  }
  $$('.chip[data-r]').forEach(b => b.onclick = () => { $('#s_r').value = b.dataset.r; });
  $$('.chip[data-t]').forEach(b => b.onclick = () => { $('#s_t').value = b.dataset.t; });

  $('#s_ok').onclick = () => {
    const st = {};
    if (ex.t === 'w') { st.w = parseFloat($('#s_w').value) || 0; st.r = +$('#s_r').value || 0;
      if (!st.w || !st.r) return toast('اكتب الوزن والتكرار'); }
    else if (ex.t === 'b') { st.r = +$('#s_r').value || 0; if (!st.r) return toast('اكتب عدد التكرارات'); }
    else { st.t = +$('#s_t').value || 0; if (!st.t) return toast('اكتب المدة'); }
    const newPR = isPR(e.k, st);
    if (newPR) st.pr = 1;
    e.sets.push(st); save(); closeSheet(); rLiveWorkout();
    if (newPR) { toast('🏆 رقم قياسي جديد! برافو'); if (navigator.vibrate) navigator.vibrate([120, 60, 120]); }
    else toast('اتسجّل ✔');
    startRest();
  };
  setTimeout(() => { const f = $('#s_w') || $('#s_r') || $('#s_t'); if (f) f.focus(); }, 300);
}

/* ---- اختيار تمرين ---- */
function sheetPickEx() {
  openSheet(`<div class="sh-t">➕ اختار تمرين</div>
    <input id="e_s" placeholder="🔍 ابحث...">
    <div class="chips" id="e_m" style="margin-top:10px">
      <button class="chip on" data-m="">الكل</button>
      ${MUSCLES.map(m => `<button class="chip" data-m="${m.k}">${m.e} ${m.n}</button>`).join('')}</div>
    <div id="e_l" style="margin-top:12px;max-height:48vh;overflow-y:auto"></div>`);
  let mf = '';
  const draw = (q = '') => {
    const L = EXERCISES.filter(x => (!mf || x.m === mf) && (!q || x.n.includes(q)));
    $('#e_l').innerHTML = L.length ? L.map(x => { const m = musOf(x.m), pr = allPRs()[x.k];
      return `<button class="item" data-ex="${x.k}" style="width:100%;text-align:right">
        <div class="avat" style="background:${m.c}22;color:${m.c}">${m.e}</div>
        <div style="flex:1;min-width:0"><div class="tt">${x.n}</div>
          <div class="st">${m.n} · ${x.t === 'w' ? 'بأوزان' : x.t === 'b' ? 'وزن الجسم' : 'بالوقت'}${pr ? ' · 🏆 ' + (x.t === 'w' ? pr.w + ' كجم' : x.t === 'b' ? pr.r + ' تكرار' : '') : ''}</div></div></button>`;
    }).join('') : EMPTY('🔍', 'مفيش نتيجة');
    $$('#e_l [data-ex]').forEach(b => b.onclick = () => {
      const k = b.dataset.ex;
      if (!D.live) return;
      if (D.live.ex.some(e => e.k === k)) return toast('التمرين ده موجود بالفعل');
      D.live.ex.push({ k, sets: [] }); save(); closeSheet(); rLiveWorkout(); toast('اتضاف ✅');
    });
  };
  draw();
  $('#e_s').oninput = e => draw(e.target.value.trim());
  $$('#e_m .chip').forEach(b => b.onclick = () => {
    $$('#e_m .chip').forEach(x => x.classList.remove('on')); b.classList.add('on');
    mf = b.dataset.m; draw($('#e_s').value.trim());
  });
}

/* ---- مؤقت الراحة ---- */
let REST = { left: 0, tid: null };
function startRest() {
  REST.left = D.restSec || 90;
  $('#restBar').classList.add('on');
  clearInterval(REST.tid);
  REST.tid = setInterval(() => {
    REST.left--;
    $('#restTm').textContent = `${String(Math.floor(REST.left / 60)).padStart(2, '0')}:${String(Math.max(0, REST.left % 60)).padStart(2, '0')}`;
    if (REST.left <= 0) { stopRest(); fire('⏱️ خلصت الراحة', 'يلا الست الجاي 💪'); }
  }, 1000);
  $('#restTm').textContent = `${String(Math.floor(REST.left / 60)).padStart(2, '0')}:${String(REST.left % 60).padStart(2, '0')}`;
}
function stopRest() { clearInterval(REST.tid); REST.tid = null; $('#restBar').classList.remove('on'); }
$('#restSkip').onclick = stopRest;
$('#restAdd').onclick = () => { REST.left += 30; };

/* ---- إنهاء التمرين ---- */
function finishWorkout() {
  const L = D.live; if (!L) return;
  if (!wkSets(L)) { if (!confirm('التمرين فاضي — تلغيه؟')) return; D.live = null; save(); go('gym'); return; }
  const prs = (L.ex || []).reduce((s, e) => s + (e.sets || []).filter(st => st.pr).length, 0);
  const dur = Math.round((Date.now() - (L.start || Date.now())) / 60000);
  D.gym.push({ id: L.id, date: L.date, name: L.name, dur, prs, ex: L.ex.filter(e => (e.sets || []).length) });
  D.live = null; save(); stopRest(); GYTAB = 'today'; go('gym');
  const vol = Math.round(wkVolume(D.gym[D.gym.length - 1]));
  toast(prs ? `🏆 تمرين محفوظ — ${prs} رقم قياسي!` : `✅ تمرين محفوظ — ${vol.toLocaleString('en-US')} كجم`);
}

/* ---- السجل ---- */
function rGymHist() {
  const L = [...D.gym].reverse();
  $('#gyHist').innerHTML = L.length ? L.map(w => {
    const mus = [...new Set((w.ex || []).map(e => exOf(e.k).m))];
    return `<div class="wk-item">
      <div class="top">
        <div class="avat" style="background:rgba(34,200,216,.16);color:#22c8d8">🏋️</div>
        <div style="flex:1;min-width:0"><div class="dt">${esc(w.name)}${w.prs ? ' 🏆' : ''}</div>
          <div class="mm">${dLabel(w.date)} · ${nMin(w.dur || 0)} · ${nSet(wkSets(w))} · ${Math.round(wkVolume(w)).toLocaleString('en-US')} كجم</div></div>
        <button class="x" data-act="gyDelW" data-id="${w.id}">✕</button>
      </div>
      <div class="tags">${(w.ex || []).map(e => { const x = exOf(e.k), m = musOf(x.m);
        const best = e.sets.reduce((a, st) => Math.max(a, +st.w || +st.r || +st.t || 0), 0);
        return `<span class="tg" style="color:${m.c}">${x.n} ${e.sets.length}×${x.t === 'w' ? best + 'كجم' : best}</span>`; }).join('')}</div>
    </div>`;
  }).join('') : EMPTY('🏋️', 'مفيش تمارين', '<span class="muted">ابدأ تمرينك الأول</span>');
}

/* ---- الأرقام القياسية ---- */
function rGymPR() {
  const pr = allPRs(), keys = Object.keys(pr);
  const byMus = {};
  keys.forEach(k => { const m = exOf(k).m; (byMus[m] = byMus[m] || []).push(k); });
  $('#gyPR').innerHTML = keys.length ? MUSCLES.filter(m => byMus[m.k]).map(m => `
    <div class="sec" style="margin-top:14px">${m.e} ${m.n}</div>
    ${byMus[m.k].map(k => { const x = exOf(k), p = pr[k];
      return `<button class="item" data-act="gyEx" data-k="${k}" style="width:100%;text-align:right">
        <div class="avat" style="background:${m.c}22;color:${m.c}">🏆</div>
        <div style="flex:1;min-width:0"><div class="tt">${x.n}</div>
          <div class="st">${dLabel(p.date)}${x.t === 'w' && p.e1 ? ' · 1RM ~' + p.e1 + ' كجم' : ''}</div></div>
        <div class="amt" style="color:#ffb020">${x.t === 'w' ? p.w + ' × ' + p.r : x.t === 'b' ? p.r + ' تكرار' : setTxt(k, p)}</div></button>`;
    }).join('')}`).join('') : EMPTY('🏆', 'مفيش أرقام لسه', '<span class="muted">سجّل تمرينك وهتظهر هنا</span>');
}

/* ---- قياسات الجسم ---- */
const BODY_F = [
  { k: 'weight', n: 'الوزن', u: 'كجم', e: '⚖️' }, { k: 'chest', n: 'الصدر', u: 'سم', e: '💪' },
  { k: 'waist', n: 'الوسط', u: 'سم', e: '📏' }, { k: 'arm', n: 'الذراع', u: 'سم', e: '🦾' },
  { k: 'thigh', n: 'الفخذ', u: 'سم', e: '🦵' }, { k: 'hip', n: 'الأرداف', u: 'سم', e: '📐' }
];
function rBody() {
  const t = TODAY(), B = D.body[t] || {};
  $('#gyBody').innerHTML = BODY_F.map(f => `<div class="msr">
    <div style="font-size:19px">${f.e}</div>
    <div style="flex:1"><div style="font-size:14px;font-weight:700">${f.n}</div>
      <div class="muted" style="font-size:11px;margin-top:2px">${f.u}</div></div>
    <input type="number" step="0.1" inputmode="decimal" data-body="${f.k}" value="${B[f.k] || ''}" placeholder="0"></div>`).join('')
    + `<div class="muted" style="text-align:center;margin-top:10px;font-size:11.5px">بيتحفظ تلقائي على تاريخ النهاردة</div>`;
  $$('[data-body]').forEach(inp => inp.onchange = () => {
    const d = TODAY(); D.body[d] = D.body[d] || {};
    const v = parseFloat(inp.value) || 0;
    if (v) D.body[d][inp.dataset.body] = v; else delete D.body[d][inp.dataset.body];
    if (!Object.keys(D.body[d]).length) delete D.body[d];
    if (inp.dataset.body === 'weight' && v) { D.health[d] = D.health[d] || {}; D.health[d].weight = v; }
    save(); rBody(); toast('اتحفظ ✅');
  });

  const dates = Object.keys(D.body).sort().reverse().slice(0, 12);
  $('#gyBodyHist').innerHTML = dates.length ? `
    <div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:12.5px">
      <tr style="color:var(--dim)"><td style="padding:7px 4px">التاريخ</td>
        ${BODY_F.map(f => `<td style="padding:7px 4px;text-align:center">${f.e}</td>`).join('')}</tr>
      ${dates.map(d => { const b = D.body[d];
        return `<tr style="border-top:1px solid var(--line)"><td style="padding:8px 4px;color:var(--dim);white-space:nowrap">${dLabel(d)}</td>
          ${BODY_F.map(f => `<td style="padding:8px 4px;text-align:center;font-weight:700;direction:ltr">${b[f.k] || '—'}</td>`).join('')}</tr>`;
      }).join('')}
    </table></div>
    ${dates.length > 1 ? (() => {
      const first = D.body[dates[dates.length - 1]], last = D.body[dates[0]];
      const diffs = BODY_F.filter(f => first[f.k] && last[f.k]).map(f => {
        const d = last[f.k] - first[f.k];
        return `<span class="tg" style="color:${d === 0 ? 'var(--dim)' : (f.k === 'waist' ? d < 0 : d > 0) ? 'var(--ok)' : 'var(--warn)'}">${f.e} ${d > 0 ? '+' : ''}${d.toFixed(1)}</span>`;
      });
      return diffs.length ? `<div class="tags" style="margin-top:11px;display:flex;flex-wrap:wrap;gap:5px">${diffs.join('')}</div>` : '';
    })() : ''}`
    : `<div class="muted">سجّل قياساتك عشان تتابع تطورك</div>`;
}

/* ---- أحداث الجيم ---- */
document.addEventListener('click', e => {
  const gt = e.target.closest('#gyTabs .tab');
  if (gt) { GYTAB = gt.dataset.g; $$('#gyTabs .tab').forEach(x => x.classList.toggle('on', x === gt));
    $$('#p-gym .sub').forEach(x => x.style.display = x.id === 'g-' + GYTAB ? '' : 'none'); return rGym(); }

  const a = e.target.closest('[data-act]'); if (!a) return;
  switch (a.dataset.act) {
    case 'gyStart': startWorkout(a.dataset.p); break;
    case 'gyOpen': openLive(); break;
    case 'gyFin': finishWorkout(); break;
    case 'gyCancel': if (confirm('إلغاء التمرين من غير حفظ؟')) { D.live = null; save(); stopRest(); go('gym'); } break;
    case 'gyAddSet': sheetAddSet(+a.dataset.i); break;
    case 'gyAddEx': sheetPickEx(); break;
    case 'gyDelSet': { D.live.ex[+a.dataset.i].sets.splice(+a.dataset.s, 1); save(); rLiveWorkout(); break; }
    case 'gyDelEx': if (confirm('شيل التمرين ده؟')) { D.live.ex.splice(+a.dataset.i, 1); save(); rLiveWorkout(); } break;
    case 'gyDelW': if (confirm('حذف التمرين من السجل؟')) { D.gym = D.gym.filter(w => w.id !== a.dataset.id); save(); render(); } break;
    case 'gyEx': EXK = a.dataset.k; go('exdet'); break;
  }
});
$('#exBack').onclick = () => { if (EXK === '__live') { GYTAB = 'today'; } go('gym'); };

/* ============================================================
     🔍 بحث شامل · 📅 تقويم · 📈 تقرير · 👛 محافظ · 🔄 قضاء · 💾 نسخ
   ============================================================ */
let SQ = '', SQT = 'all', CALM = null, CALSEL = null, REPM = null;

/* ---------- أدوات ---------- */
const MKEY = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
function mLabel(mk) { const [y, m] = mk.split('-').map(Number); return `${AR_M[m - 1]} ${y}`; }
function mShift(mk, n) { const [y, m] = mk.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return MKEY(d); }
// تظليل الكلمة اللي المستخدم بيدور عليها
function hl(txt, q) {
  const t = esc(txt || '');
  if (!q) return t;
  const i = t.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return t;
  return t.slice(0, i) + '<mark>' + t.slice(i, i + q.length) + '</mark>' + t.slice(i + q.length);
}

/* ============ 🔍 بحث شامل ============ */
// بيجمع نتايج من كل الأقسام: {g:مجموعة, e:رمز, c:لون, nm:عنوان, hi:وصف, go:فتح}
function searchAll(q) {
  q = (q || '').trim().toLowerCase();
  if (q.length < 1) return [];
  const R = [], has = v => String(v == null ? '' : v).toLowerCase().includes(q);

  D.tasks.forEach(t => { if (has(t.title) || has(t.note)) R.push({ g: 'task', gn: '✅ مهام', e: t.done ? '✔️' : '⬜',
    c: '#4f8cff', nm: t.title, hi: (t.done ? 'خلصت · ' : '') + dLabel(t.date) + (t.note ? ' · ' + t.note : ''), go: () => go('task') }); });

  D.tx.forEach(t => { if (has(t.title) || has(cat(t.type, t.cat).n)) { const c = cat(t.type, t.cat);
    R.push({ g: 'tx', gn: '💰 حركات', e: c.e, c: t.type === 'in' ? '#2ecc86' : '#ff5d6c',
      nm: t.title || c.n, hi: `${t.type === 'in' ? '+' : '-'}${money(t.amt)} · ${dLabel(t.date)}`,
      go: () => { MNTAB = 'over'; syncTabs('money', 'over'); go('money'); } }); } });

  D.notes.forEach(n => { if (has(n.title) || has(n.body)) R.push({ g: 'note', gn: '📝 ملاحظات', e: '📝', c: n.col || '#22c8d8',
    nm: n.title || 'بدون عنوان', hi: (n.body || '').slice(0, 60), go: () => go('note') }); });

  D.rems.forEach(r => { if (has(r.title)) R.push({ g: 'more', gn: '📦 غيرها', e: '⏰', c: '#a468ff',
    nm: r.title, hi: 'منبه · ' + tLabel(r.time), go: () => go('rem') }); });

  D.habits.forEach(h => { if (has(h.name)) R.push({ g: 'more', gn: '📦 غيرها', e: h.emoji || '🔥', c: '#ff8b3d',
    nm: h.name, hi: 'عادة', go: () => go('rem') }); });

  D.debts.forEach(d => { if (has(d.who) || has(d.note)) R.push({ g: 'more', gn: '📦 غيرها', e: '🤝', c: '#ff5d6c',
    nm: d.who, hi: `${d.type === 'owe' ? 'عليّا' : 'ليّا'} ${money(d.amt)}${d.paid ? ' · اتسددت' : ''}`,
    go: () => { MNTAB = 'debts'; syncTabs('money', 'debts'); go('money'); } }); });

  D.goals.forEach(g2 => { if (has(g2.name)) R.push({ g: 'more', gn: '📦 غيرها', e: g2.emoji || '🎯', c: '#2ecc86',
    nm: g2.name, hi: `هدف · ${money(g2.saved)} من ${money(g2.target)}`,
    go: () => { MNTAB = 'goals'; syncTabs('money', 'goals'); go('money'); } }); });

  D.fixed.forEach(f => { if (has(f.name)) R.push({ g: 'more', gn: '📦 غيرها', e: '🔁', c: '#ffb020',
    nm: f.name, hi: `ثابت · ${money(f.amt)} يوم ${f.day}`,
    go: () => { MNTAB = 'fixed'; syncTabs('money', 'fixed'); go('money'); } }); });

  D.meds.forEach(m => { if (has(m.name)) R.push({ g: 'more', gn: '📦 غيرها', e: '💊', c: '#4f8cff',
    nm: m.name, hi: 'دواء · ' + tLabel(m.time), go: () => { HLTAB = 'meds'; syncTabs('health', 'meds'); go('health'); } }); });

  D.courses.forEach(c => { if (has(c.name) || has(c.src)) R.push({ g: 'more', gn: '📦 غيرها', e: '🎓', c: '#4f8cff',
    nm: c.name, hi: `كورس · ${c.done}/${c.total}${c.src ? ' · ' + c.src : ''}`, go: () => go('learn') }); });

  D.books.forEach(b => { if (has(b.name) || has(b.author)) R.push({ g: 'more', gn: '📦 غيرها', e: '📚', c: '#a468ff',
    nm: b.name, hi: `كتاب · ${b.read}/${b.pages} صفحة${b.author ? ' · ' + b.author : ''}`, go: () => go('learn') }); });

  // تمارين الجيم بالاسم
  const seen = {};
  D.gym.forEach(w => (w.ex || []).forEach(e => { const ex = exOf(e.k);
    if (has(ex.n) && !seen[e.k]) { seen[e.k] = 1;
      R.push({ g: 'more', gn: '📦 غيرها', e: '🏋️', c: '#22c8d8', nm: ex.n, hi: 'تمرين جيم',
        go: () => { EXK = e.k; go('exdet'); } }); } }));

  return R;
}
// بيوحّد تبديل التبويبات جوه أي صفحة
function syncTabs(pg, tab) {
  const map = { money: ['#mnTabs', 'm', '#p-money', 'm-'], health: ['#hlTabs', 'h', '#p-health', 'h-'],
    salah: ['#slTabs', 's', '#p-salah', 's-'], gym: ['#gyTabs', 'g', '#p-gym', 'g-'], learn: ['#lnTabs', 'l', '#p-learn', 'l-'] };
  const m = map[pg]; if (!m) return;
  $$(m[0] + ' .tab').forEach(x => x.classList.toggle('on', x.dataset[m[1]] === tab));
  $$(m[2] + ' .sub').forEach(x => x.style.display = x.id === m[3] + tab ? '' : 'none');
}

let SQR = [];
function rSearch() {
  const q = SQ.trim();
  $('#sqClr').classList.toggle('on', !!q);
  if (!q) {
    $('#sqBox').innerHTML = EMPTY('🔍', 'دوّر في كل حاجة', '<span class="muted">مهام · حركات · ملاحظات · منبهات · عادات · ديون · أهداف · كتب · كورسات · تمارين</span>');
    return;
  }
  SQR = searchAll(q);
  const L = SQT === 'all' ? SQR : SQR.filter(r => r.g === SQT);
  if (!L.length) { $('#sqBox').innerHTML = EMPTY('🤷', 'مفيش نتايج لـ «' + esc(q) + '»'); return; }
  const groups = {};
  L.forEach(r => { (groups[r.gn] = groups[r.gn] || []).push(r); });
  $('#sqBox').innerHTML = `<div class="muted" style="font-size:11.5px;margin:2px 2px 10px">${L.length} نتيجة</div>` +
    Object.entries(groups).map(([gn, arr]) => `<div class="sqg">${gn} (${arr.length})</div>` +
      arr.map(r => `<button class="sqi" data-sq="${SQR.indexOf(r)}">
        <div class="ic" style="background:${r.c}22;color:${r.c}">${r.e}</div>
        <div style="flex:1;min-width:0"><div class="nm">${hl(r.nm, q)}</div><div class="hi">${hl(r.hi, q)}</div></div>
        <span style="color:var(--dim2);font-size:17px;unicode-bidi:isolate">❮</span></button>`).join('')).join('');
}

/* ============ 📅 تقويم شهري ============ */
// كل يوم بيتلوّن حسب اللي حصل فيه
const CALK = [
  { k: 'task', n: 'مهام', c: '#4f8cff' }, { k: 'tx', n: 'فلوس', c: '#2ecc86' },
  { k: 'salah', n: 'صلاة', c: '#a468ff' }, { k: 'gym', n: 'جيم', c: '#22c8d8' },
  { k: 'study', n: 'مذاكرة', c: '#ffb020' }
];
function dayInfo(ds) {
  const tasks = D.tasks.filter(t => t.date === ds);
  const tx = D.tx.filter(t => t.date === ds);
  const sal = Object.keys(D.salah[ds] || {}).length;
  const gym = D.gym.filter(w => w.date === ds);
  const study = D.study[ds] || 0;
  const rd = { task: tasks.length, tx: tx.length, salah: sal, gym: gym.length, study: study > 0 ? 1 : 0 };
  return { tasks, tx, sal, gym, study, dots: CALK.filter(c => rd[c.k]) };
}
function rCal() {
  if (!CALM) CALM = MKEY(new Date());
  const [y, m] = CALM.split('-').map(Number);
  $('#calTitle').textContent = mLabel(CALM);
  $('#calHead').innerHTML = AR_D3.map(d => `<div>${d}</div>`).join('');

  const first = new Date(y, m - 1, 1), days = new Date(y, m, 0).getDate();
  let h = '';
  for (let i = 0; i < first.getDay(); i++) h += '<div class="cald em"></div>';
  for (let d = 1; d <= days; d++) {
    const ds = `${CALM}-${String(d).padStart(2, '0')}`;
    const inf = dayInfo(ds), fut = ds > TODAY();
    h += `<button class="cald${ds === TODAY() ? ' tdy' : ''}${ds === CALSEL ? ' sel' : ''}${fut ? ' fut' : ''}" data-cd="${ds}">
      <span class="dn">${d}</span>
      <span class="dots">${inf.dots.slice(0, 4).map(c => `<i style="background:${c.c}"></i>`).join('')}</span></button>`;
  }
  $('#calGrid').innerHTML = h;
  $('#calLegend').innerHTML = CALK.map(c => `<span><i style="background:${c.c}"></i>${c.n}</span>`).join('');

  const ds = CALSEL || (CALM === MKEY(new Date()) ? TODAY() : '');
  if (!ds) { $('#calDay').innerHTML = ''; return; }
  const I = dayInfo(ds);
  const tin = I.tx.filter(t => t.type === 'in').reduce((s, t) => s + (+t.amt || 0), 0);
  const tout = I.tx.filter(t => t.type === 'out').reduce((s, t) => s + (+t.amt || 0), 0);
  const rows = [];
  if (I.tasks.length) rows.push(['✅', `${I.tasks.filter(t => t.done).length}/${I.tasks.length} مهمة خلصت`, '#4f8cff']);
  if (I.sal) rows.push(['🕌', `${I.sal}/5 صلوات`, '#a468ff']);
  if (tout) rows.push(['💸', 'صرفت ' + money(tout), '#ff5d6c']);
  if (tin) rows.push(['💰', 'دخل ' + money(tin), '#2ecc86']);
  if (I.gym.length) rows.push(['🏋️', I.gym.map(w => w.name).join(' · '), '#22c8d8']);
  if (I.study) rows.push(['⏳', `${Math.round(I.study)} دقيقة مذاكرة`, '#ffb020']);
  const bd = D.body && D.body[ds];
  if (bd && bd.weight) rows.push(['⚖️', bd.weight + ' كجم', '#65d46e']);

  $('#calDay').innerHTML = `<div class="sec">${dLabel(ds)}</div>` + (rows.length
    ? rows.map(([e, t, c]) => `<div class="row" style="gap:10px;background:var(--card);border:1px solid var(--line);border-radius:13px;padding:12px;margin-bottom:7px">
        <span style="font-size:16px">${e}</span><span style="font-size:13px;font-weight:600;color:${c}">${esc(t)}</span></div>`).join('')
    : EMPTY('📭', 'مفيش حاجة اتسجّلت اليوم ده'));
}

/* ============ 📈 تقرير شهري ============ */
function rReport() {
  if (!REPM) REPM = MON();
  $('#repTitle').textContent = mLabel(REPM);
  const tx = D.tx.filter(t => t.date.startsWith(REPM));
  const tin = tx.filter(t => t.type === 'in').reduce((s, t) => s + (+t.amt || 0), 0);
  const tout = tx.filter(t => t.type === 'out').reduce((s, t) => s + (+t.amt || 0), 0);
  const net = tin - tout;

  // مقارنة بالشهر اللي فات
  const pm = mShift(REPM, -1);
  const pout = D.tx.filter(t => t.type === 'out' && t.date.startsWith(pm)).reduce((s, t) => s + (+t.amt || 0), 0);
  const diff = pout ? ((tout - pout) / pout * 100) : 0;

  const [yy, mm] = REPM.split('-').map(Number);
  const nd = new Date(yy, mm, 0).getDate();
  const isCur = REPM === MON(), passed = isCur ? new Date().getDate() : nd;

  let h = `<div class="repsum">
    <div><div class="l">دخل</div><div class="v" style="color:var(--ok)">${money(tin)}</div></div>
    <div><div class="l">مصروف</div><div class="v" style="color:var(--bad)">${money(tout)}</div></div>
    <div><div class="l">الصافي</div><div class="v" style="color:${net < 0 ? 'var(--bad)' : 'var(--ok)'}">${money(net)}</div></div>
  </div>`;

  if (!tx.length) { $('#repBox').innerHTML = h + EMPTY('📭', 'مفيش حركات في ' + mLabel(REPM)); return; }

  // مقارنة + متوسط يومي
  h += `<div class="card" style="margin-bottom:12px">
    <div class="row" style="gap:10px"><span style="font-size:18px">${diff > 0 ? '📈' : diff < 0 ? '📉' : '➖'}</span>
      <div style="flex:1"><div style="font-size:12.5px;font-weight:700">${pout ? (diff > 0
        ? `صرفت أكتر من ${AR_M[(mm - 2 + 12) % 12]} بـ ${Math.abs(diff).toFixed(0)}%`
        : diff < 0 ? `وفّرت عن ${AR_M[(mm - 2 + 12) % 12]} بـ ${Math.abs(diff).toFixed(0)}%` : 'نفس مصروف الشهر اللي فات')
        : 'مفيش شهر سابق للمقارنة'}</div>
        <div class="muted" style="font-size:11px;margin-top:3px">متوسط يومي ${money(tout / passed)}${isCur ? ` · متوقع آخر الشهر ${money(tout / passed * nd)}` : ''}</div></div></div></div>`;

  // رسم أيام الشهر
  const dv = [];
  for (let d = 1; d <= nd; d++) { const ds = `${REPM}-${String(d).padStart(2, '0')}`;
    dv.push(tx.filter(t => t.type === 'out' && t.date === ds).reduce((s, t) => s + (+t.amt || 0), 0)); }
  const mx = Math.max(...dv, 1);
  const peak = dv.indexOf(mx) + 1;
  h += `<div class="sec">📊 المصروف اليومي</div><div class="card"><div class="repbar">${dv.map((v, i) =>
    `<div title="${i + 1}: ${money(v)}"><div class="b" style="height:${Math.max(2, v / mx * 100)}%;background:${v === mx && v ? 'var(--warn)' : 'linear-gradient(180deg,#ff5d6c,#a33)'}"></div></div>`).join('')}</div>
    <div class="row"><span class="muted" style="font-size:10.5px">1</span><span class="sp" style="flex:1"></span>
      <span class="muted" style="font-size:10.5px">${mx ? 'أعلى يوم: ' + peak + ' (' + money(mx) + ')' : ''}</span>
      <span class="sp" style="flex:1"></span><span class="muted" style="font-size:10.5px">${nd}</span></div></div>`;

  // دونات الفئات
  const g = {}; tx.filter(t => t.type === 'out').forEach(t => g[t.cat] = (g[t.cat] || 0) + (+t.amt || 0));
  const arr = Object.entries(g).sort((a, b) => b[1] - a[1]);
  if (arr.length) {
    let acc = 0;
    const segs = arr.map(([k, v]) => { const c = cat('out', k), p = v / tout * 100, st = acc; acc += p;
      return `${c.c} ${st.toFixed(2)}% ${acc.toFixed(2)}%`; }).join(',');
    h += `<div class="sec">🍩 راحت فين؟</div><div class="repdon">
      <div style="width:104px;height:104px;border-radius:50%;flex:none;background:conic-gradient(${segs});position:relative">
        <div style="position:absolute;inset:26px;border-radius:50%;background:var(--card);display:grid;place-items:center;text-align:center">
          <div><div style="font-size:9.5px;color:var(--dim)">إجمالي</div><div style="font-size:11.5px;font-weight:800;direction:ltr">${Math.round(tout).toLocaleString('en-US')}</div></div></div></div>
      <div class="lg">${arr.slice(0, 6).map(([k, v]) => { const c = cat('out', k);
        return `<div><i style="background:${c.c}"></i><span style="flex:1">${c.e} ${c.n}</span><b style="direction:ltr;font-size:11px">${(v / tout * 100).toFixed(0)}%</b></div>`; }).join('')}</div></div>`;
    h += `<div class="sec">🏆 أكبر 5 مصروفات</div>` + tx.filter(t => t.type === 'out').sort((a, b) => b.amt - a.amt).slice(0, 5)
      .map(t => { const c = cat('out', t.cat);
        return `<div class="row" style="gap:10px;background:var(--card);border:1px solid var(--line);border-radius:13px;padding:11px;margin-bottom:6px">
          <div style="width:32px;height:32px;border-radius:9px;display:grid;place-items:center;background:${c.c}22;color:${c.c};flex:none">${c.e}</div>
          <div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:700">${esc(t.title || c.n)}</div>
            <div class="muted" style="font-size:10.5px">${dLabel(t.date)}</div></div>
          <b style="direction:ltr;color:var(--bad)">${money(t.amt)}</b></div>`; }).join('');
  }
  $('#repBox').innerHTML = h;
}

/* ============ 👛 محافظ ============ */
function rWallets() {
  const W = wallets(), tot = W.reduce((s, w) => s + walBal(w.id), 0);
  $('#walBox').innerHTML = `<div class="hero" style="margin-bottom:12px">
      <div class="lb">إجمالي رصيدك</div><div class="bg">${money(tot)}</div>
      <div class="sb">${W.length} محفظة</div></div>` +
    W.map(w => { const b = walBal(w.id), n = D.tx.filter(t => (t.wal || W[0].id) === w.id).length;
      return `<div class="wal">
        <div class="ic" style="background:${w.c}22;color:${w.c}">${w.e}</div>
        <div style="flex:1;min-width:0"><div class="nm">${esc(w.name)}</div>
          <div class="muted" style="font-size:11px;margin-top:2px">${n} حركة</div></div>
        <div class="bl" style="color:${b < 0 ? 'var(--bad)' : 'var(--ok)'}">${money(b)}</div>
        ${w.id === 'cash' && !(D.wallets || []).length ? '' : `<button class="x" data-act="walDel" data-id="${w.id}" style="background:none;border:0;color:var(--dim2);font-size:15px;padding:4px">✕</button>`}
      </div>`; }).join('');
}
function sheetWallet() {
  const ES = ['💵', '📱', '🏦', '💳', '🪙', '👛', '💼', '🎁'];
  const CS = ['#2ecc86', '#4f8cff', '#a468ff', '#ff8b3d', '#ff5d9e', '#22c8d8'];
  openSheet(`<div class="sh-t">👛 محفظة جديدة</div>
    <label>الاسم</label><input id="w_n" placeholder="مثال: فودافون كاش">
    <label>رمز</label><div class="chips" id="w_e">${ES.map((e, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-v="${e}" style="font-size:17px">${e}</button>`).join('')}</div>
    <label>لون</label><div class="chips" id="w_c">${CS.map((c, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-v="${c}" style="background:${c}22;color:${c};border-color:${c}55">●</button>`).join('')}</div>
    <button class="btn" id="w_ok">حفظ</button>`);
  ['w_e', 'w_c'].forEach(g => $('#' + g).onclick = e => { const b = e.target.closest('.chip'); if (!b) return;
    $$('#' + g + ' .chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); });
  $('#w_ok').onclick = () => {
    const n = $('#w_n').value.trim(); if (!n) return toast('اكتب اسم المحفظة');
    if (!(D.wallets || []).length) D.wallets = [structuredClone(DEFWAL)];
    D.wallets.push({ id: uid(), name: n, e: $('#w_e .chip.on').dataset.v, c: $('#w_c .chip.on').dataset.v });
    save(); closeSheet(); render(); toast('اتضافت المحفظة ✅');
  };
}

/* ============ 🏷️ فئات مخصصة ============ */
function sheetCats() {
  const ES = ['🍔', '🚗', '🧾', '🛍️', '💊', '📚', '🏠', '🎮', '🎁', '✈️', '🐱', '👶', '💇', '⛽', '📱', '🎬'];
  const CS = ['#ff8b3d', '#4f8cff', '#a468ff', '#ff5d9e', '#2ecc86', '#22c8d8', '#ffb020', '#ff5d6c'];
  const mine = D.cats || { out: [], in: [] };
  openSheet(`<div class="sh-t">🏷️ فئاتي</div>
    <div class="seg" id="c_t"><button data-v="out" class="on">📤 مصروف</button><button data-v="in">📥 دخل</button></div>
    <div id="c_list" style="margin:12px 0"></div>
    <label>فئة جديدة</label><input id="c_n" placeholder="مثال: قهوة الصبح">
    <div class="chips" id="c_e" style="margin-top:8px">${ES.map((e, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-v="${e}" style="font-size:16px">${e}</button>`).join('')}</div>
    <div class="chips" id="c_c" style="margin-top:8px">${CS.map((c, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-v="${c}" style="background:${c}22;color:${c};border-color:${c}55">●</button>`).join('')}</div>
    <button class="btn" id="c_ok" style="margin-top:12px">➕ ضيف الفئة</button>`);
  let CT = 'out';
  const drawList = () => {
    const L = (D.cats || {})[CT] || [];
    $('#c_list').innerHTML = L.length ? L.map(c => `<div class="row" style="gap:9px;background:var(--card2);border-radius:11px;padding:9px 11px;margin-bottom:6px">
        <span style="font-size:15px">${c.e}</span><span style="flex:1;font-size:13px;font-weight:600">${esc(c.n)}</span>
        <button data-dc="${c.k}" style="background:none;border:0;color:var(--dim2);font-size:14px">✕</button></div>`).join('')
      : '<div class="muted" style="font-size:11.5px;text-align:center;padding:8px">مفيش فئات مخصصة لسه</div>';
    $$('#c_list [data-dc]').forEach(b => b.onclick = () => {
      const k = b.dataset.dc;
      if (D.tx.some(t => t.cat === k)) return toast('في حركات مسجلة على الفئة دي');
      D.cats[CT] = D.cats[CT].filter(x => x.k !== k); save(); drawList(); render();
    });
  };
  drawList();
  $('#c_t').onclick = e => { const b = e.target.closest('button'); if (!b) return;
    $$('#c_t button').forEach(x => x.classList.remove('on')); b.classList.add('on'); CT = b.dataset.v; drawList(); };
  ['c_e', 'c_c'].forEach(g => $('#' + g).onclick = e => { const b = e.target.closest('.chip'); if (!b) return;
    $$('#' + g + ' .chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); });
  $('#c_ok').onclick = () => {
    const n = $('#c_n').value.trim(); if (!n) return toast('اكتب اسم الفئة');
    D.cats = D.cats || { out: [], in: [] }; D.cats[CT] = D.cats[CT] || [];
    D.cats[CT].push({ k: 'u' + uid(), n, e: $('#c_e .chip.on').dataset.v, c: $('#c_c .chip.on').dataset.v });
    $('#c_n').value = ''; save(); drawList(); render(); toast('اتضافت الفئة ✅');
  };
}

/* ============ 🔄 عدّاد القضاء ============ */
const QSAL = [{ k: 'fajr', n: 'الفجر', e: '🌅', c: '#4f8cff' }, { k: 'dhuhr', n: 'الظهر', e: '☀️', c: '#ffb020' },
  { k: 'asr', n: 'العصر', e: '🌤️', c: '#ff8b3d' }, { k: 'maghrib', n: 'المغرب', e: '🌇', c: '#ff5d9e' },
  { k: 'isha', n: 'العشاء', e: '🌙', c: '#a468ff' }];
function qadaTotal() { const c = (D.qada || {}).counts || {}; return QSAL.reduce((s, q) => s + (+c[q.k] || 0), 0); }
function qadaDone(ds) { const l = ((D.qada || {}).log || {})[ds] || {}; return QSAL.reduce((s, q) => s + (+l[q.k] || 0), 0); }
function qadaDoneAll() { const l = (D.qada || {}).log || {}; return Object.keys(l).reduce((s, d) => s + qadaDone(d), 0); }
function rQada() {
  const Q = D.qada = D.qada || { counts: {}, log: {} };
  const left = qadaTotal(), done = qadaDoneAll(), tot = left + done;
  const pct = tot ? done / tot * 100 : 0;
  $('#qdHero').innerHTML = `<div class="lb">صلوات فاضلة عليك</div>
    <div class="bg">${left.toLocaleString('en-US')} <span style="font-size:15px;opacity:.8">صلاة</span></div>
    <div class="sb">${done ? `قضيت ${done} صلاة — ${pct.toFixed(0)}% خلصت` : 'اكتب عدد الصلوات اللي فاتتك وابدأ'}</div>
    ${tot ? `<div class="hr"></div><div class="pbar" style="height:7px;background:#ffffff22;border-radius:20px;overflow:hidden"><i style="display:block;height:100%;width:${pct}%;background:#fff;border-radius:20px"></i></div>` : ''}`;

  $('#qdBox').innerHTML = QSAL.map(q => {
    const n = +(Q.counts[q.k] || 0), dn = Object.keys(Q.log).reduce((s, d) => s + (+(Q.log[d] || {})[q.k] || 0), 0);
    return `<div class="qd">
      <div class="ic" style="background:${q.c}22;color:${q.c}">${q.e}</div>
      <div style="flex:1;min-width:0"><div class="nm">${q.n}</div>
        <div class="hi">${dn ? 'قضيت ' + dn : 'اضغط الرقم عشان تعدّله'}</div></div>
      <button data-act="qdMinus" data-k="${q.k}">−</button>
      <div class="n" data-act="qdSet" data-k="${q.k}" style="color:${n ? q.c : 'var(--dim2)'}">${n}</div>
      <button class="p" data-act="qdDone" data-k="${q.k}" title="قضيت واحدة">✓</button>
    </div>`;
  }).join('');

  // آخر 14 يوم
  const days = []; for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(iso(d)); }
  const vals = days.map(qadaDone), mx = Math.max(...vals, 1);
  $('#qdChart').innerHTML = days.map((d, i) => {
    const dt = new Date(d + 'T00:00');
    return `<div title="${dLabel(d)}: ${vals[i]}"><div class="lb" style="font-size:9px;direction:ltr">${vals[i] || ''}</div>
      <div class="b" style="height:${Math.max(3, vals[i] / mx * 78)}%;background:linear-gradient(180deg,#65d46e,#2a7a3a);${d === TODAY() ? '' : 'opacity:.62'}"></div>
      <div class="lb" style="font-size:8.5px">${dt.getDate()}</div></div>`;
  }).join('');
}
function qadaAdd(k, n) {
  const Q = D.qada = D.qada || { counts: {}, log: {} };
  Q.counts[k] = Math.max(0, (+Q.counts[k] || 0) + n);
  save(); rQada();
}
function qadaPray(k) {
  const Q = D.qada = D.qada || { counts: {}, log: {} };
  const cur = +Q.counts[k] || 0;
  if (cur <= 0) return toast('مفيش ' + QSAL.find(q => q.k === k).n + ' متبقي 🎉');
  Q.counts[k] = cur - 1;
  const t = TODAY(); Q.log[t] = Q.log[t] || {}; Q.log[t][k] = (+Q.log[t][k] || 0) + 1;
  save(); rQada();
  if (navigator.vibrate) navigator.vibrate(50);
  toast(qadaTotal() === 0 ? '🎉 ما شاء الله! خلّصت كل القضاء' : 'تقبّل الله ✅ باقي ' + qadaTotal());
}

/* ============ 💾 تذكير النسخة الاحتياطية ============ */
const DAYSAGO = ds => ds ? Math.floor((new Date(TODAY()) - new Date(ds)) / 86400000) : 999;
function needBackup() {
  const bk = D.bk || {};
  if (bk.snooze === TODAY()) return false;
  const items = D.tasks.length + D.tx.length + D.notes.length + D.gym.length;
  if (items < 5) return false;                 // مفيش داتا تستاهل
  return DAYSAGO(bk.last) >= 7;                // أسبوع أو أكتر
}
function backupWarnHTML() {
  if (!needBackup()) return '';
  const bk = D.bk || {}, d = DAYSAGO(bk.last);
  return `<div class="bkw">
    <span class="e">💾</span>
    <div style="flex:1;min-width:0"><div class="t">خُد نسخة احتياطية</div>
      <div class="s">${bk.last ? 'آخر نسخة من ' + d + ' يوم' : 'لسه ما أخدتش نسخة من بياناتك خالص'}</div></div>
    <button data-act="bkNow">نزّلها</button>
    <button class="x" data-act="bkLater">✕</button></div>`;
}
function doBackup() {
  const blob = new Blob([JSON.stringify(D, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `hayaty-backup-${TODAY()}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  D.bk = D.bk || {}; D.bk.last = TODAY(); save(); render();
  toast('اتحفظت النسخة ⬇️');
}

/* ============ مستمعو الأحداث ============ */
$('#bSearch').onclick = () => { go('search'); setTimeout(() => $('#sqIn').focus(), 150); };
$('#sqIn').oninput = e => { SQ = e.target.value; rSearch(); };
$('#sqClr').onclick = () => { SQ = ''; $('#sqIn').value = ''; rSearch(); $('#sqIn').focus(); };
$('#sqTabs').onclick = e => { const t = e.target.closest('.tab'); if (!t) return;
  SQT = t.dataset.q; $$('#sqTabs .tab').forEach(x => x.classList.toggle('on', x === t)); rSearch(); };
$('#sqBox').onclick = e => { const b = e.target.closest('[data-sq]'); if (!b) return;
  const r = SQR[+b.dataset.sq]; if (r && r.go) r.go(); };

$('#calPrev').onclick = () => { CALM = mShift(CALM || MON(), -1); CALSEL = null; rCal(); };
$('#calNext').onclick = () => { CALM = mShift(CALM || MON(), 1); CALSEL = null; rCal(); };
$('#calGrid').onclick = e => { const d = e.target.closest('[data-cd]'); if (!d) return; CALSEL = d.dataset.cd; rCal(); };
$('#repPrev').onclick = () => { REPM = mShift(REPM || MON(), -1); rReport(); };
$('#repNext').onclick = () => { REPM = mShift(REPM || MON(), 1); rReport(); };

document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a) return;
  const k = a.dataset.k;
  switch (a.dataset.act) {
    case 'walAdd': sheetWallet(); break;
    case 'walDel': {
      const id = a.dataset.id;
      if (D.tx.some(t => t.wal === id)) return toast('في حركات على المحفظة دي');
      if (confirm('حذف المحفظة؟')) { D.wallets = (D.wallets || []).filter(w => w.id !== id); save(); render(); }
      break; }
    case 'qdDone': qadaPray(k); break;
    case 'qdMinus': qadaAdd(k, -1); break;
    case 'qdSet': {
      const q = QSAL.find(x => x.k === k);
      sheetAmount('🔄 ' + q.n, 'كام صلاة فاتتك؟', v => { D.qada.counts[k] = Math.max(0, Math.round(v) || 0); save(); rQada(); },
        +(D.qada.counts[k] || 0));
      break; }
    case 'bkNow': doBackup(); break;
    case 'bkLater': D.bk = D.bk || {}; D.bk.snooze = TODAY(); save(); render(); break;
    case 'openCats': sheetCats(); break;
  }
});
