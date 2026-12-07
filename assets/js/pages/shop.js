import { boot, done, $, $$, catalog, shopCard, qs, pager, shopStock, attachRatings, D } from '../core.js';

await boot({ nav: 'shop', crumbs: [['SHOP', 'shop.html']] });
const items = await attachRatings([...(await catalog('shop'))], 'shop');
let cat = D.SHOP_CATS[qs('cat')] ? qs('cat') : 'all', sort = 'rec', hideSold = false, page = 1;
$('#main').innerHTML = `
<header class="page-head"><div><div class="k">Local Shop</div><h1>여행을 오래 기억하는 <b>로컬 숍</b></h1><p>프리미엄 가이드북, 로컬 굿즈, 지역 특산품. 50,000원 이상 주문하면 무료 배송이에요.</p></div></header>
<div class="wrap" style="padding-bottom:90px">
  <p class="note warn" style="margin-bottom:24px">숍 상품은 <b>예시 상품</b>이에요. 사진 대신 목업 그래픽을 쓰고, 가격 · 재고는 테스트 데이터예요. 주문은 접수되지만 결제는 테스트 모드예요.</p>
  <div class="toolbar"><div class="tabs">${[['all', '전체'], ...Object.entries(D.SHOP_CATS)].map(([k, t]) => `<button data-c="${k}" class="${k === cat ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><label class="check small" style="padding:0"><input type="checkbox" id="hide"> 품절 상품 빼기</label><select class="inp" id="sort" style="width:auto;min-height:38px" aria-label="정렬"><option value="rec">추천순</option><option value="new">최신순</option><option value="low">가격 낮은 순</option><option value="high">가격 높은 순</option><option value="rating">평점 높은 순</option></select></div></div>
  <p class="count" id="cnt" style="margin-bottom:16px"></p><div id="list"></div><div id="pg"></div>
</div>`;
const PER = 8;
function render() {
  let l = items.filter((s) => (cat === 'all' || s.cat === cat) && (!hideSold || shopStock(s) > 0));
  const idx = (s) => items.indexOf(s);
  l.sort({ rec: (a, b) => idx(a) - idx(b), new: (a, b) => idx(b) - idx(a), low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, rating: (a, b) => (b._rating || 0) - (a._rating || 0) || idx(a) - idx(b) }[sort]);
  $('#cnt').textContent = `${l.length}개 상품`;
  $('#list').innerHTML = l.length ? `<div class="grid g4 keep2">${l.slice((page - 1) * PER, page * PER).map(shopCard).join('')}</div>` : `<div class="empty"><h4>조건에 맞는 상품이 없어요</h4><p>다른 카테고리를 둘러보세요.</p></div>`;
  $('#pg').innerHTML = pager(l.length, page, PER, (p) => { page = p; render(); });
  history.replaceState(null, '', `shop.html${cat !== 'all' ? `?cat=${cat}` : ''}`);
}
$$('[data-c]').forEach((b) => (b.onclick = () => { cat = b.dataset.c; page = 1; $$('[data-c]').forEach((x) => x.classList.toggle('on', x === b)); render(); }));
$('#sort').onchange = (e) => { sort = e.target.value; render(); };
$('#hide').onchange = (e) => { hideSold = e.target.checked; page = 1; render(); };
render();
done();
