/* ==========================================================================
   WAVE Local — 공통 엔진 (모든 페이지가 불러와요)
   헤더 · 푸터 · 로그인 · 데이터 저장(Firestore / 이 기기) · 장바구니 · 찜 · 검색
   ========================================================================== */
import * as D from './data.js';
import { imgMeta } from './imgmeta.js';
import { SHOP_MEDIA } from './shopMedia.js';
export { D, imgMeta };

/* Firebase 설정 — 웹 앱 등록 시 받은 값 (공개용 값이라 사이트에 있어도 괜찮아요) */
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAAuQY75mE-1zdUmeIYfbA929JfLxIW6F0",
  authDomain: "wave-local-96960.firebaseapp.com",
  projectId: "wave-local-96960",
  storageBucket: "wave-local-96960.firebasestorage.app",
  messagingSenderId: "792269894121",
  appId: "1:792269894121:web:a0021d06c243a1ba809b78"
};
const SDK = 'https://www.gstatic.com/firebasejs/13.2.0';

/* ---------------- 유틸 ---------------- */
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const won = (n) => `${Math.round(Number(n) || 0).toLocaleString('ko-KR')}원`;
export const num = (n) => Math.round(Number(n) || 0).toLocaleString('ko-KR');
export const qs = (k) => new URLSearchParams(location.search).get(k);
export const pad = (n) => String(n).padStart(2, '0');
export const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const parseYmd = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
export const fmtDate = (s, withDay = true) => { if (!s) return '-'; const d = typeof s === 'string' ? (s.length === 10 ? parseYmd(s) : new Date(s)) : s; if (isNaN(d)) return '-'; return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}${withDay ? ` (${'일월화수목금토'[d.getDay()]})` : ''}`; };
export const fmtDT = (s) => { const d = new Date(s); if (isNaN(d)) return '-'; return `${fmtDate(d, false)} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export const nowISO = () => new Date().toISOString();
export const debounce = (fn, ms = 200) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const timeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
export const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return Math.abs(h); };
export const distKm = (a, b) => { const R = 6371, r = Math.PI / 180; const dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r; const x = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
export const maskName = (n) => { n = String(n || '회원'); return n.length <= 1 ? n + '*' : n[0] + '*'.repeat(Math.min(n.length - 1, 2)) + (n.length > 3 ? n.slice(-1) : ''); };
export const genNo = (p = 'B') => { const d = new Date(); const r = Math.random().toString(36).slice(2, 6).toUpperCase(); return `WL${p}${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${r}`; };
export const discountPct = (p, o) => (o && o > p ? Math.round((1 - p / o) * 100) : 0);

export const ICON = {
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5C19 15.6 12 20 12 20z"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 5-6 8-6s6.5 2 8 6"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/></svg>',
  compass: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>',
  ticket: '<svg viewBox="0 0 24 24"><path d="M3 8a2 2 0 0 0 0 4v4h18v-4a2 2 0 0 1 0-4V4H3z" transform="translate(0 2)"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="m6 14 6-6 6 6"/></svg>',
  pin: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/></svg>',
};

/* 사진: 실패하면 그라데이션 + 설명 / 사진이 없으면 '사진 준비 중' 카드 */
export function img(src, alt = '', o = {}) {
  const cls = o.cls || '';
  if (!src) return `<div class="ph noimg ${cls}" role="img" aria-label="${esc(o.name || alt)} — 사진 준비 중"><div class="noimg-t"><b>${esc(o.name || '')}</b><span>${esc(o.en || '')}</span><small>PHOTO COMING SOON</small></div></div>`;
  /* 이미지 구분 표시: AI 이미지에는 항상 배지, 촬영 장소 미확인 사진은 실제 장소 자리(o.real)에서만 표시 */
  const m = imgMeta(src);
  const ai = m?.kind === 'ai';
  /* o.quiet: 매거진 편집 사진 — 사진 위 표시 대신 기사 끝 사진 크레딧으로 한 번만 알려요. o.sharp: 흐림 배경 없이 원본 그대로 */
  const tag = o.quiet ? '' : ai ? `<span class="img-kind ai">${o.real ? 'AI 콘셉트 이미지 · 실제 장소 사진 아님' : 'AI 콘셉트 이미지'}</span>`
    : m?.kind === 'mood' && o.real ? '<span class="img-kind">분위기 사진 · 촬영 장소 확인 전</span>' : m?.web ? '<span class="img-kind">실제 장소 · 인터넷 참고 사진</span>' : '';
  const low = m?.lowres && !o.sharp;
  const lr = low ? `<img class="lr-bg" src="${esc(src)}" alt="" aria-hidden="true" loading="lazy">` : '';
  return `<div class="ph ${cls}${low ? ' lowres' : ''}" data-alt="${esc(alt)}"${o.pos ? ` style="--pos:${o.pos}"` : ''}>${lr}<img src="${esc(src)}" alt="${esc(alt)}${ai ? ' (AI 콘셉트 이미지)' : ''}" ${o.eager ? 'fetchpriority="high"' : 'loading="lazy"'} onerror="this.parentNode.classList.add('broken')"${o.pos ? ` style="object-position:${o.pos}"` : ''}>${tag}${o.note ? `<span class="credit">${esc(o.note)}</span>` : ''}</div>`;
}

/* ---------------- 상태 ---------------- */
export const S = { fb: null, cloud: false, user: null, profile: null, authReady: false, P: { cart: [], wish: [], recent: [] } };
const listeners = new Set();
export const onUser = (fn) => { listeners.add(fn); if (S.authReady) fn(S.user); };

/* ---------------- 이 기기 저장소 ---------------- */
export const LS = {
  get(k, d) { try { const v = localStorage.getItem('wl:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('wl:' + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem('wl:' + k); } catch {} },
};

/* ---------------- Firebase ---------------- */
async function initFirebase() {
  if (!FIREBASE_CONFIG.apiKey) return;
  try {
    const [appM, A, F] = await timeout(Promise.all([import(`${SDK}/firebase-app.js`), import(`${SDK}/firebase-auth.js`), import(`${SDK}/firebase-firestore.js`)]), 8000);
    const app = appM.initializeApp(FIREBASE_CONFIG);
    const auth = A.getAuth(app); auth.languageCode = 'ko';
    let db; try { db = F.initializeFirestore(app, { ignoreUndefinedProperties: true }); } catch { db = F.getFirestore(app); }
    S.fb = { A, F, auth, db };
    // DB 연결 확인은 방문(탭)마다 한 번만 — 페이지마다 기다리지 않도록 결과를 10분간 기억해요
    let memo = null; try { memo = JSON.parse(sessionStorage.getItem('wl:cloud') || 'null'); } catch {}
    if (memo && Date.now() - memo.at < 10 * 60 * 1000) S.cloud = memo.ok;
    else {
      try { await timeout(F.getDoc(F.doc(db, 'meta', 'site')), 3500); S.cloud = true; } catch (e) { S.cloud = false; console.info('[WAVE Local] Firestore 미연결 → 이 기기 저장 모드', e?.code || e?.message); }
      try { sessionStorage.setItem('wl:cloud', JSON.stringify({ ok: S.cloud, at: Date.now() })); } catch {}
    }
  } catch (e) { console.warn('[WAVE Local] 로그인 서비스를 불러오지 못했어요', e); S.fb = null; }
}

function waitAuth() {
  return new Promise((resolve) => {
    if (!S.fb) { S.authReady = true; return resolve(); }
    let first = true;
    const t = setTimeout(() => { if (first) { first = false; S.authReady = true; resolve(); } }, 5000);
    S.fb.A.onAuthStateChanged(S.fb.auth, async (u) => {
      S.user = u || null;
      S.profile = u ? await loadProfile(u) : null;
      if (u) await mergeGuest();
      await loadPrivate();
      renderAccount(); updateBadges();
      listeners.forEach((fn) => { try { fn(S.user); } catch (e) { console.error(e); } });
      if (first) { first = false; clearTimeout(t); S.authReady = true; resolve(); }
    });
  });
}

async function loadProfile(u) {
  const base = { uid: u.uid, name: u.displayName || (u.email || '').split('@')[0] || '회원', email: u.email || '', role: 'customer', provider: u.providerData?.[0]?.providerId || 'password' };
  if (!S.cloud) return { ...base, ...(LS.get('profile:' + u.uid, {})) };
  const { F, db } = S.fb;
  try {
    const ref = F.doc(db, 'users', u.uid);
    const snap = await F.getDoc(ref);
    if (snap.exists()) return { ...base, ...snap.data(), uid: u.uid };
    const doc = { name: base.name, email: base.email, role: 'customer', provider: base.provider, marketing: false, createdAt: nowISO() };
    await F.setDoc(ref, doc);
    return { ...base, ...doc };
  } catch (e) { console.warn('profile', e); return base; }
}
export async function saveProfile(patch) {
  if (!S.user) return;
  S.profile = { ...S.profile, ...patch };
  if (S.cloud) { const { F, db } = S.fb; await F.setDoc(F.doc(db, 'users', S.user.uid), { ...patch, updatedAt: nowISO() }, { merge: true }); }
  else LS.set('profile:' + S.user.uid, { ...LS.get('profile:' + S.user.uid, {}), ...patch });
  if (patch.name && S.fb) { try { await S.fb.A.updateProfile(S.user, { displayName: patch.name }); } catch {} }
  renderAccount();
}
export const isAdmin = () => S.profile?.role === 'admin';
export const isPartner = () => S.profile?.role === 'partner';

/* ---------------- 데이터 저장 (Firestore → 안 되면 이 기기) ---------------- */
/* Firestore는 '목록 안의 목록'을 저장할 수 없어서, 저장할 때 {_arr:[…]}로 감싸고 읽을 때 풀어요 */
export const enc = (v, inArr = false) => (Array.isArray(v) ? (inArr ? { _arr: v.map((x) => enc(x, true)) } : v.map((x) => enc(x, true))) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x, false)])) : v);
export const dec = (v) => (Array.isArray(v) ? v.map(dec) : v && typeof v === 'object' ? (Object.keys(v).length === 1 && '_arr' in v ? dec(v._arr) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dec(x)]))) : v);
const rid = () => 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const store = {
  get mode() { return S.cloud ? 'cloud' : 'local'; },
  async add(col, data) {
    const d = { ...data, createdAt: data.createdAt || nowISO(), updatedAt: nowISO() };
    if (S.cloud) { const { F, db } = S.fb; const r = await F.addDoc(F.collection(db, col), enc(d)); return r.id; }
    const arr = LS.get('db:' + col, []); const id = rid(); arr.push({ ...d, id }); LS.set('db:' + col, arr); return id;
  },
  async set(col, id, data, merge = true) {
    if (S.cloud) { const { F, db } = S.fb; await F.setDoc(F.doc(db, col, id), enc(data), { merge }); return; }
    const arr = LS.get('db:' + col, []); const i = arr.findIndex((x) => x.id === id);
    if (i < 0) arr.push({ ...data, id }); else arr[i] = merge ? { ...arr[i], ...data } : { ...data, id }; LS.set('db:' + col, arr);
  },
  async get(col, id) {
    if (S.cloud) { const { F, db } = S.fb; const s = await F.getDoc(F.doc(db, col, id)); return s.exists() ? { ...dec(s.data()), id: s.id } : null; }
    return LS.get('db:' + col, []).find((x) => x.id === id) || null;
  },
  async where(col, field, value) {
    if (S.cloud) { const { F, db } = S.fb; const s = await F.getDocs(F.query(F.collection(db, col), F.where(field, '==', value))); return s.docs.map((d) => ({ ...dec(d.data()), id: d.id })); }
    return LS.get('db:' + col, []).filter((x) => x[field] === value);
  },
  async all(col) {
    if (S.cloud) { const { F, db } = S.fb; const s = await F.getDocs(F.collection(db, col)); return s.docs.map((d) => ({ ...dec(d.data()), id: d.id })); }
    return LS.get('db:' + col, []);
  },
  async update(col, id, patch) {
    const p = { ...patch, updatedAt: nowISO() };
    if (S.cloud) { const { F, db } = S.fb; await F.updateDoc(F.doc(db, col, id), enc(p)); return; }
    const arr = LS.get('db:' + col, []); const i = arr.findIndex((x) => x.id === id); if (i >= 0) { arr[i] = { ...arr[i], ...p }; LS.set('db:' + col, arr); }
  },
  async del(col, id) {
    if (S.cloud) { const { F, db } = S.fb; await F.deleteDoc(F.doc(db, col, id)); return; }
    LS.set('db:' + col, LS.get('db:' + col, []).filter((x) => x.id !== id));
  },
};
export const byNewest = (a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''));

