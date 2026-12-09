import { boot, done, $, esc, img, imgMeta, catalog, findIn, qs, notFound, spotCard, courseCard, shopCard, bookCard, fmtDate, toast, heartBtn, distKm, won, D } from '../core.js';
import { STORY_EXTRAS } from '../storyExtras.js';

const id = qs('id');
await boot({ nav: 'magazine', crumbs: [['매거진', 'magazine.html'], ['기사', '#']] });
const a = id && (await findIn('articles', id));
if (!a) { notFound($('#main'), '기사'); done(); }
else {
  document.title = `${a.title} | WAVE Local Magazine`;
  $('.crumbs [aria-current]').textContent = D.ARTICLE_CATS[a.cat];
  const X = STORY_EXTRAS[a.id] || {};
  const [arts, spots, courses, stays, products, shop] = await Promise.all([catalog('articles'), catalog('spots'), catalog('courses'), catalog('stays'), catalog('products'), catalog('shop')]);
  const more = arts.filter((x) => x.id !== a.id).sort((x, y) => (y.cat === a.cat) - (x.cat === a.cat) || y.date.localeCompare(x.date)).slice(0, 3);
  const rel = (a.spots || []).map((s) => spots.find((x) => x.id === s)).filter(Boolean);
  const relIds = rel.map((x) => x.id);
  const uniq = (l) => [...new Map(l.filter(Boolean).map((x) => [x.id, x])).values()];
  const relCourses = uniq([...courses.filter((c) => c.plan.some((d) => d.items.some((it) => relIds.includes(it.spot)))), ...(X.courses || []).map((cid) => courses.find((c) => c.id === cid))]);
  const relStays = stays.filter((st) => (st.nearby || []).some((sid) => relIds.includes(sid)));
  const relProducts = uniq([...products.filter((p) => (p.spots || []).some((sid) => relIds.includes(sid)) || relIds.includes(p.placeSpot)), ...(X.products || []).map((pid) => products.find((p) => p.id === pid))]).filter((p) => p.status !== 'off').slice(0, 3);
  const relShop = (X.shop || []).map((sid) => shop.find((x) => x.id === sid)).filter(Boolean);
  const isPlace = rel.length > 0;
  const [heroSrc, heroAlt] = X.hero || [a.img, a.alt];
  /* 사진 크레딧: 사진 위 표시 대신 기사 끝에 한 번 */
  const used = [heroSrc, ...(X.figs || []).map((f) => f[0])];
  const nAI = used.filter((u) => imgMeta(u)?.kind === 'ai').length;
  const credit = `사진 · WAVE Local 에디토리얼 이미지${nAI ? ` (분위기 연출을 위한 AI 생성 이미지 ${nAI}장 포함)` : ''}. 장소의 실제 모습은 장소 페이지에서 확인해 주세요.`;

  /* 본문: 원래 기사 본문 → 첫 본문 이미지 → 보완 이야기 → 두 번째 본문 이미지 → 장소 노트 → 에디터 추천 */
  const block = ([t, v]) => (t === 'h' ? `<h2>${esc(v)}</h2>` : t === 'q' ? `<blockquote>${esc(v)}</blockquote>` : `<p>${esc(v)}</p>`);
  const fig = (f) => (f ? `<figure class="mg-fig ${f[3] || 'wide'}">${img(f[0], f[1], { quiet: true, sharp: true })}<figcaption>${esc(f[2])}</figcaption></figure>` : '');
  const note = rel.length ? `<aside class="mg-note"><p class="mg-note-k">이 이야기 속 장소</p>${rel.map((x) => `<div class="mg-note-i"><b>${esc(x.name)}</b><span>${esc(D.SPOT_CATS[x.cat] || '')}</span><dl><div><dt>주소</dt><dd>${esc(x.addr)}</dd></div><div><dt>운영</dt><dd>${esc(x.hours)}</dd></div><div><dt>요금</dt><dd>${esc(x.fee)}</dd></div><div><dt>휴무</dt><dd>${esc(x.closed)}</dd></div></dl><div class="mg-note-a"><a class="btn sm" href="spot.html?id=${x.id}">장소 자세히 보기</a><a class="btn line sm" href="spot.html?id=${x.id}#map">지도에서 보기</a></div></div>`).join('')}<p class="small muted">주소 · 운영 정보는 ${D.VERIFIED_AT} 공개 자료 기준이에요.</p></aside>` : '';
  const pick = X.pick ? `<aside class="mg-pick"><p class="mg-pick-k">에디터 추천</p><h3>${esc(X.pick.title)}</h3><ol>${X.pick.items.map(([n, r]) => `<li><b>${esc(n)}</b><span>${esc(r)}</span></li>`).join('')}</ol></aside>` : '';
  const orig = a.body.map(block);
  const cut = Math.min(2, orig.length);
  const add = (X.add || []).map(block);
  const addCut = Math.max(0, add.findIndex((h, i) => i > 0 && h.startsWith('<h2>')));
  /* 옆 사진(inset)은 글이 감싸도록 문단 앞에, 넓은 사진(wide)은 문단 뒤에 놓아요 */
  /* blocks: 원본 [유형, 내용] 목록. inset은 '문단 두 개가 이어지는 곳' 앞에 넣어 글이 사진을 감싸게 해요 */
  const place = (raw, f) => { const html = raw.map(block); if (!f) return html; if ((f[3] || 'wide') !== 'inset') return [...html, fig(f)];
    let at = -1; for (let i = raw.length - 2; i >= 0; i--) if (raw[i][0] === 'p' && raw[i + 1][0] === 'p') { at = i; break; }
    if (at < 0) at = Math.max(0, raw.findIndex(([t]) => t === 'p'));
    return [...html.slice(0, at), fig(f), ...html.slice(at)]; };
  const rawAdd = X.add || [];
  const cut2 = Math.max(0, rawAdd.findIndex(([t], i) => i > 0 && t === 'h'));
  const body = [...place(a.body.slice(0, cut), X.figs?.[0]), ...orig.slice(cut), ...place(cut2 ? rawAdd.slice(0, cut2) : rawAdd, X.figs?.[1]), ...(cut2 ? rawAdd.slice(cut2).map(block) : []), note, pick].join('');

  /* 하단 카드 */
  const placeCard = (x) => (x.img && x.img === a.img)
    ? `<article class="card mg-place-txt"><div class="tags"><span class="chip real">실제 관광지</span></div><div class="cb"><div class="meta">${esc(D.SPOT_CATS[x.cat] || '')} · ${esc(x.fee)}</div><h3>${esc(x.name)}</h3><p class="d">${esc(x.summary)}</p><span class="small muted">사진은 이 기사의 대표 이미지와 같아요</span></div><a class="cover" href="spot.html?id=${x.id}" aria-label="${esc(x.name)} 상세 보기"></a></article>`
    : spotCard(x);
  const prodCard = (p) => bookCard(p, { quiet: true });
  const storyCard = (x) => `<article class="card mg-card">${img((STORY_EXTRAS[x.id]?.hero || [x.img])[0], (STORY_EXTRAS[x.id]?.hero || [0, x.alt])[1], { quiet: true, sharp: true })}<div class="cb"><div class="meta"><span>${esc(D.ARTICLE_CATS[x.cat] || '')}</span>${x.date ? `<span>·</span><span>${fmtDate(x.date, false)}</span>` : ''}</div><h3>${esc(x.title)}</h3><p class="d">${esc(x.lead)}</p></div><a class="cover" href="article.html?id=${x.id}" aria-label="${esc(x.title)} 읽기"></a></article>`;

  $('#main').innerHTML = `
  <article class="mg-art">
    <div class="wrap mg-top">
      <header class="mg-art-h"><p class="mg-label">${esc(D.ARTICLE_CATS[a.cat])}</p><h1>${esc(a.title)}</h1>${a.en ? `<p class="mg-en">${esc(a.en)}</p>` : ''}<p class="mg-top-lead">${esc(a.lead)}</p><p class="mg-by">${[a.date ? fmtDate(a.date, false) : '', a.editor ? esc(a.editor) : ''].filter(Boolean).join(' · ')}</p></header>
      <figure class="mg-hero">${img(heroSrc, heroAlt, { eager: true, quiet: true, sharp: true })}</figure>
    </div>
    <div class="wrap prose mg-body">${body}
      <p class="small muted mg-src">장소의 주소 · 운영 정보는 한국관광공사 등 공개 자료를 바탕으로 ${D.VERIFIED_AT}에 확인했어요. 운영 정보는 바뀔 수 있어요.${X.add ? ' 에디터 이야기와 추천은 과제 시연용으로 구성한 콘텐츠예요.' : ''}</p><p class="mg-credit">${esc(credit)}</p>
      <div style="display:flex;gap:8px;margin:18px 0 40px">${heartBtn('article', a.id).replace('class="heart', 'style="position:static;box-shadow:none;border:1px solid var(--line2)" class="heart')}<button class="btn ghost sm" id="share">링크 복사</button></div></div>
  </article>
  ${rel.length ? `<section class="mg-more tint"><div class="wrap"><div class="pl-sec-h"><h2>기사 속 장소</h2><p>실제 강릉 관광지예요. 장소 페이지에서 지도와 이용 정보를 볼 수 있어요.</p></div><div class="grid g3">${rel.map(placeCard).join('')}</div></div></section>` : ''}
  ${relCourses.length ? `<section class="mg-more"><div class="wrap"><div class="pl-sec-h"><h2>${isPlace ? '이 장소가 들어 있는 코스' : '이 이야기와 어울리는 코스'}</h2><a class="btn line sm" href="courses.html">코스 전체 보기</a></div><div class="grid g3">${relCourses.map(courseCard).join('')}</div></div></section>` : ''}
  ${relStays.length || relProducts.length ? `<section class="mg-more"><div class="wrap"><div class="pl-sec-h"><h2>근처 숙소와 체험</h2><p>가상 상품이에요. 결제는 테스트 모드라 실제로 청구되지 않아요.</p><a class="btn line sm" href="booking.html">체험 · 패스 전체</a></div>
    ${relStays.map((st) => `<a class="pl-stay" href="stay.html?id=${st.id}">${img(st.img, st.alt)}<span class="pl-stay-b"><span class="chip demo">가상 숙소</span><b>${esc(st.name)}</b><small>${esc(st.type)}${rel[0] ? ` · ${esc(rel[0].name)}에서 직선거리 약 ${distKm(st, rel[0]).toFixed(1)}km` : ''}</small><span class="pl-stay-p">1박 최저 ${won(Math.min(...st.rooms.map((r) => r.price)))}</span><span class="ex-more">객실 보고 예약하기</span></span></a>`).join('')}
    ${relProducts.length ? `<div class="ex-grid" style="margin-top:${relStays.length ? 26 : 0}px">${relProducts.map(prodCard).join('')}</div>` : ''}</div></section>` : ''}
  <section class="mg-more"><div class="wrap"><div class="pl-sec-h"><h2>다른 이야기</h2><a class="btn line sm" href="magazine.html">매거진 전체 보기</a></div><div class="grid g3">${more.map(storyCard).join('')}</div></div></section>
  ${relShop.length ? `<section class="mg-more mg-shop"><div class="wrap"><div class="pl-sec-h"><h2>여행을 가져가는 법</h2><p>로컬숍 예시 상품이에요. 지금은 판매 전이에요.</p><a class="btn line sm" href="shop.html">로컬숍 둘러보기</a></div><div class="grid g4">${relShop.map(shopCard).join('')}</div></div></section>` : ''}`;
  $('#share').onclick = async () => { try { await navigator.clipboard.writeText(location.href); toast('기사 링크를 복사했어요.'); } catch { toast(location.href, 4000); } };
  done();
}
