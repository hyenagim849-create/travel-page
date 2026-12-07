import { boot, done, $, $$, esc, img, qs, searchIndex, matchQuery, TYPE_LABEL, priceHTML, pager, availability, mockHTML, courseCard, productCard, catalog, attachRatings, heartBtn, ymd, today0, D } from '../core.js';

await boot({ crumbs: [['통합 검색', 'search.html']] });
const all = await searchIndex();
const prods = await attachRatings(all.filter((x) => x.type === 'product').map((x) => x.p), 'product');
const st = { q: qs('q') || '', type: qs('type') || 'all', ptype: 'all', min: '', max: '', date: '', pax: '', stay: 'all', sort: 'rel', page: 1 };
const TYPES = [['all', '전체'], ['spot', '관광지 · 맛집'], ['course', '코스'], ['stay', '숙소'], ['room', '객실'], ['product', '여행 상품'], ['shop', '숍'], ['article', '매거진'], ['region', '여행지']];

$('#main').innerHTML = `
<header class="page-head"><div><div class="k">Search</div><h1>통합 <b>검색</b></h1></div></header>
<div class="wrap" style="padding-bottom:90px">
  <form id="sf" style="display:flex;gap:8px;margin-bottom:22px" role="search"><input class="inp" id="q" value="${esc(st.q)}" placeholder="지역명, 관광지, 숙소, 상품, 카페, 매거진, 굿즈" aria-label="검색어" style="font-size:17px"><button class="btn">검색</button></form>
  <div class="tabs" style="margin-bottom:22px">${TYPES.map(([k, t]) => `<button type="button" data-t="${k}" class="${k === st.type ? 'on' : ''}">${t} <span class="small" data-n="${k}"></span></button>`).join('')}</div>
  <div class="filters">
    <aside class="fbox" aria-label="검색 필터">
      <h4>지역</h4><select class="inp" id="fRegion"><option value="all">전체</option><option value="gangneung">강릉</option></select>
      <h4>여행 유형 · 체험</h4><select class="inp" id="fPtype"><option value="all">전체</option>${Object.entries(D.PRODUCT_TYPES).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select>
      <h4>가격대</h4><div class="row2"><input class="inp" type="number" id="fMin" placeholder="최소" min="0" step="1000"><input class="inp" type="number" id="fMax" placeholder="최대" min="0" step="1000"></div>
      <h4>날짜 (예약 가능)</h4><input class="inp" type="date" id="fDate" min="${ymd(today0())}">
      <h4>인원</h4><select class="inp" id="fPax"><option value="">상관없음</option>${[1, 2, 3, 4, 5, 6].map((n) => `<option value="${n}">${n}명</option>`).join('')}</select>
      <h4>숙박 여부</h4>${[['all', '전체'], ['yes', '숙박 포함'], ['no', '숙박 없음']].map(([k, t]) => `<label class="ck"><input type="radio" name="fStay" value="${k}" ${k === 'all' ? 'checked' : ''}> ${t}</label>`).join('')}
      <button type="button" class="btn ghost sm block" id="fReset" style="margin-top:16px">필터 초기화</button>
    </aside>
    <div><div class="toolbar"><span class="count" id="cnt"></span><select class="inp" id="fSort" style="width:auto;min-height:38px" aria-label="정렬"><option value="rel">인기순</option><option value="new">최신순</option><option value="low">가격 낮은 순</option><option value="high">가격 높은 순</option><option value="rating">평점 높은 순</option></select></div>
    <div id="res"></div><div id="pg"></div></div>
  </div>
</div>`;

