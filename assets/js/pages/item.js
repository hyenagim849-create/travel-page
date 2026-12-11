import { SHOP_MEDIA, boot, done, $, $$, esc, catalog, findIn, qs, notFound, heartBtn, won, priceHTML, mockHTML, shopStock, shopCard, cart, trackRecent, toast, store, S, requireLogin, fmtDate, maskName, byNewest, addDays, today0, D } from '../core.js';
import { reviewsBlock } from '../reviews.js';
import { policyTable } from '../widgets.js';

const id = qs('id');
await boot({ nav: 'shop', crumbs: [['로컬숍', 'shop.html'], ['상품', '#']], mbar: true });
const s = id && (await findIn('shop', id));
if (!s || s.status === 'off') { notFound($('#main'), '상품'); done(); }
else {
  document.title = `${s.name} | WAVE Local Shop`; trackRecent('shop', s.id);
  $('.crumbs [aria-current]').textContent = D.SHOP_CATS[s.cat];
  const items = await catalog('shop');
  const opt = s.options?.[0];
  let sel = opt ? (opt.values.find((v) => v.stock > 0) || opt.values[0]).v : '', qty = 1, view = 0;
  const stockOf = () => (opt ? Number(opt.values.find((v) => v.v === sel)?.stock || 0) : Number(s.stock || 0));
  const addOf = () => (opt ? Number(opt.values.find((v) => v.v === sel)?.add || 0) : 0);
  const unit = () => s.price + addOf();
  const bizDays = (n) => { let d = today0(), k = 0; while (k < n) { d = addDays(d, 1); if (d.getDay() % 6) k++; } return d; };
  const eta = `${fmtDate(bizDays(2), true)} ~ ${fmtDate(bizDays(4), true)} 도착 예상 (테스트 기준)`;
  const media = SHOP_MEDIA[s.id];
  const views = media ? media.gallery.map((g) => g.label) : s.img ? ['AI 목업', '그래픽'] : s.mock === 'bag' ? ['내추럴', '네이비'] : ['정면', '연출'];
  $('#main').innerHTML = `
  <div class="wrap"><div class="detail two">
    <div>
      <div class="ph" id="mainView" style="aspect-ratio:1;border:1px solid var(--line)">${mockHTML(s, 0)}</div>
      <div style="display:flex;gap:8px;margin-top:10px">${views.map((v, i) => `<button class="ph" data-v="${i}" style="width:84px;aspect-ratio:1;border:1px solid ${i ? 'var(--line)' : 'var(--navy)'};padding:0" aria-label="${v} 보기">${mockHTML(s, i)}</button>`).join('')}</div>
      <p class="small muted" id="viewNote" style="margin-top:8px">${media ? esc(media.gallery[0].note || media.note) : s.img ? 'AI로 만든 목업 이미지와 그래픽이에요. 실제 판매 상품 사진이 아니에요.' : '실제 상품 사진이 아닌 목업 그래픽이에요.'}</p>
    </div>
    <div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><span class="chip demo">예시 상품 · 테스트 가격</span><span class="chip plain">${esc(D.SHOP_CATS[s.cat])}</span></div>
      <h1 style="font-size:28px;font-weight:600;color:var(--navy);line-height:1.4">${esc(s.name)}</h1><p class="muted" style="margin:6px 0 14px">${esc(s.summary)}</p>
      <div id="priceBox"></div>
      <table class="info-tbl" style="margin-top:16px"><tr><th>배송비</th><td>${won(D.SHIPPING.fee)} · ${won(D.SHIPPING.freeOver)} 이상 무료</td></tr><tr><th>배송 예정</th><td>${eta}</td></tr><tr><th>재고</th><td id="stockTd"></td></tr></table>
      ${opt ? `<div class="field" style="margin-top:18px"><label for="optSel">${esc(opt.name)}</label><select class="inp" id="optSel">${opt.values.map((v) => `<option value="${esc(v.v)}" ${v.v === sel ? 'selected' : ''} ${v.stock > 0 ? '' : 'disabled'}>${esc(v.v)}${v.add ? ` (+${won(v.add)})` : ''}${v.stock > 0 ? (v.stock <= 5 ? ` · 잔여 ${v.stock}` : '') : ' · 품절'}</option>`).join('')}</select>${media?.optionNote ? `<p class="hint" id="optNote" style="margin-top:6px">${esc(media.optionNote)}</p>` : ''}</div>` : ''}
      <div style="display:flex;justify-content:space-between;align-items:center;margin:14px 0"><span class="small">수량</span><span class="qty"><button type="button" id="qm" aria-label="수량 줄이기">−</button><span id="qv">1</span><button type="button" id="qp" aria-label="수량 늘리기">+</button></span></div>
      <div class="total" style="border-top:1px solid var(--line)"><span class="muted">상품 금액</span><b class="num" id="sum" style="font-family:var(--en);font-size:28px;color:var(--navy)"></b></div>
      <div style="display:grid;grid-template-columns:auto 1fr 1fr;gap:8px;margin-top:14px">${heartBtn('shop', s.id).replace('class="heart', 'style="position:static;width:48px;height:48px;box-shadow:none;border:1px solid var(--line2)" class="heart')}<button class="btn line" id="addCart">장바구니 담기</button><button class="btn" id="buyNow">바로 구매하기</button></div>
      <p class="ferr" id="itErr" style="margin-top:8px"></p>
    </div>
  </div></div>
  <nav class="subnav"><div class="wrap">${[['desc', '상품 설명'], ['spec', '소재 · 규격'], ['ship', '배송 · 교환 · 반품'], ['reviews', '리뷰'], ['qna', 'Q&A'], ['related', '관련 상품']].map(([k, t]) => `<a href="#${k}">${t}</a>`).join('')}</div></nav>
  <div class="wrap"><div class="detail" style="grid-template-columns:1fr"><div class="main" style="max-width:860px">
    <section id="desc"><h2 class="h3">상품 설명 <small>Description</small></h2><p>${esc(s.desc)}</p>${media ? '' : `<div style="aspect-ratio:16/7;margin-top:20px;border:1px solid var(--line)" class="ph">${mockHTML(s, 1)}</div>`}</section>
    <section id="spec"><h2 class="h3">소재 · 규격 <small>Spec</small></h2><table class="info-tbl">${s.spec.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}${opt ? `<tr><th>${esc(opt.name)}</th><td>${opt.values.map((v) => esc(v.v)).join(' · ')}</td></tr>` : ''}</table></section>
    <section id="ship"><h2 class="h3">배송 · 교환 · 반품 <small>Shipping</small></h2><table class="info-tbl"><tr><th>배송 방법</th><td>${esc(D.SHIPPING.courier)}</td></tr><tr><th>출고</th><td>${esc(D.SHIPPING.dispatch)}</td></tr><tr><th>배송비</th><td>${won(D.SHIPPING.fee)} (${won(D.SHIPPING.freeOver)} 이상 무료)</td></tr></table><div style="margin-top:18px">${policyTable('shop')}</div>${s.food ? '<p class="note" style="margin-top:14px">식품은 개봉 후 단순 변심 반품이 어려워요.</p>' : ''}</section>
    <section id="reviews"><h2 class="h3">상품 리뷰 <small>Reviews</small></h2><div id="rv"></div></section>
    <section id="qna"><h2 class="h3">상품 Q&amp;A <small>Questions</small></h2><div id="qnaBox"></div></section>
    <section id="related"><h2 class="h3">함께 보면 좋은 상품 <small>Related</small></h2><div class="grid g3 keep2">${items.filter((x) => x.id !== s.id).slice(0, 3).map(shopCard).join('')}</div></section>
  </div></div></div>
  <div class="mbar"><div><div class="small muted" id="mbSub">${esc(s.name)}</div><b class="num" id="mbSum"></b></div><div style="display:flex;gap:6px"><button class="btn line sm" id="mbCart">담기</button><button class="btn sm" id="mbBuy">구매</button></div></div>`;
  const upd = () => {
    const st = stockOf(); qty = Math.max(1, Math.min(qty, Math.max(1, st), 20));
    $('#priceBox').innerHTML = priceHTML(unit(), s.orig ? s.orig + addOf() : 0);
    $('#stockTd').innerHTML = st <= 0 ? '<span class="st cancel">품절</span>' : st <= 5 ? `<span class="st pending">품절 임박 · ${st}개 남음</span> <span class="small muted">(테스트)</span>` : `<span class="st confirmed">구매 가능</span> <span class="small muted">재고 ${st}개 (테스트)</span>`;
    $('#qv').textContent = qty; $('#qm').disabled = qty <= 1; $('#qp').disabled = qty >= Math.min(st, 20);
    $('#sum').textContent = won(unit() * qty); $('#mbSum').textContent = won(unit() * qty);
    const sold = st <= 0; for (const b of ['#addCart', '#buyNow', '#mbCart', '#mbBuy']) $(b).disabled = sold;
    $('#buyNow').textContent = sold ? '품절' : '바로 구매하기';
  };
  $('#optSel')?.addEventListener('change', (e) => { sel = e.target.value; upd(); });
  $('#qm').onclick = () => { qty--; upd(); }; $('#qp').onclick = () => { qty++; upd(); };
  $$('[data-v]').forEach((b) => (b.onclick = () => { view = Number(b.dataset.v); $('#mainView').innerHTML = mockHTML(s, view); if (media && $('#viewNote')) $('#viewNote').textContent = media.gallery[view]?.note || media.note; $$('[data-v]').forEach((x) => { x.style.borderColor = x === b ? 'var(--navy)' : 'var(--line)'; x.setAttribute('aria-pressed', x === b); }); }));
  const add = async () => { if (stockOf() <= 0) return; await cart.add(s.id, sel, qty); toast(`장바구니에 담았어요 · ${s.name}${sel ? ` (${sel})` : ''} ${qty}개`); };
  const buy = () => { if (stockOf() <= 0) return; location.href = `checkout.html?buy=${encodeURIComponent(`${s.id}|${sel}|${qty}`)}`; };
  $('#addCart').onclick = add; $('#mbCart').onclick = add; $('#buyNow').onclick = buy; $('#mbBuy').onclick = buy;
  upd();
  reviewsBlock($('#rv'), 'shop', s.id, s.name);

  async function qna() {
    let list = []; try { list = (await store.where('qna', 'itemId', s.id)).filter((q) => !q.hidden).sort(byNewest); } catch (e) { console.warn(e); }
    $('#qnaBox').innerHTML = `${list.length ? list.map((q) => `<div class="rv"><div class="who"><b>${esc(maskName(q.name))}</b><span>${fmtDate(q.createdAt, false)}</span>${q.answer ? '<span class="st answered">답변 완료</span>' : '<span class="st pending">답변 대기</span>'}</div><p><b>Q.</b> ${q.secret && q.uid !== S.user?.uid ? '<span class="muted">비밀글이에요.</span>' : esc(q.q)}</p>${q.answer && !(q.secret && q.uid !== S.user?.uid) ? `<p style="background:var(--sand2);padding:12px 14px;margin-top:8px"><b>A.</b> ${esc(q.answer)}</p>` : ''}</div>`).join('') : '<div class="empty"><h4>아직 질문이 없어요</h4><p>상품에 대해 궁금한 점을 남겨 주세요.</p></div>'}
      <form id="qForm" style="margin-top:16px" novalidate><div class="field"><label for="qText">질문하기</label><textarea class="inp" id="qText" maxlength="500" placeholder="배송 · 상품 관련 질문을 남겨 주세요. 연락처 등 개인정보는 쓰지 마세요."></textarea></div><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><label class="check small"><input type="checkbox" id="qSecret"> 비밀글</label><button class="btn sm">질문 등록</button></div></form>`;
    $('#qForm').onsubmit = async (e) => { e.preventDefault(); if (!requireLogin('질문은 로그인한 회원만 남길 수 있어요.')) return; const q = $('#qText').value.trim(); if (q.length < 5) return toast('질문을 5자 이상 적어 주세요.');
      try { await store.add('qna', { itemId: s.id, itemName: s.name, uid: S.user.uid, name: S.profile?.name || '회원', q, secret: $('#qSecret').checked, answer: '', hidden: false }); toast('질문을 등록했어요. 답변은 이곳과 마이페이지에서 볼 수 있어요.'); qna(); } catch { toast('질문을 저장하지 못했어요.'); } };
  }
  qna();
  done();
}