/* ---------------- 콘텐츠 (관리자가 DB에 올리면 DB 우선) ---------------- */
const CAT = { regions: 'REGIONS', destinations: 'DESTINATIONS', spots: 'SPOTS', courses: 'COURSES', stays: 'STAYS', products: 'PRODUCTS', shop: 'SHOP', articles: 'ARTICLES', partners: 'PARTNERS', coupons: 'COUPONS', notices: 'NOTICES' };
export const CATALOG_TYPES = Object.keys(CAT);
const catCache = {};
export async function catalog(type, { includeHidden = false } = {}) {
  if (!catCache[type]) {
    let list = D[CAT[type]] || [];
    if (S.cloud) {
      try {
        const { F, db } = S.fb; const s = await timeout(F.getDocs(F.collection(db, type)), 5000);
        if (!s.empty) list = s.docs.map((d) => ({ ...dec(d.data()), id: d.id })).sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      } catch (e) { console.info('catalog fallback', type, e?.code || e?.message); }
    }
    /* 관리자 데이터(클라우드)에 사진이 비어 있어도, 코드에 넣은 실제 장소 사진은 보여 줘요 */
    if (type === 'spots') { const loc = Object.fromEntries((D.SPOTS || []).map((x) => [x.id, x])); list = list.map((x) => (!x.img && loc[x.id]?.img ? { ...x, img: loc[x.id].img, alt: loc[x.id].alt } : x)); }
    if (type === 'shop') list = list.map((x) => (SHOP_MEDIA[x.id]?.text ? { ...x, ...SHOP_MEDIA[x.id].text } : x));
    catCache[type] = list;
  }
  return includeHidden ? catCache[type] : catCache[type].filter((x) => x.status !== 'off');
}
export const findIn = async (type, id) => (await catalog(type, { includeHidden: true })).find((x) => x.id === id) || null;
export const clearCatalogCache = () => { for (const k in catCache) delete catCache[k]; };
export async function siteMeta() {
  if (!S.cloud) return {};
  try { const { F, db } = S.fb; const s = await F.getDoc(F.doc(db, 'meta', 'site')); return s.exists() ? s.data() : {}; } catch { return {}; }
}

/* ---------------- 장바구니 · 찜 · 최근 본 (회원은 DB, 비회원은 이 기기) ---------------- */
const privKey = (k) => (S.user ? `u:${S.user.uid}:${k}` : `guest:${k}`);
async function loadPrivate() {
  for (const k of ['cart', 'wish', 'recent']) {
    let v = LS.get(privKey(k), []);
    if (S.user && S.cloud) {
      try { const { F, db } = S.fb; const s = await F.getDoc(F.doc(db, 'users', S.user.uid, 'private', k)); if (s.exists()) v = s.data().items || []; } catch {}
    }
    S.P[k] = Array.isArray(v) ? v : [];
  }
}
async function savePrivate(k) {
  LS.set(privKey(k), S.P[k]);
  if (S.user && S.cloud) { try { const { F, db } = S.fb; await F.setDoc(F.doc(db, 'users', S.user.uid, 'private', k), { items: S.P[k], updatedAt: nowISO() }); } catch (e) { console.warn('save', k, e); } }
}
async function mergeGuest() {
  const g = { cart: LS.get('guest:cart', []), wish: LS.get('guest:wish', []), recent: LS.get('guest:recent', []) };
  if (!g.cart.length && !g.wish.length && !g.recent.length) return;
  await loadPrivate();
  for (const it of g.cart) { const m = S.P.cart.find((x) => x.key === it.key); if (m) m.qty = Math.min(99, m.qty + it.qty); else S.P.cart.push(it); }
  for (const it of g.wish) if (!S.P.wish.some((x) => x.type === it.type && x.id === it.id)) S.P.wish.push(it);
  S.P.recent = [...g.recent, ...S.P.recent].filter((x, i, a) => a.findIndex((y) => y.type === x.type && y.id === x.id) === i).slice(0, 20);
  await Promise.all(['cart', 'wish', 'recent'].map(savePrivate));
  ['cart', 'wish', 'recent'].forEach((k) => LS.del('guest:' + k));
}

