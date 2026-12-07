import { boot, done, $, $$, esc, img, catalog, findIn, qs, notFound, heartBtn, won, num, priceHTML, drawMap, stayAvailability, ymd, today0, addDays, trackRecent, distKm, D } from '../core.js';
import { reviewsBlock } from '../reviews.js';
import { policyTable, gallery } from '../widgets.js';

const id = qs('id');
await boot({ nav: 'explore', crumbs: [['EXPLORE', 'explore.html'], ['숙소', 'stays.html'], ['숙소 상세', '#']], mbar: true });
const s = id && (await findIn('stays', id));
if (!s) { notFound($('#main'), '숙소'); done(); }
else {
  document.title = `${s.name} | WAVE Local`; trackRecent('stay', s.id);
  $('.crumbs [aria-current]').textContent = s.name;
  const spots = await catalog('spots');
  let checkin = qs('date') || ymd(addDays(today0(), 7)), nights = Number(qs('nights')) || 1;
  const min = Math.min(...s.rooms.map((r) => r.price));
  $('#main').innerHTML = `
  <div class="wrap" style="padding-top:24px">
    ${gallery(s.gallery)}
  </div>
  <nav class="subnav" style="margin-top:20px"><div class="wrap">${[['about', '숙소 소개'], ['rooms', '객실 · 요금'], ['info', '이용 정보'], ['loc', '위치 · 주변'], ['policy', '취소 · 환불'], ['reviews', '리뷰']].map(([k, t]) => `<a href="#${k}">${t}</a>`).join('')}</div></nav>
  <div class="wrap"><div class="detail">
    <div class="main">
      <section id="about"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><span class="chip demo">가상 숙소</span><span class="chip plain">${esc(s.type)}</span></div>
        <h1 style="font-size:34px;font-weight:600;color:var(--navy);line-height:1.3">${esc(s.name)} <span class="en muted" style="font-weight:400;font-size:22px">${esc(s.en)}</span></h1>
        <p class="muted" style="margin:6px 0 16px">${esc(s.area)}</p><p>${esc(s.lead)}</p>
        <p class="note warn" style="margin-top:16px">스테이 소담은 과제용 <b>가상 숙소</b>예요. 사진은 분위기 사진이고, 요금 · 잔여 객실은 테스트 데이터예요.</p></section>
      <section id="rooms"><h2 class="h3">객실 · 요금 <small>Rooms</small></h2>
        <div class="frow" style="margin-bottom:18px"><div class="field" style="margin:0"><label for="ci">체크인</label><input class="inp" type="date" id="ci" value="${checkin}" min="${ymd(today0())}" max="${ymd(addDays(today0(), 180))}"></div>
          <div class="field" style="margin:0"><label for="nt">숙박</label><select class="inp" id="nt">${[1, 2, 3].map((n) => `<option value="${n}" ${n === nights ? 'selected' : ''}>${n}박</option>`).join('')}</select></div></div>
        <div id="roomList" style="display:grid;gap:14px"></div>
        <p class="small muted" style="margin-top:10px">잔여 객실은 테스트 데이터예요. 요금은 1실 1박 기준이며 기준 인원 초과 시 1인 추가 요금이 붙어요.</p></section>
      <section id="info"><h2 class="h3">이용 정보 <small>Information</small></h2>
        <table class="info-tbl"><tr><th>체크인 · 체크아웃</th><td>${s.checkin} 이후 · ${s.checkout} 이전</td></tr><tr><th>조식</th><td>${esc(s.breakfast)}</td></tr><tr><th>부대시설</th><td>${s.facilities.map(esc).join(' · ')}</td></tr><tr><th>객실 수</th><td>${s.rooms.reduce((a, r) => a + r.count, 0)}실 (가상)</td></tr></table></section>
      <section id="loc"><h2 class="h3">위치 · 주변 관광지 <small>Location</small></h2><div class="map sm" id="stMap"></div>
        <p class="small muted" style="margin:8px 0 18px">가상 숙소라 위치는 경포 권역의 예시 지점이에요. 지도 © OpenStreetMap</p>
        <div class="grid g2">${s.nearby.map((sid) => spots.find((x) => x.id === sid)).filter(Boolean).map((x) => `<a class="row" style="display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--line)" href="spot.html?id=${x.id}"><span><b style="font-weight:600">${esc(x.name)}</b> <span class="small muted">${esc(D.SPOT_CATS[x.cat])}</span></span><span class="small muted">약 ${distKm(s, x).toFixed(1)}km →</span></a>`).join('')}</div></section>
      <section id="policy"><h2 class="h3">취소 · 환불 규정 <small>Policy</small></h2>${policyTable(s.policy)}</section>
      <section id="reviews"><h2 class="h3">이용자 리뷰 <small>Reviews</small></h2><div id="rv"></div></section>
    </div>
    <aside><div class="side-box">
      <div class="kicker">${esc(s.type)}</div><h3 style="margin:6px 0 4px">${esc(s.name)}</h3>
      <div style="margin:10px 0 16px">${priceHTML(min, 0, '1박 최저')}</div>
      <div class="row"><span class="muted">체크인</span><b id="sbCi"></b></div><div class="row"><span class="muted">숙박</span><b id="sbNt"></b></div>
      <a class="btn block" style="margin-top:18px" href="#rooms">객실 선택하기</a>
      <div style="display:flex;gap:8px;margin-top:10px">${heartBtn('stay', s.id).replace('class="heart', 'style="position:static;box-shadow:none;border:1px solid var(--line2)" class="heart')}<a class="btn ghost" style="flex:1" href="help.html#inquiry">숙소 문의</a></div>
    </div></aside>
  </div></div>
  <div class="mbar"><div><div class="small muted">1박 최저</div><b class="num">${won(min)}</b></div><a class="btn" href="#rooms">객실 선택</a></div>`;
  const renderRooms = () => {
    $('#sbCi').textContent = checkin; $('#sbNt').textContent = `${nights}박`;
    $('#roomList').innerHTML = s.rooms.map((r) => { const a = stayAvailability(r, s.id, checkin, nights);
      return `<article class="card hcard">${img(r.img, r.alt)}<div class="cb">
        <div class="meta">${esc(r.view)} · ${r.size}㎡ · ${esc(r.bed)} · 기준 ${r.base}인 / 최대 ${r.max}인</div>
        <h3 style="font-size:19px">${esc(r.name)} <span class="en muted" style="font-weight:400">${esc(r.en)}</span></h3><p class="d">${esc(r.desc)}</p>
        <div class="small">${r.breakfast ? '<span class="chip ok">조식 포함 가능</span>' : '<span class="chip plain">조식 별도</span>'} ${a.ok ? (a.code === 'few' ? `<span class="chip test">${a.label} · 마감 임박</span>` : `<span class="chip ok">예약 가능 · ${a.label}</span>`) : `<span class="chip bad">${esc(a.label)}${a.night != null ? ` (${a.night + 1}박째)` : ''}</span>`}</div>
        <div class="foot">${priceHTML(r.price, r.orig, '1박')}<span style="display:flex;gap:6px;position:relative;z-index:3"><a class="btn ghost sm" href="room.html?stay=${s.id}&room=${r.id}&date=${checkin}&nights=${nights}">객실 상세</a>${a.ok ? `<a class="btn sm" href="reserve.html?kind=room&stay=${s.id}&room=${r.id}&date=${checkin}&nights=${nights}">예약하기</a>` : '<button class="btn sm" disabled>예약 마감</button>'}</span></div>
      </div></article>`; }).join('');
  };
  $('#ci').onchange = (e) => { checkin = e.target.value || checkin; renderRooms(); };
  $('#nt').onchange = (e) => { nights = Number(e.target.value); renderRooms(); };
  renderRooms();
  drawMap($('#stMap'), [{ lat: s.lat, lng: s.lng, name: `${s.name} (가상 위치)`, label: 'S', gold: true }, ...s.nearby.map((sid) => spots.find((x) => x.id === sid)).filter(Boolean).map((x, i) => ({ lat: x.lat, lng: x.lng, name: x.name, url: `spot.html?id=${x.id}`, label: i + 1 }))]);
  reviewsBlock($('#rv'), 'stay', s.id, s.name);
  done();
}
