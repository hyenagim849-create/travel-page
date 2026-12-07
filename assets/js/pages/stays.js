import { boot, done, $, catalog, stayCard } from '../core.js';

await boot({ nav: 'explore', crumbs: [['EXPLORE', 'explore.html'], ['숙소', 'stays.html']] });
const stays = await catalog('stays');
$('#main').innerHTML = `
<header class="page-head"><div><div class="k">Where to Stay</div><h1>머무는 시간까지 <b>여행이 되는 숙소</b></h1><p>객실별 상세 정보와 날짜별 예약 가능 여부를 확인하고 바로 예약 요청할 수 있어요.</p></div></header>
<div class="wrap" style="padding-bottom:90px">
  <p class="note" style="margin-bottom:26px">현재 숙소는 <b>가상 숙소</b>예요. 이름 · 사진 · 요금 · 잔여 객실은 테스트 데이터이며, 실제 제휴 숙소가 생기면 이곳에 추가돼요.</p>
  <div class="grid g2">${stays.map(stayCard).join('')}
    <div class="card" style="justify-content:center;align-items:center;text-align:center;padding:40px;background:var(--sand2)"><div class="kicker">Partner Wanted</div><h3 style="margin:10px 0 8px">제휴 숙소 모집 중</h3><p class="d">부티크 호텔 · 펜션 · 독채 · 한옥 스테이</p><a class="btn line sm" style="margin-top:16px" href="help.html#inquiry">제휴 문의하기</a></div>
  </div>
</div>`;
done();
