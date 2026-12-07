import { boot, done, $, $$, esc, catalog, cart, won, qs, S, requireLogin, onUser, applyCoupon, store, genNo, nowISO, PAY_METHODS, confirmBox, saveProfile, mockHTML, D } from '../core.js';
import { policyTable } from '../widgets.js';

await boot({ nav: 'shop', crumbs: [['SHOP', 'shop.html'], ['장바구니', 'cart.html'], ['주문서 작성', '#']] });
const items = await catalog('shop', { includeHidden: true });
const find = (id) => items.find((x) => x.id === id);
const optInfo = (s, v) => s.options?.[0]?.values.find((x) => x.v === v);
const unit = (s, v) => s.price + Number(optInfo(s, v)?.add || 0);
const stock = (s, v) => (s.options?.[0] ? Number(optInfo(s, v)?.stock || 0) : Number(s.stock || 0));
const buy = qs('buy'); const keys = (qs('keys') || '').split(',').filter(Boolean);
const lines = () => (buy ? [(() => { const [id, opt, q] = buy.split('|'); return { key: `${id}|${opt}`, id, opt, qty: Math.max(1, Number(q) || 1) }; })()] : cart.items.filter((x) => keys.includes(x.key)))
  .map((it) => ({ ...it, s: find(it.id) })).filter((x) => x.s && x.s.status !== 'off' && stock(x.s, x.opt) >= x.qty);
let coupon = null;