export const cart = {
  get items() { return S.P.cart; },
  count() { return S.P.cart.reduce((s, x) => s + x.qty, 0); },
  async add(id, opt = '', qty = 1) {
    const key = `${id}|${opt}`; const m = S.P.cart.find((x) => x.key === key);
    if (m) m.qty = Math.min(99, m.qty + qty); else S.P.cart.push({ key, id, opt, qty, at: nowISO() });
    await savePrivate('cart'); updateBadges(true);
  },
  async setQty(key, qty) { const m = S.P.cart.find((x) => x.key === key); if (m) { m.qty = Math.max(1, Math.min(99, qty)); await savePrivate('cart'); updateBadges(); } },
  async setOpt(key, opt) { const m = S.P.cart.find((x) => x.key === key); if (!m) return; const nk = `${m.id}|${opt}`; const dup = S.P.cart.find((x) => x.key === nk); if (dup && dup !== m) { dup.qty = Math.min(99, dup.qty + m.qty); S.P.cart = S.P.cart.filter((x) => x !== m); } else { m.opt = opt; m.key = nk; } await savePrivate('cart'); updateBadges(); },
  async remove(key) { S.P.cart = S.P.cart.filter((x) => x.key !== key); await savePrivate('cart'); updateBadges(); },
  async removeMany(keys) { S.P.cart = S.P.cart.filter((x) => !keys.includes(x.key)); await savePrivate('cart'); updateBadges(); },
  async clear() { S.P.cart = []; await savePrivate('cart'); updateBadges(); },
};
export const wish = {
  has(type, id) { return S.P.wish.some((x) => x.type === type && x.id === id); },
  async toggle(type, id) {
    if (this.has(type, id)) S.P.wish = S.P.wish.filter((x) => !(x.type === type && x.id === id));
    else S.P.wish.unshift({ type, id, at: nowISO() });
    await savePrivate('wish'); updateBadges(); return this.has(type, id);
  },
};
export async function trackRecent(type, id) {
  S.P.recent = [{ type, id, at: nowISO() }, ...S.P.recent.filter((x) => !(x.type === type && x.id === id))].slice(0, 20);
  await savePrivate('recent');
}
export const heartBtn = (type, id) => `<button class="heart${wish.has(type, id) ? ' on' : ''}" data-wish="${type}:${id}" aria-label="찜하기" aria-pressed="${wish.has(type, id)}">${ICON.heart}</button>`;

/* ---------------- 예약 가능 여부 (잔여 수량은 테스트 데이터) ---------------- */
export function availability(p, dateStr, key = '') {
  if (!dateStr) return { ok: false, code: 'none', label: '날짜 선택' };
  const d = parseYmd(dateStr); const t = today0();
  if (d < t) return { ok: false, code: 'past', label: '지난 날짜' };
  if (d < addDays(t, p.lead || 0)) return { ok: false, code: 'deadline', label: '예약 마감' };
  if (d > addDays(t, 180)) return { ok: false, code: 'far', label: '오픈 전' };
  if ((p.closedDays || []).includes(d.getDay())) return { ok: false, code: 'closed', label: '휴무' };
  if ((p.soldOut || []).includes(dateStr)) return { ok: false, code: 'soldout', label: '마감' };
  const cap = Number(p.capacity || p.count || 10);
  const used = hash(`${p.id}|${key}|${dateStr}`) % (cap + 2);
  const left = Math.max(0, cap - used);
  if (left === 0) return { ok: false, code: 'soldout', label: '마감', left: 0 };
  return { ok: true, code: left <= Math.max(2, Math.ceil(cap * 0.2)) ? 'few' : 'open', left, label: `잔여 ${left}` };
}
export function stayAvailability(room, stayId, checkin, nights) {
  let left = Infinity;
  for (let i = 0; i < nights; i++) {
    const a = availability({ ...room, id: `${stayId}-${room.id}`, capacity: room.count, lead: 0 }, ymd(addDays(parseYmd(checkin), i)));
    if (!a.ok) return { ...a, night: i };
    left = Math.min(left, a.left);
  }
  return { ok: true, left, code: left <= 1 ? 'few' : 'open', label: `잔여 ${left}실` };
}

/* ---------------- 금액 · 쿠폰 ---------------- */
export async function applyCoupon(code, base, scope) {
  code = String(code || '').trim().toUpperCase();
  if (!code) return { ok: false, msg: '쿠폰 코드를 입력해 주세요.' };
  const list = await catalog('coupons', { includeHidden: true });
  const c = list.find((x) => x.code === code && x.active !== false);
  if (!c) return { ok: false, msg: '사용할 수 없는 쿠폰이에요.' };
  if (c.scope !== 'all' && c.scope !== scope) return { ok: false, msg: scope === 'booking' ? '숍 주문에만 쓸 수 있는 쿠폰이에요.' : '예약에만 쓸 수 있는 쿠폰이에요.' };
  if (base < (c.min || 0)) return { ok: false, msg: `${won(c.min)} 이상일 때 쓸 수 있어요.` };
  let off = 0, freeShip = false;
  if (c.kind === 'rate') off = Math.min(Math.floor(base * c.value / 100 / 10) * 10, c.max || Infinity);
  else if (c.kind === 'amount') off = Math.min(c.value, base);
  else if (c.kind === 'ship') freeShip = true;
  return { ok: true, code: c.code, name: c.name, off, freeShip, msg: `${c.name} 적용` };
}

/* ---------------- 상태 이름 ---------------- */
export const BK_STATUS = { pending_payment: ['결제 대기 · 테스트 모드', 'pending'], confirmed: ['예약 확정', 'confirmed'], completed: ['이용 완료', 'confirmed'], cancelled: ['취소 완료', 'cancel'], refunded: ['환불 완료', 'refunded'] };
export const PAY_STATUS = { test_pending: ['결제 대기 (테스트 모드 · 실제 결제 없음)', 'pending'], paid: ['결제 확인', 'paid'], refund_pending: ['환불 진행 중', 'requested'], refunded: ['환불 완료', 'refunded'], none: ['-', ''] };
export const ORDER_STATUS = { pending_payment: ['결제 대기 · 테스트 모드', 'pending'], preparing: ['상품 준비 중', 'preparing'], shipping: ['배송 중', 'shipping'], delivered: ['배송 완료', 'delivered'], cancelled: ['주문 취소', 'cancel'], returned: ['반품 완료', 'refunded'] };
export const REQ_LABEL = { cancel: '취소 요청', change: '변경 요청', return: '교환·반품 요청' };
export const PAY_METHODS = { card: '신용·체크카드', transfer: '실시간 계좌이체', easy: '간편결제 (카카오페이·네이버페이 등)' };
export const stBadge = (map, k) => { const v = map[k] || [k, '']; return `<span class="st ${v[1]}">${esc(v[0])}</span>`; };

/* ---------------- 모달 · 토스트 ---------------- */
let toastT;
export function toast(msg, ms = 2600) {
  let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms);
}
export function modal(html, { wide = false, cls = '', onClose } = {}) {
  closeModal();
  const m = document.createElement('div'); m.className = `modal open ${cls}`; m.id = 'modal';
  m.innerHTML = `<div class="dim" data-close></div><div class="box${wide ? ' wide' : ''}" role="dialog" aria-modal="true"><button class="x" data-close aria-label="닫기">×</button>${html}</div>`;
  document.body.appendChild(m); document.body.style.overflow = 'hidden';
  m._onClose = onClose;
  m.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(); });
  setTimeout(() => { const f = m.querySelector('input,select,textarea,button:not(.x)'); f?.focus({ preventScroll: true }); }, 50);
  return m;
}
export function closeModal() { const m = $('#modal'); if (m) { m._onClose?.(); m.remove(); document.body.style.overflow = ''; } }
export function confirmBox(title, body, okLabel = '확인', danger = false) {
  return new Promise((res) => {
    const m = modal(`<h3>${esc(title)}</h3><div class="muted">${body}</div><div class="acts"><button class="btn ghost sm" data-no>취소</button><button class="btn sm ${danger ? 'danger' : ''}" data-ok>${esc(okLabel)}</button></div>`, { onClose: () => res(false) });
    m.querySelector('[data-ok]').onclick = () => { m._onClose = null; closeModal(); res(true); };
    m.querySelector('[data-no]').onclick = () => closeModal();
  });
}
export function lightbox(src, cap) { modal(`<img src="${esc(src)}" alt="${esc(cap)}"><div class="cap">${esc(cap)}</div>`, { cls: 'lightbox', wide: true }); }

