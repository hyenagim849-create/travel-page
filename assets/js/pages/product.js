import { boot, done, $, $$, esc, img, catalog, findIn, qs, notFound, heartBtn, won, priceHTML, availability, productCard, courseCard, durationOf, drawMap, trackRecent, discountPct, D, imgMeta } from '../core.js';
import { reviewsBlock } from '../reviews.js';
import { policyTable, calendar, counter, gallery } from '../widgets.js';

const id = qs('id');
await boot({ nav: 'book', crumbs: [['체험 · 패스', 'booking.html'], ['여행 상품', 'booking.html'], ['상품 상세', '#']], mbar: true });
const p = id && (await findIn('products', id));
if (!p) { notFound($('#main'), '여행 상품'); done(); }
else if (p.status === 'off') { $('#main').innerHTML = `<div class="err-page wrap"><h1>판매가 중지된 상품이에요</h1><p class="muted">다른 여행 상품을 둘러보세요.</p><a class="btn" style="margin-top:20px" href="booking.html">여행 상품 보기</a></div>`; done(); }
else {
  document.title = `${p.name} | WAVE Local`; trackRecent('product', p.id);
  $('.crumbs [aria-current]').textContent = p.name;
  $$('.crumbs a')[2].textContent = D.PRODUCT_TYPES[p.type]; $$('.crumbs a')[2].href = `booking.html?type=${p.type}`;
  const [products, spots, stays, courses] = await Promise.all([catalog('products'), catalog('spots'), catalog('stays'), catalog('courses')]);
  const room = p.unit === 'room' ? stays.find((s) => s.id === p.stay)?.rooms.find((r) => r.id === p.room) : null;
  const place = p.placeSpot ? spots.find((s) => s.id === p.placeSpot) : null;
  const pics = [[p.img, p.alt], ...(p.spots || []).map((sid) => spots.find((s) => s.id === sid)).filter((s) => s?.img && s.img !== p.img).map((s) => [s.img, `${s.name} · ${imgMeta(s.img)?.kind === 'ai' ? 'AI 콘셉트 이미지 · 실제 사진 아님' : imgMeta(s.img)?.kind === 'mood' ? '분위기 사진 · 촬영 장소 확인 전' : '실제 관광지'}`, true])];
  if (room) room.gallery.forEach(([g, c]) => { if (!pics.some(([x]) => x === g)) pics.push([g, c]); });
  const rel = products.filter((x) => x.id !== p.id && (x.type === p.type || (x.spots || []).some((s) => (p.spots || []).includes(s)))).slice(0, 3);
  const unitLabel = p.unit === 'room' ? '1실' : '1인';
  let date = qs('date') || '', adults = Math.max(p.unit === 'room' ? 2 : p.minPax || 1, 1), children = 0;
  const dur = durationOf(p);
  const nearIds = [...new Set([...(p.spots || []), ...(p.placeSpot ? [p.placeSpot] : [])])];
  const near = nearIds.map((sid) => spots.find((x) => x.id === sid)).filter(Boolean);
  const relCourses = courses.filter((c) => c.id === p.course || (c.products || []).includes(p.id));
  const hero = pics.length >= 3 ? gallery(pics)
    : `<div class="ex-hero ${pics.length === 2 ? 'two' : ''}">${pics.map(([src, cap, real], i) => img(src, cap, { eager: i === 0, real: !!real }).replace('<div class="ph', `<div data-lightbox="${esc(src)}" data-cap="${esc(cap)}" role="button" tabindex="0" aria-label="${esc(cap)} 크게 보기" class="ph`)).join('')}</div>`;
  $('#main').innerHTML = `
  <div class="wrap st-head">
    <div class="st-head-tags"><span class="chip demo">가상 상품 · 테스트 가격</span><span class="chip plain">${esc(D.PRODUCT_TYPES[p.type])}</span><span class="chip plain">강릉</span></div>
    <h1>${esc(p.name)}</h1>
    <p class="st-head-area">${esc(p.en)}</p>
  </div>
  <div class="wrap">${hero}</div>
  <nav class="subnav" style="margin-top:24px"><div class="wrap">${[['info', '상품 정보'], ['incl', '포함 사항'], ['sched', '일정'], ['place', '이용 장소'], ['how', '이용 방법'], ['notice', '유의사항'], ['policy', '취소 · 환불'], ['reviews', '리뷰'], ...(near.length || relCourses.length ? [['near', '주변 · 코스']] : []), ['related', '관련 상품']].map(([k, t]) => `<a href="#${k}">${t}</a>`).join('')}</div></nav>
  <div class="wrap"><div class="detail">
    <div class="main">
      <section id="info">
        <div class="ex-price">${priceHTML(p.price, p.orig, unitLabel)}${discountPct(p.price, p.orig) ? `<div class="small muted">정가 ${won(p.orig)} → 할인가 ${won(p.price)}</div>` : ''}</div>
        <p class="st-lead">${esc(p.desc)}</p>
        <dl class="ex-facts">${dur ? `<div><dt>소요 시간 <small>일정표 기준</small></dt><dd>${esc(dur)}</dd></div>` : ''}<div><dt>이용 인원</dt><dd>${p.unit === 'room' ? `1실 최대 ${p.maxPax}인` : `${p.minPax}–${p.maxPax}명`}</dd></div><div><dt>어린이</dt><dd>${p.childRate ? `성인가의 ${Math.round(p.childRate * 100)}%` : p.unit === 'room' ? '인원에 포함' : '참여 불가'}</dd></div><div><dt>예약 마감</dt><dd>${p.lead ? `이용 ${p.lead}일 전` : '당일까지'}</dd></div><div><dt>휴무</dt><dd>${p.closedDays?.length ? p.closedDays.map((d) => '일월화수목금토'[d] + '요일').join(', ') : '없음'}</dd></div></dl></section>
      <section id="incl"><h2 class="h3">포함 · 불포함</h2><div class="ex-incl"><div><h3>포함</h3><ul class="bul ok">${p.include.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div class="no"><h3>불포함</h3><ul class="bul x">${p.exclude.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div></section>
      <section id="sched"><h2 class="h3">진행 일정</h2><ol class="ex-tl">${p.schedule.map(([t, d]) => `<li><time>${esc(t)}</time><span>${esc(d)}</span></li>`).join('')}</ol>${p.course ? `<p style="margin-top:14px"><a class="link" href="course.html?id=${p.course}">이 상품의 기반 코스 자세히 보기</a></p>` : ''}</section>
      <section id="place"><h2 class="h3">이용 장소</h2><p>${esc(p.place)}</p>${place ? `<div class="map sm" id="pMap" style="margin-top:14px"></div><p class="small muted" style="margin-top:8px"><a class="link" href="spot.html?id=${place.id}">${esc(place.name)} 정보 보기</a> · 지도 © OpenStreetMap</p>` : '<p class="small muted">가상 숙소 · 가상 제휴 장소라 지도를 표시하지 않아요.</p>'}</section>
      <section id="how"><h2 class="h3">이용 방법</h2><ol class="ex-steps">${p.howto.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></section>
      <section id="notice"><h2 class="h3">예약 전 유의사항</h2><ul class="bul">${p.notice.map((x) => `<li>${esc(x)}</li>`).join('')}<li>결제는 현재 테스트 모드예요. 예약을 접수해도 실제 결제는 진행되지 않아요.</li></ul></section>
      <section id="policy"><h2 class="h3">취소 · 환불 규정</h2>${policyTable(p.policy)}</section>
      <section id="reviews"><h2 class="h3">이용자 리뷰</h2><div id="rv"></div></section>
      ${near.length || relCourses.length ? `<section id="near">${near.length ? `<h2 class="h3">함께 들르는 주변 관광지</h2><div class="st-near">${near.map((x) => `<a href="spot.html?id=${x.id}"><span><b>${esc(x.name)}</b><small>${esc(D.SPOT_CATS[x.cat] || '')}</small></span><span class="chip real">실제 관광지</span></a>`).join('')}</div>` : ''}${relCourses.length ? `<h2 class="h3" style="margin-top:${near.length ? 36 : 0}px">이 상품이 들어 있는 코스</h2><div class="grid g2">${relCourses.map(courseCard).join('')}</div>` : ''}</section>` : ''}
      <section id="related"><h2 class="h3">함께 보면 좋은 상품</h2><div class="grid g3">${rel.map((x) => productCard(x, { short: true })).join('')}</div></section>
    </div>
    <aside><div class="side-box" id="bookBox">
      <div class="kicker">날짜와 인원 선택</div><h3 style="margin:6px 0 8px">${esc(p.name)}</h3>
      <div style="margin-bottom:6px">${priceHTML(p.price, p.orig, unitLabel)}</div>${dur ? `<div class="small muted" style="margin-bottom:14px">소요 시간 ${esc(dur)} (일정표 기준)</div>` : ''}
      <div class="lb small" style="font-weight:500;margin-bottom:6px">1. 이용 날짜</div><div id="cal"></div>
      <div class="lb small" style="font-weight:500;margin:16px 0 0">2. 인원</div><div id="cA"></div><div id="cC"></div>
      <div id="avail" class="small" style="min-height:22px;margin-top:10px"></div>
      <div class="total"><span class="muted">총 금액</span><b class="num" id="tot">-</b></div><div class="small muted" id="totSub"></div>
      <a class="btn block" id="go" href="#" style="margin-top:14px">예약하기</a>
      <div style="display:flex;gap:8px;margin-top:10px">${heartBtn('product', p.id).replace('class="heart', 'style="position:static;box-shadow:none;border:1px solid var(--line2)" class="heart')}<a class="btn ghost" style="flex:1" href="help.html#inquiry">상품 문의</a></div>
      <p class="small muted" style="margin-top:10px">잔여 수량은 테스트 데이터예요. 결제는 테스트 모드라 실제로 청구되지 않아요.</p>
    </div></aside>
  </div></div>
  <div class="mbar"><div><div class="small muted" id="mbSub">${unitLabel} 기준</div><b class="num" id="mbTot">${won(p.price)}</b></div><a class="btn" id="mbGo" href="#bookBox">날짜 선택</a></div>`;
  const total = () => p.unit === 'room' ? p.price + Math.max(0, adults + children - (room?.base || 2)) * (room?.extra || 0) : p.price * adults + (p.childRate ? Math.round(p.price * p.childRate / 100) * 100 : 0) * children;
  const maxTotal = p.unit === 'room' ? p.maxPax : p.maxPax;
  let cA, cC;
  const upd = () => {
    const a = date ? availability(p, date) : null; const pax = adults + children;
    let msg = !date ? '<span class="muted">달력에서 이용 날짜를 골라 주세요.</span>' : !a.ok ? `<span style="color:var(--bad)">${esc(a.label)} — 다른 날짜를 골라 주세요.</span>` : p.unit !== 'room' && pax > a.left ? `<span style="color:var(--bad)">잔여 ${a.left}명이라 인원을 줄여 주세요.</span>` : `<span style="color:var(--ok)">✓ 예약 가능 · ${esc(a.label)}${p.unit === 'room' ? '실' : '명'}</span>`;
    if (pax < (p.minPax || 1) && p.unit !== 'room') msg = `<span style="color:var(--warn)">최소 ${p.minPax}명부터 예약할 수 있어요.</span>`;
    $('#avail').innerHTML = msg;
    $('#tot').textContent = won(total()); $('#mbTot').textContent = won(total());
    $('#totSub').textContent = p.unit === 'room' ? `1실 · 성인 ${adults}${children ? ` · 어린이 ${children}` : ''}` : `성인 ${adults}${children ? ` · 어린이 ${children}` : ''}`;
    const ok = date && a.ok && (p.unit === 'room' || pax <= a.left) && (p.unit === 'room' || pax >= (p.minPax || 1));
    const href = ok ? `reserve.html?kind=product&id=${p.id}&date=${date}&adults=${adults}&children=${children}` : '#bookBox';
    $('#go').href = href; $('#go').classList.toggle('disabled', !ok); $('#mbGo').href = href; $('#mbGo').textContent = ok ? '예약하기' : '날짜 선택'; $('#mbSub').textContent = date ? `${date} · ${pax}명` : p.unit === 'room' ? '1실 기준' : `${pax}명 기준`;
  };
  calendar($('#cal'), { selected: date, status: (ds) => availability(p, ds), onPick: (d) => { date = d; upd(); } });
  cA = counter($('#cA'), { label: '성인', value: adults, min: 1, max: maxTotal, onChange: (v) => { adults = v; cC?.setMax(Math.max(0, maxTotal - adults)); upd(); } });
  if (p.childRate || p.unit === 'room') cC = counter($('#cC'), { label: '어린이', sub: p.unit === 'room' ? '만 13세 미만' : `만 13세 미만 · ${Math.round(p.childRate * 100)}%`, value: 0, min: 0, max: maxTotal - adults, onChange: (v) => { children = v; cA.setMax(maxTotal - children); upd(); } });
  upd();
  if (place) drawMap($('#pMap'), [{ lat: place.lat, lng: place.lng, name: place.name, sub: place.addr, label: '★' }], { zoom: 15 });
  reviewsBlock($('#rv'), 'product', p.id, p.name);
  done();
}
