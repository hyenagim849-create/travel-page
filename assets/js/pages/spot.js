import { boot, done, toast, $, esc, img, catalog, findIn, spotCard, courseCard, productCard, articleCard, drawMap, qs, notFound, heartBtn, distKm, trackRecent, D } from '../core.js';

const id = qs('id');
await boot({ nav: 'explore', crumbs: [['여행지', 'explore.html'], ['관광지', 'explore.html?tab=spots'], ['상세', '#']] });
const s = id && (await findIn('spots', id));
if (!s) { notFound($('#main'), '장소'); done(); }
else {
  document.title = `${s.name} | WAVE Local`;
  trackRecent('spot', s.id);
  $('.crumbs [aria-current]').textContent = s.name;
  const [spots, courses, products, articles] = await Promise.all([catalog('spots'), catalog('courses'), catalog('products'), catalog('articles')]);
  const near = spots.filter((x) => x.id !== s.id).map((x) => ({ ...x, km: distKm(s, x) })).sort((a, b) => a.km - b.km).slice(0, 3);
  const inCourses = courses.filter((c) => c.plan.some((d) => d.items.some((it) => it.spot === s.id)));
  const rel = products.filter((p) => (p.spots || []).includes(s.id) || p.placeSpot === s.id);
  const arts = articles.filter((a) => (a.spots || []).includes(s.id));
  $('#main').innerHTML = `
  <section class="hero-d" style="height:min(56vh,520px)">${img(s.img, s.alt, { eager: true, name: s.name, en: s.en, real: true })}<div class="in"><div class="k">${esc(s.en)} · ${esc(D.SPOT_CATS[s.cat] || '')}</div><h1><b>${esc(s.name)}</b></h1><p>${esc(s.summary)}</p>
    <div class="chips on-dark"><span class="chip real">실제 관광지</span><span class="chip">정보 확인 ${D.VERIFIED_AT}</span></div></div></section>
  <div class="wrap"><div class="detail">
    <div class="main">
      <section><h2 class="h3">소개 <small>About</small></h2><div class="prose">${s.body.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
        ${s.tips?.length ? `<div class="note" style="margin-top:10px"><b>에디터 팁</b><ul class="bul" style="margin-top:8px">${s.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}</section>
      <section><h2 class="h3">이용 정보 <small>Info</small></h2>
        <table class="info-tbl"><tr><th>주소</th><td>${esc(s.addr)}</td></tr><tr><th>운영시간</th><td>${esc(s.hours)}</td></tr><tr><th>요금</th><td>${esc(s.fee)}</td></tr><tr><th>휴무</th><td>${esc(s.closed)}</td></tr>${s.phone ? `<tr><th>문의</th><td>${esc(s.phone)}</td></tr>` : ''}<tr><th>추천 체류</th><td>약 ${s.stay}분</td></tr></table>
        <p class="small muted" style="margin-top:8px">한국관광공사 · 문화유산 공개 자료 기준 (${D.VERIFIED_AT} 확인). 운영 정보는 바뀔 수 있으니 방문 전 확인해 주세요.</p></section>
      <section><h2 class="h3">위치 <small>Map</small></h2><div class="map sm" id="sMap"></div><p class="small muted" style="margin-top:8px">${s.approx ? '지도 위치는 표시용 대략 좌표예요. 길찾기는 주소로 검색해 주세요. ' : ''}지도 © OpenStreetMap</p></section>
      <section><h2 class="h3">가까운 장소 <small>Nearby</small></h2><div class="grid g3">${near.map((x) => spotCard(x).replace('</h3>', `</h3><div class="meta">직선거리 약 ${x.km.toFixed(1)}km</div>`)).join('')}</div></section>
      ${inCourses.length ? `<section><h2 class="h3">이 장소가 포함된 코스 <small>Courses</small></h2><div class="grid g2">${inCourses.map(courseCard).join('')}</div></section>` : ''}
      ${arts.length ? `<section><h2 class="h3">관련 매거진 <small>Magazine</small></h2><div class="grid g2">${arts.map(articleCard).join('')}</div></section>` : ''}
    </div>
    <aside><div class="side-box">
      <div class="kicker">${esc(D.SPOT_CATS[s.cat] || '')}</div><h3 style="margin:6px 0 12px">${esc(s.name)}</h3>
      <div class="row"><span class="muted">운영</span><span style="text-align:right">${esc(s.hours)}</span></div>
      <div class="row"><span class="muted">요금</span><span style="text-align:right">${esc(s.fee)}</span></div>
      <div style="display:flex;gap:8px;margin-top:16px">${heartBtn('spot', s.id).replace('class="heart', 'style="position:static;box-shadow:none;border:1px solid var(--line2)" class="heart')}<button class="btn ghost" style="flex:1" id="copyAddr">주소 복사</button></div>
      ${rel.length ? `<div style="margin-top:22px"><div class="small muted" style="margin-bottom:8px">이 장소에서 이용하는 상품</div>${rel.slice(0, 2).map((p) => `<a class="row" href="product.html?id=${p.id}" style="border:none;padding:6px 0"><span>${esc(p.name)}</span><span class="arr">→</span></a>`).join('')}</div>` : ''}
    </div></aside>
  </div></div>`;
  $('#copyAddr').onclick = async () => { try { await navigator.clipboard.writeText(s.addr); toast('주소를 복사했어요.'); } catch { toast(s.addr, 4000); } };
  drawMap($('#sMap'), [{ lat: s.lat, lng: s.lng, name: s.name, sub: s.addr, label: '★' }], { zoom: 15 });
  done();
}
