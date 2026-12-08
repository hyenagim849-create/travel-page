import { boot, done, $, $$, esc, img, catalog, findIn, productCard, drawMap, qs, notFound, heartBtn, won, num, distKm, trackRecent, priceHTML, imgMeta, D } from '../core.js';

const id = qs('id');
await boot({ nav: 'explore', crumbs: [['여행지', 'explore.html'], ['여행 코스', 'courses.html'], ['코스 상세', '#']], mbar: true });
const c = id && (await findIn('courses', id));
if (!c) { notFound($('#main'), '여행 코스'); done(); }
else {
  document.title = `${c.name} | WAVE Local`;
  trackRecent('course', c.id);
  const [spots, stays, products] = await Promise.all([catalog('spots'), catalog('stays'), catalog('products')]);
  const spotOf = (sid) => spots.find((s) => s.id === sid);
  const STATION = { name: '강릉역', lat: 37.7637611, lng: 128.8990861, addr: '강원특별자치도 강릉시 용지로 176' };
  const pointOf = (it) => { if (it.spot) return spotOf(it.spot); if (it.stayRef) { const s = stays.find((x) => x.id === it.stayRef); return s && { ...s, name: `${s.name} (가상 숙소)`, addr: s.area }; } if (it.place === '강릉역') return STATION; return null; };
  const days = c.plan.map((d) => ({ ...d, items: d.items.map((it) => ({ ...it, pt: pointOf(it) })) }));
  const total = c.budget.reduce((s, b) => s + b.v, 0);
  const rel = (c.products || []).map((pid) => products.find((p) => p.id === pid)).filter(Boolean);
  let allPts = []; days.forEach((d) => d.items.forEach((it) => { if (it.pt && !allPts.some((p) => p.name === it.pt.name && p.day === d.day)) allPts.push({ ...it.pt, day: d.day, time: it.time }); }));
  const stayMin = days.reduce((s, d) => s + d.items.reduce((a, it) => a + (it.pt?.stay || 0), 0), 0);
  $('#main').innerHTML = `
  <section class="hero-d">${img(c.img, c.alt, { eager: true, real: true })}<div class="in"><div class="k">${esc(c.en)}</div><h1><b>${esc(c.name)}</b></h1><p>${esc(c.lead)}</p>
    <div class="chips on-dark"><span class="chip">${c.days === 1 ? '당일' : `${c.days - 1}박 ${c.days}일`}</span><span class="chip">${esc(c.theme)}</span><span class="chip">${esc(c.style)}</span><span class="chip real">실제 관광지 동선</span></div></div></section>
  <nav class="subnav"><div class="wrap">${[['overview', '코스 소개'], ['plan', '일정'], ['mapsec', '지도 · 동선'], ['budget', '예상 경비'], ['packing', '준비물'], ['rain', '우천 시'], ['related', '관련 상품']].map(([k, t]) => `<a href="#${k}">${t}</a>`).join('')}</div></nav>
  <div class="wrap"><div class="detail">
    <div class="main">
      <section id="overview"><h2 class="h3">이런 분께 추천해요</h2><ul class="bul ok">${c.for.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        ${(() => { const seen = new Set(); const st = days.flatMap((d) => d.items.filter((it) => it.spot && !seen.has(it.spot) && seen.add(it.spot)).map((it) => ({ ...it, day: d.day }))); return `<h3 class="c-sub">이 코스에서 들르는 곳</h3><ol class="c-stops">${st.map((it, i) => `<li><a href="spot.html?id=${it.spot}"><div class="c-stop-img">${img(it.pt.img, it.pt.alt, { name: it.pt.name, en: it.pt.en, real: true })}<span class="c-no">${i + 1}</span></div><b>${esc(it.pt.name)}</b><span>${c.days > 1 ? `${it.day}일차 ` : ''}${esc(it.time)}</span>${imgMeta(it.pt.img)?.kind === 'mood' ? '<em class="c-kind">분위기 사진 · 장소 확인 전</em>' : imgMeta(it.pt.img)?.kind === 'ai' ? '<em class="c-kind">AI 콘셉트 이미지</em>' : ''}</a></li>`).join('')}</ol>`; })()}
        <div class="dl" style="margin-top:28px"><div><dt>일정</dt><dd>${c.days === 1 ? '당일' : `${c.days - 1}박 ${c.days}일`}</dd></div><div><dt>방문 장소</dt><dd>${allPts.length}곳</dd></div><div><dt>예상 체류</dt><dd>약 ${Math.round(stayMin / 60)}시간</dd></div><div><dt>이동</dt><dd>${esc(c.style)}</dd></div></div></section>
      <section id="plan"><h2 class="h3">시간대별 일정 <small>Itinerary</small></h2>
        ${days.map((d) => `<div style="margin-top:22px"><div class="kicker">${d.day}일차</div><h3 style="font-size:19px;font-weight:600;color:var(--navy);margin:4px 0 18px">${esc(d.title)}</h3><div class="timeline">
          ${d.items.map((it, i) => { const p = it.pt; const prev = i > 0 ? d.items[i - 1].pt : null; const km = p && prev && p.lat ? distKm(prev, p) : null;
            return `${km != null ? `<div class="tl-move">↓ ${esc(it.move)} · 직선거리 약 ${km.toFixed(1)}km</div>` : ''}<div class="tl-item" data-n="${i + 1}"><div class="t">${esc(it.time)}</div>
              <h4>${p && it.spot ? `<a href="spot.html?id=${it.spot}">${esc(p.name)}</a>` : it.stayRef ? `<a href="stay.html?id=${it.stayRef}">${esc(p?.name || '')}</a>` : esc(p?.name || it.place || '')}</h4>
              <p class="small">${esc(it.what)}</p>
              <div class="mv">${p?.stay ? `<span>체류 약 ${p.stay}분</span>` : ''}${p?.fee && it.spot ? `<span>${esc(p.fee)}</span>` : ''}${it.meal ? `<span>🍽 ${esc(it.meal)}</span>` : ''}${i === 0 && it.move ? `<span>${esc(it.move)}</span>` : ''}</div></div>`; }).join('')}
        </div></div>`).join('')}
        <p class="small muted">이동 시간은 예상치예요. 거리는 지도 좌표 사이의 직선거리라 실제 이동거리와 달라요. 관광지 운영시간은 ${D.VERIFIED_AT} 기준이에요.</p></section>
      <section id="mapsec"><h2 class="h3">지도 · 이동 동선 <small>Route</small></h2><div class="tabs" style="margin-bottom:12px">${days.map((d) => `<button data-day="${d.day}" class="${d.day === 1 ? 'on' : ''}">Day ${d.day}</button>`).join('')}</div><div class="map" id="cMap"></div><p class="small muted" style="margin-top:8px">번호 순서대로 점선을 따라 이동해요. 지도 © OpenStreetMap</p></section>
      <section id="stay"><h2 class="h3">숙소 정보 <small>Stay</small></h2>${c.days > 1 ? (() => { const s = stays[0]; return `<a class="card hcard" href="stay.html?id=${s.id}">${img(s.img, s.alt)}<div class="cb"><span class="chip demo" style="align-self:flex-start">가상 숙소</span><h3>${esc(s.name)}</h3><p class="d">${esc(s.lead)}</p><div class="meta">체크인 ${s.checkin} · 체크아웃 ${s.checkout}</div></div></a>`; })() : '<p class="muted">당일 코스라 숙박이 필요 없어요.</p>'}</section>
      <section id="budget"><h2 class="h3">예상 여행 경비 <small>Budget</small></h2>
        <table class="info-tbl">${c.budget.map((b) => `<tr><th>${esc(b.t)}</th><td class="num"><b>${won(b.v)}</b> <span class="small muted">· ${esc(b.note)}</span></td></tr>`).join('')}<tr><th>합계 (예상)</th><td><b class="num" style="font-size:18px;color:var(--navy)">${won(total)}</b></td></tr></table>
        <p class="small muted" style="margin-top:8px">KTX 요금은 2026년 11월 코레일 시간표 · 입장료는 ${D.VERIFIED_AT} 공개 정보 기준이고, 식비 · 택시비는 예상치예요.</p></section>
      <section id="packing"><h2 class="h3">준비물 <small>Packing</small></h2><ul class="bul">${c.packing.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>
      <section id="rain"><h2 class="h3">우천 시 대체 일정 <small>Rainy Day</small></h2><table class="info-tbl">${c.rain.map((r) => `<tr><th>${esc(spotOf(r.from)?.name || '')}</th><td>→ <a class="link" href="spot.html?id=${r.to}">${esc(spotOf(r.to)?.name || '')}</a><div class="small muted">${esc(r.d)}</div></td></tr>`).join('')}</table></section>
      <section id="related"><h2 class="h3">이 코스에서 예약할 수 있어요</h2><div class="h-blist c-blist">${rel.map((p) => `<a class="h-brow" href="product.html?id=${p.id}"><div class="h-brow-img">${img(p.img, p.alt)}</div><div class="h-brow-t"><span class="h-tag">가상 상품</span><h4>${esc(p.name)}</h4><p class="small muted" style="margin:0 0 4px">${esc(p.summary || '')}</p>${priceHTML(p.price, p.orig, p.unit === 'room' ? '1실' : '1인')}</div></a>`).join('')}</div><p class="small muted" style="margin-top:14px">가상 상품이에요. 결제는 테스트 모드라 예약 요청만 접수돼요.</p></section>
    </div>
    <aside><div class="side-box">
      <div class="kicker">이 코스로 예약하기</div><h3 style="margin:6px 0 14px">${esc(c.name)}</h3>
      <div class="row"><span class="muted">일정</span><b>${c.days === 1 ? '당일' : `${c.days - 1}박 ${c.days}일`}</b></div>
      <div class="row"><span class="muted">예상 경비</span><b class="num">${won(total)}</b></div>
      <div class="row"><span class="muted">방문 장소</span><b>${allPts.length}곳</b></div>
      ${rel[0] ? `<a class="btn block" style="margin-top:18px" href="product.html?id=${rel[0].id}">코스 예약하기 · ${esc(rel[0].name)}</a>` : ''}
      <div style="display:flex;gap:8px;margin-top:10px">${heartBtn('course', c.id).replace('class="heart', 'style="position:static;box-shadow:none;border:1px solid var(--line2)" class="heart')}<a class="btn ghost" style="flex:1" href="#mapsec">지도 보기</a></div>
      <p class="small muted" style="margin-top:12px">연결된 상품은 가상 상품이며 결제는 테스트 모드예요.</p>
    </div></aside>
  </div></div>
  <div class="mbar"><div><div class="small muted">예상 경비</div><b class="num">${won(total)}</b></div>${rel[0] ? `<a class="btn" href="product.html?id=${rel[0].id}">코스 예약하기</a>` : ''}</div>`;
  let map;
  const drawDay = async (day) => {
    const el = $('#cMap'); if (map) { map.remove(); map = null; } el.innerHTML = '';
    const pts = []; days.find((d) => d.day === day).items.forEach((it) => { if (it.pt?.lat && !pts.some((p) => p.name === it.pt.name)) pts.push({ lat: it.pt.lat, lng: it.pt.lng, name: it.pt.name, sub: it.time, url: it.spot ? `spot.html?id=${it.spot}` : '' }); });
    map = await drawMap(el, pts.map((p, i) => ({ ...p, label: i + 1 })), { route: true });
  };
  $$('[data-day]').forEach((b) => (b.onclick = () => { $$('[data-day]').forEach((x) => x.classList.toggle('on', x === b)); drawDay(Number(b.dataset.day)); }));
  drawDay(1);
  done();
}
