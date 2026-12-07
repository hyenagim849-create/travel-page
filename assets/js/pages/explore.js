import { boot, done, $, $$, esc, img, catalog, spotCard, courseCard, drawMap, qs, D } from '../core.js';

await boot({ nav: 'explore', crumbs: [['EXPLORE', 'explore.html'], ['전체 여행지', 'explore.html']] });
const [regions, spots, courses] = await Promise.all([catalog('regions'), catalog('spots'), catalog('courses')]);
const TABS = { regions: '여행지', spots: '관광지', food: '카페 · 맛집 · 시장', courses: '여행 코스' };
let tab = TABS[qs('tab')] ? qs('tab') : 'regions';
let region = qs('region') || 'all';
const FOOD = ['cafe', 'food', 'market'];

$('#main').innerHTML = `
<header class="page-head"><div><div class="k">Explore</div><h1>어디로 <b>떠나 볼까요</b></h1><p>지역을 고르고, 관광지와 카페 · 맛집을 둘러본 뒤 코스로 이어 보세요. 실제 장소는 공개 관광 정보로 확인했어요.</p></div></header>
<div class="wrap" style="padding-bottom:90px">
  <div class="toolbar"><div class="tabs" role="tablist">${Object.entries(TABS).map(([k, t]) => `<button role="tab" data-tab="${k}" class="${k === tab ? 'on' : ''}" aria-selected="${k === tab}">${t}</button>`).join('')}</div>
  <label class="small muted">지역 <select class="inp" id="rgSel" style="min-height:38px;width:auto;display:inline-block;margin-left:6px"><option value="all">전체</option>${regions.map((r) => `<option value="${r.id}" ${r.id === region ? 'selected' : ''} ${r.status !== 'open' ? 'disabled' : ''}>${r.name}${r.status !== 'open' ? ' (오픈 예정)' : ''}</option>`).join('')}</select></label></div>
  <div id="list"></div>
</div>`;

function render() {
  history.replaceState(null, '', `explore.html?tab=${tab}${region !== 'all' ? `&region=${region}` : ''}`);
  const L = $('#list');
  if (tab === 'regions') {
    L.innerHTML = `<div class="grid g3">${regions.map((r) => r.status === 'open'
      ? `<a class="card" href="destination.html?id=${r.id}">${img(r.img, r.alt)}<div class="cb"><div class="meta"><span class="chip ok">오픈</span> ${esc(r.issue)}</div><h3>${esc(r.name)} <span class="en muted" style="font-weight:400">${esc(r.en)}</span></h3><p class="d">${esc(r.tagline)}</p><div class="foot"><span class="link small">여행 가이드 보기 →</span></div></div></a>`
      : `<div class="card" style="opacity:.8">${img(null, '', { name: r.name, en: r.en })}<div class="cb"><div class="meta"><span class="chip">오픈 예정</span></div><h3>${esc(r.name)}</h3><p class="d">에디터가 취재 중이에요. 확인한 정보로 준비되면 열어요.</p></div></div>`).join('')}</div>`;
    return;
  }
  if (tab === 'courses') { const list = courses.filter((c) => region === 'all' || c.region === region); L.innerHTML = `<p class="count" style="margin-bottom:16px">코스 ${list.length}개</p><div class="grid g3">${list.map(courseCard).join('')}</div>`; return; }
  const list = spots.filter((s) => (region === 'all' || s.region === region) && (tab === 'food' ? FOOD.includes(s.cat) : !FOOD.includes(s.cat)));
  L.innerHTML = `<p class="count" style="margin-bottom:16px">${TABS[tab]} ${list.length}곳 · 정보 확인 ${D.VERIFIED_AT}</p>
    <div class="map sm" id="exMap" style="margin-bottom:28px"></div>
    <div class="grid g3">${list.map(spotCard).join('')}</div>
    ${tab === 'food' ? '<p class="note" style="margin-top:24px">개별 식당 · 카페는 영업 정보가 자주 바뀌어, 확인 가능한 <b>지역 단위(거리 · 마을 · 시장)</b>로 소개해요. 가게별 정보는 방문 전 확인해 주세요.</p>' : ''}`;
  drawMap($('#exMap'), list.map((s, i) => ({ lat: s.lat, lng: s.lng, name: s.name, sub: s.addr, url: `spot.html?id=${s.id}`, label: i + 1 })));
}
$$('[data-tab]').forEach((b) => (b.onclick = () => { tab = b.dataset.tab; $$('[data-tab]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); }); render(); }));
$('#rgSel').onchange = (e) => { region = e.target.value; render(); };
render();
done();