/* ---------------- 로그인 ---------------- */
const AUTH_ERR = {
  'auth/invalid-email': '이메일 형식이 올바르지 않아요.', 'auth/missing-password': '비밀번호를 입력해 주세요.',
  'auth/invalid-credential': '이메일 또는 비밀번호가 맞지 않아요.', 'auth/wrong-password': '이메일 또는 비밀번호가 맞지 않아요.', 'auth/user-not-found': '가입되지 않은 이메일이에요.',
  'auth/email-already-in-use': '이미 가입된 이메일이에요. 로그인해 주세요.', 'auth/weak-password': '비밀번호는 6자 이상으로 정해 주세요.',
  'auth/too-many-requests': '시도가 너무 많아요. 잠시 후 다시 해 주세요.', 'auth/popup-closed-by-user': '로그인 창이 닫혔어요.', 'auth/popup-blocked': '팝업이 차단됐어요. 브라우저에서 팝업을 허용해 주세요.',
  'auth/network-request-failed': '네트워크 연결을 확인해 주세요.', 'auth/unauthorized-domain': '이 주소는 아직 로그인 허용 도메인에 등록되지 않았어요.', 'auth/requires-recent-login': '보안을 위해 다시 로그인한 뒤 시도해 주세요.',
};
export const authMsg = (e) => AUTH_ERR[e?.code] || '잠시 후 다시 시도해 주세요.';
export function openLogin(reason = '', mode = 'in') {
  if (!S.fb) { modal(`<h3>로그인</h3><p class="muted">로그인 서비스를 불러오지 못했어요. 네트워크를 확인한 뒤 새로고침해 주세요.</p>`); return; }
  const up = mode === 'up';
  const m = modal(`
    <div class="kicker">${up ? 'Join' : 'Sign in'}</div><h3>${up ? '회원가입' : '로그인'}</h3>
    ${reason ? `<p class="note info" style="margin-bottom:16px">${esc(reason)}</p>` : ''}
    <button class="btn line block" id="gBtn" type="button">Google 계정으로 계속하기</button>
    <div class="center muted small" style="margin:16px 0">또는 이메일로</div>
    <form id="authForm" novalidate>
      ${up ? `<div class="field"><label for="aName">이름 <em>*</em></label><input class="inp" id="aName" autocomplete="name" maxlength="20"></div>` : ''}
      <div class="field"><label for="aEmail">이메일 <em>*</em></label><input class="inp" id="aEmail" type="email" name="email" autocomplete="email" spellcheck="false"></div>
      <div class="field"><label for="aPw">비밀번호 <em>*</em></label><input class="inp" id="aPw" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" placeholder="${up ? '6자 이상' : ''}"></div>
      ${up ? `<label class="check"><input type="checkbox" id="aAgree"><span><a class="link" href="policy.html#terms" target="_blank">이용약관</a>과 <a class="link" href="policy.html#privacy" target="_blank">개인정보처리방침</a>에 동의해요 (필수)</span></label>` : ''}
      <p class="ferr" id="aErr" role="alert"></p>
      <button class="btn block" id="aSubmit" type="submit" style="margin-top:8px">${up ? '가입하기' : '로그인'}</button>
    </form>
    <div class="small muted" style="display:flex;justify-content:space-between;margin-top:14px;gap:10px;flex-wrap:wrap">
      ${up ? `<a href="#" class="link" id="toIn">이미 회원이에요 · 로그인</a>` : `<a href="#" class="link" id="toUp">처음이에요 · 회원가입</a><a href="#" class="link" id="toReset">비밀번호 찾기</a>`}
    </div>`);
  const err = (t) => { $('#aErr').textContent = t; };
  const { A, auth } = S.fb;
  m.querySelector('#gBtn').onclick = async () => { try { await A.signInWithPopup(auth, new A.GoogleAuthProvider()); closeModal(); toast('로그인했어요.'); } catch (e) { err(authMsg(e)); } };
  m.querySelector('#toUp')?.addEventListener('click', (e) => { e.preventDefault(); openLogin(reason, 'up'); });
  m.querySelector('#toIn')?.addEventListener('click', (e) => { e.preventDefault(); openLogin(reason, 'in'); });
  m.querySelector('#toReset')?.addEventListener('click', (e) => { e.preventDefault(); openReset(); });
  m.querySelector('#authForm').onsubmit = async (e) => {
    e.preventDefault(); err('');
    const email = $('#aEmail').value.trim(), pw = $('#aPw').value;
    if (up) {
      const name = $('#aName').value.trim();
      if (!name) return err('이름을 입력해 주세요.');
      if (!/^\S+@\S+\.\S+$/.test(email)) return err('이메일 형식이 올바르지 않아요.');
      if (pw.length < 6) return err('비밀번호는 6자 이상으로 정해 주세요.');
      if (!$('#aAgree').checked) return err('이용약관과 개인정보처리방침에 동의해 주세요.');
      try {
        $('#aSubmit').disabled = true;
        const c = await A.createUserWithEmailAndPassword(auth, email, pw);
        await A.updateProfile(c.user, { displayName: name });
        S.user = auth.currentUser; S.profile = await loadProfile(S.user); await saveProfile({ name });
        closeModal(); toast(`${name}님, 가입을 환영해요.`);
      } catch (e2) { err(authMsg(e2)); $('#aSubmit').disabled = false; }
    } else {
      if (!email || !pw) return err('이메일과 비밀번호를 입력해 주세요.');
      try { $('#aSubmit').disabled = true; await A.signInWithEmailAndPassword(auth, email, pw); closeModal(); toast('로그인했어요.'); }
      catch (e2) { err(authMsg(e2)); $('#aSubmit').disabled = false; }
    }
  };
}
function openReset() {
  const m = modal(`<h3>비밀번호 찾기</h3><p class="muted small" style="margin-bottom:14px">가입한 이메일로 비밀번호 재설정 메일을 보내 드려요.</p>
    <form id="rsForm" novalidate><div class="field"><label for="rsEmail">이메일</label><input class="inp" id="rsEmail" type="email" name="email" autocomplete="email" spellcheck="false"></div><p class="ferr" id="rsErr"></p><button class="btn block">재설정 메일 보내기</button></form>
    <p class="small" style="margin-top:12px"><a href="#" class="link" id="rsBack">로그인으로 돌아가기</a></p>`);
  m.querySelector('#rsBack').onclick = (e) => { e.preventDefault(); openLogin(); };
  m.querySelector('#rsForm').onsubmit = async (e) => {
    e.preventDefault(); const email = $('#rsEmail').value.trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) { $('#rsErr').textContent = '이메일 형식이 올바르지 않아요.'; return; }
    try { await S.fb.A.sendPasswordResetEmail(S.fb.auth, email); closeModal(); toast('재설정 메일을 보냈어요. 메일함을 확인해 주세요.', 4000); }
    catch (e2) { $('#rsErr').textContent = authMsg(e2); }
  };
}
export async function logout() { if (S.fb) await S.fb.A.signOut(S.fb.auth); toast('로그아웃했어요.'); }
export function requireLogin(reason = '로그인이 필요해요.') { if (S.user) return true; openLogin(reason); return false; }

