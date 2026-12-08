import { boot, done, $, $$, esc, img, findIn, qs, notFound, won, availability, stayAvailability, S, requireLogin, onUser, applyCoupon, store, genNo, nowISO, PAY_METHODS, confirmBox, toast, catalog, D } from '../core.js';
import { calendar, counter, policyTable } from '../widgets.js';

await boot({ nav: 'book', crumbs: [['체험 · 패스', 'booking.html'], ['예약하기', '#']] });
const kind = qs('kind') === 'room' ? 'room' : 'product';
let item, stay, room;
if (kind === 'room') { stay = await findIn('stays', qs('stay')); room = stay?.rooms.find((r) => r.id === qs('room')); item = room && { id: `${stay.id}:${room.id}`, name: `${stay.name} · ${room.name}`, img: room.img, alt: room.alt, type: 'stay', unit: 'room', price: room.price, partner: stay.partner, policy: stay.policy, maxPax: room.max, base: room.base, extra: room.extra, demo: true, back: `room.html?stay=${stay.id}&room=${room.id}` }; }
else { const p = await findIn('products', qs('id')); item = p && p.status !== 'off' && { ...p, back: `product.html?id=${p.id}` }; if (p?.unit === 'room') { stay = await findIn('stays', p.stay); room = stay?.rooms.find((r) => r.id === p.room); item.base = room?.base || 2; item.extra = room?.extra || 0; } }
if (!item) { notFound($('#main'), '예약할 상품'); done(); }
else {
  const st = { date: qs('date') || '', nights: Math.min(3, Math.max(1, Number(qs('nights')) || 1)), adults: Math.max(1, Number(qs('adults')) || (item.unit === 'room' ? 2 : item.minPax || 1)), children: Math.max(0, Number(qs('children')) || 0), coupon: null, pay: '', step: 1 };
  const isRoomKind = kind === 'room';
  const STEPS = ['상품 선택', '이용 날짜', '이용 인원', '예약 가능 확인', '예약자 정보', '쿠폰 · 할인', '최종 금액', '결제 수단', '결제', '예약 완료'];
  const amounts = () => {
    let base, extra = 0;
    if (item.unit === 'room') { const n = isRoomKind ? st.nights : 1; base = item.price * n; extra = Math.max(0, st.adults + st.children - (item.base || 2)) * (item.extra || 0) * n; }
    else { base = item.price * st.adults + (item.childRate ? Math.round(item.price * item.childRate / 100) * 100 : 0) * st.children; }
    const sub = base + extra; const disc = st.coupon?.off || 0;
    return { base, extra, sub, disc, total: Math.max(0, sub - disc) };
  };
  const avail = () => { if (!st.date) return { ok: false, label: '날짜를 골라 주세요' }; if (isRoomKind) return stayAvailability(room, stay.id, st.date, st.nights); return availability(item, st.date); };
  const maxPax = item.unit === 'room' ? item.maxPax : item.maxPax || 10;

  $('#main').innerHTML = `
  <header class="page-head" style="padding-bottom:10px"><div><div class="k">Reservation</div><h1>예약 <b>진행하기</b></h1></div><span class="chip test">결제 테스트 모드 · 실제 결제 없음</span></header>
  <div class="wrap" style="padding-bottom:90px"><div class="detail" style="padding-top:10px">
    <div class="main">
      <ol class="steps" id="steps">${STEPS.map((t, i) => `<li data-s="${i + 1}"><b>${String(i + 1).padStart(2, '0')}</b>${t}</li>`).join('')}</ol>
      <form id="rf" novalidate>
        <div class="panel-step" data-p="1"><h2 class="h3">STEP 1 · 상품 확인</h2>
          <div class="card hcard">${img(item.img, item.alt)}<div class="cb"><span class="chip demo" style="align-self:flex-start">가상 상품 · 테스트 가격</span><h3 style="font-size:19px">${esc(item.name)}</h3><p class="d">${esc(item.summary || room?.desc || '')}</p><div class="meta">${esc(D.PRODUCT_TYPES[item.type] || '숙박')} · ${item.unit === 'room' ? '1실 기준' : '1인 기준'} ${won(item.price)}</div><a class="link small" href="${item.back}" style="margin-top:8px;align-self:flex-start">상품 상세로 돌아가 다른 상품 고르기</a></div></div></div>
        <div class="panel-step" data-p="2"><h2 class="h3">STEP 2 · ${isRoomKind ? '체크인 날짜 · 숙박' : '이용 날짜'}</h2><div style="max-width:420px"><div id="cal"></div>
          ${isRoomKind ? `<div class="field" style="margin-top:14px"><label for="nights">숙박</label><select class="inp" id="nights">${[1, 2, 3].map((n) => `<option value="${n}" ${n === st.nights ? 'selected' : ''}>${n}박</option>`).join('')}</select></div>` : ''}
          <p class="ferr" id="e2"></p></div></div>
        <div class="panel-step" data-p="3"><h2 class="h3">STEP 3 · 이용 인원</h2><div style="max-width:420px"><div id="cA"></div><div id="cC"></div>
          <p class="small muted" style="margin-top:10px">${item.unit === 'room' ? `기준 ${item.base}인 · 최대 ${item.maxPax}인${item.extra ? ` · 기준 초과 1인당 1박 ${won(item.extra)}` : ''}` : `최소 ${item.minPax || 1}명 · 최대 ${item.maxPax}명${item.childRate ? ` · 어린이(만 13세 미만) 성인가의 ${Math.round(item.childRate * 100)}%` : ' · 어린이 동반 불가 상품'}`}</p><p class="ferr" id="e3"></p></div></div>
        <div class="panel-step" data-p="4"><h2 class="h3">STEP 4 · 예약 가능 여부 확인</h2><div id="avBox"></div></div>
        <div class="panel-step" data-p="5"><h2 class="h3">STEP 5 · 예약자 정보</h2><div id="loginNeed"></div>
          <div class="frow"><div class="field"><label for="gName">예약자 이름 <em>*</em></label><input class="inp" id="gName" autocomplete="name" maxlength="20"><span class="ferr" id="eName"></span></div>
          <div class="field"><label for="gPhone">휴대폰 번호 <em>*</em></label><input class="inp" id="gPhone" inputmode="tel" autocomplete="tel" placeholder="010-0000-0000" maxlength="13"><span class="ferr" id="ePhone"></span></div></div>
          <div class="field"><label for="gEmail">이메일 <em>*</em></label><input class="inp" id="gEmail" type="email" autocomplete="email"><span class="ferr" id="eEmail"></span></div>
          <div class="field"><label for="gReq">요청사항 (선택)</label><textarea class="inp" id="gReq" maxlength="300" placeholder="알레르기, 도착 예정 시각 등"></textarea></div></div>
        <div class="panel-step" data-p="6"><h2 class="h3">STEP 6 · 쿠폰 · 할인</h2>
          <div style="display:flex;gap:8px;max-width:460px"><input class="inp" id="cpCode" placeholder="쿠폰 코드" style="text-transform:uppercase"><button type="button" class="btn line" id="cpApply">적용</button></div><p class="small" id="cpMsg" style="margin-top:8px"></p>
          <div class="note" style="margin-top:16px">테스트 쿠폰: <b>WELCOME10</b> (2만 원 이상 10%, 최대 1만 원) · <b>WAVE5000</b> (5만 원 이상 5,000원)</div></div>
        <div class="panel-step" data-p="7"><h2 class="h3">STEP 7 · 최종 결제 금액 확인</h2><div id="sumBox"></div></div>
        <div class="panel-step" data-p="8"><h2 class="h3">STEP 8 · 결제 수단 선택</h2>
          <p class="note warn" style="margin-bottom:16px">결제대행사(PG) 연동 전이라 <b>선택만 저장되고 실제 결제는 진행되지 않아요.</b></p>
          <div class="radio-cards">${Object.entries(PAY_METHODS).map(([k, t]) => `<label><input type="radio" name="pay" value="${k}"> <span>${t}</span><span class="chip test" style="margin-left:auto">연동 전</span></label>`).join('')}</div>
          <div style="margin-top:22px;display:grid;gap:4px">
            <label class="check"><input type="checkbox" id="ag1"><span>(필수) 상품 이용 조건과 <a class="link" href="#" id="showPol">취소 · 환불 규정</a>을 확인했어요.</span></label>
            <label class="check"><input type="checkbox" id="ag2"><span>(필수) 예약 처리를 위해 제휴사에 이름 · 연락처 · 이용일을 제공하는 데 동의해요.</span></label>
            <label class="check"><input type="checkbox" id="ag3"><span>(필수) 지금은 <b>결제 테스트 모드</b>라 실제 결제가 되지 않고, 예약이 ‘결제 대기’로 접수된다는 점을 확인했어요.</span></label>
          </div><p class="ferr" id="e8"></p></div>
        <div class="panel-step" data-p="9"><h2 class="h3">STEP 9 · 결제 (테스트 모드)</h2>
          <div class="panel" style="text-align:center;padding:40px 24px"><div class="kicker">Payment test mode</div><h3 style="font-size:22px;margin:10px 0">실제 결제는 진행되지 않아요</h3>
            <p class="muted">아래 버튼을 누르면 예약이 <b>‘결제 대기 · 테스트 모드’</b> 상태로 접수돼요.<br>카드 · 계좌 정보는 받지 않고, 청구되는 금액도 없어요.</p>
            <div class="num" style="font-family:var(--en);font-size:34px;color:var(--navy);margin:16px 0" id="payAmt"></div>
            <button type="button" class="btn" id="submitBk">예약 접수하기 (결제 없음)</button><p class="ferr" id="e9" style="margin-top:10px"></p></div></div>
      </form>
      <div class="step-actions"><button type="button" class="btn ghost" id="prev">이전</button><button type="button" class="btn" id="next">다음</button></div>
    </div>
    <aside><div class="side-box"><div class="kicker">Summary</div><h3 style="margin:6px 0 12px">${esc(item.name)}</h3><div id="side"></div></div></aside>
  </div></div>`;

  let cA, cC;
  calendar($('#cal'), { selected: st.date, status: (ds) => (isRoomKind ? stayAvailability(room, stay.id, ds, 1) : availability(item, ds)), onPick: (d) => { st.date = d; $('#e2').textContent = ''; side(); } });
  $('#nights')?.addEventListener('change', (e) => { st.nights = Number(e.target.value); side(); });
  cA = counter($('#cA'), { label: '성인', value: st.adults, min: 1, max: maxPax - st.children, onChange: (v) => { st.adults = v; cC?.setMax(maxPax - v); side(); } });
  if (item.childRate || item.unit === 'room') cC = counter($('#cC'), { label: '어린이', sub: '만 13세 미만', value: st.children, min: 0, max: maxPax - st.adults, onChange: (v) => { st.children = v; cA.setMax(maxPax - v); side(); } });
  else st.children = 0;

  function side() {
    const a = amounts();
    $('#side').innerHTML = `<div class="row"><span class="muted">${isRoomKind ? '체크인' : '이용일'}</span><b>${st.date || '-'}${isRoomKind ? ` · ${st.nights}박` : ''}</b></div>
      <div class="row"><span class="muted">인원</span><b>성인 ${st.adults}${st.children ? ` · 어린이 ${st.children}` : ''}</b></div>
      <div class="row"><span class="muted">상품 금액</span><span class="num">${won(a.base)}</span></div>${a.extra ? `<div class="row"><span class="muted">인원 추가</span><span class="num">${won(a.extra)}</span></div>` : ''}
      ${a.disc ? `<div class="row"><span class="muted">쿠폰 할인</span><span class="num" style="color:var(--bad)">−${won(a.disc)}</span></div>` : ''}
      <div class="total"><span class="muted">결제 예정 금액</span><b class="num">${won(a.total)}</b></div><p class="small muted">테스트 모드 · 실제 청구 없음</p>`;
  }
  function validate(step) {
    if (step === 2 && !st.date) { $('#e2').textContent = '날짜를 골라 주세요.'; return false; }
    if (step === 3) { const pax = st.adults + st.children; if (item.unit !== 'room' && pax < (item.minPax || 1)) { $('#e3').textContent = `최소 ${item.minPax}명부터 예약할 수 있어요.`; return false; } if (pax > maxPax) { $('#e3').textContent = `최대 ${maxPax}명까지 예약할 수 있어요.`; return false; } $('#e3').textContent = ''; }
    if (step === 4) { const a = avail(); if (!a.ok || (item.unit !== 'room' && st.adults + st.children > a.left)) { toast('예약할 수 없는 조건이에요. 날짜나 인원을 바꿔 주세요.'); return false; } if (!requireLogin('예약하려면 로그인이 필요해요. 예약 내역은 마이페이지에서 확인할 수 있어요.')) return false; }
    if (step === 5) {
      let ok = true; const set = (id, m) => { $(id).textContent = m; if (m) ok = false; };
      const name = $('#gName').value.trim(), phone = $('#gPhone').value.trim(), email = $('#gEmail').value.trim();
      set('#eName', name.length < 2 ? '이름을 2자 이상 입력해 주세요.' : '');
      set('#ePhone', /^01[016789]-?\d{3,4}-?\d{4}$/.test(phone) ? '' : '휴대폰 번호를 010-0000-0000 형식으로 입력해 주세요.');
      set('#eEmail', /^\S+@\S+\.\S+$/.test(email) ? '' : '이메일 형식이 올바르지 않아요.');
      ['#gName', '#gPhone', '#gEmail'].forEach((i, k) => $(i).classList.toggle('err', !!$(['#eName', '#ePhone', '#eEmail'][k]).textContent));
      if (!S.user) { requireLogin('예약하려면 로그인이 필요해요.'); return false; }
      return ok;
    }
    if (step === 8) { st.pay = $('input[name=pay]:checked')?.value || ''; if (!st.pay) { $('#e8').textContent = '결제 수단을 골라 주세요.'; return false; } if (!['#ag1', '#ag2', '#ag3'].every((i) => $(i).checked)) { $('#e8').textContent = '필수 항목에 모두 동의해 주세요.'; return false; } $('#e8').textContent = ''; }
    return true;
  }
  function go(n) {
    st.step = Math.max(1, Math.min(9, n));
    $$('.panel-step').forEach((p) => p.classList.toggle('on', Number(p.dataset.p) === st.step));
    $$('#steps li').forEach((l) => { const s = Number(l.dataset.s); l.className = s < st.step ? 'done' : s === st.step ? 'cur' : ''; });
    $('#steps li.cur')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    $('#prev').style.visibility = st.step === 1 ? 'hidden' : 'visible'; $('#next').style.display = st.step === 9 ? 'none' : '';
    $('#next').textContent = st.step === 8 ? '결제 단계로' : '다음';
    if (st.step === 4) { const a = avail(); const pax = st.adults + st.children; const ok = a.ok && (item.unit === 'room' || pax <= a.left);
      $('#avBox').innerHTML = `<div class="panel" style="display:flex;gap:16px;align-items:center"><div style="font-size:34px;color:${ok ? 'var(--ok)' : 'var(--bad)'}">${ok ? '✓' : '×'}</div><div><b style="font-size:17px">${ok ? '예약할 수 있어요' : '예약할 수 없어요'}</b><div class="muted small">${esc(st.date)}${isRoomKind ? ` · ${st.nights}박` : ''} · ${pax}명 · ${esc(a.label || '')} ${ok ? '' : '— 이전 단계에서 날짜나 인원을 바꿔 주세요.'}</div><div class="small muted">잔여 수량은 테스트 데이터예요. 실제 운영 시 제휴사 재고와 연동돼요.</div></div></div>`; }
    if (st.step === 5) { $('#loginNeed').innerHTML = S.user ? '' : `<div class="note info" style="margin-bottom:16px">예약하려면 로그인이 필요해요. <button type="button" class="link" data-login style="background:none;border:none;border-bottom:1px solid var(--gold)">로그인하기</button></div>`; if (S.user) { $('#gName').value ||= S.profile?.name || ''; $('#gEmail').value ||= S.user.email || ''; } }
    if (st.step === 7) { const a = amounts(); $('#sumBox').innerHTML = `<table class="info-tbl"><tr><th>상품</th><td>${esc(item.name)}</td></tr><tr><th>${isRoomKind ? '체크인' : '이용일'}</th><td>${esc(st.date)}${isRoomKind ? ` · ${st.nights}박` : ''}</td></tr><tr><th>인원</th><td>성인 ${st.adults}${st.children ? ` · 어린이 ${st.children}` : ''}</td></tr><tr><th>예약자</th><td>${esc($('#gName').value)} · ${esc($('#gPhone').value)}</td></tr><tr><th>상품 금액</th><td class="num">${won(a.base)}</td></tr>${a.extra ? `<tr><th>인원 추가</th><td class="num">${won(a.extra)}</td></tr>` : ''}<tr><th>쿠폰 할인</th><td class="num">${a.disc ? `−${won(a.disc)} (${esc(st.coupon.code)})` : '없음'}</td></tr><tr><th>최종 금액</th><td><b class="num" style="font-size:20px;color:var(--navy)">${won(a.total)}</b></td></tr></table>`; }
    if (st.step === 9) $('#payAmt').textContent = won(amounts().total);
    side(); scrollTo({ top: 0, behavior: 'smooth' });
  }
  $('#next').onclick = () => { if (validate(st.step)) go(st.step + 1); };
  $('#prev').onclick = () => go(st.step - 1);
  $('#cpApply').onclick = async () => { const r = await applyCoupon($('#cpCode').value, amounts().sub, 'booking'); $('#cpMsg').textContent = r.ok ? `✓ ${r.msg} · −${won(r.off)}` : r.msg; $('#cpMsg').style.color = r.ok ? 'var(--ok)' : 'var(--bad)'; st.coupon = r.ok ? r : null; side(); };
  $('#showPol').onclick = (e) => { e.preventDefault(); import('../core.js').then(({ modal }) => modal(`<h3>취소 · 환불 규정</h3>${policyTable(item.policy)}`, { wide: true })); };
  $('#gPhone').addEventListener('input', (e) => { const d = e.target.value.replace(/\D/g, '').slice(0, 11); e.target.value = d.length > 7 ? `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}` : d.length > 3 ? `${d.slice(0, 3)}-${d.slice(3)}` : d; });
  $('#submitBk').onclick = async () => {
    const a = avail(); if (!a.ok) { $('#e9').textContent = '그사이 예약이 마감됐어요. 날짜를 다시 골라 주세요.'; return; }
    if (!(await confirmBox('예약을 접수할까요?', '실제 결제는 진행되지 않아요. 예약이 <b>‘결제 대기 · 테스트 모드’</b> 상태로 저장되고, 마이페이지에서 확인할 수 있어요.', '예약 접수'))) return;
    const am = amounts(); const no = genNo('B');
    const doc = { no, uid: S.user.uid, kind, itemId: item.id, itemName: item.name, type: item.type, partnerId: item.partner || '', img: item.img || '', date: st.date, nights: isRoomKind ? st.nights : null, adults: st.adults, children: st.children,
      guest: { name: $('#gName').value.trim(), phone: $('#gPhone').value.trim(), email: $('#gEmail').value.trim() }, requestNote: $('#gReq').value.trim(), coupon: st.coupon ? { code: st.coupon.code, off: st.coupon.off } : null,
      amounts: am, payMethod: st.pay, status: 'pending_payment', paymentStatus: 'test_pending', policy: item.policy, history: [{ at: nowISO(), by: 'customer', action: '예약 접수 (결제 대기 · 테스트 모드)' }] };
    try { $('#submitBk').disabled = true; const id = await store.add('bookings', doc); location.href = `reserve-done.html?id=${encodeURIComponent(id)}`; }
    catch (e) { console.error(e); $('#e9').textContent = '예약을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.'; $('#submitBk').disabled = false; }
  };
  onUser(() => { if (st.step === 5) go(5); });
  go(qs('date') ? (qs('adults') || isRoomKind ? 4 : 3) : 1);
  done();
}
