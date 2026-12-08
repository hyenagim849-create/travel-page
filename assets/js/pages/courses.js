import { boot, done, $, $$, esc, img, catalog, heartBtn } from '../core.js';

await boot({ nav: 'explore', crumbs: [['여행지', 'explore.html'], ['여행 코스', 'courses.html']] });
const [courses, spots, products, stays] = await Promise.all([catalog('courses'), catalog('spots'), catalog('products'), catalog('stays')]);
const spotName = Object.fromEntries(spots.map((s) => [s.id, s.name.split(' · ')[0]]));
/* 홈 '이번 달 에디터 코스'와 같은 카드 */
const card = (c) => {
  const names = [...new Set((c.plan || []).flatMap((d) => d.items.filter((it) => it.spot).map((it) => spotName[it.spot])).filter(Boolean))];
  const bookable = (c.products || []).filter((id) => products.some((p) => p.id === id)).length + (c.days > 1 && stays.length ? 1 : 0);
  return `<article class="h-jcard">${heartBtn('course', c.id)}
    <a class="h-jcard-link" href="course.html?id=${c.id}" aria-label="${esc(c.name)} 코스 보기">
      <div class="h-jcard-img">${img(c.img, c.alt, { real: true })}<span class="h-pill">${c.days === 1 ? '당일' : `${c.days - 1}박 ${c.days}일`}</span></div>
      <div class="h-jcard-body"><h3>${esc(c.name)}</h3><p class="c-lead">${esc(c.lead)}</p>
        <ol class="h-route" aria-label="들르는 곳">${names.slice(0, 4).map((n) => `<li>${esc(n)}</li>`).join('')}${names.length > 4 ? `<li class="more">외 ${names.length - 4}곳</li>` : ''}</ol>
        <p class="h-jcard-foot">${esc(c.theme)} · ${esc(c.style)}<span>예약 가능한 숙소·체험 ${bookable}개</span></p></div>
    </a></article>`;
};
let f = ['1', '2'].includes(new URLSearchParams(location.search).get('days')) ? new URLSearchParams(location.search).get('days') : 'all';
$('#main').innerHTML = `
<header class="page-head"><div><h1>에디터가 걸어 본 여행 코스</h1><p>시간대별 일정, 이동 동선, 예상 경비와 우천 시 대체 일정까지 코스마다 한 페이지에 담았어요.</p></div></header>
<div class="wrap" style="padding-bottom:90px">
  <div class="toolbar"><div class="tabs">${[['all', '전체'], ['1', '당일'], ['2', '1박 2일']].map(([k, t]) => `<button data-f="${k}" class="${k === f ? 'on' : ''}">${t}</button>`).join('')}</div><span class="count" id="cnt"></span></div>
  <div class="c-list" id="list"></div>
</div>`;
const render = () => { const l = courses.filter((c) => f === 'all' || String(c.days) === f); $('#cnt').textContent = `${l.length}개 코스`; $('#list').innerHTML = l.map(card).join(''); };
$$('[data-f]').forEach((b) => (b.onclick = () => { f = b.dataset.f; $$('[data-f]').forEach((x) => x.classList.toggle('on', x === b)); render(); }));
render();
done();
