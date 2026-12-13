import { boot, done, $, $$, esc, img, catalog, heartBtn, courseCard, drawMap, qs, emptyBox, D } from '../core.js';
import { placeArt, hasRealPhoto } from '../placeArt.js';

await boot({ nav: 'explore', crumbs: [['여행지', 'explore.html'], ['전체 여행지', 'explore.html']] });
const [regions, spots, courses] = await Promise.all([catalog('regions'), catalog('spots'), catalog('courses')]);

/* 탭 — 기존 주소(tab=regions · spots · food · courses)를 그대로 받아요. food는 장소 탭의 카페·시장 카테고리로 열려요 */
const TABS = { spots: '장소', regions: '지역 가이드', courses: '에디터 코스' };
const rawTab = qs('tab');
let tab = rawTab === 'food' ? 'spots' : TABS[rawTab] ? rawTab : 'regions';
let region = qs('region') || 'all';
let q = qs('q') || '';

/* 카테고리 묶음 — data.js의 SPOT_CATS 값만 사용해요 */
const GROUPS = [['beach', '해변 · 바다', ['beach']], ['heritage', '역사 · 문화', ['heritage']], ['cafe', '카페 · 로컬', ['cafe']], ['eat', '시장 · 먹거리', ['food', 'market']], ['attraction', '관광지', ['attraction']]]
  .filter(([, , cats]) => spots.some((s) => cats.includes(s.cat)));
let picked = new Set(rawTab === 'food' ? ['cafe', 'eat'] : (qs('cat') || '').split(',').filter((k) => GROUPS.some(([g]) => g === k)));

/* 장소별로 들어 있는 에디터 코스 */
const coursesOf = (sid) => courses.filter((c) => c.plan.some((d) => d.items.some((it) => it.spot === sid)));
const CN = new Map(spots.map((s) => [s.id, coursesOf(s.id).length]));

const placeCard = (s, big = false) => {
  const n = CN.get(s.id);
  return `<article class="card pl-card${big ? ' big' : ''}">${heartBtn('spot', s.id)}<div class="tags"><span class="chip real">실제 관광지</span></div>
    ${hasRealPhoto(s) ? img(s.img, s.alt, { name: s.name, en: s.en, real: true }) : placeArt(s, { no: spots.indexOf(s) + 1 })}
    <div class="cb"><div class="meta"><span>${esc(D.SPOT_CATS[s.cat] || '')}</span><span>·</span><span>추천 체류 약 ${s.stay}분</span></div>
      <h3>${esc(s.name)}</h3><p class="d">${esc(s.summary)}</p>
      ${n ? `<span class="pl-in">에디터 코스 ${n}개에 들어 있어요</span>` : ''}</div>
    <a class="cover" href="spot.html?id=${s.id}" aria-label="${esc(s.name)} 상세 보기"></a></article>`;
};

$('#main').innerHTML = `
<header class="page-head pl-head"><div><p class="pl-eyebrow">에디터가 발견한 강릉, 당신의 여행이 되다</p><h1>에디터가 걸어서 확인한 강릉의 장소</h1><p>주소 · 운영시간 · 요금은 공개 관광 정보로 확인했어요 (${D.VERIFIED_AT} 기준). 촬영 장소가 확인된 사진이 준비되기 전까지는 WAVE Local 일러스트 커버로 소개해요.</p></div></header>
<div class="wrap" style="padding-bottom:90px">
  <div class="toolbar pl-bar"><div class="tabs" role="tablist">${Object.entries(TABS).map(([k, t]) => `<button role="tab" data-tab="${k}" class="${k === tab ? 'on' : ''}" aria-selected="${k === tab}">${t}</button>`).join('')}</div>
    <label class="pl-rg">지역 <select class="inp" id="rgSel"><option value="all">전체</option>${regions.map((r) => `<option value="${r.id}" ${r.id === region ? 'selected' : ''} ${r.status !== 'open' ? 'disabled' : ''}>${esc(r.name)}${r.status !== 'open' ? ' (오픈 예정)' : ''}</option>`).join('')}</select></label></div>
  <div id="list"></div>
</div>`;

