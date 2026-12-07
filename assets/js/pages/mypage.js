import { boot, done, $, $$, esc, img, S, store, onUser, won, fmtDate, fmtDT, stBadge, BK_STATUS, PAY_STATUS, ORDER_STATUS, REQ_LABEL, PAY_METHODS, byNewest, catalog, wish, cart, toast, confirmBox, modal, closeModal, saveProfile, logout, authMsg, mockHTML, nowISO, parseYmd, today0, addDays, D } from '../core.js';

await boot({ nav: 'my', crumbs: [['마이페이지', 'mypage.html']] });
const MENU = [['MY', [['dashboard', '대시보드'], ['profile', '회원정보']]], ['예약', [['bookings', '예약 내역'], ['refunds', '취소 · 환불 내역']]], ['쇼핑', [['orders', '주문 · 배송 조회']]], ['활동', [['wishlist', '찜 목록'], ['recent', '최근 본 상품'], ['reviews', '리뷰 관리'], ['inquiry', '1:1 문의']]]];
const D_ = { bookings: [], orders: [], reviews: [], inquiries: [], qna: [] };
let cats = null;

async function load() {
  const uid = S.user.uid;
  const get = async (c) => { try { return (await store.where(c, 'uid', uid)).sort(byNewest); } catch (e) { console.warn(c, e); return []; } };
  [D_.bookings, D_.orders, D_.reviews, D_.inquiries, D_.qna] = await Promise.all(['bookings', 'orders', 'reviews', 'inquiries', 'qna'].map(get));
  if (!cats) { const [products, shop, spots, courses, stays, articles] = await Promise.all(['products', 'shop', 'spots', 'courses', 'stays', 'articles'].map((t) => catalog(t, { includeHidden: true }))); cats = { products, shop, spots, courses, stays, articles }; }
}
function resolve(type, id) {
  const c = cats;
  if (type === 'product') { const p = c.products.find((x) => x.id === id); return p && { title: p.name, sub: D.PRODUCT_TYPES[p.type], url: `product.html?id=${id}`, img: p.img, price: p.price }; }
  if (type === 'shop') { const s = c.shop.find((x) => x.id === id); return s && { title: s.name, sub: D.SHOP_CATS[s.cat], url: `item.html?id=${id}`, mock: s, price: s.price, shop: s }; }
  if (type === 'spot') { const s = c.spots.find((x) => x.id === id); return s && { title: s.name, sub: D.SPOT_CATS[s.cat], url: `spot.html?id=${id}`, img: s.img }; }
  if (type === 'course') { const s = c.courses.find((x) => x.id === id); return s && { title: s.name, sub: '여행 코스', url: `course.html?id=${id}`, img: s.img }; }
  if (type === 'stay') { const s = c.stays.find((x) => x.id === id); return s && { title: s.name, sub: '숙소', url: `stay.html?id=${id}`, img: s.img }; }
  if (type === 'room') { const [a, b] = id.split(':'); const s = c.stays.find((x) => x.id === a); const r = s?.rooms.find((x) => x.id === b); return r && { title: `${s.name} · ${r.name}`, sub: '객실', url: `room.html?stay=${a}&room=${b}`, img: r.img, price: r.price }; }
  if (type === 'article') { const s = c.articles.find((x) => x.id === id); return s && { title: s.title, sub: '매거진', url: `article.html?id=${id}`, img: s.img }; }
  if (type === 'destination') return { title: '강릉 여행 가이드', sub: '여행지', url: `destination.html?id=${id}`, img: 'images/gyeongpo-pine.jpg' };
  return null;
}
const miniCard = (r, extra = '') => `<div class="card" style="flex-direction:row;align-items:center;gap:14px;padding:12px">${r.mock ? `<div class="ph" style="width:80px;aspect-ratio:1;flex:none">${mockHTML(r.mock)}</div>` : `<div style="width:80px;aspect-ratio:1;flex:none">${img(r.img, r.title, { name: r.title }).replace('class="ph', 'style="height:100%" class="ph')}</div>`}<div style="flex:1;min-width:0"><div class="small muted">${esc(r.sub)}</div><a href="${r.url}" style="font-weight:600;color:var(--navy)">${esc(r.title)}</a>${r.price ? `<div class="num small">${won(r.price)}</div>` : ''}</div>${extra}</div>`;
const reqBadge = (x) => (x.request && x.request.status === 'requested' ? `<span class="st requested">${REQ_LABEL[x.request.type]} 중</span>` : '');

