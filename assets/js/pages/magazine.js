import { boot, done, $, $$, esc, img, catalog, qs, pager, emptyBox, fmtDate, D } from '../core.js';
import { STORY_EXTRAS } from '../storyExtras.js';

await boot({ nav: 'magazine', crumbs: [['매거진', 'magazine.html']] });
const arts = [...(await catalog('articles'))].sort((a, b) => b.date.localeCompare(a.date));
let cat = D.ARTICLE_CATS[qs('cat')] ? qs('cat') : 'all', page = 1, q = qs('q') || '';
const lead = arts[0];
const CATS = Object.entries(D.ARTICLE_CATS);
const n = (k) => (k === 'all' ? arts.length : arts.filter((a) => a.cat === k).length);

/* 매거진 편집 사진 — 사진 위 표시 없이 보여 주고, 목록 아래 사진 크레딧으로 한 번 안내해요 */
const pic = (a, eager = false) => { const [src, alt] = STORY_EXTRAS[a.id]?.hero || [a.img, a.alt]; return img(src, alt, { eager, quiet: true, sharp: true }); };
const meta = (a) => `<span>${esc(D.ARTICLE_CATS[a.cat] || '')}</span>${a.date ? `<span>·</span><span>${fmtDate(a.date, false)}</span>` : ''}`;
const storyCard = (a) => `<article class="card mg-card">${pic(a)}<div class="cb"><div class="meta">${meta(a)}</div><h3>${esc(a.title)}</h3><p class="d">${esc(a.lead)}</p></div><a class="cover" href="article.html?id=${a.id}" aria-label="${esc(a.title)} 읽기"></a></article>`;
const storyRow = (a) => `<article class="mg-row">${pic(a)}<div class="mg-row-b"><div class="meta">${meta(a)}</div><h3><a href="article.html?id=${a.id}">${esc(a.title)}</a></h3>${a.en ? `<p class="mg-en">${esc(a.en)}</p>` : ''}<p class="d">${esc(a.lead)}</p><a class="mg-read" href="article.html?id=${a.id}" tabindex="-1" aria-hidden="true">읽어 보기</a></div></article>`;

$('#main').innerHTML = `
<header class="page-head"><div><p class="pl-eyebrow">에디터가 발견한 강릉, 당신의 여행이 되다</p><h1>로컬 매거진</h1><p>한 달에 한 도시, 오래 머물고 싶은 장소의 이야기. 사실 정보는 공개 자료로 확인해 적어요.</p></div></header>
<div class="wrap" style="padding-bottom:90px">
  <article class="mg-cover">
    <a class="mg-cover-img" href="article.html?id=${lead.id}" aria-label="${esc(lead.title)} 읽기">${pic(lead, true)}</a>
    <div class="mg-cover-b"><p class="mg-label">이번 호 커버 스토리 · ${esc(D.ARTICLE_CATS[lead.cat])}</p>
      <h2><a href="article.html?id=${lead.id}">${esc(lead.title)}</a></h2>${lead.en ? `<p class="mg-en">${esc(lead.en)}</p>` : ''}
      <p class="mg-cover-lead">${esc(lead.lead)}</p>
      <p class="mg-by">${[lead.date ? fmtDate(lead.date, false) : '', lead.editor ? esc(lead.editor) : ''].filter(Boolean).join(' · ')}</p>
      <a class="btn mg-cta" href="article.html?id=${lead.id}">커버 스토리 읽기</a></div>
  </article>
  <div class="mg-bar">
    <div class="tabs" role="group" aria-label="매거진 주제">${[['all', '전체'], ...CATS].map(([k, t]) => `<button data-c="${k}" class="${k === cat ? 'on' : ''}">${t} <span class="n">${n(k)}</span></button>`).join('')}</div>
    <div class="mg-q"><label class="sr-only" for="mgQ">매거진 검색</label><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input class="inp" id="mgQ" type="search" placeholder="제목 · 본문으로 찾기" value="${esc(q)}" autocomplete="off"><button type="button" class="mg-q-x" id="mgQx" aria-label="검색어 지우기" ${q ? '' : 'hidden'}>×</button></div>
  </div>
  <p class="count" id="cnt"></p>
  <div id="list"></div><div id="pg"></div>
  <p class="mg-credit" style="margin-top:40px">사진 · WAVE Local 에디토리얼 이미지 (분위기 연출을 위한 AI 생성 이미지 포함). 장소의 실제 모습은 장소 페이지에서 확인해 주세요.</p>
</div>`;

const PER = 6;
const text = (a) => [a.title, a.en, a.lead, ...(a.body || []).map(([, v]) => v), ...(STORY_EXTRAS[a.id]?.add || []).map(([, v]) => v), ...(STORY_EXTRAS[a.id]?.pick?.items || []).flat(), D.ARTICLE_CATS[a.cat]].join(' ').toLowerCase();
function render() {
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const all = arts.filter((a) => (cat === 'all' || a.cat === cat) && words.every((w) => text(a).includes(w)));
  const l = cat === 'all' && !words.length ? all.filter((a) => a.id !== lead.id) : all; /* 커버 스토리는 위에 크게 보여 주므로 전체 목록에서는 한 번만 */
  $('#cnt').textContent = `${all.length}개 기사${words.length ? ` · ‘${q.trim()}’ 검색` : ''}`;
  $('#mgQx').hidden = !q;
  if (!l.length) { $('#list').innerHTML = emptyBox(words.length ? '찾는 기사가 없어요' : '아직 이 주제의 기사가 없어요', words.length ? '다른 단어로 찾거나 주제를 바꿔 보세요.' : '다른 주제를 둘러보세요.', words.length || cat !== 'all' ? '<button class="btn line sm" id="mgReset">검색 · 필터 초기화</button>' : ''); $('#pg').innerHTML = ''; $('#mgReset')?.addEventListener('click', resetAll); }
  else if (cat === 'all' && !words.length) {
    /* 전체 보기: 주제별로 묶어서 보여 줘요 */
    $('#list').innerHTML = CATS.map(([k, t]) => { const g = l.filter((a) => a.cat === k); return g.length ? `<section class="mg-sec"><h2 class="mg-sec-h">${t}<small>${n(k)}개 기사</small></h2><div class="mg-rows">${g.map(storyRow).join('')}</div></section>` : ''; }).join('');
    $('#pg').innerHTML = '';
  } else {
    $('#list').innerHTML = `<div class="grid g3">${l.slice((page - 1) * PER, page * PER).map(storyCard).join('')}</div>`;
    $('#pg').innerHTML = pager(l.length, page, PER, (p) => { page = p; render(); });
  }
  const p = new URLSearchParams(); if (cat !== 'all') p.set('cat', cat); if (q.trim()) p.set('q', q.trim());
  history.replaceState(null, '', `magazine.html${p.toString() ? `?${p}` : ''}`);
}
$$('[data-c]').forEach((b) => (b.onclick = () => { cat = b.dataset.c; page = 1; $$('[data-c]').forEach((x) => x.classList.toggle('on', x === b)); render(); }));
$('#mgQ').oninput = (e) => { q = e.target.value; page = 1; render(); };
function resetAll() { q = ''; cat = 'all'; page = 1; $('#mgQ').value = ''; $$('[data-c]').forEach((x) => x.classList.toggle('on', x.dataset.c === 'all')); render(); }
$('#mgQx').onclick = () => { q = ''; $('#mgQ').value = ''; page = 1; render(); $('#mgQ').focus(); };
render();
done();
