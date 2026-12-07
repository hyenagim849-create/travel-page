import { boot, done, $, esc, qs, store, S, won, fmtDT, stBadge, ORDER_STATUS, PAY_STATUS, PAY_METHODS, onUser, notFound, D } from '../core.js';

await boot({ nav: 'shop', crumbs: [['SHOP', 'shop.html'], ['주문 완료', '#']] });
async function render() {
  if (!S.user) { $('#main').innerHTML = `<div class="err-page wrap"><h1>로그인이 필요해요</h1><button class="btn" data-login style="margin-top:20px">로그인</button></div>`; return; }
  let o = null; try { o = await store.get('orders', qs('id')); } catch {}
  if (!o || o.uid !== S.user.uid) { notFound($('#main'), '주문 정보'); return; }
  $('#main').innerHTML = `<div class="wrap" style="max-width:820px;padding:40px 32px 90px">
    <div class="center"><div class="kicker">Order received</div><h1 style="font-weight:300;font-size:36px;color:var(--navy);margin:10px 0">주문이 <b style="font-weight:600">접수</b>됐어요</h1><p class="muted">결제는 테스트 모드라 <b>실제로 진행되지 않았어요.</b> 주문은 ‘결제 대기’로 저장됐어요.</p></div>
    <div class="panel" style="margin-top:30px"><table class="info-tbl">
      <tr><th>주문 번호</th><td><b class="num" style="font-size:18px;color:var(--navy)">${esc(o.no)}</b></td></tr>
      <tr><th>주문 상품</th><td>${o.items.map((i) => `${esc(i.name)}${i.opt ? ` (${esc(i.opt)})` : ''} × ${i.qty}`).join('<br>')}</td></tr>
      <tr><th>결제 금액</th><td><b class="num">${won(o.amounts.total)}</b> <span class="small muted">상품 ${won(o.amounts.sub)} + 배송비 ${won(o.amounts.ship)}${o.amounts.disc ? ` − 할인 ${won(o.amounts.disc)}` : ''}</span></td></tr>
      <tr><th>결제 수단</th><td>${esc(PAY_METHODS[o.payMethod])} <span class="small muted">· 선택만 저장됨</span></td></tr>
      <tr><th>배송지</th><td>${esc(o.shipTo.name)} · ${esc(o.shipTo.phone)}<br>(${esc(o.shipTo.zip)}) ${esc(o.shipTo.addr1)} ${esc(o.shipTo.addr2)}</td></tr>
      <tr><th>주문 상태</th><td>${stBadge(ORDER_STATUS, o.status)} ${stBadge(PAY_STATUS, o.paymentStatus)}</td></tr>
      <tr><th>접수 시각</th><td>${fmtDT(o.createdAt)}</td></tr></table></div>
    <p class="note info">배송 상태와 송장번호는 마이페이지 → 주문 내역에서 확인할 수 있어요. 택배사 실시간 조회는 연동 전이에요.</p>
    <div style="display:flex;gap:10px;justify-content:center;margin-top:26px;flex-wrap:wrap"><a class="btn" href="mypage.html#order/${encodeURIComponent(o.id)}">주문 상세 · 배송 조회</a><a class="btn line" href="shop.html">쇼핑 계속하기</a></div></div>`;
}
onUser(render);
done();