/* ---------------- 헤더 · 푸터 ---------------- */
const MENU = [
  { k: 'journeys', t: '코스', href: 'courses.html', sub: [['전체 코스', 'courses.html'], ['당일 코스', 'courses.html?days=1'], ['1박 2일 코스', 'courses.html?days=2'], ['강릉 여행 가이드', 'destination.html?id=gangneung']] },
  { k: 'places', t: '장소', href: 'explore.html?tab=spots', sub: [['관광지', 'explore.html?tab=spots'], ['카페 · 맛집', 'explore.html?tab=food'], ['전체 여행지', 'explore.html']] },
  { k: 'stays', t: '숙소', href: 'stays.html', sub: [['전체 숙소', 'stays.html'], ['스테이 소담 (가상)', 'stay.html?id=sodam']] },
  { k: 'book', t: '체험 · 패스', href: 'booking.html', sub: [['전체 여행 상품', 'booking.html'], ['로컬 패스', 'booking.html?type=pass'], ['당일 투어', 'booking.html?type=tour'], ['1박 2일 패키지', 'booking.html?type=package'], ['숙박 패키지', 'booking.html?type=stay'], ['체험 프로그램', 'booking.html?type=class']] },
  { k: 'shop', t: '로컬숍', href: 'shop.html', sub: [['전체 상품', 'shop.html'], ['프리미엄 가이드북', 'shop.html?cat=guide'], ['로컬 굿즈', 'shop.html?cat=goods'], ['지역 특산품', 'shop.html?cat=local'], ['장바구니', 'cart.html']] },
  { k: 'game', t: '게임 · 쿠폰', href: 'https://hyenagim849-create.github.io/wave-game/', ext: true, hot: true, sub: [['갈매기 · 감자 게임 하기 ↗', 'https://hyenagim849-create.github.io/wave-game/'], ['점수별 쿠폰 보기', 'index.html#game']] },
  { k: 'magazine', t: '매거진', href: 'magazine.html', sub: [['최신 매거진', 'magazine.html'], ['여행지 이야기', 'magazine.html?cat=destination'], ['에디터 추천', 'magazine.html?cat=editor'], ['카페 · 맛집', 'magazine.html?cat=cafe'], ['로컬 라이프스타일', 'magazine.html?cat=lifestyle']] },
];
const HELP_MENU = { k: 'help', t: '고객센터', href: 'help.html', sub: [['공지사항', 'help.html#notice'], ['자주 묻는 질문', 'help.html#faq'], ['취소 · 환불 안내', 'help.html#refund'], ['1:1 문의', 'help.html#inquiry']] };
/* 상세 페이지들이 넘겨주는 nav 값('explore')을 실제 메뉴로 바꿔요 */
function navKey(nav) {
  if (nav !== 'explore') return nav;
  const p = location.pathname;
  if (/course/.test(p) || /destination/.test(p)) return 'journeys';
  if (/stay|room/.test(p)) return 'stays';
  return 'places';
}
function header(nav) {
  nav = navKey(nav);
  return `
  <a class="skip" href="#main">본문 바로가기</a>
  <div class="topnote">결제는 현재 <b>테스트 모드</b>예요 · 실제 결제가 진행되지 않아요 · 가상 숙소 · 상품에는 <b>가상</b> 표시가 있어요 <a href="help.html#notice">자세히</a></div>
  <header class="hd"><div class="hd-in">
    <a href="index.html" class="logo logo-img" aria-label="WAVE Local 홈" translate="no"><img src="images/brand/wave-local-logo-horizontal.svg" alt="WAVE Local" width="1296" height="220" decoding="async"></a>
    <nav class="gnb" aria-label="주 메뉴">${MENU.map((m) => `<div><a href="${m.href}" class="${nav === m.k ? 'on' : ''}${m.hot ? ' hot' : ''}"${m.ext ? ' target="_blank" rel="noopener"' : ''}>${m.t}</a><div class="sub">${m.sub.map(([t, h]) => `<a href="${h}"${/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`).join('')}</div></div>`).join('')}</nav>
    <div class="hd-r">
      <button class="tbtn" id="hdSearch" aria-label="통합 검색">${ICON.search}</button>
      <a class="tbtn hide-m" href="mypage.html#wishlist" aria-label="찜 목록">${ICON.heart}<span class="cnt" id="wishN" hidden>0</span></a>
      <a class="tbtn" href="cart.html" aria-label="장바구니">${ICON.bag}<span class="cnt" id="cartN">0</span></a>
      <span id="hdAcct" class="hide-m"></span>
      <button class="burger" id="burger" aria-label="메뉴 열기"><i></i><i></i><i></i></button>
    </div>
  </div></header>
  <div class="drawer" id="drawer" aria-hidden="true"><div class="dim" data-dclose></div><div class="panel">
    <div class="p-hd"><a href="index.html" class="logo logo-sym" aria-label="WAVE Local 홈" translate="no"><img src="images/brand/wave-local-symbol.svg" alt="WAVE Local" width="942" height="616" decoding="async"></a><button class="icon-btn" data-dclose aria-label="닫기">×</button></div>
    ${[...MENU, HELP_MENU].map((m) => `<details${nav === m.k ? ' open' : ''}><summary>${m.t}</summary>${m.sub.map(([t, h]) => `<a href="${h}"${/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`).join('')}</details>`).join('')}
    <div class="p-ft" id="dAcct"></div>
  </div></div>
  <div class="search-ov" id="searchOv" role="dialog" aria-label="통합 검색"><div class="in">
    <button class="icon-btn close" id="sClose" aria-label="닫기">×</button>
    <form id="sForm" action="search.html"><input name="q" id="sInput" placeholder="지역, 관광지, 숙소, 상품, 매거진 검색" autocomplete="off" aria-label="검색어"><button class="icon-btn" aria-label="검색" style="border:none;background:none">${ICON.search}</button></form>
    <div class="sugg"><div><h5>추천 검색어</h5><div class="kw">${['강릉', '경포', '선교장', '오죽헌', '안목 커피', '1박 2일', '가이드북', '해돋이'].map((k) => `<a class="chip plain" href="search.html?q=${encodeURIComponent(k)}">${k}</a>`).join('')}</div></div><div class="live" id="sLive"></div></div>
  </div></div>`;
}
function footer() {
  const B = D.BIZ;
  return `<footer class="ft on-dark"><div class="wrap">
    <div class="ft-top">
      <div><a href="index.html" class="logo logo-ft" aria-label="WAVE Local 홈" translate="no"><img src="images/brand/wave-local-logo-horizontal-white.svg" alt="WAVE Local" width="1296" height="220" loading="lazy" decoding="async"></a><p style="margin-top:16px;max-width:300px">유명한 곳보다 오래 머물고 싶은 곳을,<br>빠른 여행보다 느린 하루를.</p></div>
      <div><h4>여행</h4><a href="explore.html">전체 여행지</a><a href="courses.html">여행 코스</a><a href="stays.html">숙소</a><a href="magazine.html">매거진</a></div>
      <div><h4>예약 · 쇼핑</h4><a href="booking.html">여행 상품</a><a href="shop.html">로컬 숍</a><a href="cart.html">장바구니</a><a href="search.html">통합 검색</a><a href="https://hyenagim849-create.github.io/wave-game/" target="_blank" rel="noopener">갈매기 · 감자 게임</a></div>
      <div><h4>마이</h4><a href="mypage.html">마이페이지</a><a href="mypage.html#bookings">예약 내역</a><a href="mypage.html#orders">주문 · 배송 조회</a><a href="mypage.html#wishlist">찜 목록</a></div>
      <div><h4>고객센터</h4><a href="help.html#notice">공지사항</a><a href="help.html#faq">자주 묻는 질문</a><a href="help.html#refund">취소 · 환불 안내</a><a href="help.html#inquiry">1:1 문의</a></div>
    </div>
    <div class="ft-biz"><b>${esc(B.name)}</b> · 대표 ${esc(B.ceo)} · 사업자등록번호 ${esc(B.regNo)} · 통신판매업 ${esc(B.ecomNo)} · 관광사업 ${esc(B.tourNo)}<br>${esc(B.addr)} · 고객센터 ${esc(B.tel)} · ${esc(B.hours)} · ${esc(B.email)}<br>WAVE Local은 연성대학교 호텔관광과 과제로 기획한 가상 브랜드예요. 실제 관광지 정보는 공개 관광 정보(한국관광공사 등)로 확인했고, 가상 숙소 · 상품 · 제휴사 · 사업자 정보는 예시예요.</div>
    <div class="ft-bot"><div class="pol"><a href="policy.html#terms">이용약관</a><a href="policy.html#privacy"><b style="color:#fff">개인정보처리방침</b></a><a href="policy.html#refund">취소 · 환불 규정</a><a href="admin.html">관리자</a></div>
    <div>© 2026 WAVE Local · 사이트와 영상은 AI(Claude)의 도움을 받아 코드로 제작 · 사진 Pexels · 직접 촬영 · 음악 YouTube 오디오 보관함</div></div>
  </div></footer>`;
}
function mnav(nav) {
  const it = [['home', 'index.html', '홈', ICON.home], ['journeys', 'courses.html', '코스', ICON.compass], ['book', 'booking.html', '예약', ICON.ticket], ['shop', 'shop.html', '숍', ICON.bag], ['my', 'mypage.html', '마이', ICON.user]];
  return `<nav class="mnav" aria-label="하단 메뉴"><div class="mnav-in">${it.map(([k, h, t, i]) => `<a href="${h}" class="${nav === k ? 'on' : ''}">${i}${t}</a>`).join('')}</div></nav>`;
}
export function crumbs(list) {
  const all = [['홈', 'index.html'], ...list];
  return `<nav class="crumbs" aria-label="현재 위치">${all.map(([t, h], i) => (i === all.length - 1 ? `<span aria-current="page">${esc(t)}</span>` : `<a href="${h}">${esc(t)}</a><span class="sep">/</span>`)).join('')}</nav>`;
}
function renderAccount() {
  const a = $('#hdAcct'), d = $('#dAcct'); if (!a) return;
  if (S.user) {
    const n = esc(S.profile?.name || '회원');
    a.innerHTML = `<a class="tbtn" href="mypage.html">${ICON.user}${n}님</a>${isAdmin() ? `<a class="tbtn" href="admin.html">관리자</a>` : ''}`;
    d.innerHTML = `<div class="small muted">${n}님 · ${esc(S.user.email || '')}</div><a class="btn sm" href="mypage.html">마이페이지</a>${isAdmin() ? '<a class="btn sm line" href="admin.html">관리자 페이지</a>' : ''}<button class="btn sm ghost" data-logout>로그아웃</button>`;
  } else {
    a.innerHTML = `<button class="tbtn" data-login>로그인</button>`;
    d.innerHTML = `<button class="btn sm" data-login>로그인 · 회원가입</button><a class="btn sm ghost" href="cart.html">장바구니</a>`;
  }
}
export function updateBadges(bump = false) {
  const c = $('#cartN'), w = $('#wishN');
  if (c) { c.textContent = cart.count(); if (bump) { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); } }
  if (w) { w.textContent = S.P.wish.length; w.hidden = !S.P.wish.length; }
}

