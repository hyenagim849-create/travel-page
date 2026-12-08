/* 관리자 · 제휴사 전용 — 화면은 누구나 열 수 있지만, 데이터는 Firestore 보안 규칙이 서버에서 막아요. */
import { boot, done, $, $$, esc, S, store, onUser, won, num, fmtDate, fmtDT, stBadge, BK_STATUS, PAY_STATUS, ORDER_STATUS, REQ_LABEL, PAY_METHODS, byNewest, catalog, clearCatalogCache, CATALOG_TYPES, toast, confirmBox, modal, closeModal, nowISO, isAdmin, isPartner, D } from '../core.js';

await boot({ crumbs: [['관리자', 'admin.html']] });
const IMAGES = ['beach-steps', 'breakwater', 'dinner', 'dusk-umbrella', 'finale-sunrise', 'forest', 'gyeongpo-pine', 'hanok-pavilion', 'mag-bed', 'mag-coffee', 'mag-open', 'opening-sunrise', 'room-classic', 'room-ocean', 'room-terrace', 'sea-pink', 'seongyojang', 'wine-candle', 'wine-cheers'].map((n) => `images/${n}.jpg`);
const opt = (o) => Object.entries(o).map(([v, t]) => ({ v, t }));
const SCHEMA = {
  products: { label: '여행 상품', title: 'name', cols: [['name', '상품명'], ['type', '유형', (v) => D.PRODUCT_TYPES[v]], ['price', '판매가', won], ['capacity', '일일 정원'], ['status', '판매', (v) => (v === 'off' ? '<span class="st cancel">중지</span>' : '<span class="st confirmed">판매 중</span>')]],
    fields: [['id', 'ID (영문)', 'id'], ['name', '상품명', 'text'], ['en', '영문명', 'text'], ['type', '유형', 'select', opt(D.PRODUCT_TYPES)], ['status', '판매 상태', 'select', [{ v: 'on', t: '판매 중' }, { v: 'off', t: '판매 중지' }]], ['price', '판매가 (원)', 'number'], ['orig', '정가 (할인 전, 없으면 0)', 'number'], ['unit', '요금 단위', 'select', [{ v: 'person', t: '1인' }, { v: 'room', t: '1실' }]], ['capacity', '일일 정원 · 재고', 'number'], ['lead', '예약 마감 (이용 n일 전)', 'number'], ['minPax', '최소 인원', 'number'], ['maxPax', '최대 인원', 'number'], ['childRate', '어린이 요금 비율 (0.7 = 70%, 없으면 비움)', 'number'], ['closedDays', '휴무 요일 (0=일 … 6=토, 쉼표)', 'nums'], ['soldOut', '마감 날짜 (YYYY-MM-DD, 줄바꿈)', 'list'], ['partner', '제휴사', 'partner'], ['policy', '환불 규정', 'select', Object.entries(D.POLICIES).map(([v, p]) => ({ v, t: p.name }))], ['img', '대표 이미지', 'image'], ['alt', '이미지 설명 (대체 텍스트)', 'text'], ['summary', '한 줄 소개', 'text'], ['desc', '상품 설명', 'textarea'], ['include', '포함 사항 (줄바꿈)', 'list'], ['exclude', '불포함 사항 (줄바꿈)', 'list'], ['notice', '유의사항 (줄바꿈)', 'list'], ['howto', '이용 방법 (줄바꿈)', 'list'], ['place', '이용 장소', 'text'], ['schedule', '일정 (JSON)', 'json'], ['demo', '가상 상품 표시', 'check']] },
  shop: { label: '숍 상품', title: 'name', cols: [['name', '상품명'], ['cat', '분류', (v) => D.SHOP_CATS[v]], ['price', '판매가', won], ['stock', '재고', (v, r) => (r.options?.[0] ? r.options[0].values.map((x) => `${esc(x.v)} ${x.stock}`).join(' · ') : num(v))], ['status', '판매', (v) => (v === 'off' ? '<span class="st cancel">중지</span>' : '<span class="st confirmed">판매 중</span>')]],
    fields: [['id', 'ID (영문)', 'id'], ['name', '상품명', 'text'], ['cat', '분류', 'select', opt(D.SHOP_CATS)], ['status', '판매 상태', 'select', [{ v: 'on', t: '판매 중' }, { v: 'off', t: '판매 중지' }]], ['price', '판매가', 'number'], ['orig', '정가 (없으면 0)', 'number'], ['stock', '재고 (옵션 없는 상품)', 'number'], ['options', '옵션 · 옵션별 재고 (JSON)', 'json'], ['mock', '목업 그래픽', 'select', ['book', 'bag', 'cards', 'drip', 'jar'].map((v) => ({ v, t: v }))], ['summary', '한 줄 소개', 'text'], ['desc', '상품 설명', 'textarea'], ['spec', '소재 · 규격 (JSON)', 'json'], ['food', '식품 여부', 'check'], ['demo', '예시 상품 표시', 'check']] },
  spots: { label: '여행지 · 관광지', title: 'name', cols: [['name', '이름'], ['cat', '분류', (v) => D.SPOT_CATS[v]], ['addr', '주소'], ['real', '실제', (v) => (v ? '실제' : '-')]],
    fields: [['id', 'ID (영문)', 'id'], ['name', '이름', 'text'], ['en', '영문명', 'text'], ['region', '지역', 'select', D.REGIONS.map((r) => ({ v: r.id, t: r.name }))], ['cat', '분류', 'select', opt(D.SPOT_CATS)], ['real', '실제 관광지 (공개 정보로 확인함)', 'check'], ['addr', '주소', 'text'], ['lat', '위도', 'number'], ['lng', '경도', 'number'], ['approx', '좌표가 대략값', 'check'], ['hours', '운영시간', 'text'], ['fee', '요금', 'text'], ['closed', '휴무', 'text'], ['phone', '문의 전화', 'text'], ['stay', '추천 체류 (분)', 'number'], ['img', '사진 (없으면 비움)', 'image'], ['alt', '사진 설명', 'text'], ['summary', '한 줄 소개', 'text'], ['body', '본문 (문단마다 줄바꿈)', 'list'], ['tips', '에디터 팁 (줄바꿈)', 'list']] },
  courses: { label: '여행 코스', title: 'name', cols: [['name', '코스명'], ['days', '일수'], ['theme', '테마']],
    fields: [['id', 'ID (영문)', 'id'], ['name', '코스명', 'text'], ['en', '영문명', 'text'], ['region', '지역', 'select', D.REGIONS.map((r) => ({ v: r.id, t: r.name }))], ['days', '일수', 'number'], ['theme', '추천 대상 · 테마', 'text'], ['style', '이동 방식', 'text'], ['img', '대표 이미지', 'image'], ['alt', '이미지 설명', 'text'], ['lead', '소개', 'textarea'], ['for', '이런 분께 (줄바꿈)', 'list'], ['packing', '준비물 (줄바꿈)', 'list'], ['plan', '일정 (JSON)', 'json'], ['budget', '예상 경비 (JSON)', 'json'], ['rain', '우천 시 대체 (JSON)', 'json'], ['products', '관련 상품 ID (줄바꿈)', 'list']] },
  stays: { label: '숙소 · 객실', title: 'name', cols: [['name', '숙소명'], ['type', '유형'], ['rooms', '객실', (v) => (v || []).map((r) => `${esc(r.name)} ${won(r.price)} (${r.count}실)`).join('<br>')]],
    fields: [['id', 'ID (영문)', 'id'], ['name', '숙소명', 'text'], ['en', '영문명', 'text'], ['type', '유형', 'text'], ['area', '위치 설명', 'text'], ['lat', '위도', 'number'], ['lng', '경도', 'number'], ['partner', '제휴사', 'partner'], ['img', '대표 이미지', 'image'], ['lead', '소개', 'textarea'], ['checkin', '체크인', 'text'], ['checkout', '체크아웃', 'text'], ['breakfast', '조식', 'text'], ['facilities', '부대시설 (줄바꿈)', 'list'], ['rooms', '객실 · 요금 · 객실 수 (JSON)', 'json'], ['gallery', '갤러리 (JSON)', 'json'], ['demo', '가상 숙소 표시', 'check']] },
  articles: { label: '매거진', title: 'title', cols: [['title', '제목'], ['cat', '분류', (v) => D.ARTICLE_CATS[v]], ['date', '발행일']],
    fields: [['id', 'ID (영문)', 'id'], ['title', '제목', 'text'], ['en', '영문 제목', 'text'], ['cat', '분류', 'select', opt(D.ARTICLE_CATS)], ['region', '지역', 'select', D.REGIONS.map((r) => ({ v: r.id, t: r.name }))], ['date', '발행일 (YYYY-MM-DD)', 'text'], ['editor', '에디터', 'text'], ['img', '대표 이미지', 'image'], ['alt', '이미지 설명', 'text'], ['imgNote', '이미지 주석', 'text'], ['lead', '리드 문장', 'textarea'], ['body', '본문 (JSON: [["p","문단"],["h","소제목"],["q","인용"]])', 'json'], ['spots', '관련 장소 ID (줄바꿈)', 'list'], ['status', '공개', 'select', [{ v: 'on', t: '공개' }, { v: 'off', t: '비공개' }]]] },
  notices: { label: '공지사항', title: 'title', cols: [['title', '제목'], ['date', '날짜'], ['pin', '필독', (v) => (v ? '필독' : '')]],
    fields: [['id', 'ID', 'id'], ['title', '제목', 'text'], ['date', '날짜 (YYYY-MM-DD)', 'text'], ['pin', '상단 고정 (필독)', 'check'], ['body', '내용', 'textarea'], ['status', '공개', 'select', [{ v: 'on', t: '공개' }, { v: 'off', t: '비공개' }]]] },
  coupons: { label: '쿠폰', title: 'code', idKey: 'code', cols: [['code', '코드'], ['name', '이름'], ['kind', '종류'], ['active', '사용', (v) => (v === false ? '중지' : '사용 중')]],
    fields: [['code', '쿠폰 코드 (영문 대문자)', 'id'], ['name', '이름', 'text'], ['kind', '종류', 'select', [{ v: 'rate', t: '정률 (%)' }, { v: 'amount', t: '정액 (원)' }, { v: 'ship', t: '배송비 무료' }]], ['value', '할인 값', 'number'], ['max', '최대 할인', 'number'], ['min', '최소 금액', 'number'], ['scope', '적용 범위', 'select', [{ v: 'all', t: '전체' }, { v: 'booking', t: '예약' }, { v: 'order', t: '숍 주문' }]], ['active', '사용 중', 'check']] },
  partners: { label: '제휴 업체', title: 'name', cols: [['name', '업체명'], ['type', '업종'], ['commission', '수수료', (v) => `${Math.round((v || 0) * 100)}%`], ['contact', '연락처']],
    fields: [['id', 'ID (영문)', 'id'], ['name', '업체명', 'text'], ['type', '업종', 'select', ['부티크 호텔', '펜션 · 독채', '로컬 카페', '로컬 레스토랑', '관광 체험', '지역 공방', '로컬 편집숍'].map((v) => ({ v, t: v }))], ['desc', '업체 소개', 'textarea'], ['addr', '위치', 'text'], ['contact', '연락처', 'text'], ['img', '대표 이미지', 'image'], ['hours', '예약 가능 시간', 'text'], ['commission', '제휴 수수료 (0.15 = 15%)', 'number'], ['demo', '가상 업체 표시', 'check']] },
};
const MENU = [['운영', [['dashboard', '대시보드'], ['bookings', '예약 관리'], ['orders', '주문 · 배송 관리']]], ['상품', [['products', '여행 상품'], ['stays', '숙소 · 객실'], ['shop', '숍 상품 · 재고'], ['coupons', '쿠폰']]], ['콘텐츠', [['spots', '여행지 · 관광지'], ['courses', '여행 코스'], ['articles', '매거진'], ['notices', '공지사항'], ['content', '메인 문구 · 배너']]], ['회원 · 제휴', [['members', '회원 관리'], ['partners', '제휴 업체'], ['settle', '매출 · 정산'], ['reviews', '리뷰 관리'], ['inquiries', '1:1 문의 · Q&A']]], ['시스템', [['setup', '초기 데이터 · 설정']]]];
let DB = {};