function shell(route) {
  const key = route.split('/')[0];
  const active = { booking: 'bookings', order: 'orders' }[key] || key;
  $('#main').innerHTML = `<div class="wrap"><div class="lay">
    <nav class="lnb" aria-label="마이페이지 메뉴"><div class="who"><b>${esc(S.profile?.name || '회원')}님</b><small>${esc(S.user.email || '')}</small></div>
      ${MENU.map(([h, items]) => `<h6>${h}</h6>${items.map(([k, t]) => `<a href="#${k}" class="${k === active ? 'on' : ''}">${t}${k === 'bookings' ? `<span class="num small muted">${D_.bookings.length}</span>` : k === 'orders' ? `<span class="num small muted">${D_.orders.length}</span>` : k === 'wishlist' ? `<span class="num small muted">${S.P.wish.length}</span>` : ''}</a>`).join('')}`).join('')}
      <h6>계정</h6><a href="#" data-logout>로그아웃</a></nav>
    <section id="pane" aria-live="polite"></section></div></div>`;
}
const P = () => $('#pane');
const head = (k, t, sub = '') => `<div class="panel-hd" style="margin-bottom:22px"><div><div class="kicker">${k}</div><h2 style="font-size:26px;font-weight:600;color:var(--navy)">${t}</h2>${sub ? `<p class="small muted">${sub}</p>` : ''}</div></div>`;
const modeNote = () => (store.mode === 'local' ? '<p class="note warn" style="margin-bottom:20px">지금은 클라우드 데이터베이스 연결 전이라 예약 · 주문이 <b>이 브라우저에만</b> 저장돼요. (관리자가 Firestore를 켜면 계정에 저장돼요)</p>' : '');