/* ---------------- 통합 검색 인덱스 ---------------- */
export async function searchIndex() {
  const [spots, courses, stays, products, shop, articles, regions] = await Promise.all(['spots', 'courses', 'stays', 'products', 'shop', 'articles', 'regions'].map((t) => catalog(t)));
  const out = [];
  for (const r of regions) out.push({ type: 'region', id: r.id, title: `${r.name} 여행`, sub: r.status === 'open' ? r.tagline : '오픈 예정', url: r.status === 'open' ? `destination.html?id=${r.id}` : 'explore.html', region: r.id, img: r.img, kw: `${r.name} ${r.en}`, soon: r.status !== 'open' });
  for (const s of spots) out.push({ type: 'spot', id: s.id, title: s.name, sub: `${D.SPOT_CATS[s.cat] || '관광지'} · ${s.addr}`, url: `spot.html?id=${s.id}`, region: s.region, img: s.img, cat: s.cat, kw: `${s.name} ${s.en} ${s.addr} ${s.summary} ${D.SPOT_CATS[s.cat] || ''}`, real: true });
  for (const c of courses) out.push({ type: 'course', id: c.id, title: c.name, sub: `${c.days === 1 ? '당일' : `${c.days - 1}박 ${c.days}일`} · ${c.theme}`, url: `course.html?id=${c.id}`, region: c.region, img: c.img, days: c.days, kw: `${c.name} ${c.en} ${c.lead} ${c.theme}` });
  for (const s of stays) {
    const min = Math.min(...s.rooms.map((r) => r.price));
    out.push({ type: 'stay', id: s.id, title: s.name, sub: `${s.type} · ${s.area}`, url: `stay.html?id=${s.id}`, region: s.region, img: s.img, price: min, stay: true, kw: `${s.name} ${s.en} ${s.type} ${s.lead} 숙소 호텔` , demo: true });
    for (const r of s.rooms) out.push({ type: 'room', id: `${s.id}:${r.id}`, title: `${s.name} · ${r.name}`, sub: `${r.size}㎡ · 기준 ${r.base}인 / 최대 ${r.max}인`, url: `room.html?stay=${s.id}&room=${r.id}`, region: s.region, img: r.img, price: r.price, stay: true, max: r.max, kw: `${s.name} ${r.name} ${r.en} ${r.view} 객실`, demo: true });
  }
  for (const p of products) out.push({ type: 'product', id: p.id, title: p.name, sub: `${D.PRODUCT_TYPES[p.type]} · 강릉`, url: `product.html?id=${p.id}`, region: p.region, img: p.img, price: p.price, orig: p.orig, ptype: p.type, stay: ['stay', 'package'].includes(p.type), max: p.maxPax, kw: `${p.name} ${p.en} ${p.summary} ${D.PRODUCT_TYPES[p.type]}`, demo: true, p });
  for (const s of shop) out.push({ type: 'shop', id: s.id, title: s.name, sub: D.SHOP_CATS[s.cat], url: `item.html?id=${s.id}`, price: s.price, orig: s.orig, mock: s.mock, kw: `${s.name} ${s.summary} ${D.SHOP_CATS[s.cat]} 굿즈 상품`, demo: true, s });
  for (const a of articles) out.push({ type: 'article', id: a.id, title: a.title, sub: `${D.ARTICLE_CATS[a.cat]} · ${fmtDate(a.date, false)}`, url: `article.html?id=${a.id}`, region: a.region, img: a.img, date: a.date, kw: `${a.title} ${a.en} ${a.lead} ${D.ARTICLE_CATS[a.cat]}` });
  return out;
}
export const TYPE_LABEL = { region: '여행지', spot: '관광지', course: '여행 코스', stay: '숙소', room: '객실', product: '여행 상품', shop: '숍 상품', article: '매거진' };
export function matchQuery(item, q) {
  if (!q) return true;
  const hay = `${item.title} ${item.sub} ${item.kw}`.toLowerCase().replace(/\s+/g, '');
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((t) => hay.includes(t.replace(/\s+/g, '')));
}

