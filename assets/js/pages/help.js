import { boot, done, $, $$, esc, catalog, fmtDate, S, onUser, D } from '../core.js';
import { policyTable } from '../widgets.js';

await boot({ nav: 'help', crumbs: [['HELP', 'help.html'], ['고객센터', 'help.html']] });
const notices = [...(await catalog('notices'))].sort((a, b) => (b.pin - a.pin) || b.date.localeCompare(a.date));
const TABS = [['notice', '공지사항'], ['faq', '자주 묻는 질문'], ['refund', '취소 · 환불 안내'], ['inquiry', '1:1 문의']];
$('#main').innerHTML = `
<header class="page-head"><div><div class="k">Customer Service</div><h1><b>고객센터</b></h1><p>${esc(D.BIZ.hours)} · ${esc(D.BIZ.tel)} · 가상 고객센터예요</p></div></header>
<div class="wrap" style="padding-bottom:90px">
  <div class="tabs" style="margin-bottom:30px" role="tablist">${TABS.map(([k, t]) => `<a href="#${k}" data-tab="${k}" role="tab">${t}</a>`).join('')}</div>
  <div id="pane"></div>
</div>`;
let faqCat = '전체', faqQ = '';
const V = {
  notice() { return `<div class="faq">${notices.map((n) => `<details ${n.pin ? 'open' : ''}><summary>${n.pin ? '<span class="badge gold" style="margin-right:8px">필독</span>' : ''}${esc(n.title)} <span class="small muted" style="font-weight:400">· ${fmtDate(n.date, false)}</span></summary><div class="a">${esc(n.body)}</div></details>`).join('')}</div>`; },
  faq() {
    const cats = ['전체', ...new Set(D.FAQS.map((f) => f.cat))];
    const l = D.FAQS.filter((f) => (faqCat === '전체' || f.cat === faqCat) && (!faqQ || `${f.q} ${f.a}`.includes(faqQ)));
    return `<div class="toolbar"><div class="tabs">${cats.map((c) => `<button data-fc="${c}" class="${c === faqCat ? 'on' : ''}">${c === '예약' ? '예약 문의' : c === '결제' ? '결제 문의' : c}</button>`).join('')}</div><input class="inp" id="faqQ" placeholder="질문 검색" value="${esc(faqQ)}" style="max-width:240px;min-height:38px"></div>
      <div class="faq">${l.map((f) => `<details><summary><span class="small muted" style="font-weight:400">[${esc(f.cat)}]</span> ${esc(f.q)}</summary><div class="a">${f.a}</div></details>`).join('') || '<div class="empty"><h4>찾는 질문이 없어요</h4><p>1:1 문의로 물어봐 주세요.</p><a class="btn sm" href="#inquiry">1:1 문의</a></div>'}</div>`;
  },
  refund() { return `<p class="note warn" style="margin-bottom:24px">아래 규정은 <b>예시 규정</b>이에요. 실제 운영 전 관련 법령 · 소비자분쟁해결기준(공정거래위원회 고시) · 제휴 계약 조건에 맞춰 다시 정해요. 현재 결제 테스트 모드라 실제 환불 송금은 없어요.</p>
    <div class="grid g2">${Object.entries(D.POLICIES).map(([k, p]) => `<div class="panel" style="margin:0"><h3 class="h3" style="font-size:18px">${esc(p.name)}</h3>${policyTable(k).replace(/<p class="small muted"[\s\S]*?<\/p>/, '')}</div>`).join('')}</div>
    <h3 class="h3" style="margin-top:36px">취소 · 환불 절차</h3><ol style="padding-left:20px;display:grid;gap:6px"><li>마이페이지 → 예약 상세(또는 주문 상세)에서 <b>취소 요청</b>을 보내요.</li><li>운영자가 상품 유형별 규정에 따라 환불 금액을 확인해요.</li><li>결제 연동 후에는 결제 수단으로 환불돼요. (카드 3–7영업일 · 계좌 1–3영업일 예정)</li><li>처리 결과는 마이페이지 → 취소 · 환불 내역에서 확인할 수 있어요.</li></ol>`; },
  inquiry() { return S.user ? `<div class="panel" style="text-align:center;padding:40px"><h3 class="h3">${esc(S.profile?.name || '회원')}님, 무엇을 도와드릴까요?</h3><p class="muted">예약 · 결제 · 취소 · 배송 · 제휴 문의를 남기면 마이페이지에서 답변을 확인할 수 있어요.</p><a class="btn" href="mypage.html#inquiry" style="margin-top:16px">1:1 문의 쓰기</a></div>`
    : `<div class="panel" style="text-align:center;padding:40px"><h3 class="h3">1:1 문의는 로그인 후 이용할 수 있어요</h3><p class="muted">답변을 안전하게 전달하기 위해 회원만 문의할 수 있어요. 자주 묻는 질문도 먼저 확인해 보세요.</p><div style="display:flex;gap:10px;justify-content:center;margin-top:16px"><button class="btn" data-login>로그인 · 회원가입</button><a class="btn line" href="#faq">자주 묻는 질문</a></div></div>`; },
};
function route() {
  const k = V[location.hash.slice(1)] ? location.hash.slice(1) : 'notice';
  $$('[data-tab]').forEach((a) => { a.classList.toggle('on', a.dataset.tab === k); a.setAttribute('aria-selected', a.dataset.tab === k); });
  $('#pane').innerHTML = V[k]();
  $$('[data-fc]').forEach((b) => (b.onclick = () => { faqCat = b.dataset.fc; route(); }));
  $('#faqQ')?.addEventListener('input', (e) => { faqQ = e.target.value.trim(); const pos = e.target.selectionStart; route(); const i = $('#faqQ'); i.focus(); i.setSelectionRange(pos, pos); });
}
addEventListener('hashchange', route);
onUser(route);
done();
