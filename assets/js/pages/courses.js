import { boot, done, $, $$, catalog, courseCard } from '../core.js';

await boot({ nav: 'explore', crumbs: [['여행지', 'explore.html'], ['여행 코스', 'courses.html']] });
const courses = await catalog('courses');
let f = ['1', '2'].includes(new URLSearchParams(location.search).get('days')) ? new URLSearchParams(location.search).get('days') : 'all';
$('#main').innerHTML = `
<header class="page-head"><div><div class="k">Travel Courses</div><h1>에디터가 걸어 본 <b>여행 코스</b></h1><p>시간대별 일정, 이동 동선, 예상 경비와 우천 시 대체 일정까지 한 페이지에 담았어요.</p></div></header>
<div class="wrap" style="padding-bottom:90px">
  <div class="toolbar"><div class="tabs">${[['all', '전체'], ['1', '당일'], ['2', '1박 2일']].map(([k, t]) => `<button data-f="${k}" class="${k === f ? 'on' : ''}">${t}</button>`).join('')}</div><span class="count" id="cnt"></span></div>
  <div class="grid g3" id="list"></div>
</div>`;
const render = () => { const l = courses.filter((c) => f === 'all' || String(c.days) === f); $('#cnt').textContent = `${l.length}개 코스`; $('#list').innerHTML = l.map(courseCard).join(''); };
$$('[data-f]').forEach((b) => (b.onclick = () => { f = b.dataset.f; $$('[data-f]').forEach((x) => x.classList.toggle('on', x === b)); render(); }));
render();
done();
