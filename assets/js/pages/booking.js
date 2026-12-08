import { boot, done, $, $$, esc, catalog, productCard, qs, availability, pager, emptyBox, ymd, today0, attachRatings, D } from '../core.js';

await boot({ nav: 'book', crumbs: [['체험 · 패스', 'booking.html'], ['여행 상품', 'booking.html']] });
const products = await attachRatings([...(await catalog('products'))], 'product');
const st = { type: qs('type') || 'all', sort: qs('sort') || 'rec', min: '', max: '', date: '', pax: '', stay: 'all', page: 1 };
if (st.type !== 'all' && !D.PRODUCT_TYPES[st.type]) st.type = 'all';
const TYPES = [['all', '전체'], ...Object.entries(D.PRODUCT_TYPES)];

$('#main').innerHTML = `
<header class="page-head"><div><div class="k">Book</div><h1>여행 <b>상품 예약</b></h1><p>로컬 패스부터 1박 2일 패키지까지. 날짜와 인원을 넣으면 예약 가능한 상품만 보여 드려요.</p></div></header>
<div class="wrap" style="padding-bottom:90px">
  <p class="note warn" style="margin-bottom:26px">모든 상품은 <b>가상 상품</b>이고 가격 · 잔여 수량은 테스트 데이터예요. 예약은 접수되지만 <b>결제는 테스트 모드</b>라 실제로 진행되지 않아요.</p>
  <div class="tabs" style="margin-bottom:24px">${TYPES.map(([k, t]) => `<button data-type="${k}" class="${k === st.type ? 'on' : ''}">${t}</button>`).join('')}</div>
  <div class="filters">
    <aside class="fbox" aria-label="상품 필터">
      <h4>이용 날짜</h4><input class="inp" type="date" id="fDate" min="${ymd(today0())}">
      <h4>인원</h4><select class="inp" id="fPax"><option value="">상관없음</option>${[1, 2, 3, 4, 5, 6].map((n) => `<option value="${n}">${n}명</option>`).join('')}</select>
      <h4>가격대 (1인 · 1실)</h4><div class="row2"><input class="inp" type="number" id="fMin" placeholder="최소" min="0" step="1000" inputmode="numeric"><input class="inp" type="number" id="fMax" placeholder="최대" min="0" step="1000" inputmode="numeric"></div>
      <h4>숙박 여부</h4>${[['all', '전체'], ['yes', '숙박 포함'], ['no', '당일 · 숙박 없음']].map(([k, t]) => `<label class="ck"><input type="radio" name="fStay" value="${k}" ${k === 'all' ? 'checked' : ''}> ${t}</label>`).join('')}
      <h4>지역</h4><label class="ck"><input type="checkbox" checked disabled> 강릉</label><p class="small muted">제주 · 부산 · 전주 · 경주 오픈 예정</p>
      <button class="btn ghost sm block" id="fReset" style="margin-top:16px">필터 초기화</button>
    </aside>
    <div>
      <div class="toolbar"><span class="count" id="cnt"></span>
        <select class="inp" id="fSort" style="width:auto;min-height:38px" aria-label="정렬"><option value="rec">추천순</option><option value="new">최신순</option><option value="low">가격 낮은 순</option><option value="high">가격 높은 순</option><option value="rating">평점 높은 순</option></select></div>
      <div id="list"></div><div id="pg"></div>
    </div>
  </div>
</div>`;
$('#fSort').value = st.sort;

const PER = 6;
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
  const sorters = { rec: (a, b) => idx(a) - idx(b), new: (a, b) => idx(b) - idx(a), low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, rating: (a, b) => (b._rating || 0) - (a._rating || 0) || idx(a) - idx(b) };
  l.sort(sorters[st.sort] || sorters.rec);
  const total = l.length; const pages = Math.max(1, Math.ceil(total / PER)); st.page = Math.min(st.page, pages);
  $('#cnt').textContent = `${total}개 상품${st.date ? ` · ${st.date} 예약 가능` : ''}`;
  $('#list').innerHTML = total ? `<div class="grid g2">${l.slice((st.page - 1) * PER, st.page * PER).map((p) => { let h = productCard(p); const a = av(p); if (a) h = h.replace('<div class="foot">', `<div class="small" style="color:${a.code === 'few' ? 'var(--warn)' : 'var(--ok)'}">${a.code === 'few' ? `마감 임박 · ${a.label}` : `예약 가능 · ${a.label}`} <span class="muted">(테스트)</span></div><div class="foot">`); return h; }).join('')}</div>`
    : emptyBox('조건에 맞는 상품이 없어요', '날짜나 가격대를 바꿔 보거나, 아래 추천 상품을 둘러보세요.', `<button class="btn line sm" id="emReset">필터 초기화</button>`) + `<div class="grid g2" style="margin-top:26px">${products.slice(0, 2).map((p) => productCard(p)).join('')}</div>`;
  $('#emReset')?.addEventListener('click', reset);
  $('#pg').innerHTML = pager(total, st.page, PER, (p) => { st.page = p; apply(); scrollTo({ top: $('#list').offsetTop - 140, behavior: 'smooth' }); });
  if (st.sort === 'rating' && !products.some((p) => p._rvCount)) $('#cnt').textContent += ' · 아직 회원 리뷰가 없어 추천순으로 보여요';
  history.replaceState(null, '', `booking.html${st.type !== 'all' ? `?type=${st.type}` : ''}`);
}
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
