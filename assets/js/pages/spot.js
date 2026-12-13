import { boot, done, toast, $, esc, img, catalog, findIn, spotCard, courseCard, productCard, articleCard, drawMap, qs, notFound, heartBtn, distKm, trackRecent, won, D } from '../core.js';
import { placeArt, hasRealPhoto } from '../placeArt.js';

const id = qs('id');
await boot({ nav: 'explore', crumbs: [['여행지', 'explore.html'], ['관광지', 'explore.html?tab=spots'], ['상세', '#']] });
const s = id && (await findIn('spots', id));
if (!s) { notFound($('#main'), '장소'); done(); }
else {
  document.title = `${s.name} | WAVE Local`;
  trackRecent('spot', s.id);
  $('.crumbs [aria-current]').textContent = s.name;
  const [spots, courses, products, articles, stays] = await Promise.all([catalog('spots'), catalog('courses'), catalog('products'), catalog('articles'), catalog('stays')]);
  const nearStays = stays.filter((st) => (st.nearby || []).includes(s.id));
  const near = spots.filter((x) => x.id !== s.id).map((x) => ({ ...x, km: distKm(s, x) })).sort((a, b) => a.km - b.km).slice(0, 3);
  const inCourses = courses.filter((c) => c.plan.some((d) => d.items.some((it) => it.spot === s.id)));
  const rel = products.filter((p) => (p.spots || []).includes(s.id) || p.placeSpot === s.id);
  const arts = articles.filter((a) => (a.spots || []).includes(s.id));
  const nav = [['about', '소개'], ['info', '이용 정보'], ['map', '위치'], ['near', '가까운 장소'], ...(inCourses.length ? [['courses', '코스']] : []), ...(nearStays.length || rel.length ? [['book', '숙소 · 체험']] : []), ...(arts.length ? [['mag', '매거진']] : [])];
  $('#main').innerHTML = `
  <div class="wrap st-head">
    <div class="st-head-tags"><span class="chip real">실제 관광지</span><span class="chip plain">${esc(D.SPOT_CATS[s.cat] || '')}</span><span class="chip plain">정보 확인 ${D.VERIFIED_AT}</span></div>
    <h1>${esc(s.name)} <span class="en">${esc(s.en)}</span></h1>
    <p class="st-head-area">${esc(s.addr)}</p>
  </div>
  <div class="wrap pl-hero${hasRealPhoto(s) ? '' : ' art'}">${hasRealPhoto(s) ? img(s.img, s.alt, { eager: true, name: s.name, en: s.en, real: true }) : placeArt(s, { no: spots.findIndex((x) => x.id === s.id) + 1, cls: 'pa-hero' })}
    ${hasRealPhoto(s) ? '' : '<p class="pl-photo-note">실제 촬영 장소가 확인된 사진을 준비하는 동안 WAVE Local 일러스트 커버로 보여 드려요. 다른 장소 사진이나 AI 이미지로 대신하지 않아요.</p>'}</div>
  <nav class="subnav" style="margin-top:24px"><div class="wrap">${nav.map(([k, t]) => `<a href="#${k}">${t}</a>`).join('')}</div></nav>
  <div class="wrap"><div class="detail">
    <div class="main">
      <section id="about"><p class="st-lead">${esc(s.summary)}</p>
        <dl class="ex-facts"><div><dt>분류</dt><dd>${esc(D.SPOT_CATS[s.cat] || '')}</dd></div><div><dt>추천 체류</dt><dd>약 ${s.stay}분</dd></div><div><dt>에디터 코스</dt><dd>${inCourses.length ? `${inCourses.length}개 코스에 포함` : '아직 없음'}</dd></div><div><dt>정보 확인</dt><dd>${D.VERIFIED_AT}</dd></div></dl>
        <div class="prose" style="margin-top:24px">${s.body.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
        ${s.tips?.length ? `<div class="pl-tips"><h3>에디터 팁</h3><ul class="bul">${s.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}</section>
      <section id="info"><h2 class="h3">이용 정보</h2>
        <table class="info-tbl"><tr><th>주소</th><td>${esc(s.addr)}</td></tr><tr><th>운영시간</th><td>${esc(s.hours)}</td></tr><tr><th>요금</th><td>${esc(s.fee)}</td></tr><tr><th>휴무</th><td>${esc(s.closed)}</td></tr>${s.phone ? `<tr><th>문의</th><td>${esc(s.phone)}</td></tr>` : ''}<tr><th>추천 체류</th><td>약 ${s.stay}분</td></tr></table>
        <p class="small muted" style="margin-top:8px">한국관광공사 · 문화유산 공개 자료 기준 (${D.VERIFIED_AT} 확인). 운영 정보는 바뀔 수 있으니 방문 전 확인해 주세요.</p></section>
      <section id="map"><h2 class="h3">위치</h2><div class="map sm" id="sMap"></div><p class="small muted" style="margin-top:8px">${s.approx ? '지도 위치는 표시용 대략 좌표예요. 길찾기는 주소로 검색해 주세요. ' : ''}지도 © OpenStreetMap</p></section>
      <section id="near"><h2 class="h3">가까운 장소</h2><div class="grid g3">${near.map((x) => (hasRealPhoto(x) ? spotCard(x) : spotCard(x).replace(/<div class="ph[^"]*"[\s\S]*?<div class="cb">/, () => placeArt(x, { no: spots.findIndex((y) => y.id === x.id) + 1 }) + '\n    <div class="cb">')).replace('</h3>', `</h3><div class="meta">직선거리 약 ${x.km.toFixed(1)}km</div>`)).join('')}</div></section>
      ${inCourses.length ? `<section id="courses"><h2 class="h3">이 장소가 포함된 코스</h2><div class="grid g2">${inCourses.map(courseCard).join('')}</div></section>` : ''}
      ${nearStays.length || rel.length ? `<section id="book"><h2 class="h3">근처 숙소와 체험</h2>
        ${nearStays.map((st) => `<a class="pl-stay" href="stay.html?id=${st.id}">${img(st.img, st.alt)}<span class="pl-stay-b"><span class="chip demo">가상 숙소</span><b>${esc(st.name)}</b><small>${esc(st.type)} · 이 장소에서 직선거리 약 ${distKm(st, s).toFixed(1)}km</small><span class="pl-stay-p">1박 최저 ${won(Math.min(...st.rooms.map((r) => r.price)))}</span></span></a>`).join('')}
        ${rel.length ? `<div class="grid g3" style="margin-top:${nearStays.length ? 22 : 0}px">${rel.map((p) => productCard(p, { short: true })).join('')}</div>` : ''}
        <p class="small muted" style="margin-top:12px">숙소와 체험은 가상 상품이에요. 결제는 테스트 모드라 실제로 청구되지 않아요.</p></section>` : ''}
      ${arts.length ? `<section id="mag"><h2 class="h3">관련 매거진</h2><div class="grid g2">${arts.map(articleCard).join('')}</div></section>` : ''}
    </div>
    <aside><div class="side-box">
      <div class="kicker">${esc(D.SPOT_CATS[s.cat] || '')} · 실제 관광지</div><h3 style="margin:6px 0 12px">${esc(s.name)}</h3>
      <div class="row"><span class="muted">운영</span><span style="text-align:right">${esc(s.hours)}</span></div>
      <div class="row"><span class="muted">요금</span><span style="text-align:right">${esc(s.fee)}</span></div>
      <div class="row"><span class="muted">휴무</span><span style="text-align:right">${esc(s.closed)}</span></div>
      <div style="display:flex;gap:8px;margin-top:16px">${heartBtn('spot', s.id).replace('class="heart', 'style="position:static;box-shadow:none;border:1px solid var(--line2)" class="heart')}<button class="btn ghost" style="flex:1" id="copyAddr">주소 복사</button></div>
      <a class="btn line block" style="margin-top:10px" href="#map">지도에서 위치 보기</a>
      ${inCourses.length ? `<div style="margin-top:22px"><div class="small muted" style="margin-bottom:6px">이 장소가 들어 있는 코스</div>${inCourses.map((c) => `<a class="row" href="course.html?id=${c.id}" style="border:none;padding:6px 0"><span>${esc(c.name)}</span><span class="arr">→</span></a>`).join('')}</div>` : ''}
      ${rel.length ? `<div style="margin-top:14px"><div class="small muted" style="margin-bottom:6px">이 장소에서 이용하는 상품</div>${rel.slice(0, 2).map((p) => `<a class="row" href="product.html?id=${p.id}" style="border:none;padding:6px 0"><span>${esc(p.name)}</span><span class="arr">→</span></a>`).join('')}</div>` : ''}
    </div></aside>
  </div></div>`;
  $('#copyAddr').onclick = async () => { try { await navigator.clipboard.writeText(s.addr); toast('주소를 복사했어요.'); } catch { toast(s.addr, 4000); } };
  drawMap($('#sMap'), [{ lat: s.lat, lng: s.lng, name: s.name, sub: s.addr, label: '★' }], { zoom: 15 });
  done();
}
