import { boot, done, $, esc, img, catalog, findIn, qs, notFound, articleCard, spotCard, fmtDate, toast, heartBtn, D } from '../core.js';

const id = qs('id');
await boot({ nav: 'magazine', crumbs: [['MAGAZINE', 'magazine.html'], ['기사', '#']] });
const a = id && (await findIn('articles', id));
if (!a) { notFound($('#main'), '기사'); done(); }
else {
  document.title = `${a.title} | WAVE Local Magazine`;
  $('.crumbs [aria-current]').textContent = D.ARTICLE_CATS[a.cat];
  const [arts, spots] = await Promise.all([catalog('articles'), catalog('spots')]);
  const more = arts.filter((x) => x.id !== a.id).sort((x, y) => (y.cat === a.cat) - (x.cat === a.cat)).slice(0, 3);
  const rel = (a.spots || []).map((s) => spots.find((x) => x.id === s)).filter(Boolean);
  const body = a.body.map(([t, v]) => (t === 'h' ? `<h2>${esc(v)}</h2>` : t === 'q' ? `<blockquote>${esc(v)}</blockquote>` : `<p>${esc(v)}</p>`)).join('');
  $('#main').innerHTML = `
  <article>
    <header class="wrap" style="max-width:820px;padding-top:40px;text-align:center"><div class="kicker">${esc(D.ARTICLE_CATS[a.cat])}</div><h1 style="font-weight:600;font-size:clamp(28px,4vw,42px);color:var(--navy);line-height:1.35;margin:12px 0">${esc(a.title)}</h1><p class="en muted" style="font-size:19px">${esc(a.en)}</p><p class="small muted" style="margin-top:10px">${fmtDate(a.date, false)} · ${esc(a.editor)}</p></header>
    <figure class="wrap" style="max-width:1080px;margin:30px auto"><div style="aspect-ratio:16/8">${img(a.img, a.alt, { eager: true }).replace('class="ph', 'style="height:100%" class="ph')}</div>${a.imgNote ? `<figcaption class="small muted" style="margin-top:6px">${esc(a.imgNote)}</figcaption>` : ''}</figure>
    <div class="wrap prose" style="max-width:720px;font-size:16.5px;line-height:1.95"><p style="font-size:19px;color:var(--navy);font-weight:400">${esc(a.lead)}</p>${body}
      <p class="small muted" style="margin-top:30px;border-top:1px solid var(--line);padding-top:16px">사실 정보는 한국관광공사 등 공개 자료를 바탕으로 ${D.VERIFIED_AT}에 확인했어요. 운영 정보는 바뀔 수 있어요.</p>
      <div style="display:flex;gap:8px;margin:18px 0 40px">${heartBtn('article', a.id).replace('class="heart', 'style="position:static;box-shadow:none;border:1px solid var(--line2)" class="heart')}<button class="btn ghost sm" id="share">링크 복사</button></div></div>
  </article>
  ${rel.length ? `<section class="sec tint tight"><div class="wrap"><div class="sec-head"><div class="no">→</div><div><div class="k">Places in this story</div><h2>기사 속 <b>장소</b></h2></div></div><div class="grid g3">${rel.map(spotCard).join('')}</div></div></section>` : ''}
  <section class="sec tight"><div class="wrap"><div class="sec-head"><div class="no">+</div><div><div class="k">More stories</div><h2>함께 읽으면 <b>좋은 기사</b></h2></div><a class="side link" href="magazine.html">매거진 전체 →</a></div><div class="grid g3">${more.map(articleCard).join('')}</div></div></section>`;
  $('#share').onclick = async () => { try { await navigator.clipboard.writeText(location.href); toast('기사 링크를 복사했어요.'); } catch { toast(location.href, 4000); } };
  done();
}
