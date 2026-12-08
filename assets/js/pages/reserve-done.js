import { boot, done, $, esc, qs, store, S, won, fmtDate, fmtDT, stBadge, BK_STATUS, PAY_STATUS, PAY_METHODS, requireLogin, onUser, notFound } from '../core.js';
import { policyTable } from '../widgets.js';

await boot({ nav: 'book', crumbs: [['체험 · 패스', 'booking.html'], ['예약 완료', '#']] });
const id = qs('id');
async function render() {
  if (!S.user) { $('#main').innerHTML = `<div class="err-page wrap"><h1>로그인이 필요해요</h1><p class="muted">예약 정보는 예약한 회원만 볼 수 있어요.</p><button class="btn" data-login style="margin-top:20px">로그인</button></div>`; return; }
  let b = null; try { b = await store.get('bookings', id); } catch (e) { console.warn(e); }
  if (!b || b.uid !== S.user.uid) { notFound($('#main'), '예약 정보'); return; }
  $('#main').innerHTML = `<div class="wrap" style="max-width:820px;padding:40px 32px 90px">
    <div class="center"><div class="kicker">Reservation received</div><h1 style="font-weight:300;font-size:36px;color:var(--navy);margin:10px 0">예약이 <b style="font-weight:600">접수</b>됐어요</h1>
    <p class="muted">결제는 테스트 모드라 <b>실제로 진행되지 않았어요.</b> 예약은 ‘결제 대기’ 상태로 저장됐고, 결제 연동 후 확정 절차를 안내해 드려요.</p></div>
    <div class="panel" style="margin-top:30px">
      <table class="info-tbl">
        <tr><th>예약 번호</th><td><b class="num" style="font-size:18px;color:var(--navy)">${esc(b.no)}</b></td></tr>
        <tr><th>상품명</th><td>${esc(b.itemName)} <span class="chip demo">가상 상품</span></td></tr>
        <tr><th>${b.nights ? '체크인' : '이용 날짜'}</th><td>${fmtDate(b.date)}${b.nights ? ` · ${b.nights}박` : ''}</td></tr>
        <tr><th>예약 인원</th><td>성인 ${b.adults}${b.children ? ` · 어린이 ${b.children}` : ''}</td></tr>
        <tr><th>예약자</th><td>${esc(b.guest.name)} · ${esc(b.guest.phone)} · ${esc(b.guest.email)}</td></tr>
        <tr><th>결제 금액</th><td><b class="num">${won(b.amounts.total)}</b>${b.coupon ? ` <span class="small muted">(쿠폰 ${esc(b.coupon.code)} −${won(b.coupon.off)})</span>` : ''}</td></tr>
        <tr><th>결제 수단</th><td>${esc(PAY_METHODS[b.payMethod] || '-')} <span class="small muted">· 선택만 저장됨</span></td></tr>
        <tr><th>예약 상태</th><td>${stBadge(BK_STATUS, b.status)}</td></tr>
        <tr><th>결제 상태</th><td>${stBadge(PAY_STATUS, b.paymentStatus)}</td></tr>
        <tr><th>접수 시각</th><td>${fmtDT(b.createdAt)}</td></tr>
      </table>
    </div>
    <div class="panel"><h3 class="h3" style="font-size:17px">취소 · 변경 안내</h3><p class="small" style="margin-bottom:12px">마이페이지 → 예약 내역 → 예약 상세에서 <b>취소 요청</b> 또는 <b>변경 요청</b>을 보낼 수 있어요. 운영자가 확인 후 처리해요.</p>${policyTable(b.policy)}</div>
    <p class="note info">예약 알림 메일 · 문자 발송은 아직 연결 전이에요. 예약 정보는 마이페이지에서 언제든 확인할 수 있어요.</p>
    <div style="display:flex;gap:10px;justify-content:center;margin-top:26px;flex-wrap:wrap"><a class="btn" href="mypage.html#booking/${encodeURIComponent(b.id)}">예약 상세 보기</a><a class="btn line" href="booking.html">다른 상품 보기</a></div>
  </div>`;
}
onUser(render);
done();