/* ---------------- 공통 카드 ---------------- */
export function priceHTML(price, orig, unit = '') {
  const off = discountPct(price, orig);
  return `<div class="price">${off ? `<span class="off">${off}%</span>` : ''}<b class="num">${num(price)}</b><small>원${unit ? ` / ${unit}` : ''}</small>${off ? `<s>${num(orig)}원</s>` : ''}</div>`;
}
export { SHOP_MEDIA };
export function mockHTML(s, view = 0) {
  const gal = SHOP_MEDIA[s.id]?.gallery;
  if (gal?.length) { const g = gal[Math.min(view, gal.length - 1)]; return `<div class="mock photo"><img src="${esc(g.src)}" alt="${esc(g.alt)} (${esc(SHOP_MEDIA[s.id].badge)})" loading="lazy" decoding="async" onerror="this.parentNode.classList.add('broken')"><span class="img-kind">${esc(SHOP_MEDIA[s.id].badge)}</span></div>`; }
  if (s.img && !view) return `<div class="mock photo"><img src="${esc(s.img)}" alt="${esc(s.alt || s.name)} (AI 목업 이미지)" loading="lazy" onerror="this.parentNode.classList.add('broken')"><span class="img-kind ai">AI 목업 이미지</span></div>`;
  const label = '<span class="label">목업 이미지</span>';
  if (s.mock === 'book') return `<div class="mock"><div class="book"${view ? ' style="transform:rotate(-6deg)"' : ''}><div class="t1">WAVE LOCAL</div><div class="t2">Gangneung<br>Guide</div><div class="t3">ISSUE 07</div></div>${label}</div>`;
  if (s.mock === 'bag') { const navy = view === 1; return `<div class="mock"><div class="bag" style="background:${navy ? '#1d3a52' : '#e7dccb'};border-color:${navy ? '#12283b' : '#d5c6ae'}"><span style="color:${navy ? '#c9a25d' : '#0a1926'}">WAVE<br>LOCAL</span></div>${label}</div>`; }
  if (s.mock === 'cards') return `<div class="mock"><div class="cards"><i style="background-image:url('images/${s.id === 'bookmarks' ? 'forest' : 'opening-sunrise'}.jpg')"></i><i style="background-image:url('images/${s.id === 'bookmarks' ? 'gyeongpo-pine' : 'seongyojang'}.jpg')"></i><i>${s.id === 'bookmarks' ? 'Pine' : 'Gangneung'}</i></div>${label}</div>`;
  if (s.mock === 'drip') return `<div class="mock"><div class="drip"><b>ANMOK</b><i>Drip Bag</i><small>OCEAN BLEND · 10P</small></div>${label}</div>`;
  if (s.mock === 'jar') return `<div class="mock"><div class="jar"><b>WAVE</b><small>LOCAL ROASTERY</small><small>200g</small></div>${label}</div>`;
  return `<div class="mock">${label}</div>`;
}
export function shopStock(s) {
  const opt = s.options?.[0];
  if (opt) return opt.values.reduce((a, v) => a + (Number(v.stock) || 0), 0);
  return Number(s.stock ?? 0);
}
/* 소요 시간 — 새 값을 만들지 않고 상품 유형과 일정표(schedule)의 시작·끝 시각에서만 계산해요 */
export function durationOf(p) {
  if (p.type === 'package') return '1박 2일';
  if (p.type === 'stay') return '1박';
  const sc = p.schedule || []; if (!sc.length) return '';
  const a = sc[0][0], b = sc[sc.length - 1][0], re = /^(\d{2}):(\d{2})$/;
  if (sc.length === 1) return a === '당일' ? '당일 자유 이용' : a;
  const m1 = a.match(re), m2 = b.match(re);
  if (m1 && m2) { const min = (m2[1] * 60 + +m2[2]) - (m1[1] * 60 + +m1[2]); if (min > 0) { const h = Math.floor(min / 60), r = min % 60; return `약 ${h ? `${h}시간` : ''}${r ? ` ${r}분` : ''}`.replace('약  ', '약 ').trim(); } }
  return `${a} ~ ${b}`;
}
/* 체험 · 패스 공통 카드 — EXPERIENCES 목록과 매거진 하단에서 같은 모양으로 써요 */
export function nextOpen(p, days = 30) { for (let i = 0; i <= days; i++) { const d = ymd(addDays(today0(), i)); const a = availability(p, d); if (a.ok) return { d, a }; } return null; }
export function bookCard(p, o = {}) {
  const unit = p.unit === 'room' ? '1실' : '1인'; const dur = durationOf(p); const a = o.avail; const nx = a ? null : nextOpen(p);
  const status = a ? `<span class="ex-st ${a.code === 'few' ? 'few' : 'ok'}">${a.code === 'few' ? `마감 임박 · ${esc(a.label)}` : `예약 가능 · ${esc(a.label)}`} <small>(테스트)</small></span>`
    : nx ? `<span class="ex-st ok">예약 가능 · ${nx.d.slice(5).replace('-', '/')}부터 <small>(테스트)</small></span>` : '<span class="ex-st off">30일 안에 예약 가능한 날짜 없음</span>';
  return `<article class="card ex-card">
    <div class="tags">${p.demo ? '<span class="chip demo">가상 상품</span>' : ''}${discountPct(p.price, p.orig) ? '<span class="badge red">SALE</span>' : ''}</div>${heartBtn('product', p.id)}
    ${img(p.img, p.alt, { quiet: o.quiet })}
    <div class="cb"><div class="meta"><span>${esc(D.PRODUCT_TYPES[p.type] || '')}</span><span>·</span><span>강릉</span>${dur ? `<span>·</span><span>${esc(dur)}</span>` : ''}</div>
      <h3>${esc(p.name)}</h3>${p._rvCount ? `<span class="rating"><b>★ ${p._rating.toFixed(1)}</b> 회원 리뷰 ${p._rvCount}</span>` : ''}<p class="d">${esc(p.summary)}</p>
      ${status}
      <div class="foot">${priceHTML(p.price, p.orig, unit)}<span class="ex-more">자세히 보기</span></div></div>
    <a class="cover" href="product.html?id=${p.id}" aria-label="${esc(p.name)} 상세 보기"></a></article>`;
}
export function productCard(p, o = {}) {
  const unit = p.unit === 'room' ? '1실' : '1인';
  return `<article class="card">
    <div class="tags">${p.demo ? '<span class="chip demo">가상 상품</span>' : ''}${discountPct(p.price, p.orig) ? '<span class="badge red">SALE</span>' : ''}</div>${heartBtn('product', p.id)}
    ${img(p.img, p.alt)}
    <div class="cb"><div class="meta"><span>${esc(D.PRODUCT_TYPES[p.type] || '')}</span><span>·</span><span>강릉</span></div>
      <h3>${esc(p.name)}</h3>${p._rvCount ? `<span class="rating"><b>★ ${p._rating.toFixed(1)}</b> 회원 리뷰 ${p._rvCount}</span>` : ''}${o.short ? '' : `<p class="d">${esc(p.summary)}</p>`}
      <div class="foot">${priceHTML(p.price, p.orig, unit)}</div></div>
    <a class="cover" href="product.html?id=${p.id}" aria-label="${esc(p.name)} 상세 보기"></a></article>`;
}
export function shopCard(s) {
  const stock = shopStock(s);
  return `<article class="card">
    <div class="tags">${stock <= 0 ? '<span class="badge gray">품절</span>' : stock <= 5 ? '<span class="badge gold">품절 임박</span>' : ''}${discountPct(s.price, s.orig) ? '<span class="badge red">SALE</span>' : ''}</div>${heartBtn('shop', s.id)}
    <div class="ph" style="aspect-ratio:1">${mockHTML(s)}${stock <= 0 ? '<div class="soldout-veil">SOLD OUT</div>' : ''}</div>
    <div class="cb"><div class="meta">${esc(D.SHOP_CATS[s.cat])} <span class="chip demo">예시 상품</span></div><h3>${esc(s.name)}</h3><p class="d">${esc(s.summary)}</p><div class="foot">${priceHTML(s.price, s.orig)}</div></div>
    <a class="cover" href="item.html?id=${s.id}" aria-label="${esc(s.name)} 상세 보기"></a></article>`;
}
export function spotCard(s) {
  return `<article class="card">${heartBtn('spot', s.id)}<div class="tags"><span class="chip real">실제 관광지</span></div>
    ${img(s.img, s.alt, { name: s.name, en: s.en, real: true })}
    <div class="cb"><div class="meta">${esc(D.SPOT_CATS[s.cat] || '')} · ${esc(s.fee)}</div><h3>${esc(s.name)}</h3><p class="d">${esc(s.summary)}</p></div>
    <a class="cover" href="spot.html?id=${s.id}" aria-label="${esc(s.name)} 상세 보기"></a></article>`;
}
export function courseCard(c) {
  return `<article class="card">${heartBtn('course', c.id)}<div class="tags"><span class="badge">${c.days === 1 ? '당일' : `${c.days - 1}박 ${c.days}일`}</span></div>
    ${img(c.img, c.alt)}
    <div class="cb"><div class="meta">${esc(c.theme)} · ${esc(c.style)}</div><h3>${esc(c.name)}</h3><p class="d">${esc(c.lead)}</p></div>
    <a class="cover" href="course.html?id=${c.id}" aria-label="${esc(c.name)} 코스 보기"></a></article>`;
}
export function articleCard(a) {
  return `<article class="card">${img(a.img, a.alt)}
    <div class="cb"><div class="meta"><span>${esc(D.ARTICLE_CATS[a.cat])}</span><span>·</span><span>${fmtDate(a.date, false)}</span></div><h3>${esc(a.title)}</h3><p class="d">${esc(a.lead)}</p></div>
    <a class="cover" href="article.html?id=${a.id}" aria-label="${esc(a.title)} 읽기"></a></article>`;
}
export function stayCard(s) {
  const min = Math.min(...s.rooms.map((r) => r.price));
  return `<article class="card">${heartBtn('stay', s.id)}<div class="tags"><span class="chip demo">가상 숙소</span></div>
    ${img(s.img, s.alt)}
    <div class="cb"><div class="meta">${esc(s.type)} · ${esc(s.area)}</div><h3>${esc(s.name)}</h3><p class="d">${esc(s.lead)}</p><div class="foot">${priceHTML(min, 0, '1박 최저')}</div></div>
    <a class="cover" href="stay.html?id=${s.id}" aria-label="${esc(s.name)} 상세 보기"></a></article>`;
}
export function pager(total, page, per, onGo) {
  const pages = Math.ceil(total / per); if (pages <= 1) return '';
  const id = 'pg' + Math.random().toString(36).slice(2, 6);
  setTimeout(() => { $$(`#${id} button[data-p]`).forEach((b) => (b.onclick = () => onGo(Number(b.dataset.p)))); });
  let h = `<div class="pager" id="${id}"><button data-p="${page - 1}" ${page <= 1 ? 'disabled' : ''} aria-label="이전 페이지">‹</button>`;
  for (let i = 1; i <= pages; i++) h += `<button data-p="${i}" class="${i === page ? 'on' : ''}" aria-label="${i}페이지"${i === page ? ' aria-current="page"' : ''}>${i}</button>`;
  return h + `<button data-p="${page + 1}" ${page >= pages ? 'disabled' : ''} aria-label="다음 페이지">›</button></div>`;
}
export function emptyBox(title, body = '', cta = '') { return `<div class="empty"><h4>${esc(title)}</h4><p>${body}</p>${cta}</div>`; }
export function notFound(main, what = '페이지') {
  main.innerHTML = `<div class="err-page wrap"><div class="big">404</div><h1>${esc(what)}를 찾을 수 없어요</h1><p class="muted">주소가 바뀌었거나 판매가 끝났을 수 있어요.</p><div style="display:flex;gap:10px;justify-content:center;margin-top:24px;flex-wrap:wrap"><a class="btn" href="index.html">홈으로</a><a class="btn line" href="search.html">통합 검색</a></div></div>`;
  document.title = `찾을 수 없어요 | WAVE Local`;
}

