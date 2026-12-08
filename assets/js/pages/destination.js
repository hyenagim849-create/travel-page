import { boot, done, $, $$, esc, img, catalog, findIn, spotCard, courseCard, articleCard, stayCard, productCard, drawMap, qs, notFound, heartBtn, D } from '../core.js';

const id = qs('id') || 'gangneung';
const dest = await (async () => { await boot({ nav: 'explore', crumbs: [['여행지', 'explore.html'], ['여행지', 'explore.html'], [id === 'gangneung' ? '강릉' : id, '#']] }); return findIn('destinations', id); })();
const region = await findIn('regions', id);
if (!dest) {
  if (region && region.status !== 'open') {
    $('#main').innerHTML = `<div class="err-page wrap"><div class="kicker">${esc(region.en)}</div><h1>${esc(region.name)} 가이드는 준비 중이에요</h1><p class="muted">에디터가 직접 확인한 정보로 채워서 열 예정이에요. 지금은 강릉을 먼저 만나 보세요.</p><div style="margin-top:22px"><a class="btn" href="destination.html?id=gangneung">강릉 가이드 보기</a></div></div>`;
  } else notFound($('#main'), '여행지');
  done();
} else {
  document.title = `${dest.name} 여행 가이드 | WAVE Local`;
  const [spots, courses, stays, products, articles] = await Promise.all(['spots', 'courses', 'stays', 'products', 'articles'].map((t) => catalog(t)));
  const S = spots.filter((s) => s.region === id), FOOD = ['cafe', 'food', 'market'];
  const sights = S.filter((s) => !FOOD.includes(s.cat)), foods = S.filter((s) => FOOD.includes(s.cat));
  const heritage = S.filter((s) => s.cat === 'heritage');
  const passes = products.filter((p) => p.region === id && ['pass', 'tour', 'class'].includes(p.type));
  const NAV = [['intro', '소개'], ['season', '추천 시기'], ['sights', '관광지'], ['courses', '코스'], ['map', '지도'], ['transport', '교통'], ['stays', '숙소'], ['food', '카페 · 맛집'], ['passes', '로컬 패스'], ['magazine', '매거진'], ['faq', 'FAQ']];
  $('#main').innerHTML = `
  <section class="hero-d">${img(dest.img, dest.alt, { eager: true, pos: dest.heroPos, real: true })}
    <div class="in"><div class="k">${esc(dest.en)} · ${esc(dest.province)}</div><h1><b>${esc(dest.name)}</b> 여행 가이드</h1><p>${esc(dest.lead)}</p>
    <div class="chips on-dark"><span class="chip real">실제 관광지 ${S.length}곳</span><span class="chip">정보 확인 ${D.VERIFIED_AT}</span>${heartBtn('destination', id).replace('class="heart', 'style="position:static;width:34px;height:34px" class="heart')}</div></div></section>
  <nav class="subnav" aria-label="페이지 안 이동"><div class="wrap">${NAV.map(([k, t]) => `<a href="#${k}">${t}</a>`).join('')}</div></nav>
  <div class="wrap">
    <section class="sec tight" id="intro">
      <div class="sec-head"><div class="no">01</div><div><div class="k">Why ${esc(dest.en)}</div><h2>${esc(dest.name)}을 여행하는 <b>네 가지 방법</b></h2></div></div>
      <div class="grid g4 keep2">${dest.concepts.map((c) => `<div class="panel" style="margin:0"><div class="kicker">${esc(c.k)}</div><h3 class="h3" style="margin:8px 0 6px">${esc(c.t)}</h3><p class="muted small">${esc(c.d)}</p></div>`).join('')}</div>
    </section>
    <section class="sec tight" id="season">
      <div class="sec-head"><div class="no">02</div><div><div class="k">When to Go</div><h2>언제 가면 <b>좋을까요</b></h2></div></div>
      <div class="dl">${dest.seasons.map((s) => `<div><dt>${esc(s.s)} · ${esc(s.m)}</dt><dd style="font-weight:400;font-size:14px;color:var(--ink)">${esc(s.d)}</dd></div>`).join('')}</div>
    </section>
    <section class="sec tight" id="sights">
      <div class="sec-head"><div class="no">03</div><div><div class="k">Must See</div><h2>대표 <b>관광지</b></h2></div><a class="side link" href="explore.html?tab=spots&region=${id}">관광지 전체 →</a></div>
      <div class="grid g2" style="margin-bottom:28px">${heritage.slice(0, 2).map((s) => `<a class="card hcard" href="spot.html?id=${s.id}">${img(s.img, s.alt, { name: s.name, en: s.en, real: true })}<div class="cb"><span class="chip real" style="align-self:flex-start">실제 관광지 · 문화유산</span><h3 style="font-size:20px">${esc(s.name)}</h3><p class="d">${esc(s.summary)}</p><div class="meta">${esc(s.hours)} · ${esc(s.fee)}</div></div></a>`).join('')}</div>
      <div class="grid g3">${sights.filter((s) => !heritage.slice(0, 2).includes(s)).map(spotCard).join('')}</div>
    </section>
    <section class="sec tight" id="courses">
      <div class="sec-head"><div class="no">04</div><div><div class="k">Courses</div><h2>에디터 <b>추천 코스</b></h2></div><a class="side link" href="courses.html">코스 전체 →</a></div>
      <div class="grid g3">${courses.filter((c) => c.region === id).map(courseCard).join('')}</div>
    </section>
    <section class="sec tight" id="map">
      <div class="sec-head"><div class="no">05</div><div><div class="k">Map</div><h2>한눈에 보는 <b>${esc(dest.name)} 지도</b></h2></div></div>
      <div class="map" id="dMap"></div>
      <p class="small muted" style="margin-top:10px">숫자를 누르면 장소 정보가 열려요. 일부 위치는 지도 표시를 위한 대략적인 좌표예요. 지도 © OpenStreetMap</p>
    </section>
    <section class="sec tight" id="transport">
      <div class="sec-head"><div class="no">06</div><div><div class="k">Getting There</div><h2>교통 · <b>이동 정보</b></h2></div></div>
      <table class="info-tbl">${dest.transport.map((t) => `<tr><th>${esc(t.t)}</th><td>${esc(t.d)}<div class="small muted">${esc(t.note)}</div></td></tr>`).join('')}</table>
    </section>
    <section class="sec tight" id="stays">
      <div class="sec-head"><div class="no">07</div><div><div class="k">Stay</div><h2>추천 <b>숙소</b></h2></div><a class="side link" href="stays.html">숙소 전체 →</a></div>
      <div class="grid g2">${stays.filter((s) => s.region === id).map(stayCard).join('')}</div>
    </section>
    <section class="sec tight" id="food">
      <div class="sec-head"><div class="no">08</div><div><div class="k">Eat &amp; Coffee</div><h2>카페 · <b>맛집 · 시장</b></h2></div></div>
      <div class="grid g4 keep2">${foods.map(spotCard).join('')}</div>
      <p class="note" style="margin-top:20px">개별 가게는 영업 정보가 자주 바뀌어 거리 · 마을 · 시장 단위로 소개해요.</p>
    </section>
    <section class="sec tight" id="passes">
      <div class="sec-head"><div class="no">09</div><div><div class="k">Local Pass</div><h2>예약 가능한 <b>로컬 패스 · 투어</b></h2></div><a class="side link" href="booking.html">상품 전체 →</a></div>
      <div class="grid g3">${passes.slice(0, 3).map((p) => productCard(p)).join('')}</div>
    </section>
    <section class="sec tight" id="magazine">
      <div class="sec-head"><div class="no">10</div><div><div class="k">Magazine</div><h2>${esc(dest.name)} <b>이야기</b></h2></div><a class="side link" href="magazine.html">매거진 →</a></div>
      <div class="grid g3">${articles.filter((a) => a.region === id).slice(0, 3).map(articleCard).join('')}</div>
    </section>
    <section class="sec tight" id="faq" style="padding-bottom:90px">
      <div class="sec-head"><div class="no">11</div><div><div class="k">FAQ</div><h2>여행 전에 <b>자주 묻는 질문</b></h2></div></div>
      <div class="faq">${dest.faq.map((f) => `<details><summary>${esc(f.q)}</summary><div class="a">${f.a}</div></details>`).join('')}</div>
    </section>
  </div>`;
  drawMap($('#dMap'), S.map((s, i) => ({ lat: s.lat, lng: s.lng, name: s.name, sub: s.addr, url: `spot.html?id=${s.id}`, label: i + 1, gold: FOOD.includes(s.cat) })));
  const links = $$('.subnav a');
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === `#${e.target.id}`)); }), { rootMargin: '-40% 0px -55% 0px' });
  NAV.forEach(([k]) => { const el = document.getElementById(k); if (el) io.observe(el); });
  done();
}