const VIEWS = {
  dashboard() {
    const upcoming = D_.bookings.filter((b) => !['cancelled', 'refunded'].includes(b.status) && parseYmd(b.date) >= today0()).sort((a, b) => a.date.localeCompare(b.date));
    const activeOrders = D_.orders.filter((o) => !['delivered', 'cancelled', 'returned'].includes(o.status));
    P().innerHTML = `${head('My dashboard', `안녕하세요, ${esc(S.profile?.name || '회원')}님`, '예약 · 주문 · 찜을 한곳에서 확인하세요.')}${modeNote()}
      <div class="kpis"><div><small>다가오는 예약</small><b class="num">${upcoming.length}</b></div><div><small>진행 중인 주문</small><b class="num">${activeOrders.length}</b></div><div><small>찜한 상품</small><b class="num">${S.P.wish.length}</b></div><div><small>장바구니</small><b class="num">${cart.count()}</b></div></div>
      <div class="panel"><div class="panel-hd"><h3>예약 현황</h3><a class="link small" href="#bookings">전체 보기</a></div>${upcoming.length ? upcoming.slice(0, 3).map(bkRow).join('') : '<p class="muted small">다가오는 예약이 없어요. <a class="link" href="booking.html">여행 상품 보기</a></p>'}</div>
      <div class="panel"><div class="panel-hd"><h3>주문 현황</h3><a class="link small" href="#orders">전체 보기</a></div>${D_.orders.length ? D_.orders.slice(0, 3).map(odRow).join('') : '<p class="muted small">주문 내역이 없어요. <a class="link" href="shop.html">로컬 숍 보기</a></p>'}</div>
      <div class="grid g2"><div class="panel" style="margin:0"><div class="panel-hd"><h3>찜한 상품</h3><a class="link small" href="#wishlist">전체</a></div>${S.P.wish.slice(0, 3).map((w) => resolve(w.type, w.id)).filter(Boolean).map((r) => `<a class="row" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)" href="${r.url}"><span>${esc(r.title)}</span><span class="small muted">${esc(r.sub)}</span></a>`).join('') || '<p class="muted small">찜한 상품이 없어요.</p>'}</div>
        <div class="panel" style="margin:0"><div class="panel-hd"><h3>최근 본 상품</h3><a class="link small" href="#recent">전체</a></div>${S.P.recent.slice(0, 3).map((w) => resolve(w.type, w.id)).filter(Boolean).map((r) => `<a class="row" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)" href="${r.url}"><span>${esc(r.title)}</span><span class="small muted">${esc(r.sub)}</span></a>`).join('') || '<p class="muted small">최근 본 상품이 없어요.</p>'}</div></div>
      ${D_.bookings[0] ? `<div class="panel" style="margin-top:24px"><div class="panel-hd"><h3>최근 예약 상품</h3></div>${miniCard(resolve(D_.bookings[0].kind === 'room' ? 'room' : 'product', D_.bookings[0].itemId) || { title: D_.bookings[0].itemName, sub: '', url: '#bookings' })}</div>` : ''}`;
  },
  profile() {
    const pr = S.profile || {}; const a = pr.address || {}; const pw = (S.user.providerData || []).some((p) => p.providerId === 'password');
    P().innerHTML = `${head('Profile', '회원정보')}
      <form class="panel" id="pf" novalidate><div class="frow"><div class="field"><label for="pName">이름</label><input class="inp" id="pName" value="${esc(pr.name || '')}" maxlength="20"></div><div class="field"><label>이메일</label><input class="inp" value="${esc(S.user.email || '')}" disabled></div></div>
        <div class="field"><span class="lb">로그인 방식</span><span>${pw ? '이메일 · 비밀번호' : 'Google 계정'}</span></div>
        <label class="check"><input type="checkbox" id="pMk" ${pr.marketing ? 'checked' : ''}> (선택) 이벤트 · 뉴스레터 안내를 받을게요</label>
        <h4 style="margin:20px 0 10px;font-size:15px">기본 배송지</h4><div class="frow"><div class="field"><label for="aName">받는 분</label><input class="inp" id="aName" value="${esc(a.name || '')}"></div><div class="field"><label for="aPhone">연락처</label><input class="inp" id="aPhone" value="${esc(a.phone || '')}" placeholder="010-0000-0000"></div></div>
        <div class="frow"><div class="field"><label for="aZip">우편번호</label><input class="inp" id="aZip" value="${esc(a.zip || '')}" maxlength="5"></div><div class="field"><label for="aAddr1">주소</label><input class="inp" id="aAddr1" value="${esc(a.addr1 || '')}"></div></div>
        <div class="field"><label for="aAddr2">상세 주소</label><input class="inp" id="aAddr2" value="${esc(a.addr2 || '')}"></div>
        <p class="ferr" id="pErr"></p><button class="btn">저장하기</button></form>
      <div class="panel"><h3 class="h3" style="font-size:17px">보안</h3>${pw ? '<button class="btn line sm" id="pwReset">비밀번호 재설정 메일 받기</button>' : '<p class="small muted">Google 계정으로 로그인해서 비밀번호는 Google에서 관리해요.</p>'}<button class="btn ghost sm" data-logout style="margin-left:6px">로그아웃</button></div>
      <div class="panel" id="withdraw"><h3 class="h3" style="font-size:17px">회원 탈퇴</h3><p class="small muted" style="margin-bottom:12px">탈퇴하면 로그인 정보와 찜 · 장바구니 · 회원정보가 삭제돼요. 예약 · 주문 기록은 분쟁 처리와 관련 법령에 따른 보관을 위해 남을 수 있어요.</p><button class="btn danger sm" id="wd">회원 탈퇴</button></div>`;
    $('#pf').onsubmit = async (e) => { e.preventDefault(); const name = $('#pName').value.trim(); if (name.length < 2) { $('#pErr').textContent = '이름을 2자 이상 입력해 주세요.'; return; }
      const address = { name: $('#aName').value.trim(), phone: $('#aPhone').value.trim(), zip: $('#aZip').value.trim(), addr1: $('#aAddr1').value.trim(), addr2: $('#aAddr2').value.trim() };
      try { await saveProfile({ name, marketing: $('#pMk').checked, address }); toast('회원정보를 저장했어요.'); route(); } catch { $('#pErr').textContent = '저장하지 못했어요.'; } };
    $('#pwReset')?.addEventListener('click', async () => { try { await S.fb.A.sendPasswordResetEmail(S.fb.auth, S.user.email); toast('재설정 메일을 보냈어요.'); } catch (e) { toast(authMsg(e)); } });
    $('#wd').onclick = async () => {
      if (!(await confirmBox('정말 탈퇴할까요?', '탈퇴하면 되돌릴 수 없어요. 찜 · 장바구니 · 회원정보가 삭제돼요.', '탈퇴하기', true))) return;
      try {
        if (store.mode === 'cloud') { const { F, db } = S.fb; for (const k of ['cart', 'wish', 'recent']) { try { await F.deleteDoc(F.doc(db, 'users', S.user.uid, 'private', k)); } catch {} } try { await F.deleteDoc(F.doc(db, 'users', S.user.uid)); } catch {} }
        await S.fb.A.deleteUser(S.user); toast('탈퇴가 완료됐어요. 그동안 이용해 주셔서 고마워요.'); setTimeout(() => (location.href = 'index.html'), 900);
      } catch (e) { modal(`<h3>탈퇴하지 못했어요</h3><p class="muted">${esc(authMsg(e))}</p><div class="acts"><button class="btn sm" data-logout>로그아웃 후 다시 로그인</button></div>`); }
    };
  },
  bookings() {
    P().innerHTML = `${head('My booking', '예약 내역', '예약 상태 · 결제 상태를 확인하고 취소 · 변경을 요청할 수 있어요.')}${modeNote()}${D_.bookings.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>예약 번호</th><th>상품</th><th>이용일</th><th class="r">금액</th><th>상태</th><th></th></tr></thead><tbody>${D_.bookings.map((b) => `<tr><td class="num">${esc(b.no)}</td><td>${esc(b.itemName)}</td><td>${fmtDate(b.date, false)}</td><td class="r num">${won(b.amounts.total)}</td><td>${stBadge(BK_STATUS, b.status)} ${reqBadge(b)}</td><td><a class="btn ghost sm" href="#booking/${b.id}">상세</a></td></tr>`).join('')}</tbody></table></div>` : `<div class="empty"><h4>예약 내역이 없어요</h4><p>강릉의 로컬 패스와 투어를 둘러보세요.</p><a class="btn" href="booking.html">여행 상품 보기</a></div>`}`;
  },
  booking(id) {
    const b = D_.bookings.find((x) => x.id === id); if (!b) { P().innerHTML = `<div class="empty"><h4>예약을 찾을 수 없어요</h4><a class="btn sm" href="#bookings">예약 내역으로</a></div>`; return; }
    const canReq = !['cancelled', 'refunded', 'completed'].includes(b.status) && !(b.request && b.request.status === 'requested');
    P().innerHTML = `${head('Booking detail', esc(b.itemName), `예약 번호 ${esc(b.no)}`)}
      <div class="panel"><table class="info-tbl"><tr><th>예약 상태</th><td>${stBadge(BK_STATUS, b.status)} ${reqBadge(b)}</td></tr><tr><th>결제 상태</th><td>${stBadge(PAY_STATUS, b.paymentStatus)}</td></tr>
        <tr><th>${b.nights ? '체크인' : '이용일'}</th><td>${fmtDate(b.date)}${b.nights ? ` · ${b.nights}박` : ''}</td></tr><tr><th>인원</th><td>성인 ${b.adults}${b.children ? ` · 어린이 ${b.children}` : ''}</td></tr>
        <tr><th>예약자</th><td>${esc(b.guest.name)} · ${esc(b.guest.phone)} · ${esc(b.guest.email)}</td></tr>${b.request && typeof b.request === 'string' ? '' : ''}${b.requestNote ? `<tr><th>요청사항</th><td>${esc(b.requestNote)}</td></tr>` : ''}
        <tr><th>금액</th><td class="num">상품 ${won(b.amounts.base)}${b.amounts.extra ? ` + 추가 ${won(b.amounts.extra)}` : ''}${b.amounts.disc ? ` − 할인 ${won(b.amounts.disc)}` : ''} = <b>${won(b.amounts.total)}</b></td></tr>
        <tr><th>결제 수단</th><td>${esc(PAY_METHODS[b.payMethod] || '-')} (선택만 저장됨)</td></tr>${b.refund ? `<tr><th>환불</th><td>${won(b.refund.amount)} · ${esc(b.refund.note || '')}</td></tr>` : ''}
        <tr><th>접수</th><td>${fmtDT(b.createdAt)}</td></tr></table></div>
      ${b.request ? `<div class="panel"><h3 class="h3" style="font-size:17px">${REQ_LABEL[b.request.type]} <span class="st ${b.request.status === 'requested' ? 'requested' : 'confirmed'}">${b.request.status === 'requested' ? '처리 대기' : '처리 완료'}</span></h3><p>${esc(b.request.reason)}</p><p class="small muted">${fmtDT(b.request.at)}${b.request.reply ? ` · 운영자 답변: ${esc(b.request.reply)}` : ''}</p></div>` : ''}
      <div class="panel"><h3 class="h3" style="font-size:17px">처리 이력</h3>${(b.history || []).map((h) => `<div class="small" style="padding:6px 0;border-bottom:1px solid var(--line)"><span class="muted num">${fmtDT(h.at)}</span> · ${esc(h.action)}</div>`).join('')}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${canReq ? '<button class="btn line sm" id="rqChange">변경 요청</button><button class="btn danger sm" id="rqCancel">취소 요청</button>' : ''}<a class="btn ghost sm" href="${b.kind === 'room' ? `room.html?stay=${b.itemId.split(':')[0]}&room=${b.itemId.split(':')[1]}` : `product.html?id=${b.itemId}`}#reviews">리뷰 쓰기</a><a class="btn ghost sm" href="#inquiry" data-ref="${esc(b.no)}">이 예약 문의하기</a><a class="btn ghost sm" href="#bookings">목록</a></div>`;
    const ask = (type) => { const m = modal(`<h3>${REQ_LABEL[type]}</h3><p class="small muted" style="margin-bottom:12px">${type === 'cancel' ? '환불 금액은 상품의 취소 · 환불 규정에 따라 운영자가 확인해 안내해요.' : '바꾸고 싶은 날짜 · 인원 등을 적어 주세요. 운영자가 가능 여부를 확인해요.'}</p><textarea class="inp" id="rqText" maxlength="300" placeholder="${type === 'cancel' ? '취소 사유' : '변경 내용'}"></textarea><p class="ferr" id="rqErr"></p><div class="acts"><button class="btn ghost sm" data-close>닫기</button><button class="btn sm" id="rqGo">요청 보내기</button></div>`);
      m.querySelector('#rqGo').onclick = async () => { const reason = $('#rqText').value.trim(); if (reason.length < 2) { $('#rqErr').textContent = '내용을 적어 주세요.'; return; }
        try { await store.update('bookings', b.id, { request: { type, reason, at: nowISO(), status: 'requested' } }); closeModal(); toast(`${REQ_LABEL[type]}을 보냈어요.`); await load(); route(); } catch (e) { console.warn(e); $('#rqErr').textContent = '요청을 저장하지 못했어요.'; } }; };
    $('#rqCancel')?.addEventListener('click', () => ask('cancel')); $('#rqChange')?.addEventListener('click', () => ask('change'));
  },
  refunds() {
    const bk = D_.bookings.filter((b) => ['cancelled', 'refunded'].includes(b.status) || b.request?.type === 'cancel');
    const od = D_.orders.filter((o) => ['cancelled', 'returned'].includes(o.status) || ['cancel', 'return'].includes(o.request?.type));
    P().innerHTML = `${head('Cancel & refund', '취소 · 환불 내역')}<div class="tbl-wrap"><table class="tbl"><thead><tr><th>구분</th><th>번호</th><th>상품</th><th>요청</th><th>상태</th><th class="r">환불 금액</th></tr></thead><tbody>
      ${[...bk.map((b) => `<tr><td>예약</td><td class="num"><a class="link" href="#booking/${b.id}">${esc(b.no)}</a></td><td>${esc(b.itemName)}</td><td>${b.request ? `${REQ_LABEL[b.request.type]} · ${fmtDate(b.request.at, false)}` : '-'}</td><td>${stBadge(BK_STATUS, b.status)}</td><td class="r num">${b.refund ? won(b.refund.amount) : '확인 중'}</td></tr>`), ...od.map((o) => `<tr><td>주문</td><td class="num"><a class="link" href="#order/${o.id}">${esc(o.no)}</a></td><td>${esc(o.items[0]?.name)}${o.items.length > 1 ? ` 외 ${o.items.length - 1}` : ''}</td><td>${o.request ? `${REQ_LABEL[o.request.type]} · ${fmtDate(o.request.at, false)}` : '-'}</td><td>${stBadge(ORDER_STATUS, o.status)}</td><td class="r num">${o.refund ? won(o.refund.amount) : '확인 중'}</td></tr>`)].join('') || '<tr><td colspan="6" class="center muted" style="padding:30px">취소 · 환불 내역이 없어요.</td></tr>'}</tbody></table></div>
      <p class="small muted" style="margin-top:12px">현재 결제 테스트 모드라 실제 환불 송금은 이루어지지 않아요. 환불 규정은 <a class="link" href="help.html#refund">취소 · 환불 안내</a>를 확인하세요.</p>`;
  },
  orders() {
    P().innerHTML = `${head('My order', '주문 · 배송 조회')}${modeNote()}${D_.orders.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>주문 번호</th><th>상품</th><th>주문일</th><th class="r">금액</th><th>상태</th><th></th></tr></thead><tbody>${D_.orders.map((o) => `<tr><td class="num">${esc(o.no)}</td><td>${esc(o.items[0]?.name)}${o.items.length > 1 ? ` 외 ${o.items.length - 1}건` : ''}</td><td>${fmtDate(o.createdAt, false)}</td><td class="r num">${won(o.amounts.total)}</td><td>${stBadge(ORDER_STATUS, o.status)} ${reqBadge(o)}</td><td><a class="btn ghost sm" href="#order/${o.id}">상세</a></td></tr>`).join('')}</tbody></table></div>` : `<div class="empty"><h4>주문 내역이 없어요</h4><a class="btn" href="shop.html">로컬 숍 보기</a></div>`}`;
  },
  order(id) {
    const o = D_.orders.find((x) => x.id === id); if (!o) { P().innerHTML = `<div class="empty"><h4>주문을 찾을 수 없어요</h4><a class="btn sm" href="#orders">주문 내역으로</a></div>`; return; }
    const flow = ['pending_payment', 'preparing', 'shipping', 'delivered']; const cur = flow.indexOf(o.status);
    const delivered7 = o.status === 'delivered' && o.deliveredAt && new Date(o.deliveredAt) > addDays(new Date(), -7);
    const canCancel = ['pending_payment', 'preparing'].includes(o.status) && !(o.request?.status === 'requested');
    P().innerHTML = `${head('Order detail', `주문 ${esc(o.no)}`)}
      <div class="panel"><h3 class="h3" style="font-size:17px">배송 상태</h3><ol class="steps" style="margin-bottom:10px">${flow.map((k, i) => `<li class="${i < cur ? 'done' : i === cur ? 'cur' : ''}"><b>${i + 1}</b>${ORDER_STATUS[k][0].replace(' · 테스트 모드', '')}</li>`).join('')}</ol>
        ${['cancelled', 'returned'].includes(o.status) ? `<p>${stBadge(ORDER_STATUS, o.status)}</p>` : ''}<p class="small">${o.tracking ? `송장번호 <b class="num">${esc(o.tracking)}</b> · ${esc(o.courier || '택배')} <span class="muted">(택배사 실시간 조회 연동 전)</span>` : '송장번호는 출고 후 등록돼요.'}</p></div>
      <div class="panel"><table class="info-tbl"><tr><th>주문 상품</th><td>${o.items.map((i) => `${esc(i.name)}${i.opt ? ` (${esc(i.opt)})` : ''} × ${i.qty} · <span class="num">${won(i.unit * i.qty)}</span> <a class="link small" href="item.html?id=${i.id}#reviews">리뷰 쓰기</a>`).join('<br>')}</td></tr>
        <tr><th>결제</th><td class="num">상품 ${won(o.amounts.sub)} + 배송비 ${won(o.amounts.ship)}${o.amounts.disc ? ` − 할인 ${won(o.amounts.disc)}` : ''} = <b>${won(o.amounts.total)}</b><br>${stBadge(PAY_STATUS, o.paymentStatus)} · ${esc(PAY_METHODS[o.payMethod])}</td></tr>
        <tr><th>배송지</th><td>${esc(o.shipTo.name)} · ${esc(o.shipTo.phone)}<br>(${esc(o.shipTo.zip)}) ${esc(o.shipTo.addr1)} ${esc(o.shipTo.addr2)}${o.shipTo.memo ? `<br><span class="small muted">${esc(o.shipTo.memo)}</span>` : ''}</td></tr><tr><th>주문일</th><td>${fmtDT(o.createdAt)}</td></tr></table></div>
      ${o.request ? `<div class="panel"><h3 class="h3" style="font-size:17px">${REQ_LABEL[o.request.type]} <span class="st ${o.request.status === 'requested' ? 'requested' : 'confirmed'}">${o.request.status === 'requested' ? '처리 대기' : '처리 완료'}</span></h3><p>${esc(o.request.reason)}</p>${o.request.reply ? `<p class="small muted">운영자 답변: ${esc(o.request.reply)}</p>` : ''}</div>` : ''}
      <div style="display:flex;gap:8px;flex-wrap:wrap">${canCancel ? '<button class="btn danger sm" id="oCancel">주문 취소 요청</button>' : ''}${delivered7 && !o.request ? '<button class="btn line sm" id="oReturn">교환 · 반품 요청</button>' : ''}<a class="btn ghost sm" href="#orders">목록</a></div>`;
    const ask = (type) => { const m = modal(`<h3>${REQ_LABEL[type]}</h3><textarea class="inp" id="rqText" maxlength="300" placeholder="사유를 적어 주세요"></textarea><p class="ferr" id="rqErr"></p><div class="acts"><button class="btn ghost sm" data-close>닫기</button><button class="btn sm" id="rqGo">요청 보내기</button></div>`);
      m.querySelector('#rqGo').onclick = async () => { const reason = $('#rqText').value.trim(); if (reason.length < 2) { $('#rqErr').textContent = '사유를 적어 주세요.'; return; } try { await store.update('orders', o.id, { request: { type, reason, at: nowISO(), status: 'requested' } }); closeModal(); toast('요청을 보냈어요.'); await load(); route(); } catch { $('#rqErr').textContent = '저장하지 못했어요.'; } }; };
    $('#oCancel')?.addEventListener('click', () => ask('cancel')); $('#oReturn')?.addEventListener('click', () => ask('return'));
  },
  wishlist() {
    const list = S.P.wish.map((w) => ({ w, r: resolve(w.type, w.id) })).filter((x) => x.r);
    P().innerHTML = `${head('Wishlist', '찜 목록', '하트를 누른 상품 · 장소 · 코스가 여기에 모여요.')}${list.length ? `<div style="display:grid;gap:10px">${list.map(({ w, r }) => miniCard(r, `<div style="display:flex;gap:6px;position:relative;z-index:3">${r.shop ? `<button class="btn line sm" data-cart="${w.id}">담기</button>` : ''}<button class="btn ghost sm" data-unwish="${w.type}:${w.id}">삭제</button></div>`)).join('')}</div>` : `<div class="empty"><h4>찜한 항목이 없어요</h4><p>마음에 드는 상품의 하트를 눌러 보세요.</p><a class="btn" href="booking.html">여행 상품 보기</a></div>`}`;
    $$('[data-unwish]').forEach((b) => (b.onclick = async () => { const [t, i] = b.dataset.unwish.split(':'); await wish.toggle(t, i); toast('찜 목록에서 뺐어요.'); route(); }));
    $$('[data-cart]').forEach((b) => (b.onclick = async () => { const s = cats.shop.find((x) => x.id === b.dataset.cart); const opt = s.options?.[0]?.values.find((v) => v.stock > 0)?.v || ''; if (s.options?.[0] && !opt) return toast('품절이에요.'); if (!s.options?.[0] && !(s.stock > 0)) return toast('품절이에요.'); await cart.add(s.id, opt, 1); toast('장바구니에 담았어요.'); }));
  },
  recent() {
    const list = S.P.recent.map((w) => resolve(w.type, w.id)).filter(Boolean);
    P().innerHTML = `${head('Recently viewed', '최근 본 상품')}${list.length ? `<div style="display:grid;gap:10px">${list.map((r) => miniCard(r)).join('')}</div>` : '<div class="empty"><h4>최근 본 상품이 없어요</h4></div>'}`;
  },
  reviews() {
    const writable = [...D_.bookings.filter((b) => !['cancelled', 'refunded'].includes(b.status)).map((b) => ({ t: b.itemName, url: b.kind === 'room' ? `room.html?stay=${b.itemId.split(':')[0]}&room=${b.itemId.split(':')[1]}#reviews` : `product.html?id=${b.itemId}#reviews`, key: `${b.kind === 'room' ? 'room' : 'product'}:${b.itemId}` })), ...D_.orders.flatMap((o) => o.items.map((i) => ({ t: i.name, url: `item.html?id=${i.id}#reviews`, key: `shop:${i.id}` })))]
      .filter((x, i, a) => a.findIndex((y) => y.key === x.key) === i && !D_.reviews.some((r) => r.target === x.key));
    P().innerHTML = `${head('My reviews', '리뷰 관리', '사진 리뷰는 사진 저장소(유료 요금제) 연결 후 열려요.')}
      <div class="panel"><div class="panel-hd"><h3>리뷰를 쓸 수 있는 상품</h3></div>${writable.length ? writable.map((x) => `<div class="row" style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--line)"><span>${esc(x.t)}</span><a class="btn ghost sm" href="${x.url}">리뷰 쓰기</a></div>`).join('') : '<p class="muted small">예약 · 주문한 상품이 생기면 여기에 표시돼요.</p>'}</div>
      <div class="panel"><div class="panel-hd"><h3>내가 쓴 리뷰 <span class="muted small">${D_.reviews.length}</span></h3></div>${D_.reviews.length ? D_.reviews.map((r) => `<div class="rv"><div class="who"><b>${esc(r.targetTitle || r.target)}</b><span class="stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span><span>${fmtDate(r.createdAt, false)}</span>${r.hidden ? '<span class="st cancel">숨김 처리됨</span>' : ''}<button class="link small" data-rdel="${r.id}" style="background:none;border:none;border-bottom:1px solid var(--gold)">삭제</button></div><p>${esc(r.text)}</p></div>`).join('') : '<p class="muted small">작성한 리뷰가 없어요.</p>'}</div>`;
    $$('[data-rdel]').forEach((b) => (b.onclick = async () => { if (await confirmBox('리뷰 삭제', '이 리뷰를 삭제할까요?', '삭제', true)) { await store.del('reviews', b.dataset.rdel); await load(); route(); } }));
  },
  inquiry() {
    const refs = [...D_.bookings.map((b) => `${b.no} · ${b.itemName}`), ...D_.orders.map((o) => `${o.no} · ${o.items[0]?.name}`)];
    P().innerHTML = `${head('1:1 inquiry', '1:1 문의', '평일 10:00–17:00에 순서대로 답변해요. (가상 고객센터)')}
      <form class="panel" id="iqf" novalidate><div class="frow"><div class="field"><label for="iqCat">문의 유형 <em>*</em></label><select class="inp" id="iqCat">${['예약 문의', '결제 문의', '취소 · 환불', '숍 · 배송', '회원 · 계정', '제휴 문의', '기타'].map((c) => `<option>${c}</option>`).join('')}</select></div>
        <div class="field"><label for="iqRef">관련 예약 · 주문</label><select class="inp" id="iqRef"><option value="">선택 안 함</option>${refs.map((r) => `<option ${sessionStorage.getItem('wlRef') && r.startsWith(sessionStorage.getItem('wlRef')) ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></div></div>
        <div class="field"><label for="iqTitle">제목 <em>*</em></label><input class="inp" id="iqTitle" maxlength="60"></div><div class="field"><label for="iqBody">내용 <em>*</em></label><textarea class="inp" id="iqBody" maxlength="2000" placeholder="10자 이상 적어 주세요. 카드번호 · 비밀번호 같은 민감한 정보는 쓰지 마세요."></textarea></div>
        <p class="ferr" id="iqErr"></p><button class="btn">문의 등록</button></form>
      <div class="panel"><div class="panel-hd"><h3>문의 내역 <span class="muted small">${D_.inquiries.length}</span></h3></div>${D_.inquiries.length ? D_.inquiries.map((q) => `<details class="faq" style="border-bottom:1px solid var(--line)"><summary style="padding:14px 34px 14px 0">${q.status === 'answered' ? '<span class="st answered">답변 완료</span>' : '<span class="st pending">답변 대기</span>'} <span class="small muted">[${esc(q.cat)}]</span> ${esc(q.title)} <span class="small muted">· ${fmtDate(q.createdAt, false)}</span></summary><div class="a"><p style="white-space:pre-wrap;color:var(--ink)">${esc(q.body)}</p>${q.ref ? `<p class="small">관련: ${esc(q.ref)}</p>` : ''}${q.answer ? `<div style="background:var(--sand2);padding:14px;margin-top:10px"><b>답변</b> <span class="small muted">${fmtDT(q.answeredAt)}</span><p style="white-space:pre-wrap;color:var(--ink)">${esc(q.answer)}</p></div>` : ''}</div></details>`).join('') : '<p class="muted small">문의 내역이 없어요.</p>'}</div>
      ${D_.qna.length ? `<div class="panel"><div class="panel-hd"><h3>상품 Q&amp;A</h3></div>${D_.qna.map((q) => `<div class="rv"><div class="who"><a class="link" href="item.html?id=${q.itemId}#qna">${esc(q.itemName)}</a>${q.answer ? '<span class="st answered">답변 완료</span>' : '<span class="st pending">답변 대기</span>'}</div><p>Q. ${esc(q.q)}</p>${q.answer ? `<p class="small" style="background:var(--sand2);padding:10px">A. ${esc(q.answer)}</p>` : ''}</div>`).join('')}</div>` : ''}`;
    sessionStorage.removeItem('wlRef');
    $('#iqf').onsubmit = async (e) => { e.preventDefault(); const title = $('#iqTitle').value.trim(), body = $('#iqBody').value.trim(); if (title.length < 2) { $('#iqErr').textContent = '제목을 적어 주세요.'; return; } if (body.length < 10) { $('#iqErr').textContent = '내용을 10자 이상 적어 주세요.'; return; }
      try { await store.add('inquiries', { uid: S.user.uid, name: S.profile?.name || '회원', email: S.user.email || '', cat: $('#iqCat').value, ref: $('#iqRef').value, title, body, status: 'open', answer: '' }); toast('문의를 등록했어요. 답변은 이곳에서 확인할 수 있어요.'); await load(); route(); } catch { $('#iqErr').textContent = '저장하지 못했어요. 잠시 후 다시 시도해 주세요.'; } };
  },
};
function bkRow(b) { return `<a href="#booking/${b.id}" style="display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid var(--line);flex-wrap:wrap"><span><b>${esc(b.itemName)}</b><span class="small muted"> · ${fmtDate(b.date, false)}</span></span><span>${stBadge(BK_STATUS, b.status)} ${reqBadge(b)}</span></a>`; }
function odRow(o) { return `<a href="#order/${o.id}" style="display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid var(--line);flex-wrap:wrap"><span><b>${esc(o.items[0]?.name)}</b>${o.items.length > 1 ? ` 외 ${o.items.length - 1}` : ''}<span class="small muted"> · ${esc(o.no)}</span></span><span>${stBadge(ORDER_STATUS, o.status)}</span></a>`; }

function route() {
  if (!S.user) return;
  const h = decodeURIComponent(location.hash.slice(1)) || 'dashboard';
  const [k, arg] = h.split('/');
  const view = VIEWS[k] ? k : 'dashboard';
  shell(h);
  VIEWS[view](arg);
  document.title = `마이페이지 | WAVE Local`;
}
document.addEventListener('click', (e) => { const r = e.target.closest('[data-ref]'); if (r) sessionStorage.setItem('wlRef', r.dataset.ref); });
addEventListener('hashchange', () => { route(); scrollTo({ top: 0 }); });
onUser(async (u) => {
  if (!u) { $('#main').innerHTML = `<div class="err-page wrap"><div class="kicker">My page</div><h1>로그인이 필요해요</h1><p class="muted">예약 · 주문 · 찜 · 문의 내역을 보려면 로그인해 주세요.</p><div style="display:flex;gap:10px;justify-content:center;margin-top:20px"><button class="btn" data-login>로그인 · 회원가입</button><a class="btn line" href="index.html">홈으로</a></div></div>`; return; }
  $('#main').innerHTML = '<div class="wrap" style="padding:60px 0"><div class="skel"></div></div>';
  await load(); route();
});
done();
