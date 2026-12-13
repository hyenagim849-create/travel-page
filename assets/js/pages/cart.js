import { boot, done, $, $$, esc, catalog, cart, won, mockHTML, S, D, confirmBox, toast, onUser, shopCard } from '../core.js';

await boot({ nav: 'shop', crumbs: [['로컬숍', 'shop.html'], ['장바구니', 'cart.html']] });
const items = await catalog('shop', { includeHidden: true });
const find = (id) => items.find((x) => x.id === id);
const optInfo = (s, v) => s.options?.[0]?.values.find((x) => x.v === v);
const unit = (s, v) => s.price + Number(optInfo(s, v)?.add || 0);
const stock = (s, v) => (s.options?.[0] ? Number(optInfo(s, v)?.stock || 0) : Number(s.stock || 0));
let checked = new Set(cart.items.map((x) => x.key));

$('#main').innerHTML = `<header class="page-head"><div><div class="k">Cart</div><h1><b>장바구니</b></h1><p id="who"></p></div></header><div class="wrap" style="padding-bottom:90px"><div id="cartBox"></div></div>`;
function render() {
  $('#who').textContent = S.user ? `${S.profile?.name || '회원'}님의 장바구니는 계정에 저장돼서 다른 기기에서도 보여요.` : '로그인하지 않은 장바구니는 이 브라우저에만 저장돼요. 로그인하면 계정에 합쳐져요.';
  const list = cart.items.map((it) => ({ it, s: find(it.id) }));
  if (!list.length) { $('#cartBox').innerHTML = `<div class="empty"><h4>장바구니가 비어 있어요</h4><p>가이드북과 로컬 굿즈를 둘러보세요.</p><a class="btn" href="shop.html">로컬 숍 가기</a></div><h3 class="h3" style="margin-top:50px">이런 상품은 어때요?</h3><div class="grid g4 keep2">${items.filter((s) => s.status !== 'off').slice(0, 4).map(shopCard).join('')}</div>`; return; }
  const sel = list.filter(({ it, s }) => checked.has(it.key) && s && s.status !== 'off' && stock(s, it.opt) >= it.qty);
  const sub = sel.reduce((a, { it, s }) => a + unit(s, it.opt) * it.qty, 0);
  const ship = sub === 0 || sub >= D.SHIPPING.freeOver ? 0 : D.SHIPPING.fee;
  $('#cartBox').innerHTML = `<div class="detail" style="padding-top:0">
    <div class="main">
      <div class="toolbar" style="border-bottom:1px solid var(--line);padding-bottom:12px"><label class="check" style="padding:0"><input type="checkbox" id="all" ${checked.size === list.length ? 'checked' : ''}> 전체 선택 (${checked.size}/${list.length})</label><div style="display:flex;gap:6px"><button class="btn ghost sm" id="delSel">선택 삭제</button><button class="btn ghost sm" id="clear">장바구니 비우기</button></div></div>
      ${list.map(({ it, s }) => { if (!s) return `<div class="rv" style="display:flex;justify-content:space-between"><span class="muted">판매가 끝난 상품이에요.</span><button class="link" data-del="${esc(it.key)}" style="background:none;border:none">삭제</button></div>`;
        const st = stock(s, it.opt), short = st < it.qty, off = s.status === 'off';
        return `<div style="display:grid;grid-template-columns:24px 96px minmax(0,1fr) auto;gap:16px;align-items:center;padding:18px 0;border-bottom:1px solid var(--line)">
          <input type="checkbox" data-ck="${esc(it.key)}" ${checked.has(it.key) ? 'checked' : ''} aria-label="${esc(s.name)} 선택" style="accent-color:var(--navy);width:17px;height:17px">
          <a href="item.html?id=${s.id}" class="ph" style="aspect-ratio:1;display:block">${mockHTML(s)}</a>
          <div><a href="item.html?id=${s.id}" style="font-weight:600;color:var(--navy)">${esc(s.name)}</a>
            ${s.options?.[0] ? `<div style="margin-top:6px"><select class="inp" data-opt="${esc(it.key)}" style="min-height:34px;width:auto;max-width:100%;font-size:13px" aria-label="옵션 변경">${s.options[0].values.map((v) => `<option value="${esc(v.v)}" ${v.v === it.opt ? 'selected' : ''} ${v.stock > 0 ? '' : 'disabled'}>${esc(v.v)}${v.add ? ` (+${won(v.add)})` : ''}${v.stock > 0 ? '' : ' · 품절'}</option>`).join('')}</select></div>` : ''}
            <div style="display:flex;gap:10px;align-items:center;margin-top:8px"><span class="qty"><button data-q="-1" data-k="${esc(it.key)}" ${it.qty <= 1 ? 'disabled' : ''} aria-label="수량 줄이기">−</button><span>${it.qty}</span><button data-q="1" data-k="${esc(it.key)}" ${it.qty >= Math.min(20, st) ? 'disabled' : ''} aria-label="수량 늘리기">+</button></span>
            ${off ? '<span class="st cancel">판매 중지</span>' : st <= 0 ? '<span class="st cancel">품절</span>' : short ? `<span class="st pending">재고 ${st}개 · 수량을 줄여 주세요</span>` : ''}</div></div>
          <div style="text-align:right"><b class="num">${won(unit(s, it.opt) * it.qty)}</b><br><button class="link small" data-del="${esc(it.key)}" style="background:none;border:none;border-bottom:1px solid var(--gold);margin-top:6px">삭제</button></div></div>`; }).join('')}
      <p class="small muted" style="margin-top:14px">품절 · 재고 부족 상품은 주문에서 빠져요. 가격 · 재고는 테스트 데이터예요.</p>
    </div>
    <aside><div class="side-box"><div class="kicker">Order summary</div>
      <div class="row"><span class="muted">상품 금액 (${sel.length}종)</span><span class="num">${won(sub)}</span></div>
      <div class="row"><span class="muted">배송비</span><span class="num">${ship ? won(ship) : sub ? '무료' : '-'}</span></div>
      ${sub && sub < D.SHIPPING.freeOver ? `<p class="small" style="color:var(--gold2);padding-top:8px">${won(D.SHIPPING.freeOver - sub)} 더 담으면 무료 배송이에요.</p>` : ''}
      <div class="total"><span class="muted">결제 예정 금액</span><b class="num">${won(sub + ship)}</b></div>
      <button class="btn block" id="order" ${sel.length ? '' : 'disabled'}>선택 상품 주문하기</button><p class="small muted" style="margin-top:10px">쿠폰은 주문서에서 적용해요. 결제는 테스트 모드예요.</p>
    </div></aside></div>`;
  $('#all').onchange = (e) => { checked = e.target.checked ? new Set(cart.items.map((x) => x.key)) : new Set(); render(); };
  $$('[data-ck]').forEach((c) => (c.onchange = () => { c.checked ? checked.add(c.dataset.ck) : checked.delete(c.dataset.ck); render(); }));
  $$('[data-q]').forEach((b) => (b.onclick = async () => { const it = cart.items.find((x) => x.key === b.dataset.k); await cart.setQty(it.key, it.qty + Number(b.dataset.q)); render(); }));
  $$('[data-opt]').forEach((sEl) => (sEl.onchange = async () => { const k = sEl.dataset.opt; const wasChecked = checked.has(k); await cart.setOpt(k, sEl.value); const nk = `${k.split('|')[0]}|${sEl.value}`; checked.delete(k); if (wasChecked) checked.add(nk); toast('옵션을 바꿨어요.'); render(); }));
  $$('[data-del]').forEach((b) => (b.onclick = async () => { await cart.remove(b.dataset.del); checked.delete(b.dataset.del); render(); }));
  $('#delSel').onclick = async () => { if (!checked.size) return toast('삭제할 상품을 골라 주세요.'); await cart.removeMany([...checked]); checked.clear(); render(); };
  $('#clear').onclick = async () => { if (await confirmBox('장바구니 비우기', '담긴 상품을 모두 삭제할까요?', '비우기', true)) { await cart.clear(); checked.clear(); render(); } };
  $('#order').onclick = () => { location.href = `checkout.html?keys=${encodeURIComponent(sel.map(({ it }) => it.key).join(','))}`; };
}
onUser(() => { checked = new Set(cart.items.map((x) => x.key)); render(); });
done();