const head = (k, t, extra = '') => `<div class="panel-hd" style="margin-bottom:20px"><div><div class="kicker">${k}</div><h2 style="font-size:26px;font-weight:600;color:var(--navy)">${t}</h2></div>${extra}</div>`;
const P = () => $('#pane');
async function loadOps() { const g = async (c) => { try { return (await store.all(c)).sort(byNewest); } catch (e) { console.warn(c, e); return []; } }; [DB.bookings, DB.orders, DB.users, DB.reviews, DB.inquiries, DB.qna, DB.subscribers] = await Promise.all(['bookings', 'orders', 'users', 'reviews', 'inquiries', 'qna', 'subscribers'].map(g)); }
const paidAmt = (x) => (x.paymentStatus === 'paid' ? x.amounts.total - (x.refund?.amount || 0) : 0);
const monthKey = (s) => String(s).slice(0, 7);

const V = {
  dashboard() {
    const now = new Date(); const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const all = [...DB.bookings, ...DB.orders];
    const months = [...Array(6)].map((_, i) => { const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; });
    const byM = months.map((m) => ({ m, paid: all.filter((x) => monthKey(x.createdAt) === m).reduce((s, x) => s + paidAmt(x), 0), recv: all.filter((x) => monthKey(x.createdAt) === m && !['cancelled', 'refunded', 'returned'].includes(x.status)).reduce((s, x) => s + x.amounts.total, 0) }));
    const maxV = Math.max(1, ...byM.map((x) => x.recv));
    const pop = {}; DB.bookings.forEach((b) => { pop[b.itemName] = (pop[b.itemName] || 0) + 1; });
    const popList = Object.entries(pop).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const newUsers = DB.users.filter((u) => u.createdAt && new Date(u.createdAt) > new Date(Date.now() - 30 * 864e5)).length;
    const pending = DB.bookings.filter((b) => b.paymentStatus === 'test_pending').length + DB.orders.filter((o) => o.paymentStatus === 'test_pending').length;
    const reqs = [...DB.bookings, ...DB.orders].filter((x) => x.request?.status === 'requested').length;
    P().innerHTML = `${head('Dashboard', '관리자 대시보드', '<span class="chip test">결제 테스트 모드</span>')}
      <div class="kpis"><div><small>전체 매출 (결제 확인 기준)</small><b class="num">${num(all.reduce((s, x) => s + paidAmt(x), 0))}</b></div><div><small>이번 달 매출</small><b class="num">${num(all.filter((x) => monthKey(x.createdAt) === ym).reduce((s, x) => s + paidAmt(x), 0))}</b></div><div><small>예약 · 주문 건수</small><b class="num">${DB.bookings.length} · ${DB.orders.length}</b></div><div><small>신규 회원 (30일)</small><b class="num">${newUsers}</b></div></div>
      <div class="kpis" style="margin-top:-18px"><div><small>결제 대기 (테스트)</small><b class="num">${pending}</b></div><div><small>처리 대기 요청</small><b class="num">${reqs}</b></div><div><small>답변 대기 문의</small><b class="num">${DB.inquiries.filter((q) => q.status !== 'answered').length + DB.qna.filter((q) => !q.answer).length}</b></div><div><small>뉴스레터 신청</small><b class="num">${DB.subscribers.length}</b></div></div>
      <div class="grid g2"><div class="panel" style="margin:0"><div class="panel-hd"><h3>월별 매출</h3><span class="small muted">막대: 접수 금액 · 숫자: 결제 확인</span></div><div class="bars">${byM.map((x, i) => `<div><em class="num">${x.paid ? num(Math.round(x.paid / 1000)) + 'k' : '-'}</em><i class="${i === 5 ? 'cur' : ''}" style="height:${Math.round((x.recv / maxV) * 140)}px" title="${x.m} 접수 ${won(x.recv)} / 결제 확인 ${won(x.paid)}"></i><small>${x.m.slice(5)}월</small></div>`).join('')}</div></div>
        <div class="panel" style="margin:0"><div class="panel-hd"><h3>인기 여행 상품</h3></div>${popList.length ? popList.map(([n, c], i) => `<div class="row" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)"><span>${i + 1}. ${esc(n)}</span><b class="num">${c}건</b></div>`).join('') : '<p class="muted small">예약이 쌓이면 표시돼요.</p>'}
          <div class="panel-hd" style="margin-top:18px"><h3>인기 여행지</h3></div><div class="row" style="display:flex;justify-content:space-between;padding:8px 0"><span>1. 강릉</span><b class="num">${DB.bookings.length}건</b></div></div></div>
      <div class="panel" style="margin-top:24px"><div class="panel-hd"><h3>최근 예약 현황</h3><a class="link small" href="#bookings">전체</a></div>${bkTable(DB.bookings.slice(0, 6))}</div>`;
  },
  bookings() {
    const f = sessionStorage.getItem('adBkF') || 'all';
    const l = DB.bookings.filter((b) => f === 'all' || (f === 'req' ? b.request?.status === 'requested' : b.status === f));
    P().innerHTML = `${head('Bookings', '예약 관리')}<div class="tabs" style="margin-bottom:16px">${[['all', '전체'], ['pending_payment', '결제 대기'], ['confirmed', '확정'], ['req', '요청 처리 대기'], ['cancelled', '취소'], ['refunded', '환불']].map(([k, t]) => `<button data-bf="${k}" class="${k === f ? 'on' : ''}">${t}</button>`).join('')}</div>${bkTable(l)}`;
    $$('[data-bf]').forEach((b) => (b.onclick = () => { sessionStorage.setItem('adBkF', b.dataset.bf); V.bookings(); }));
  },
  orders() {
    P().innerHTML = `${head('Orders', '주문 · 배송 관리')}${DB.orders.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>주문 번호</th><th>주문자</th><th>상품</th><th class="r">금액</th><th>결제</th><th>배송</th><th>요청</th><th></th></tr></thead><tbody>${DB.orders.map((o) => `<tr><td class="num">${esc(o.no)}</td><td>${esc(o.orderer?.name)}</td><td>${esc(o.items[0]?.name)}${o.items.length > 1 ? ` 외 ${o.items.length - 1}` : ''}</td><td class="r num">${won(o.amounts.total)}</td><td>${stBadge(PAY_STATUS, o.paymentStatus)}</td><td>${stBadge(ORDER_STATUS, o.status)}</td><td>${o.request?.status === 'requested' ? `<span class="st requested">${REQ_LABEL[o.request.type]}</span>` : ''}</td><td><button class="btn ghost sm" data-od="${o.id}">관리</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty"><h4>주문이 없어요</h4></div>'}`;
    $$('[data-od]').forEach((b) => (b.onclick = () => orderModal(DB.orders.find((o) => o.id === b.dataset.od))));
  },
  members() {
    P().innerHTML = `${head('Members', '회원 관리')}<p class="small muted" style="margin-bottom:12px">역할을 바꾸면 권한이 바로 바뀌어요. 관리자 권한은 신중하게 주세요.</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th>이름</th><th>이메일</th><th>가입일</th><th>예약 · 주문</th><th>역할</th><th>제휴사</th><th></th></tr></thead><tbody>${DB.users.map((u) => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${fmtDate(u.createdAt, false)}</td><td class="num">${DB.bookings.filter((b) => b.uid === u.id).length} · ${DB.orders.filter((o) => o.uid === u.id).length}</td><td><select class="inp" data-role="${u.id}" style="min-height:32px;width:auto;font-size:12.5px"${u.id === S.user.uid ? ' disabled title="본인 역할은 바꿀 수 없어요"' : ''}>${[['customer', '고객'], ['partner', '제휴사'], ['admin', '관리자']].map(([v, t]) => `<option value="${v}" ${u.role === v ? 'selected' : ''}>${t}</option>`).join('')}</select></td><td><select class="inp" data-pid="${u.id}" style="min-height:32px;width:auto;font-size:12.5px"><option value="">-</option>${DB.partners.map((p) => `<option value="${p.id}" ${u.partnerId === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></td><td class="small muted">${esc(u.id.slice(0, 8))}…</td></tr>`).join('') || '<tr><td colspan="7" class="center muted">회원이 없어요</td></tr>'}</tbody></table></div>`;
    $$('[data-role]').forEach((s) => (s.onchange = async () => { if (!(await confirmBox('역할 변경', `이 회원의 역할을 <b>${s.selectedOptions[0].text}</b>(으)로 바꿀까요?`, '변경'))) { V.members(); return; } await store.set('users', s.dataset.role, { role: s.value, updatedAt: nowISO() }); toast('역할을 바꿨어요.'); await loadOps(); V.members(); }));
    $$('[data-pid]').forEach((s) => (s.onchange = async () => { await store.set('users', s.dataset.pid, { partnerId: s.value, updatedAt: nowISO() }); toast('제휴사를 연결했어요.'); }));
  },
  settle() {
    const rows = DB.partners.map((p) => { const bk = DB.bookings.filter((b) => b.partnerId === p.id); const done = bk.filter((b) => ['confirmed', 'completed'].includes(b.status)); const sales = done.reduce((s, b) => s + paidAmt(b), 0); const fee = Math.round(sales * (p.commission || 0)); return { p, cnt: bk.length, done: done.length, sales, fee, pay: sales - fee }; });
    P().innerHTML = `${head('Settlement', '매출 · 정산 관리')}<p class="note" style="margin-bottom:16px">정산 금액 = 결제 확인된 확정 · 이용 완료 예약 금액 − 제휴 수수료. 현재 결제 테스트 모드라 실제 정산 송금은 없어요.</p>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>제휴 업체</th><th class="r">예약</th><th class="r">확정 · 완료</th><th class="r">매출</th><th class="r">수수료율</th><th class="r">수수료</th><th class="r">정산 예정</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${esc(r.p.name)} ${r.p.demo ? '<span class="chip demo">가상</span>' : ''}</td><td class="r num">${r.cnt}</td><td class="r num">${r.done}</td><td class="r num">${won(r.sales)}</td><td class="r num">${Math.round((r.p.commission || 0) * 100)}%</td><td class="r num">${won(r.fee)}</td><td class="r num"><b>${won(r.pay)}</b></td></tr>`).join('')}</tbody></table></div>
      <div class="panel" style="margin-top:24px"><h3 class="h3" style="font-size:17px">숍 매출</h3><p class="num">결제 확인 기준 ${won(DB.orders.reduce((s, o) => s + paidAmt(o), 0))} · 주문 ${DB.orders.length}건</p></div>`;
  },
  reviews() {
    P().innerHTML = `${head('Reviews', '리뷰 관리')}<div class="tbl-wrap"><table class="tbl"><thead><tr><th>대상</th><th>작성자</th><th>별점</th><th>내용</th><th>작성일</th><th></th></tr></thead><tbody>${DB.reviews.map((r) => `<tr><td>${esc(r.targetTitle || r.target)}</td><td>${esc(r.name)}</td><td>${'★'.repeat(r.rating)}</td><td style="white-space:normal;max-width:340px">${esc(r.text)}</td><td>${fmtDate(r.createdAt, false)}</td><td><button class="btn ghost sm" data-rh="${r.id}">${r.hidden ? '다시 보이기' : '숨기기'}</button> <button class="btn danger sm" data-rd="${r.id}">삭제</button></td></tr>`).join('') || '<tr><td colspan="6" class="center muted" style="padding:30px">리뷰가 없어요</td></tr>'}</tbody></table></div>`;
    $$('[data-rh]').forEach((b) => (b.onclick = async () => { const r = DB.reviews.find((x) => x.id === b.dataset.rh); await store.update('reviews', r.id, { hidden: !r.hidden }); await loadOps(); V.reviews(); }));
    $$('[data-rd]').forEach((b) => (b.onclick = async () => { if (await confirmBox('리뷰 삭제', '삭제하면 되돌릴 수 없어요.', '삭제', true)) { await store.del('reviews', b.dataset.rd); await loadOps(); V.reviews(); } }));
  },
  inquiries() {
    const ans = async (col, id, field, val) => { const patch = col === 'inquiries' ? { answer: val, status: 'answered', answeredAt: nowISO() } : { answer: val, answeredAt: nowISO() }; await store.update(col, id, patch); toast('답변을 등록했어요.'); await loadOps(); V.inquiries(); };
    P().innerHTML = `${head('Inquiries', '1:1 문의 · 상품 Q&A')}
      <div class="panel"><div class="panel-hd"><h3>1:1 문의</h3></div>${DB.inquiries.map((q) => `<details class="faq" style="border-bottom:1px solid var(--line)"><summary style="padding:12px 34px 12px 0">${q.status === 'answered' ? '<span class="st answered">답변 완료</span>' : '<span class="st pending">답변 대기</span>'} [${esc(q.cat)}] ${esc(q.title)} <span class="small muted">· ${esc(q.name)} · ${fmtDate(q.createdAt, false)}</span></summary><div class="a"><p style="white-space:pre-wrap;color:var(--ink)">${esc(q.body)}</p>${q.ref ? `<p class="small">관련: ${esc(q.ref)}</p>` : ''}<textarea class="inp" data-ans="${q.id}" placeholder="답변">${esc(q.answer || '')}</textarea><button class="btn sm" data-ansgo="inquiries:${q.id}" style="margin-top:8px">답변 저장</button></div></details>`).join('') || '<p class="muted small">문의가 없어요.</p>'}</div>
      <div class="panel"><div class="panel-hd"><h3>상품 Q&amp;A</h3></div>${DB.qna.map((q) => `<div class="rv"><div class="who"><b>${esc(q.itemName)}</b><span>${esc(q.name)}</span>${q.secret ? '<span class="chip plain">비밀글</span>' : ''}${q.answer ? '<span class="st answered">답변 완료</span>' : '<span class="st pending">답변 대기</span>'}</div><p>Q. ${esc(q.q)}</p><textarea class="inp" data-ans="${q.id}" placeholder="답변" style="min-height:70px">${esc(q.answer || '')}</textarea><button class="btn sm" data-ansgo="qna:${q.id}" style="margin-top:6px">답변 저장</button></div>`).join('') || '<p class="muted small">질문이 없어요.</p>'}</div>`;
    $$('[data-ansgo]').forEach((b) => (b.onclick = () => { const [col, id] = b.dataset.ansgo.split(':'); const v = $(`[data-ans="${id}"]`).value.trim(); if (v.length < 2) return toast('답변을 적어 주세요.'); ans(col, id, 'answer', v); }));
  },
  async content() {
    const meta = (await store.get('meta', 'site')) || {};
    P().innerHTML = `${head('Content', '메인 문구 · 배너')}<form class="panel" id="mf"><div class="field"><label for="mHero">메인 커버 문구</label><textarea class="inp" id="mHero">${esc(meta.heroText || '')}</textarea><span class="hint">비우면 기본 문구가 보여요.</span></div><div class="field"><label for="mFeat">이달의 추천 여행지</label><select class="inp" id="mFeat">${D.REGIONS.map((r) => `<option value="${r.id}" ${meta.featured === r.id ? 'selected' : ''} ${r.status !== 'open' ? 'disabled' : ''}>${r.name}</option>`).join('')}</select></div><button class="btn">저장</button></form>
      <p class="small muted">공지사항 · 매거진 · 추천 여행지 내용은 왼쪽 콘텐츠 메뉴에서 관리해요.</p>`;
    $('#mf').onsubmit = async (e) => { e.preventDefault(); await store.set('meta', 'site', { heroText: $('#mHero').value.trim(), featured: $('#mFeat').value, updatedAt: nowISO() }); toast('저장했어요.'); };
  },
  async setup() {
    const counts = {}; for (const t of CATALOG_TYPES) { try { counts[t] = (await store.all(t)).length; } catch { counts[t] = '?'; } }
    P().innerHTML = `${head('Setup', '초기 데이터 · 설정')}
      <div class="panel"><h3 class="h3" style="font-size:17px">Firestore 콘텐츠 현황</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>컬렉션</th><th class="r">DB 문서 수</th><th class="r">기본 데이터</th></tr></thead><tbody>${CATALOG_TYPES.map((t) => `<tr><td>${t}</td><td class="r num">${counts[t]}</td><td class="r num">${(D[{ regions: 'REGIONS', destinations: 'DESTINATIONS', spots: 'SPOTS', courses: 'COURSES', stays: 'STAYS', products: 'PRODUCTS', shop: 'SHOP', articles: 'ARTICLES', partners: 'PARTNERS', coupons: 'COUPONS', notices: 'NOTICES' }[t]] || []).length}</td></tr>`).join('')}</tbody></table></div>
        <p class="small muted" style="margin:12px 0">DB가 비어 있는 컬렉션은 사이트가 기본 데이터(assets/js/data.js)를 보여 줘요. 관리자 화면에서 수정하려면 먼저 초기 데이터를 DB에 올려 주세요.</p>
        <button class="btn" id="seed">비어 있는 컬렉션에 초기 데이터 올리기</button> <button class="btn danger sm" id="seedAll">전체 덮어쓰기</button></div>
      <div class="panel"><h3 class="h3" style="font-size:17px">기본 이미지 동기화</h3><p class="small muted" style="margin-bottom:12px">assets/js/data.js에 새로 넣은 이미지 경로(사진 · 설명 · 갤러리)만 DB에 반영해요. 이름 · 가격 · 설명 같은 다른 내용은 바꾸지 않아요. 이미지 파일을 새로 올린 뒤 한 번 눌러 주세요.</p><button class="btn" id="syncImg">이미지만 동기화</button></div>
      <div class="panel"><h3 class="h3" style="font-size:17px">권한 구조</h3><ul class="bul"><li><b>고객</b> — 본인 예약 · 주문 · 리뷰 · 문의만 읽고 쓸 수 있어요.</li><li><b>제휴사</b> — 연결된 제휴사의 예약만 보고 상태 메모를 남길 수 있어요.</li><li><b>관리자</b> — 전체 데이터 관리. 첫 관리자는 Firebase 콘솔의 users 문서에서 role을 admin으로 바꿔 지정해요.</li></ul><p class="small muted">권한은 화면이 아니라 Firestore 보안 규칙(firestore.rules)이 서버에서 확인해요.</p></div>`;
    const seed = async (overwrite) => { if (overwrite && !(await confirmBox('전체 덮어쓰기', 'DB의 콘텐츠를 기본 데이터로 모두 덮어써요. 관리자 화면에서 고친 내용이 사라질 수 있어요.', '덮어쓰기', true))) return;
      let n = 0; try { for (const t of CATALOG_TYPES) { if (!overwrite && counts[t] > 0) continue; const list = D[{ regions: 'REGIONS', destinations: 'DESTINATIONS', spots: 'SPOTS', courses: 'COURSES', stays: 'STAYS', products: 'PRODUCTS', shop: 'SHOP', articles: 'ARTICLES', partners: 'PARTNERS', coupons: 'COUPONS', notices: 'NOTICES' }[t]] || [];
        for (const [i, it] of list.entries()) { const id = t === 'coupons' ? it.code : it.id; await store.set(t, id, { ...JSON.parse(JSON.stringify(it)), order: i, status: it.status || 'on' }, false); n++; } }
      } catch (e) { console.error(e); clearCatalogCache(); modal(`<h3>일부만 올라갔어요</h3><p class="muted">${n}개를 올린 뒤 멈췄어요. 오류: ${esc(e.code || e.message || e)}</p>`); return; }
      clearCatalogCache(); toast(`${n}개 문서를 올렸어요.`); V.setup(); };
    $('#seed').onclick = () => seed(false); $('#seedAll').onclick = () => seed(true);
    $('#syncImg').onclick = async () => {
      const MAP = { regions: 'REGIONS', destinations: 'DESTINATIONS', spots: 'SPOTS', courses: 'COURSES', stays: 'STAYS', products: 'PRODUCTS', shop: 'SHOP', articles: 'ARTICLES' };
      const pick = (o) => ({ img: o.img ?? null, alt: o.alt ?? '', ...(o.gallery ? { gallery: JSON.parse(JSON.stringify(o.gallery)) } : {}), imgNote: o.imgNote ?? null });
      let n = 0;
      try {
        for (const [t, key] of Object.entries(MAP)) {
          for (const it of D[key] || []) {
            const cur = await store.get(t, it.id); if (!cur) continue;
            const patch = pick(it);
            if (t === 'stays' && Array.isArray(cur.rooms)) patch.rooms = cur.rooms.map((r) => { const d = (it.rooms || []).find((x) => x.id === r.id); return d ? { ...r, ...pick(d) } : r; });
            await store.set(t, it.id, patch, true); n++;
          }
        }
      } catch (e) { console.error(e); clearCatalogCache(); modal(`<h3>일부만 반영됐어요</h3><p class="muted">${n}개를 반영한 뒤 멈췄어요. 오류: ${esc(e.code || e.message || e)}</p>`); return; }
      clearCatalogCache(); toast(`${n}개 문서의 이미지를 동기화했어요.`);
    };
  },
};
function bkTable(l) {
  if (!l.length) return '<div class="empty"><h4>예약이 없어요</h4></div>';
  setTimeout(() => $$('[data-bk]').forEach((b) => (b.onclick = () => bookingModal(DB.bookings.find((x) => x.id === b.dataset.bk)))));
  return `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>예약 번호</th><th>예약자</th><th>상품</th><th>이용일</th><th class="r">금액</th><th>예약</th><th>결제</th><th>요청</th><th></th></tr></thead><tbody>${l.map((b) => `<tr><td class="num">${esc(b.no)}</td><td>${esc(b.guest?.name)}</td><td>${esc(b.itemName)}</td><td>${fmtDate(b.date, false)}</td><td class="r num">${won(b.amounts.total)}</td><td>${stBadge(BK_STATUS, b.status)}</td><td>${stBadge(PAY_STATUS, b.paymentStatus)}</td><td>${b.request?.status === 'requested' ? `<span class="st requested">${REQ_LABEL[b.request.type]}</span>` : ''}</td><td><button class="btn ghost sm" data-bk="${b.id}">관리</button></td></tr>`).join('')}</tbody></table></div>`;
}
function bookingModal(b) {
  const partnerOnly = !isAdmin();
  const m = modal(`<h3>예약 ${esc(b.no)}</h3><table class="info-tbl" style="margin-bottom:16px"><tr><th>상품</th><td>${esc(b.itemName)}</td></tr><tr><th>이용일 · 인원</th><td>${fmtDate(b.date)}${b.nights ? ` · ${b.nights}박` : ''} · 성인 ${b.adults}${b.children ? ` · 어린이 ${b.children}` : ''}</td></tr><tr><th>예약자</th><td>${esc(b.guest.name)} · ${esc(b.guest.phone)} · ${esc(b.guest.email)}</td></tr>${b.requestNote ? `<tr><th>요청사항</th><td>${esc(b.requestNote)}</td></tr>` : ''}<tr><th>금액</th><td>${won(b.amounts.total)} · ${esc(PAY_METHODS[b.payMethod] || '')}</td></tr>${b.request ? `<tr><th>${REQ_LABEL[b.request.type]}</th><td>${esc(b.request.reason)} <span class="small muted">${fmtDT(b.request.at)} · ${b.request.status === 'requested' ? '처리 대기' : '처리 완료'}</span></td></tr>` : ''}</table>
    <div class="frow"><div class="field"><label for="mSt">예약 상태</label><select class="inp" id="mSt">${Object.entries(BK_STATUS).map(([k, [t]]) => `<option value="${k}" ${b.status === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
    ${partnerOnly ? '' : `<div class="field"><label for="mPay">결제 상태</label><select class="inp" id="mPay">${Object.entries(PAY_STATUS).filter(([k]) => k !== 'none').map(([k, [t]]) => `<option value="${k}" ${b.paymentStatus === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div>`}</div>
    ${partnerOnly ? '' : `<div class="frow"><div class="field"><label for="mRef">환불 금액</label><input class="inp" id="mRef" type="number" min="0" value="${b.refund?.amount || ''}" placeholder="0"></div><div class="field"><label for="mRefN">환불 메모</label><input class="inp" id="mRefN" value="${esc(b.refund?.note || '')}"></div></div>`}
    ${b.request?.status === 'requested' ? `<div class="field"><label for="mRep">요청 답변 (고객에게 보여요)</label><input class="inp" id="mRep" placeholder="예: 취소 접수됐어요. 환불 70% 안내드려요."></div><label class="check"><input type="checkbox" id="mDone"> 요청 처리 완료로 표시</label>` : ''}
    <div class="field"><label for="mMemo">내부 메모</label><input class="inp" id="mMemo" value="${esc(partnerOnly ? b.partnerMemo || '' : b.adminMemo || '')}"></div>
    <div class="acts"><button class="btn ghost sm" data-close>닫기</button><button class="btn sm" id="mSave">저장</button></div>`, { wide: true });
  m.querySelector('#mSave').onclick = async () => {
    const st = $('#mSt').value; const hist = [...(b.history || [])];
    const patch = { status: st };
    if (st !== b.status) hist.push({ at: nowISO(), by: partnerOnly ? 'partner' : 'admin', action: `예약 상태 → ${BK_STATUS[st][0]}` });
    if (!partnerOnly) { const ps = $('#mPay').value; patch.paymentStatus = ps; if (ps !== b.paymentStatus) hist.push({ at: nowISO(), by: 'admin', action: `결제 상태 → ${PAY_STATUS[ps][0]}` }); const ra = Number($('#mRef').value || 0); if (ra || $('#mRefN').value) patch.refund = { amount: ra, note: $('#mRefN').value.trim(), at: nowISO() }; patch.adminMemo = $('#mMemo').value.trim(); }
    else patch.partnerMemo = $('#mMemo').value.trim();
    if ($('#mDone')?.checked || $('#mRep')?.value) { if (!partnerOnly) { patch.request = { ...b.request, reply: $('#mRep').value.trim(), status: $('#mDone').checked ? 'done' : 'requested' }; if ($('#mDone').checked) hist.push({ at: nowISO(), by: 'admin', action: `${REQ_LABEL[b.request.type]} 처리 완료` }); } }
    patch.history = hist;
    try { await store.update('bookings', b.id, patch); closeModal(); toast('저장했어요.'); await loadOps(); route(); } catch (e) { console.warn(e); toast('저장하지 못했어요. 권한을 확인해 주세요.'); }
  };
}
function orderModal(o) {
  const m = modal(`<h3>주문 ${esc(o.no)}</h3><table class="info-tbl" style="margin-bottom:16px"><tr><th>상품</th><td>${o.items.map((i) => `${esc(i.name)}${i.opt ? ` (${esc(i.opt)})` : ''} × ${i.qty}`).join('<br>')}</td></tr><tr><th>금액</th><td>${won(o.amounts.total)} · ${esc(PAY_METHODS[o.payMethod])}</td></tr><tr><th>배송지</th><td>${esc(o.shipTo.name)} · ${esc(o.shipTo.phone)}<br>(${esc(o.shipTo.zip)}) ${esc(o.shipTo.addr1)} ${esc(o.shipTo.addr2)} ${o.shipTo.memo ? `· ${esc(o.shipTo.memo)}` : ''}</td></tr>${o.request ? `<tr><th>${REQ_LABEL[o.request.type]}</th><td>${esc(o.request.reason)} · ${o.request.status === 'requested' ? '처리 대기' : '처리 완료'}</td></tr>` : ''}</table>
    <div class="frow"><div class="field"><label for="oSt">배송 · 주문 상태</label><select class="inp" id="oSt">${Object.entries(ORDER_STATUS).map(([k, [t]]) => `<option value="${k}" ${o.status === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div><div class="field"><label for="oPay">결제 상태</label><select class="inp" id="oPay">${Object.entries(PAY_STATUS).filter(([k]) => k !== 'none').map(([k, [t]]) => `<option value="${k}" ${o.paymentStatus === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
    <div class="frow"><div class="field"><label for="oCour">택배사</label><input class="inp" id="oCour" value="${esc(o.courier || '')}" placeholder="예: OO택배"></div><div class="field"><label for="oTrk">송장번호</label><input class="inp" id="oTrk" value="${esc(o.tracking || '')}"></div></div>
    <div class="frow"><div class="field"><label for="oRef">환불 금액</label><input class="inp" id="oRef" type="number" min="0" value="${o.refund?.amount || ''}"></div><div class="field"><label for="oRep">요청 답변</label><input class="inp" id="oRep" value="${esc(o.request?.reply || '')}"></div></div>
    ${o.request?.status === 'requested' ? '<label class="check"><input type="checkbox" id="oDone"> 요청 처리 완료로 표시</label>' : ''}
    <div class="acts"><button class="btn ghost sm" data-close>닫기</button><button class="btn sm" id="oSave">저장</button></div>`, { wide: true });
  m.querySelector('#oSave').onclick = async () => {
    const st = $('#oSt').value, ps = $('#oPay').value; const hist = [...(o.history || [])];
    if (st !== o.status) hist.push({ at: nowISO(), by: 'admin', action: `주문 상태 → ${ORDER_STATUS[st][0]}` });
    if (ps !== o.paymentStatus) hist.push({ at: nowISO(), by: 'admin', action: `결제 상태 → ${PAY_STATUS[ps][0]}` });
    const patch = { status: st, paymentStatus: ps, courier: $('#oCour').value.trim(), tracking: $('#oTrk').value.trim(), history: hist };
    if (st === 'delivered' && o.status !== 'delivered') patch.deliveredAt = nowISO();
    const ra = Number($('#oRef').value || 0); if (ra) patch.refund = { amount: ra, at: nowISO() };
    if (o.request && ($('#oRep').value || $('#oDone')?.checked)) patch.request = { ...o.request, reply: $('#oRep').value.trim(), status: $('#oDone')?.checked ? 'done' : o.request.status };
    try { await store.update('orders', o.id, patch); closeModal(); toast('저장했어요.'); await loadOps(); route(); } catch (e) { console.warn(e); toast('저장하지 못했어요.'); }
  };
}

/* 범용 콘텐츠 편집기 */
async function crud(type) {
  const sc = SCHEMA[type]; let list = [];
  try { list = (await store.all(type)).sort((a, b) => (a.order ?? 999) - (b.order ?? 999)); } catch {}
  const seeded = list.length > 0;
  if (!seeded) list = await catalog(type, { includeHidden: true });
  P().innerHTML = `${head(type, sc.label, `<button class="btn sm" id="addNew" ${seeded ? '' : 'disabled'}>+ 새로 등록</button>`)}
    ${seeded ? '' : `<p class="note warn" style="margin-bottom:16px">아직 DB에 초기 데이터가 없어 기본 데이터를 보여 주고 있어요. <a class="link" href="#setup">초기 데이터 올리기</a>를 먼저 해 주세요.</p>`}
    <input class="inp" id="q" placeholder="검색" style="max-width:280px;min-height:38px;margin-bottom:12px">
    <div class="tbl-wrap"><table class="tbl"><thead><tr>${sc.cols.map(([, t]) => `<th>${t}</th>`).join('')}<th></th></tr></thead><tbody id="tb"></tbody></table></div>`;
  const draw = (q = '') => { $('#tb').innerHTML = list.filter((r) => !q || JSON.stringify(r).includes(q)).map((r) => `<tr>${sc.cols.map(([k, , f]) => `<td>${f ? f(r[k], r) : esc(r[k] ?? '')}</td>`).join('')}<td>${seeded ? `<button class="btn ghost sm" data-ed="${esc(r.id || r.code)}">수정</button> <button class="btn danger sm" data-del="${esc(r.id || r.code)}">삭제</button>` : ''}</td></tr>`).join('');
    $$('[data-ed]').forEach((b) => (b.onclick = () => editor(type, list.find((r) => (r.id || r.code) === b.dataset.ed))));
    $$('[data-del]').forEach((b) => (b.onclick = async () => { if (!(await confirmBox('삭제', `‘${b.dataset.del}’을(를) 삭제할까요? 되돌릴 수 없어요.`, '삭제', true))) return; await store.del(type, b.dataset.del); clearCatalogCache(); toast('삭제했어요.'); crud(type); })); };
  draw(); $('#q').oninput = (e) => draw(e.target.value.trim());
  $('#addNew').onclick = () => editor(type, null);
}
function editor(type, rec) {
  const sc = SCHEMA[type]; const isNew = !rec; rec = rec || { status: 'on', demo: true, active: true };
  const fieldHTML = ([k, label, t, options]) => {
    const v = rec[k]; const id = `f_${k}`;
    if (t === 'id') return `<div class="field"><label for="${id}">${label}</label><input class="inp" id="${id}" value="${esc(v ?? rec.id ?? '')}" ${isNew ? '' : 'disabled'} pattern="[A-Za-z0-9_-]+"></div>`;
    if (t === 'textarea') return `<div class="field"><label for="${id}">${label}</label><textarea class="inp" id="${id}">${esc(v ?? '')}</textarea></div>`;
    if (t === 'number') return `<div class="field"><label for="${id}">${label}</label><input class="inp" type="number" step="any" id="${id}" value="${v ?? ''}"></div>`;
    if (t === 'check') return `<label class="check"><input type="checkbox" id="${id}" ${v ? 'checked' : ''}> ${label}</label>`;
    if (t === 'select') return `<div class="field"><label for="${id}">${label}</label><select class="inp" id="${id}">${options.map((o) => `<option value="${esc(o.v)}" ${String(v) === o.v ? 'selected' : ''}>${esc(o.t)}</option>`).join('')}</select></div>`;
    if (t === 'partner') return `<div class="field"><label for="${id}">${label}</label><select class="inp" id="${id}"><option value="">-</option>${DB.partners.map((p) => `<option value="${p.id}" ${v === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div>`;
    if (t === 'image') return `<div class="field"><label for="${id}">${label}</label><select class="inp" id="${id}"><option value="">(사진 없음)</option>${IMAGES.map((src) => `<option ${v === src ? 'selected' : ''}>${src}</option>`).join('')}</select><span class="hint">새 사진은 깃허브 images 폴더에 올린 뒤 이름을 목록에 추가해요. (Storage는 유료 요금제)</span></div>`;
    if (t === 'list') return `<div class="field"><label for="${id}">${label}</label><textarea class="inp" id="${id}">${esc((v || []).join('\n'))}</textarea></div>`;
    if (t === 'nums') return `<div class="field"><label for="${id}">${label}</label><input class="inp" id="${id}" value="${esc((v || []).join(','))}"></div>`;
    if (t === 'json') return `<div class="field"><label for="${id}">${label}</label><textarea class="inp" id="${id}" style="font-family:ui-monospace,monospace;font-size:12.5px;min-height:140px">${esc(v == null ? '' : JSON.stringify(v, null, 2))}</textarea></div>`;
    return `<div class="field"><label for="${id}">${label}</label><input class="inp" id="${id}" value="${esc(v ?? '')}"></div>`;
  };
  const m = modal(`<h3>${sc.label} ${isNew ? '등록' : '수정'}</h3><form id="edf" novalidate>${sc.fields.map(fieldHTML).join('')}<p class="ferr" id="edErr"></p><div class="acts"><button type="button" class="btn ghost sm" data-close>닫기</button><button class="btn sm">저장</button></div></form>`, { wide: true });
  m.querySelector('#edf').onsubmit = async (e) => {
    e.preventDefault(); const out = { ...rec };
    try {
      for (const [k, label, t] of sc.fields) { const el = $(`#f_${k}`); if (!el) continue;
        if (t === 'number') out[k] = el.value === '' ? null : Number(el.value);
        else if (t === 'check') out[k] = el.checked;
        else if (t === 'list') out[k] = el.value.split('\n').map((x) => x.trim()).filter(Boolean);
        else if (t === 'nums') out[k] = el.value.split(',').map((x) => x.trim()).filter((x) => x !== '').map(Number);
        else if (t === 'json') { if (el.value.trim()) { try { out[k] = JSON.parse(el.value); } catch { throw new Error(`‘${label}’의 JSON 형식이 올바르지 않아요.`); } } else out[k] = null; }
        else out[k] = el.value.trim(); }
      const idKey = sc.idKey || 'id'; const id = (out[idKey] || '').trim();
      if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new Error('ID는 영문 · 숫자 · - · _ 만 쓸 수 있어요.');
      if (isNew && (await store.get(type, id))) throw new Error('이미 있는 ID예요.');
      if (type === 'coupons') out.code = id.toUpperCase(); else out.id = id;
      if (isNew) out.order = Date.now() % 100000 + 1000;
      delete out._rating; delete out._rvCount;
      await store.set(type, type === 'coupons' ? out.code : id, out, false); clearCatalogCache(); closeModal(); toast('저장했어요.'); crud(type);
    } catch (err) { $('#edErr').textContent = err.message || '저장하지 못했어요.'; }
  };
}

/* 제휴사 화면 */
async function partnerView() {
  const pid = S.profile.partnerId; const partner = (await catalog('partners', { includeHidden: true })).find((p) => p.id === pid);
  let bk = []; try { bk = (await store.where('bookings', 'partnerId', pid)).sort(byNewest); } catch (e) { console.warn(e); }
  DB.bookings = bk;
  const sales = bk.filter((b) => ['confirmed', 'completed'].includes(b.status)).reduce((s, b) => s + paidAmt(b), 0);
  $('#main').innerHTML = `<div class="wrap" style="padding-bottom:90px">${head('Partner', `${esc(partner?.name || pid || '제휴사')} 파트너 센터`)}
    <div class="kpis"><div><small>전체 예약</small><b class="num">${bk.length}</b></div><div><small>결제 대기</small><b class="num">${bk.filter((b) => b.paymentStatus === 'test_pending').length}</b></div><div><small>확정 매출</small><b class="num">${num(sales)}</b></div><div><small>정산 예정</small><b class="num">${num(Math.round(sales * (1 - (partner?.commission || 0))))}</b></div></div>
    <div id="pane">${bkTable(bk)}</div><p class="small muted">제휴사는 예약 상태와 메모만 바꿀 수 있어요. 결제 · 환불은 WAVE Local 관리자가 처리해요.</p></div>`;
}

function shell(active) {
  $('#main').innerHTML = `<div class="wrap"><div class="lay"><nav class="lnb" aria-label="관리자 메뉴"><div class="who"><b>${esc(S.profile?.name)} · 관리자</b><small>${esc(S.user.email)}</small></div>${MENU.map(([h, items]) => `<h6>${h}</h6>${items.map(([k, t]) => `<a href="#${k}" class="${k === active ? 'on' : ''}">${t}</a>`).join('')}`).join('')}</nav><section id="pane"></section></div></div>`;
}
async function route() {
  const k = location.hash.slice(1) || 'dashboard';
  shell(k);
  if (SCHEMA[k]) await crud(k); else await (V[k] || V.dashboard)();
}
addEventListener('hashchange', () => { if (isAdmin()) route(); });
onUser(async (u) => {
  document.title = '관리자 | WAVE Local';
  if (!u) { $('#main').innerHTML = `<div class="err-page wrap"><div class="kicker">Admin</div><h1>관리자 로그인</h1><p class="muted">관리자 · 제휴사 계정으로 로그인해 주세요.</p><button class="btn" data-login style="margin-top:20px">로그인</button></div>`; return; }
  if (store.mode !== 'cloud') { $('#main').innerHTML = `<div class="err-page wrap" style="max-width:720px"><div class="kicker">Admin</div><h1>Firestore 연결이 필요해요</h1><p class="muted">관리자 기능은 클라우드 데이터베이스(Firestore)가 켜져 있어야 써요. 운영 가이드의 ‘Firestore 켜기’ 단계를 진행해 주세요.</p></div>`; return; }
  if (isPartner()) { await partnerView(); return; }
  if (!isAdmin()) { $('#main').innerHTML = `<div class="err-page wrap" style="max-width:720px"><div class="kicker">Admin</div><h1>접근 권한이 없어요</h1><p class="muted">관리자 · 제휴사 계정만 들어올 수 있어요.</p><p class="small muted" style="margin-top:14px">운영자라면 Firebase 콘솔 → Firestore → users → <b class="num">${esc(u.uid)}</b> 문서의 role 값을 <b>admin</b>으로 바꾼 뒤 새로고침하세요.</p><a class="btn line" href="index.html" style="margin-top:20px">홈으로</a></div>`; return; }
  await loadOps(); DB.partners = await catalog('partners', { includeHidden: true });
  route();
});
done();
