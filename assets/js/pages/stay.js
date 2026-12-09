import { boot, done, $, $$, esc, img, catalog, findIn, qs, notFound, heartBtn, won, num, priceHTML, drawMap, stayAvailability, ymd, today0, addDays, trackRecent, distKm, D } from '../core.js';
import { reviewsBlock } from '../reviews.js';
import { policyTable, gallery } from '../widgets.js';

const id = qs('id');
await boot({ nav: 'explore', crumbs: [['여행지', 'explore.html'], ['숙소', 'stays.html'], ['숙소 상세', '#']], mbar: true });
const s = id && (await findIn('stays', id));
if (!s) { notFound($('#main'), '숙소'); done(); }
else {
  document.title = `${s.name} | WAVE Local`; trackRecent('stay', s.id);
  $('.crumbs [aria-current]').textContent = s.name;
  const spots = await catalog('spots');
  let checkin = qs('date') || ymd(addDays(today0(), 7)), nights = Number(qs('nights')) || 1;
  const min = Math.min(...s.rooms.map((r) => r.price));
  const total = s.rooms.reduce((a, r) => a + r.count, 0);
  $('#main').innerHTML = `
  <div class="wrap st-head">
    <div class="st-head-tags"><span class="chip demo">가상 숙소</span><span class="chip plain">${esc(s.type)}</span></div>
    <h1>${esc(s.name)} <span class="en">${esc(s.en)}</span></h1>
    <p class="st-head-area">${esc(s.area)}</p>
  </div>
  <div class="wrap">${gallery(s.gallery)}</div>
  <nav class="subnav" style="margin-top:24px"><div class="wrap">${[['about', '숙소 소개'], ['rooms', '객실 · 요금'], ['info', '이용 정보'], ['loc', '위치 · 주변'], ['policy', '취소 · 환불'], ['reviews', '리뷰']].map(([k, t]) => `<a href="#${k}">${t}</a>`).join('')}</div></nav>
  <div class="wrap"><div class="detail">
    <div class="main">
      <section id="about">
        <p class="st-lead">${esc(s.lead)}</p>
        <dl class="st-facts st-facts-4">
          <div><dt>체크인</dt><dd>${esc(s.checkin)} 이후</dd></div>
          <div><dt>체크아웃</dt><dd>${esc(s.checkout)} 이전</dd></div>
          <div><dt>객실</dt><dd>${s.rooms.length}타입 · ${total}실</dd></div>
          <div><dt>1박 최저</dt><dd>${won(min)}</dd></div>
        </dl>
        <p class="note warn" style="margin-top:20px">${esc(s.name)}은 과제용 <b>가상 숙소</b>예요. 사진은 분위기 사진과 AI 콘셉트 이미지이고, 요금 · 잔여 객실은 테스트 데이터예요.</p></section>
      <section id="rooms"><h2 class="h3">객실 · 요금</h2>
        <div class="st-datebar"><div class="field" style="margin:0"><label for="ci">체크인</label><input class="inp" type="date" id="ci" value="${checkin}" min="${ymd(today0())}" max="${ymd(addDays(today0(), 180))}"></div>
          <div class="field" style="margin:0"><label for="nt">숙박</label><select class="inp" id="nt">${[1, 2, 3].map((n) => `<option value="${n}" ${n === nights ? 'selected' : ''}>${n}박</option>`).join('')}</select></div>
          <p class="st-datebar-sum" id="availSum" aria-live="polite"></p></div>
        <div id="roomList" class="st-rooms"></div>
        <p class="small muted" style="margin-top:12px">잔여 객실은 테스트 데이터예요. 요금은 1실 1박 기준이며 기준 인원 초과 시 1인 추가 요금이 붙어요.</p></section>
      <section id="info"><h2 class="h3">이용 정보</h2>
        <h3 class="st-sub">부대시설</h3>
        <ul class="st-amen">${s.facilities.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
        <table class="info-tbl" style="margin-top:22px"><tr><th>체크인 · 체크아웃</th><td>${s.checkin} 이후 · ${s.checkout} 이전</td></tr><tr><th>조식</th><td>${esc(s.breakfast)}</td></tr><tr><th>객실 수</th><td>${total}실 (가상)</td></tr></table></section>
      <section id="loc"><h2 class="h3">위치 · 주변 관광지</h2><div class="map sm" id="stMap"></div>
        <p class="small muted" style="margin:8px 0 18px">가상 숙소라 위치는 경포 권역의 예시 지점이에요. 거리는 직선거리예요. 지도 © OpenStreetMap</p>
        <div class="st-near">${s.nearby.map((sid) => spots.find((x) => x.id === sid)).filter(Boolean).map((x) => `<a href="spot.html?id=${x.id}"><span><b>${esc(x.name)}</b><small>${esc(D.SPOT_CATS[x.cat])}</small></span><span class="small muted">약 ${distKm(s, x).toFixed(1)}km</span></a>`).join('')}</div></section>
      <section id="policy"><h2 class="h3">취소 · 환불 규정</h2>${policyTable(s.policy)}</section>
      <section id="reviews"><h2 class="h3">이용자 리뷰</h2><div id="rv"></div></section>
    </div>
    <aside><div class="side-box">
      <div class="kicker">${esc(s.type)} · 가상 숙소</div><h3 style="margin:6px 0 4px">${esc(s.name)}</h3>
      <div style="margin:10px 0 16px">${priceHTML(min, 0, '1박 최저')}</div>
      <div class="row"><span class="muted">체크인</span><b id="sbCi"></b></div><div class="row"><span class="muted">숙박</span><b id="sbNt"></b></div>
      <div class="row"><span class="muted">예약 가능 객실</span><b id="sbAv"></b></div>
      <a class="btn block" style="margin-top:18px" href="#rooms">객실 선택하기</a>
      <div style="display:flex;gap:8px;margin-top:10px">${heartBtn('stay', s.id).replace('class="heart', 'style="position:static;box-shadow:none;border:1px solid var(--line2)" class="heart')}<a class="btn ghost" style="flex:1" href="help.html#inquiry">숙소 문의</a></div>
      <p class="small muted" style="margin-top:12px">결제는 테스트 모드예요. 예약하면 요청만 접수돼요.</p>
    </div></aside>
  </div></div>
  <div class="mbar"><div><div class="small muted">1박 최저</div><b class="num">${won(min)}</b></div><a class="btn" href="#rooms">객실 선택</a></div>`;
  const renderRooms = () => {
    $('#sbCi').textContent = checkin; $('#sbNt').textContent = `${nights}박`;
    const av = s.rooms.map((r) => stayAvailability(r, s.id, checkin, nights));
    const okN = av.filter((a) => a.ok).length;
    $('#sbAv').textContent = `${okN} / ${s.rooms.length}타입`;
    $('#availSum').innerHTML = okN ? `<span class="ok">✓</span> ${checkin} · ${nights}박 기준 <b>${okN}개 타입</b> 예약 가능` : `${checkin} · ${nights}박은 모든 객실이 마감이에요. 다른 날짜를 골라 주세요.`;
    $('#roomList').innerHTML = s.rooms.map((r, i) => { const a = av[i];
      return `<article class="st-room">
        <a class="st-room-img" href="room.html?stay=${s.id}&room=${r.id}&date=${checkin}&nights=${nights}" aria-label="${esc(r.name)} 객실 상세">${img(r.img, r.alt)}</a>
        <div class="st-room-body">
          <div class="st-room-top"><h3><a href="room.html?stay=${s.id}&room=${r.id}&date=${checkin}&nights=${nights}">${esc(r.name)}</a> <span class="en">${esc(r.en)}</span></h3>
            ${a.ok ? (a.code === 'few' ? `<span class="chip test">${a.label} · 마감 임박</span>` : `<span class="chip ok">예약 가능 · ${a.label}</span>`) : `<span class="chip bad">${esc(a.label)}${a.night != null ? ` (${a.night + 1}박째)` : ''}</span>`}</div>
          <ul class="st-spec"><li><small>전망</small>${esc(r.view)}</li><li><small>크기</small>${r.size}㎡</li><li><small>침대</small>${esc(r.bed)}</li><li><small>인원</small>기준 ${r.base} · 최대 ${r.max}인</li></ul>
          <p class="d">${esc(r.desc)}</p>
          <p class="small">${r.breakfast ? '<span class="chip ok">조식 포함 가능</span>' : '<span class="chip plain">조식 별도</span>'}</p>
          <div class="st-room-foot">${priceHTML(r.price, r.orig, '1박')}<span class="st-room-act"><a class="btn ghost sm" href="room.html?stay=${s.id}&room=${r.id}&date=${checkin}&nights=${nights}">객실 상세</a>${a.ok ? `<a class="btn sm" href="reserve.html?kind=room&stay=${s.id}&room=${r.id}&date=${checkin}&nights=${nights}">예약하기</a>` : '<button class="btn sm" disabled>예약 마감</button>'}</span></div>
        </div></article>`; }).join('');
  };
  $('#ci').onchange = (e) => { checkin = e.target.value || checkin; renderRooms(); };
  $('#nt').onchange = (e) => { nights = Number(e.target.value); renderRooms(); };
  renderRooms();
  drawMap($('#stMap'), [{ lat: s.lat, lng: s.lng, name: `${s.name} (가상 위치)`, label: 'S', gold: true }, ...s.nearby.map((sid) => spots.find((x) => x.id === sid)).filter(Boolean).map((x, i) => ({ lat: x.lat, lng: x.lng, name: x.name, url: `spot.html?id=${x.id}`, label: i + 1 }))]);
  reviewsBlock($('#rv'), 'stay', s.id, s.name);
  done();
}
