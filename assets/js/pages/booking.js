import { boot, done, $, $$, esc, catalog, bookCard, qs, availability, pager, emptyBox, ymd, today0, addDays, attachRatings, D } from '../core.js';

await boot({ nav: 'book', crumbs: [['체험 · 패스', 'booking.html'], ['여행 상품', 'booking.html']] });
const products = await attachRatings([...(await catalog('products'))], 'product');
const st = { type: qs('type') || 'all', sort: qs('sort') || 'rec', min: '', max: '', date: '', pax: '', stay: 'all', page: 1 };
if (st.type !== 'all' && !D.PRODUCT_TYPES[st.type]) st.type = 'all';
const TYPES = [['all', '전체'], ...Object.entries(D.PRODUCT_TYPES)];

const count = (k) => (k === 'all' ? products.length : products.filter((p) => p.type === k).length);

$('#main').innerHTML = `
<header class="page-head"><div><h1>강릉에서 해 보는 체험과 패스</h1><p>로컬 패스부터 1박 2일 패키지까지. 날짜와 인원을 넣으면 예약 가능한 상품만 보여 드려요.</p></div></header>
<div class="wrap" style="padding-bottom:90px">
  <p class="note warn" style="margin-bottom:26px">모든 상품은 <b>가상 상품</b>이고 가격 · 잔여 수량은 테스트 데이터예요. 예약은 접수되지만 <b>결제는 테스트 모드</b>라 실제로 진행되지 않아요.</p>
  <div class="tabs ex-tabs" role="group" aria-label="체험 유형">${TYPES.map(([k, t]) => `<button data-type="${k}" class="${k === st.type ? 'on' : ''}">${t} <span class="n">${count(k)}</span></button>`).join('')}</div>
  <button type="button" class="ex-ftoggle" id="fToggle" aria-expanded="false" aria-controls="fPanel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg><span id="fToggleT">필터 열기</span><span class="n" id="fCount" hidden></span></button>
  <div class="ex-filter" id="fPanel" role="region" aria-label="상품 필터">
    <div class="field"><label for="fRegion">지역</label><select class="inp" id="fRegion"><option>강릉</option><option disabled>제주 · 부산 · 전주 · 경주 (오픈 예정)</option></select></div>
    <div class="field"><label for="fDate">이용 날짜</label><input class="inp" type="date" id="fDate" min="${ymd(today0())}"></div>
    <div class="field"><label for="fPax">인원</label><select class="inp" id="fPax"><option value="">상관없음</option>${[1, 2, 3, 4, 5, 6].map((n) => `<option value="${n}">${n}명</option>`).join('')}</select></div>
    <div class="field ex-price"><label for="fMin">가격대 (1인 · 1실)</label><div class="row2"><input class="inp" type="number" id="fMin" placeholder="최소" min="0" step="1000" inputmode="numeric" aria-label="최소 가격"><input class="inp" type="number" id="fMax" placeholder="최대" min="0" step="1000" inputmode="numeric" aria-label="최대 가격"></div></div>
    <fieldset class="field ex-stay"><legend>숙박 여부</legend><div class="ex-seg">${[['all', '전체'], ['yes', '숙박 포함'], ['no', '당일']].map(([k, t]) => `<label><input type="radio" name="fStay" value="${k}" ${k === 'all' ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
    <button class="btn ghost sm" id="fReset">필터 초기화</button>
  </div>
  <div class="toolbar"><span class="count" id="cnt"></span>
    <select class="inp" id="fSort" style="width:auto;min-height:38px" aria-label="정렬"><option value="rec">추천순</option><option value="new">최신순</option><option value="low">가격 낮은 순</option><option value="high">가격 높은 순</option><option value="rating">평점 높은 순</option></select></div>
  <div id="list"></div><div id="pg"></div>
</div>`;
$('#fSort').value = st.sort;

const PER = 6;
const expCard = (p, a) => bookCard(p, { avail: a });
function apply() {
  let l = products.filter((p) => st.type === 'all' || p.type === st.type);
  if (st.min !== '') l = l.filter((p) => p.price >= Number(st.min));
  if (st.max !== '') l = l.filter((p) => p.price <= Number(st.max));
  if (st.stay === 'yes') l = l.filter((p) => ['stay', 'package'].includes(p.type));
  if (st.stay === 'no') l = l.filter((p) => !['stay', 'package'].includes(p.type));
  if (st.pax) l = l.filter((p) => Number(st.pax) >= (p.unit === 'room' ? 1 : p.minPax || 1) && Number(st.pax) <= (p.unit === 'room' ? p.maxPax : p.maxPax || 99));
  const av = (p) => (st.date ? availability(p, st.date) : null);
  if (st.date) l = l.filter((p) => av(p).ok && (!st.pax || p.unit === 'room' || av(p).left >= Number(st.pax)));
  const idx = (p) => products.indexOf(p);
  const tIdx = (p) => Object.keys(D.PRODUCT_TYPES).indexOf(p.type);
  const sorters = { rec: (a, b) => tIdx(a) - tIdx(b) || idx(a) - idx(b), new: (a, b) => idx(b) - idx(a), low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, rating: (a, b) => (b._rating || 0) - (a._rating || 0) || idx(a) - idx(b) };
  l.sort(sorters[st.sort] || sorters.rec);
  const total = l.length; const pages = Math.max(1, Math.ceil(total / PER)); st.page = Math.min(st.page, pages);
  $('#cnt').textContent = `${total}개 상품${st.date ? ` · ${st.date} 예약 가능` : ''}`;
  const pageL = l.slice((st.page - 1) * PER, st.page * PER);
  const grouped = st.sort === 'rec' && st.type === 'all';
  const groups = []; for (const p of pageL) { const g = groups.at(-1); if (g && g.type === p.type) g.items.push(p); else groups.push({ type: p.type, items: [p] }); }
  const cards = grouped
    ? groups.map((g) => `<section class="ex-sec"><h2 class="ex-group">${esc(D.PRODUCT_TYPES[g.type] || '')}<small>${products.filter((x) => x.type === g.type).length}개 상품</small></h2><div class="ex-sec-grid">${g.items.map((p) => expCard(p, av(p))).join('')}</div></section>`).join('')
    : `<div class="ex-grid">${pageL.map((p) => expCard(p, av(p))).join('')}</div>`;
  $('#list').innerHTML = total ? cards
    : emptyBox('조건에 맞는 상품이 없어요', '날짜나 가격대를 바꿔 보거나, 아래 추천 상품을 둘러보세요.', `<button class="btn line sm" id="emReset">필터 초기화</button>`) + `<div class="ex-grid" style="margin-top:26px">${products.slice(0, 2).map((p) => expCard(p)).join('')}</div>`;
  $('#emReset')?.addEventListener('click', reset);
  $('#pg').innerHTML = pager(total, st.page, PER, (p) => { st.page = p; apply(); scrollTo({ top: $('#list').offsetTop - 140, behavior: 'smooth' }); });
  if (st.sort === 'rating' && !products.some((p) => p._rvCount)) $('#cnt').textContent += ' · 아직 회원 리뷰가 없어 추천순으로 보여요';
  updCount();
  history.replaceState(null, '', `booking.html${st.type !== 'all' ? `?type=${st.type}` : ''}`);
}
/* 모바일 필터 접기 — 패널을 숨기기만 하고 다시 그리지 않아서 선택한 조건이 그대로 남아요 */
function updCount() {
  const n = (st.date ? 1 : 0) + (st.pax ? 1 : 0) + (st.min !== '' || st.max !== '' ? 1 : 0) + (st.stay !== 'all' ? 1 : 0);
  const c = $('#fCount'); c.hidden = !n; c.textContent = n ? `${n}개 선택` : '';
  $('#fToggle').setAttribute('aria-label', `${$('#fPanel').classList.contains('open') ? '필터 닫기' : '필터 열기'}${n ? ` · 선택한 조건 ${n}개` : ''}`);
}
$('#fToggle').onclick = () => {
  const open = $('#fPanel').classList.toggle('open');
  $('#fToggle').setAttribute('aria-expanded', open); $('#fToggleT').textContent = open ? '필터 닫기' : '필터 열기'; updCount();
};
function reset() { Object.assign(st, { min: '', max: '', date: '', pax: '', stay: 'all', page: 1 }); $('#fDate').value = ''; $('#fMin').value = ''; $('#fMax').value = ''; $('#fPax').value = ''; $$('input[name=fStay]')[0].checked = true; apply(); }
$$('[data-type]').forEach((b) => (b.onclick = () => { st.type = b.dataset.type; st.page = 1; $$('[data-type]').forEach((x) => x.classList.toggle('on', x === b)); apply(); }));
$('#fDate').onchange = (e) => { st.date = e.target.value; st.page = 1; apply(); };
$('#fPax').onchange = (e) => { st.pax = e.target.value; st.page = 1; apply(); };
$('#fMin').oninput = (e) => { st.min = e.target.value; st.page = 1; apply(); };
$('#fMax').oninput = (e) => { st.max = e.target.value; st.page = 1; apply(); };
$$('input[name=fStay]').forEach((r) => (r.onchange = () => { st.stay = r.value; st.page = 1; apply(); }));
$('#fSort').onchange = (e) => { st.sort = e.target.value; apply(); };
$('#fReset').onclick = reset;
apply();
done();