const priceOf = (x) => (x.price != null ? x.price : null);
function filtered(ignoreType = false) {
  let l = all.filter((x) => matchQuery(x, st.q));
  if (!ignoreType && st.type !== 'all') l = l.filter((x) => x.type === st.type);
  if ($('#fRegion').value !== 'all') l = l.filter((x) => !x.region || x.region === $('#fRegion').value);
  if (st.ptype !== 'all') l = l.filter((x) => x.type === 'product' && x.ptype === st.ptype);
  if (st.min !== '') l = l.filter((x) => priceOf(x) != null && x.price >= Number(st.min));
  if (st.max !== '') l = l.filter((x) => priceOf(x) != null && x.price <= Number(st.max));
  if (st.date) l = l.filter((x) => x.type !== 'product' || availability(x.p, st.date).ok);
  if (st.pax) l = l.filter((x) => !x.max || x.max >= Number(st.pax) || (x.p?.unit === 'room'));
  if (st.stay === 'yes') l = l.filter((x) => x.stay);
  if (st.stay === 'no') l = l.filter((x) => !x.stay && ['product', 'spot', 'course', 'shop', 'article', 'region'].includes(x.type) && !(x.type === 'course' && x.days > 1));
  return l;
}
function card(x) {
  const pic = x.type === 'shop' ? `<div class="ph" style="aspect-ratio:4/3">${mockHTML(x.s)}</div>` : img(x.img, x.title, { name: x.title });
  const r = x.type === 'product' ? x.p._rvCount ? `<span class="rating"><b>★ ${x.p._rating.toFixed(1)}</b> ${x.p._rvCount}</span>` : '' : '';
  const av = st.date && x.type === 'product' ? availability(x.p, st.date) : null;
  return `<article class="card">${['product', 'spot', 'course', 'stay', 'shop', 'article'].includes(x.type) ? heartBtn(x.type, x.id) : ''}<div class="tags"><span class="badge">${TYPE_LABEL[x.type]}</span>${x.real ? '<span class="chip real">실제</span>' : ''}${x.demo ? '<span class="chip demo">가상 · 예시</span>' : ''}${x.soon ? '<span class="chip">오픈 예정</span>' : ''}</div>${pic}
    <div class="cb"><div class="meta">${esc(x.sub)}</div><h3>${esc(x.title)}</h3>${r}${av ? `<div class="small" style="color:var(--ok)">${esc(st.date)} 예약 가능 · ${esc(av.label)}</div>` : ''}${x.price != null ? `<div class="foot">${priceHTML(x.price, x.orig || 0)}</div>` : ''}</div>
    <a class="cover" href="${x.url}" aria-label="${esc(x.title)}"></a></article>`;
}
const PER = 9;
function render() {
  const base = filtered(true);
  $$('[data-n]').forEach((s) => { const k = s.dataset.n; s.textContent = k === 'all' ? base.length : base.filter((x) => x.type === k).length; });
  let l = filtered();
  const idx = (x) => all.indexOf(x);
  const score = (x) => (st.q && x.title.toLowerCase().includes(st.q.toLowerCase()) ? 0 : 1);
  l.sort({ rel: (a, b) => score(a) - score(b) || idx(a) - idx(b), new: (a, b) => String(b.date || '').localeCompare(String(a.date || '')) || idx(b) - idx(a), low: (a, b) => (a.price ?? 1e12) - (b.price ?? 1e12), high: (a, b) => (b.price ?? -1) - (a.price ?? -1), rating: (a, b) => (b.p?._rating || 0) - (a.p?._rating || 0) || idx(a) - idx(b) }[st.sort]);
  $('#cnt').textContent = `${st.q ? `‘${st.q}’ ` : ''}검색 결과 ${l.length}건`;
  if (!l.length) {
    $('#res').innerHTML = `<div class="empty"><h4>${st.q ? `‘${esc(st.q)}’에 맞는 결과가 없어요` : '조건에 맞는 결과가 없어요'}</h4><p>철자를 확인하거나 더 짧은 검색어로 찾아보세요. 제주 · 부산 · 전주 · 경주는 오픈 예정이에요.</p><div class="kw" style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:14px">${['강릉', '경포', '오죽헌', '커피', '패키지', '가이드북'].map((k) => `<a class="chip plain" href="search.html?q=${encodeURIComponent(k)}">${k}</a>`).join('')}</div></div>
      <h3 class="h3" style="margin-top:40px">대신 이런 여행은 어때요?</h3><div class="grid g3" id="reco"></div>`;
    Promise.all([catalog('courses'), catalog('products')]).then(([c, p]) => { $('#reco').innerHTML = [courseCard(c[0]), productCard(p[0]), productCard(p[2])].join(''); });
    $('#pg').innerHTML = ''; return;
  }
  st.page = Math.min(st.page, Math.ceil(l.length / PER));
  $('#res').innerHTML = `<div class="grid g3">${l.slice((st.page - 1) * PER, st.page * PER).map(card).join('')}</div>`;
  $('#pg').innerHTML = pager(l.length, st.page, PER, (p) => { st.page = p; render(); scrollTo({ top: 0, behavior: 'smooth' }); });
  history.replaceState(null, '', `search.html?q=${encodeURIComponent(st.q)}${st.type !== 'all' ? `&type=${st.type}` : ''}`);
}
$('#sf').onsubmit = (e) => { e.preventDefault(); st.q = $('#q').value.trim(); st.page = 1; render(); };
$$('[data-t]').forEach((b) => (b.onclick = () => { st.type = b.dataset.t; st.page = 1; $$('[data-t]').forEach((x) => x.classList.toggle('on', x === b)); render(); }));
const bind = (id, k, ev = 'change') => ($(id)[`on${ev}`] = (e) => { st[k] = e.target.value; st.page = 1; render(); });
bind('#fPtype', 'ptype'); bind('#fMin', 'min', 'input'); bind('#fMax', 'max', 'input'); bind('#fDate', 'date'); bind('#fPax', 'pax'); bind('#fSort', 'sort');
$('#fRegion').onchange = () => { st.page = 1; render(); };
$$('input[name=fStay]').forEach((r) => (r.onchange = () => { st.stay = r.value; st.page = 1; render(); }));
$('#fReset').onclick = () => { Object.assign(st, { ptype: 'all', min: '', max: '', date: '', pax: '', stay: 'all', page: 1 }); ['#fPtype', '#fRegion'].forEach((i) => ($(i).value = 'all')); ['#fMin', '#fMax', '#fDate', '#fPax'].forEach((i) => ($(i).value = '')); $$('input[name=fStay]')[0].checked = true; render(); };
render();
done();