function spotsView() {
  const top = [...spots].filter((s) => region === 'all' || s.region === region).sort((a, b) => CN.get(b.id) - CN.get(a.id) || spots.indexOf(a) - spots.indexOf(b)).slice(0, 3);
  /* 고르는 기준은 그대로(코스에 담긴 수), 큰 자리에는 사진이 있는 장소를 놓아요 */
  const lead = top.find(hasRealPhoto) || top[0];
  $('#list').innerHTML = `
  <section class="pl-sec"><div class="pl-sec-h"><h2>에디터 추천 명소</h2><p>에디터 코스에 가장 많이 담긴 장소예요.</p></div>
    <div class="pl-feature">${lead ? [lead, ...top.filter((x) => x !== lead)].map((s, i) => placeCard(s, i === 0)).join('') : top.map((s) => placeCard(s)).join('')}</div></section>
  <section class="pl-sec" id="find"><div class="pl-sec-h"><h2>장소 찾기</h2><p id="plCnt" class="count"></p></div>
    <div class="pl-filter">
      <div class="field pl-q"><label for="spQ">장소 검색</label><input class="inp" id="spQ" type="search" placeholder="이름 · 주소 · 소개로 찾기" value="${esc(q)}" autocomplete="off"></div>
      <div class="field pl-cats"><span class="lb" id="catLb">카테고리 <small>여러 개 선택할 수 있어요</small></span><div class="pl-chips" role="group" aria-labelledby="catLb"><button type="button" data-cat="all" aria-pressed="${!picked.size}">전체</button>${GROUPS.map(([k, t]) => `<button type="button" data-cat="${k}" aria-pressed="${picked.has(k)}">${t} <span class="n">${spots.filter((s) => GROUPS.find(([g]) => g === k)[2].includes(s.cat)).length}</span></button>`).join('')}</div></div>
    </div>
    <div class="map sm" id="exMap" style="margin-bottom:28px"></div>
    <div id="plGrid"></div>
    <p class="note" style="margin-top:24px">개별 식당 · 카페는 영업 정보가 자주 바뀌어, 확인 가능한 <b>지역 단위(거리 · 마을 · 시장)</b>로 소개해요. 가게별 정보는 방문 전 확인해 주세요.</p></section>
  <section class="pl-sec pl-courses"><div class="pl-sec-h"><h2>에디터 추천 코스</h2><p>위 장소들을 이동이 짧은 순서로 묶은 코스예요.</p><a class="btn line sm" href="courses.html">코스 전체 보기</a></div>
    <div class="grid g3">${courses.filter((c) => region === 'all' || c.region === region).map(courseCard).join('')}</div></section>`;
  const draw = () => {
    const cats = [...picked].flatMap((k) => GROUPS.find(([g]) => g === k)?.[2] || []);
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const list = spots.filter((s) => (region === 'all' || s.region === region) && (!cats.length || cats.includes(s.cat))
      && words.every((w) => [s.name, s.en, s.addr, s.summary, D.SPOT_CATS[s.cat]].join(' ').toLowerCase().includes(w)));
    const filtered = words.length || cats.length;
    const shown = filtered ? list : list.filter((s) => !top.includes(s));
    $('#plCnt').textContent = filtered ? `${list.length}곳` : `전체 ${list.length}곳 · 위 추천 명소 ${list.length - shown.length}곳 외 ${shown.length}곳`;
    $('#plGrid').innerHTML = list.length ? `<div class="grid g3">${shown.map((s) => placeCard(s)).join('')}</div>`
      : emptyBox('조건에 맞는 장소가 없어요', '검색어나 카테고리를 바꿔 보세요.', '<button class="btn line sm" id="plReset">조건 초기화</button>');
    $('#plReset')?.addEventListener('click', () => { q = ''; picked.clear(); $('#spQ').value = ''; syncChips(); draw(); });
    $('#exMap').outerHTML = '<div class="map sm" id="exMap" style="margin-bottom:28px"></div>';
    if (list.length) drawMap($('#exMap'), list.map((s, i) => ({ lat: s.lat, lng: s.lng, name: s.name, sub: s.addr, url: `spot.html?id=${s.id}`, label: i + 1 })));
    url();
  };
  const syncChips = () => $$('[data-cat]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.cat === 'all' ? !picked.size : picked.has(b.dataset.cat)));
  $$('[data-cat]').forEach((b) => (b.onclick = () => { const k = b.dataset.cat; if (k === 'all') picked.clear(); else picked.has(k) ? picked.delete(k) : picked.add(k); syncChips(); draw(); }));
  $('#spQ').oninput = (e) => { q = e.target.value; draw(); };
  draw();
}

function url() {
  const p = new URLSearchParams({ tab });
  if (region !== 'all') p.set('region', region);
  if (tab === 'spots' && picked.size) p.set('cat', [...picked].join(','));
  if (tab === 'spots' && q.trim()) p.set('q', q.trim());
  history.replaceState(null, '', `explore.html?${p}`);
}

function render() {
  const L = $('#list');
  if (tab === 'spots') return spotsView();
  url();
  if (tab === 'regions') {
    L.innerHTML = `<div class="grid g3">${regions.map((r) => r.status === 'open'
      ? `<a class="card" href="destination.html?id=${r.id}">${img(r.img, r.alt)}<div class="cb"><div class="meta"><span class="chip ok">오픈</span> ${esc(r.issue)}</div><h3>${esc(r.name)} <span class="en muted" style="font-weight:400">${esc(r.en)}</span></h3><p class="d">${esc(r.tagline)}</p><div class="foot"><span class="link small">여행 가이드 보기</span></div></div></a>`
      : `<div class="card" style="opacity:.8">${img(null, '', { name: r.name, en: r.en })}<div class="cb"><div class="meta"><span class="chip">오픈 예정</span></div><h3>${esc(r.name)}</h3><p class="d">에디터가 취재 중이에요. 확인한 정보로 준비되면 열어요.</p></div></div>`).join('')}</div>`;
    return;
  }
  const list = courses.filter((c) => region === 'all' || c.region === region);
  L.innerHTML = `<p class="count" style="margin-bottom:16px">코스 ${list.length}개</p><div class="grid g3">${list.map(courseCard).join('')}</div>`;
}
$('#rgSel').onchange = (e) => { region = e.target.value; render(); };
$$('[data-tab]').forEach((b) => (b.onclick = () => { tab = b.dataset.tab; $$('[data-tab]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); }); render(); }));
render();
done();