/* 회원 리뷰 평점을 상품에 붙여요 (리뷰가 없으면 평점 없음) */
export async function attachRatings(list, type) {
  let rv = []; try { rv = (await store.all('reviews')).filter((r) => !r.hidden && r.type === type); } catch {}
  for (const p of list) { const mine = rv.filter((r) => r.itemId === p.id); p._rvCount = mine.length; p._rating = mine.length ? mine.reduce((a, r) => a + Number(r.rating), 0) / mine.length : 0; }
  return list;
}

/* ---------------- 지도 (OpenStreetMap · Leaflet) ---------------- */
let leafletP;
export function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (!leafletP) leafletP = new Promise((res, rej) => {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(css);
    const s = document.createElement('script'); s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; s.onload = () => res(window.L); s.onerror = rej; document.head.appendChild(s);
  });
  return leafletP;
}
export async function drawMap(el, points, { route = false, zoom } = {}) {
  if (!el) return;
  try {
    const L = await timeout(loadLeaflet(), 8000);
    const map = L.map(el, { scrollWheelZoom: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; OpenStreetMap contributors' }).addTo(map);
    const ll = points.map((p) => [p.lat, p.lng]);
    points.forEach((p, i) => {
      const icon = L.divIcon({ className: '', html: `<div class="wl-pin ${p.gold ? 'gold' : ''}"><b>${p.label ?? i + 1}</b></div>`, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28] });
      L.marker([p.lat, p.lng], { icon }).addTo(map).bindPopup(`<b>${esc(p.name)}</b>${p.sub ? `<br><span style="font-size:12px">${esc(p.sub)}</span>` : ''}${p.url ? `<br><a href="${p.url}">상세 보기 →</a>` : ''}`);
    });
    if (route && ll.length > 1) L.polyline(ll, { color: '#c9a25d', weight: 3, dashArray: '6 6' }).addTo(map);
    if (ll.length === 1) map.setView(ll[0], zoom || 14); else map.fitBounds(ll, { padding: [40, 40] });
    return map;
  } catch (e) {
    el.innerHTML = `<div class="map-fallback">지도를 불러오지 못했어요. 네트워크를 확인해 주세요.<br>${points.map((p) => `${esc(p.name)}`).join(' · ')}</div>`;
  }
}

/* ---------------- 시작 ---------------- */
let booted = false;
export async function boot({ nav = '', crumbs: cr = null, mbar = false } = {}) {
  if (booted) return; booted = true;
  const main = $('#main');
  document.body.insertAdjacentHTML('afterbegin', header(nav));
  if (cr) main.insertAdjacentHTML('beforebegin', crumbs(cr));
  main.insertAdjacentHTML('afterend', footer() + mnav(navKey(nav)) + `<button class="totop" id="totop" aria-label="맨 위로">${ICON.up}</button>`);
  if (mbar) document.body.classList.add('has-mbar');
  bindChrome();
  const safety = setTimeout(done, 9000);
  await initFirebase();
  await waitAuth();
  if (!S.fb) { S.P.cart = LS.get('guest:cart', []); S.P.wish = LS.get('guest:wish', []); S.P.recent = LS.get('guest:recent', []); }
  renderAccount(); updateBadges();
  clearTimeout(safety);
}
export function done() { $('#loader')?.classList.add('done'); }

function bindChrome() {
  const dr = $('#drawer');
  $('#burger').onclick = () => { dr.classList.add('open'); dr.setAttribute('aria-hidden', 'false'); };
  dr.addEventListener('click', (e) => { if (e.target.closest('[data-dclose]')) { dr.classList.remove('open'); dr.setAttribute('aria-hidden', 'true'); } });
  const ov = $('#searchOv');
  const openS = () => { ov.classList.add('open'); document.body.style.overflow = 'hidden'; setTimeout(() => $('#sInput').focus(), 50); };
  const closeS = () => { ov.classList.remove('open'); document.body.style.overflow = ''; };
  $('#hdSearch').onclick = openS; $('#sClose').onclick = closeS;
  let idx = null;
  $('#sInput').addEventListener('input', debounce(async (e) => {
    const q = e.target.value.trim(); const live = $('#sLive');
    if (!q) { live.innerHTML = ''; return; }
    idx = idx || (await searchIndex());
    const r = idx.filter((x) => matchQuery(x, q)).slice(0, 8);
    live.innerHTML = r.length ? `<h5>바로 가기</h5>${r.map((x) => `<a href="${x.url}">${esc(x.title)}<span>${TYPE_LABEL[x.type]}</span></a>`).join('')}<a href="search.html?q=${encodeURIComponent(q)}"><b>‘${esc(q)}’ 검색 결과 전체 보기 →</b><span></span></a>` : `<p class="muted small">바로 가기 결과가 없어요. Enter를 누르면 비슷한 추천을 보여 드려요.</p>`;
  }, 150));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if ($('#modal')) closeModal(); else if (ov.classList.contains('open')) closeS(); else dr.classList.remove('open'); }
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); openS(); }
  });
  document.addEventListener('click', async (e) => {
    const w = e.target.closest('[data-wish]');
    if (w) { e.preventDefault(); e.stopPropagation(); const [t, id] = w.dataset.wish.split(':'); const on = await wish.toggle(t, id); $$(`[data-wish="${w.dataset.wish}"]`).forEach((b) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); toast(on ? '찜 목록에 담았어요.' : '찜 목록에서 뺐어요.'); return; }
    if (e.target.closest('[data-login]')) { e.preventDefault(); openLogin(); return; }
    if (e.target.closest('[data-logout]')) { e.preventDefault(); await logout(); return; }
    const lb = e.target.closest('[data-lightbox]'); if (lb) { lightbox(lb.dataset.lightbox, lb.dataset.cap || ''); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const lb = e.target.closest?.('[data-lightbox]'); if (!lb) return;
    e.preventDefault(); lightbox(lb.dataset.lightbox, lb.dataset.cap || '');
  });
  const tt = $('#totop');
  addEventListener('scroll', () => tt.classList.toggle('show', scrollY > 700), { passive: true });
  tt.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
}
