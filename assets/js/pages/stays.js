import { boot, done, $, esc, img, catalog, heartBtn, won, priceHTML } from '../core.js';

await boot({ nav: 'explore', crumbs: [['여행지', 'explore.html'], ['숙소', 'stays.html']] });
const stays = await catalog('stays');

/* 숙소 한 곳을 크게 보여 주는 카드 — 모든 값은 데이터(data.js · Firestore)에서만 가져와요 */
const feature = (s) => {
  const min = Math.min(...s.rooms.map((r) => r.price));
  const total = s.rooms.reduce((a, r) => a + r.count, 0);
  return `<article class="st-feature">
    <div class="st-f-media">${img(s.img, s.alt, { eager: true })}${heartBtn('stay', s.id)}<div class="tags"><span class="chip demo">가상 숙소</span></div></div>
    <div class="st-f-body">
      <p class="st-f-meta">${esc(s.type)} · ${esc(s.area)}</p>
      <h2><a href="stay.html?id=${s.id}">${esc(s.name)}</a></h2>
      <p class="st-f-lead">${esc(s.lead)}</p>
      <dl class="st-facts">
        <div><dt>체크인</dt><dd>${esc(s.checkin)}</dd></div>
        <div><dt>체크아웃</dt><dd>${esc(s.checkout)}</dd></div>
        <div><dt>객실</dt><dd>${s.rooms.length}타입 · ${total}실</dd></div>
      </dl>
      <ul class="st-f-rooms" aria-label="객실과 1박 요금">${s.rooms.map((r) => `<li><a href="room.html?stay=${s.id}&room=${r.id}"><span><b>${esc(r.name)}</b><small>${esc(r.view)} · ${r.size}㎡ · 최대 ${r.max}인</small></span><span class="num">${won(r.price)}~</span></a></li>`).join('')}</ul>
      <div class="st-f-foot">${priceHTML(min, 0, '1박 최저')}<a class="btn" href="stay.html?id=${s.id}#rooms">객실 보고 예약하기</a></div>
    </div>
  </article>`;
};

$('#main').innerHTML = `
<header class="page-head"><div><h1>머무는 시간까지 여행이 되는 숙소</h1><p>객실별 상세 정보와 날짜별 예약 가능 여부를 확인하고 바로 예약 요청할 수 있어요.</p></div></header>
<div class="wrap" style="padding-bottom:90px">
  <p class="note" style="margin-bottom:30px">현재 숙소는 <b>가상 숙소</b>예요. 이름 · 사진 · 요금 · 잔여 객실은 테스트 데이터이며, 실제 제휴 숙소가 생기면 이곳에 추가돼요. 결제는 테스트 모드라 예약 요청만 접수돼요.</p>
  <div class="st-list">${stays.map(feature).join('')}</div>
  <aside class="st-partner"><div><h3>제휴 숙소 모집 중</h3><p>부티크 호텔 · 펜션 · 독채 · 한옥 스테이</p></div><a class="btn line sm" href="help.html#inquiry">제휴 문의하기</a></aside>
</div>`;
done();