function render() {
  if (!S.user) { $('#main').innerHTML = `<div class="err-page wrap"><h1>주문하려면 로그인이 필요해요</h1><p class="muted">장바구니는 로그인하면 계정에 합쳐져요.</p><button class="btn" data-login style="margin-top:20px">로그인 · 회원가입</button></div>`; return; }
  const L = lines();
  if (!L.length) { $('#main').innerHTML = `<div class="err-page wrap"><h1>주문할 상품이 없어요</h1><p class="muted">품절됐거나 장바구니에서 빠진 상품일 수 있어요.</p><a class="btn" href="cart.html" style="margin-top:20px">장바구니로</a></div>`; return; }
  const a = S.profile?.address || {};
  $('#main').innerHTML = `<header class="page-head" style="padding-bottom:12px"><div><div class="k">Checkout</div><h1>주문서 <b>작성</b></h1></div><span class="chip test">결제 테스트 모드 · 실제 결제 없음</span></header>
  <div class="wrap" style="padding-bottom:90px"><form id="cf" novalidate><div class="detail" style="padding-top:10px">
    <div class="main">
      <section><h2 class="h3">주문 상품 <small>${L.length}종</small></h2>${L.map(({ s, opt, qty }) => `<div style="display:grid;grid-template-columns:72px 1fr auto;gap:14px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)"><div class="ph" style="aspect-ratio:1">${mockHTML(s)}</div><div><b style="color:var(--navy)">${esc(s.name)}</b><div class="small muted">${opt ? `${esc(opt)} · ` : ''}${qty}개</div></div><b class="num">${won(unit(s, opt) * qty)}</b></div>`).join('')}</section>
      <section><h2 class="h3">주문자 <small>Orderer</small></h2><div class="frow"><div class="field"><label for="oName">이름 <em>*</em></label><input class="inp" id="oName" value="${esc(S.profile?.name || '')}" maxlength="20"><span class="ferr" id="eoName"></span></div><div class="field"><label for="oEmail">이메일 <em>*</em></label><input class="inp" id="oEmail" type="email" value="${esc(S.user.email || '')}"><span class="ferr" id="eoEmail"></span></div></div></section>
      <section><h2 class="h3">배송지 <small>Shipping</small></h2>
        <div class="frow"><div class="field"><label for="rName">받는 분 <em>*</em></label><input class="inp" id="rName" value="${esc(a.name || S.profile?.name || '')}" maxlength="20"><span class="ferr" id="erName"></span></div><div class="field"><label for="rPhone">연락처 <em>*</em></label><input class="inp" id="rPhone" inputmode="tel" placeholder="010-0000-0000" value="${esc(a.phone || '')}" maxlength="13"><span class="ferr" id="erPhone"></span></div></div>
        <div class="field"><label for="rZip">우편번호 <em>*</em></label><input class="inp" id="rZip" inputmode="numeric" maxlength="5" placeholder="5자리" style="max-width:180px" value="${esc(a.zip || '')}"><span class="hint">주소 검색 서비스 연동 전이라 직접 입력해 주세요.</span><span class="ferr" id="erZip"></span></div>
        <div class="field"><label for="rAddr1">주소 <em>*</em></label><input class="inp" id="rAddr1" placeholder="도로명 주소" value="${esc(a.addr1 || '')}"><span class="ferr" id="erAddr1"></span></div>
        <div class="field"><label for="rAddr2">상세 주소</label><input class="inp" id="rAddr2" placeholder="동 · 호수" value="${esc(a.addr2 || '')}"></div>
        <div class="field"><label for="rMemo">배송 메모</label><select class="inp" id="rMemo"><option value="">선택 안 함</option><option>문 앞에 놓아 주세요</option><option>경비실에 맡겨 주세요</option><option>배송 전 연락 주세요</option></select></div>
        <label class="check"><input type="checkbox" id="saveAddr" ${a.addr1 ? '' : 'checked'}> 기본 배송지로 저장</label></section>
      <section><h2 class="h3">쿠폰 <small>Coupon</small></h2><div style="display:flex;gap:8px;max-width:460px"><input class="inp" id="cpCode" placeholder="쿠폰 코드" style="text-transform:uppercase"><button type="button" class="btn line" id="cpApply">적용</button></div><p class="small" id="cpMsg" style="margin-top:8px"></p><p class="small muted">테스트 쿠폰: WELCOME10 · WAVE5000 · SHOPFREE(배송비 무료)</p></section>
      <section><h2 class="h3">결제 수단 <small>Payment</small></h2><p class="note warn" style="margin-bottom:14px">결제대행사(PG) 연동 전이에요. <b>선택만 저장되고 실제 결제는 진행되지 않아요.</b></p>
        <div class="radio-cards">${Object.entries(PAY_METHODS).map(([k, t]) => `<label><input type="radio" name="pay" value="${k}"> <span>${t}</span><span class="chip test" style="margin-left:auto">연동 전</span></label>`).join('')}</div></section>
      <section><h2 class="h3">교환 · 반품 규정 <small>Policy</small></h2>${policyTable('shop')}</section>
    </div>
    <aside><div class="side-box"><div class="kicker">Final check</div><div id="sum"></div>
      <div style="display:grid;gap:2px;margin-top:14px"><label class="check small"><input type="checkbox" id="ag1"><span>(필수) 주문 상품 · 배송 정보 · 교환 · 반품 규정을 확인했어요.</span></label><label class="check small"><input type="checkbox" id="ag2"><span>(필수) 결제 테스트 모드라 실제 결제 없이 <b>‘결제 대기’</b>로 접수된다는 점을 확인했어요.</span></label></div>
      <p class="ferr" id="eSubmit"></p><button class="btn block" id="submitOrder" style="margin-top:10px">주문 접수하기 (결제 없음)</button></div></aside>
  </div></form></div>`;
  const amounts = () => { const sub = L.reduce((s, { s: it, opt, qty }) => s + unit(it, opt) * qty, 0); let ship = sub >= D.SHIPPING.freeOver ? 0 : D.SHIPPING.fee; if (coupon?.freeShip) ship = 0; const disc = coupon?.off || 0; return { sub, ship, disc, total: Math.max(0, sub + ship - disc) }; };
  const side = () => { const m = amounts(); $('#sum').innerHTML = `<div class="row"><span class="muted">상품 금액</span><span class="num">${won(m.sub)}</span></div><div class="row"><span class="muted">배송비</span><span class="num">${m.ship ? won(m.ship) : '무료'}</span></div>${m.disc ? `<div class="row"><span class="muted">쿠폰 할인</span><span class="num" style="color:var(--bad)">−${won(m.disc)}</span></div>` : ''}<div class="total"><span class="muted">최종 결제 예정</span><b class="num">${won(m.total)}</b></div><p class="small muted">테스트 모드 · 실제 청구 없음</p>`; };
  side();
  $('#rPhone').addEventListener('input', (e) => { const d = e.target.value.replace(/\D/g, '').slice(0, 11); e.target.value = d.length > 7 ? `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}` : d.length > 3 ? `${d.slice(0, 3)}-${d.slice(3)}` : d; });
  $('#cpApply').onclick = async () => { const r = await applyCoupon($('#cpCode').value, amounts().sub, 'order'); $('#cpMsg').textContent = r.ok ? `✓ ${r.msg}${r.off ? ` · −${won(r.off)}` : ''}` : r.msg; $('#cpMsg').style.color = r.ok ? 'var(--ok)' : 'var(--bad)'; coupon = r.ok ? r : null; side(); };
  $('#cf').onsubmit = async (e) => {
    e.preventDefault(); let ok = true;
    const v = (id) => $(id).value.trim(); const set = (id, m) => { $(id).textContent = m; if (m) ok = false; };
    set('#eoName', v('#oName').length < 2 ? '이름을 2자 이상 입력해 주세요.' : ''); set('#eoEmail', /^\S+@\S+\.\S+$/.test(v('#oEmail')) ? '' : '이메일 형식이 올바르지 않아요.');
    set('#erName', v('#rName').length < 2 ? '받는 분 이름을 입력해 주세요.' : ''); set('#erPhone', /^01[016789]-?\d{3,4}-?\d{4}$/.test(v('#rPhone')) ? '' : '연락처를 010-0000-0000 형식으로 입력해 주세요.');
    set('#erZip', /^\d{5}$/.test(v('#rZip')) ? '' : '우편번호 5자리를 입력해 주세요.'); set('#erAddr1', v('#rAddr1').length < 5 ? '주소를 입력해 주세요.' : '');
    const pay = $('input[name=pay]:checked')?.value;
    if (!ok) { $('#eSubmit').textContent = '입력 내용을 확인해 주세요.'; $('.ferr:not(:empty)')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    if (!pay) { $('#eSubmit').textContent = '결제 수단을 골라 주세요.'; return; }
    if (!$('#ag1').checked || !$('#ag2').checked) { $('#eSubmit').textContent = '필수 항목에 동의해 주세요.'; return; }
    $('#eSubmit').textContent = '';
    if (!(await confirmBox('주문을 접수할까요?', '실제 결제는 진행되지 않아요. 주문이 <b>‘결제 대기 · 테스트 모드’</b>로 저장되고 마이페이지에서 배송 상태를 확인할 수 있어요.', '주문 접수'))) return;
    const m = amounts(); const shipTo = { name: v('#rName'), phone: v('#rPhone'), zip: v('#rZip'), addr1: v('#rAddr1'), addr2: v('#rAddr2'), memo: $('#rMemo').value };
    const doc = { no: genNo('O'), uid: S.user.uid, orderer: { name: v('#oName'), email: v('#oEmail') }, items: L.map(({ s, opt, qty }) => ({ id: s.id, name: s.name, opt, qty, unit: unit(s, opt) })), amounts: m, coupon: coupon ? { code: coupon.code, off: coupon.off, freeShip: !!coupon.freeShip } : null, shipTo, payMethod: pay, status: 'pending_payment', paymentStatus: 'test_pending', tracking: '', history: [{ at: nowISO(), by: 'customer', action: '주문 접수 (결제 대기 · 테스트 모드)' }] };
    try {
      $('#submitOrder').disabled = true;
      const id = await store.add('orders', doc);
      if ($('#saveAddr').checked) await saveProfile({ address: shipTo });
      if (!buy) await cart.removeMany(L.map((x) => x.key));
      location.href = `order-done.html?id=${encodeURIComponent(id)}`;
    } catch (err) { console.error(err); $('#eSubmit').textContent = '주문을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.'; $('#submitOrder').disabled = false; }
  };
}
onUser(render);
done();
