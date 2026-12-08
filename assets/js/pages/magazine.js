import { boot, done, $, $$, esc, img, catalog, articleCard, qs, pager, fmtDate, D } from '../core.js';

await boot({ nav: 'magazine', crumbs: [['매거진', 'magazine.html']] });
const arts = [...(await catalog('articles'))].sort((a, b) => b.date.localeCompare(a.date));
let cat = D.ARTICLE_CATS[qs('cat')] ? qs('cat') : 'all', page = 1;
const lead = arts[0];
$('#main').innerHTML = `
<header class="page-head"><div><div class="k">WAVE Local Magazine</div><h1>로컬 <b>매거진</b></h1><p>한 달에 한 도시, 오래 머물고 싶은 장소의 이야기. 사실 정보는 공개 자료로 확인해 적어요.</p></div></header>
<div class="wrap" style="padding-bottom:90px">
  <a class="card" href="article.html?id=${lead.id}" style="display:grid;grid-template-columns:1.3fr 1fr;margin-bottom:46px">${img(lead.img, lead.alt, { eager: true })}<div class="cb" style="padding:40px;justify-content:center"><div class="kicker">Cover Story · ${esc(D.ARTICLE_CATS[lead.cat])}</div><h2 style="font-size:28px;font-weight:600;color:var(--navy);line-height:1.4;margin:10px 0">${esc(lead.title)}</h2><p class="muted">${esc(lead.lead)}</p><div class="meta" style="margin-top:16px">${fmtDate(lead.date, false)} · ${esc(lead.editor)}</div></div></a>
  <div class="toolbar"><div class="tabs">${[['all', '전체'], ...Object.entries(D.ARTICLE_CATS)].map(([k, t]) => `<button data-c="${k}" class="${k === cat ? 'on' : ''}">${t}</button>`).join('')}</div><span class="count" id="cnt"></span></div>
  <div id="list"></div><div id="pg"></div>
</div>`;
const PER = 6;
function render() {
  const all = arts.filter((a) => cat === 'all' || a.cat === cat);
  const l = cat === 'all' ? all.filter((a) => a.id !== lead.id) : all; /* 커버 스토리는 위에 크게 보여 주므로 전체 목록에서는 한 번만 */
  $('#cnt').textContent = `${all.length}개 기사`;
  $('#list').innerHTML = l.length ? `<div class="grid g3">${l.slice((page - 1) * PER, page * PER).map(articleCard).join('')}</div>` : `<div class="empty"><h4>아직 이 주제의 기사가 없어요</h4><p>다른 주제를 둘러보세요.</p></div>`;
  $('#pg').innerHTML = pager(l.length, page, PER, (p) => { page = p; render(); });
  history.replaceState(null, '', `magazine.html${cat !== 'all' ? `?cat=${cat}` : ''}`);
}
$$('[data-c]').forEach((b) => (b.onclick = () => { cat = b.dataset.c; page = 1; $$('[data-c]').forEach((x) => x.classList.toggle('on', x === b)); render(); }));
if (matchMedia('(max-width:980px)').matches) $('.card[href^="article"]').style.gridTemplateColumns = '1fr';
render();
done();
