/* WAVE Local — 메인 홈 (2026-12 트렌드 개편)
   흐름: 코스를 고르고 → 그 길 위의 숙소·체험을 예약 요청 → 장소·이야기 → 로컬숍
   기능(찜·장바구니·뉴스레터 저장·로그인·검색)은 공통 엔진(core.js)을 그대로 써요. */
import { boot, done, $, $$, esc, img, catalog, store, toast, siteMeta, D, heartBtn, priceHTML, mockHTML, fmtDate, shopStock, discountPct } from '../core.js';

await boot({ nav: 'home' });
const [products, courses, articles, stays, shop, spots, meta] = await Promise.all([
  catalog('products'), catalog('courses'), catalog('articles'), catalog('stays'), catalog('shop'), catalog('spots'), siteMeta(),
]);

const spotById = Object.fromEntries(spots.map((s) => [s.id, s]));
const stayById = Object.fromEntries(stays.map((s) => [s.id, s]));
const prodById = Object.fromEntries(products.map((p) => [p.id, p]));
const lead = courses.find((c) => c.id === 'gn-slow-1n2d') || courses[0];
const stops = (c) => (c?.plan || []).flatMap((d) => d.items.map((it) => ({ day: d.day, time: it.time, name: it.spot ? spotById[it.spot]?.name : it.stayRef ? stayById[it.stayRef]?.name : it.place, id: it.spot }))).filter((x) => x.name);
const verified = (() => { const [y, m, d] = D.VERIFIED_AT.split('-').map(Number); return `${y}년 ${m}월 ${d}일`; })();

/* ---------- 카드 ---------- */
const journeyCard = (c, i) => {
  const st = stops(c).filter((x) => x.id);
  const names = [...new Set(st.map((x) => x.name.split(' · ')[0]))];
  const bookable = (c.products || []).filter((id) => prodById[id]).length + (c.days > 1 && stays.length ? 1 : 0);
  return `<article class="h-jcard${i === 0 ? ' is-lead' : ''}">
    ${heartBtn('course', c.id)}
    <a class="h-jcard-link" href="course.html?id=${c.id}" aria-label="${esc(c.name)} 코스 보기">
      <div class="h-jcard-img">${img(c.img, c.alt, { real: true })}<span class="h-pill">${c.days === 1 ? '당일' : `${c.days - 1}박 ${c.days}일`}</span></div>
      <div class="h-jcard-body">
        <h3>${esc(c.name)}</h3>
        <ol class="h-route" aria-label="들르는 곳">${names.slice(0, 4).map((n) => `<li>${esc(n)}</li>`).join('')}${names.length > 4 ? `<li class="more">외 ${names.length - 4}곳</li>` : ''}</ol>
        <p class="h-jcard-foot">${esc(c.style)}<span>예약 가능한 숙소·체험 ${bookable}개</span></p>
      </div>
    </a>
  </article>`;
};
const placeCard = (s) => `<article class="h-place" data-cat="${s.cat}">
  ${heartBtn('spot', s.id)}
  <a href="spot.html?id=${s.id}" aria-label="${esc(s.name)} 상세 보기">
    <div class="h-place-img">${img(s.img, s.alt, { name: s.name, en: s.en, real: true })}</div>
    <h3>${esc(s.name)}</h3>
    <p>${esc(D.SPOT_CATS[s.cat] || '')}<span>${esc(s.fee.split(' (')[0].split(' · ')[0])}</span></p>
  </a>
</article>`;
const bookRow = (p) => `<a class="h-brow" href="product.html?id=${p.id}">
  <div class="h-brow-img">${img(p.img, p.alt)}</div>
  <div class="h-brow-t"><span class="h-tag">가상 상품</span><h4>${esc(p.name)}</h4>${priceHTML(p.price, p.orig, p.unit === 'room' ? '1실' : '1인')}</div>
</a>`;
const storyRow = (a) => `<a class="h-srow" href="article.html?id=${a.id}">
  <div class="h-srow-img">${img(a.img, a.alt)}</div>
  <div><span class="h-meta">${esc(D.ARTICLE_CATS[a.cat] || '')} · ${fmtDate(a.date, false)}</span><h4>${esc(a.title)}</h4></div>
</a>`;
const shopTile = (s) => {
  const stock = shopStock(s);
  return `<article class="h-shop">
    ${heartBtn('shop', s.id)}
    <a href="item.html?id=${s.id}" aria-label="${esc(s.name)} 상세 보기">
      <div class="h-shop-img ph">${mockHTML(s)}${stock <= 0 ? '<div class="soldout-veil">SOLD OUT</div>' : ''}</div>
      <span class="h-tag">예시 상품</span><h3>${esc(s.name)}</h3>${priceHTML(s.price, s.orig)}
    </a>
  </article>`;
};

/* ---------- 데이터 고르기 ---------- */
const st0 = stays[0];
const leadProducts = (lead?.products || []).map((id) => prodById[id]).filter(Boolean).slice(0, 3);
const otherProducts = products.filter((p) => !leadProducts.includes(p)).slice(0, 3 - leadProducts.length);
const bookList = [...leadProducts, ...otherProducts];
/* 홈 한 화면에서 같은 사진이 두 번 나오지 않게: 위 섹션에서 쓴 사진은 이야기 목록에서 건너뛰어요 */
const HERO_IMG = 'images/sea-pink.jpg';
const usedImg = new Set([HERO_IMG, ...courses.map((c) => c.img), st0?.img, ...bookList.map((p) => p.img), ...spots.slice(0, 8).map((s) => s.img)].filter(Boolean));
const freshStories = articles.filter((a) => !a.img || !usedImg.has(a.img));
const story = freshStories[0];
const storyList = freshStories.slice(1, 4);
const ticket = stops(lead).slice(0, 5);
const PLACE_TABS = [['all', '전체'], ['beach', '바다'], ['heritage', '고택·문화유산'], ['cafe', '카페'], ['food', '맛집'], ['market', '시장']].filter(([k]) => k === 'all' || spots.some((s) => s.cat === k));

const GAME_URL = 'https://hyenagim849-create.github.io/wave-game/';
$('#main').innerHTML = `
<section class="h-hero" aria-labelledby="hTitle"><div class="wrap h-hero-in">
  <div class="h-hero-copy">
    <p class="h-hero-kicker"><span class="dot" aria-hidden="true"></span>이번 달 여행지 · 강릉</p>
    <h1 id="hTitle">강릉, 걸어 본 길만<br>소개해요</h1>
    <p class="h-hero-lead">${esc(meta.heroText || '에디터가 직접 다녀온 코스를 고르고, 그 길 위의 숙소와 체험까지 한 번에 예약 요청하세요.')}</p>
    <form class="h-plan" id="planForm" aria-label="코스 찾기">
      <fieldset><legend class="sr">여행 기간</legend>
        <label><input type="radio" name="days" value="1"><span>당일</span></label>
        <label><input type="radio" name="days" value="2" checked><span>1박 2일</span></label>
      </fieldset>
      <button type="submit" class="h-btn">코스 찾기</button>
    </form>
    <p class="h-hero-note">장소 정보는 ${verified}에 다시 확인했어요. 숙소·체험은 가상 상품이라 예약 요청만 접수돼요.</p>
  </div>
  <div class="h-hero-visual">
    ${img(HERO_IMG, '해 질 녘 바다로 밀려오는 파도', { cls: 'h-hero-ph', eager: true, pos: 'center 60%', real: true })}
    ${lead ? `<a class="h-ticket" href="course.html?id=${lead.id}">
      <span class="h-ticket-k">에디터 코스</span>
      <strong>${esc(lead.name)}</strong>
      <ol>${ticket.map((t) => `<li><time>${t.day > 1 ? '둘째 날 ' : ''}${esc(t.time)}</time><span>${esc(t.name)}</span></li>`).join('')}</ol>
      <span class="h-ticket-go">코스 자세히 보기</span>
    </a>` : ''}
  </div>
</div></section>

<section class="h-sec h-game-sec" id="game" aria-labelledby="gTitle"><div class="wrap">
  <div class="h-game">
    <div class="h-game-t">
      <p class="h-game-k">LOCAL ARCADE · 30초 미니게임</p>
      <h2 id="gTitle">갈매기와 감자를 잡고<br><em>쿠폰 받아 가세요</em></h2>
      <p class="h-game-lead">30초 동안 잡은 만큼 강릉 엽서에 스티커가 붙어요. 점수에 따라 할인 쿠폰이 바로 나와요. 휴대폰으로도 바로 할 수 있어요.</p>
      <img class="h-game-card" src="images/game/postcard.jpg" alt="게임에서 완성하는 강릉 엽서 그림 — 소나무, 바다, 돛단배, 등대, 커피잔, 감자" width="618" height="158" loading="lazy" decoding="async">
      <div class="h-game-cta"><a class="h-btn coral" href="${GAME_URL}" target="_blank" rel="noopener">게임하고 쿠폰 받기 ↗</a><span class="h-game-sub">새 창에서 열려요 · 로그인 없이 바로 시작</span></div>
    </div>
    <ul class="h-coupons" aria-label="점수별 쿠폰">
      <li><b>20<small>점</small></b><span>웨이브 로컬 패스 <strong>10% 할인</strong></span></li>
      <li><b>30<small>점</small></b><span>웨이브 로컬 패스 <strong>20% 할인</strong></span></li>
      <li class="top"><b>40<small>점</small></b><span>스테이 소담 <strong>웰컴 드링크</strong> + 로컬 패스 <strong>20% 할인</strong></span></li>
      <li class="bonus"><b>미션</b><span>오늘의 미션 성공하면 <strong>로컬 카페 아메리카노 1잔</strong> 추가</span></li>
    </ul>
  </div>
  <p class="h-fine">쿠폰은 게임 안 ‘MY COUPON’에 모여요. 수업용 가상 쿠폰이라 실제 할인 · 교환은 되지 않아요.</p>
</div></section>

<section class="h-sec" id="journeys" aria-labelledby="jTitle"><div class="wrap">
  <header class="h-head"><div><h2 id="jTitle">이번 달 에디터 코스</h2><p>이동이 짧은 순서로 묶고, 시간표와 우천 시 대안까지 적어 두었어요.</p></div><a class="h-more" href="courses.html">코스 전체 보기</a></header>
  <div class="h-jrow" tabindex="0" aria-label="코스 목록, 옆으로 넘겨 보세요">${courses.map(journeyCard).join('')}</div>
</div></section>

<section class="h-sec" id="book" aria-labelledby="bTitle"><div class="wrap">
  <div class="h-book">
    <header class="h-head"><div><h2 id="bTitle">코스 위에서 바로 예약하기</h2><p>${lead ? `‘${esc(lead.name)}’에 들어 있는 숙소와 체험이에요.` : '코스에 들어 있는 숙소와 체험이에요.'}</p></div><a class="h-more" href="booking.html">체험 · 패스 전체</a></header>
    <div class="h-book-grid">
      ${st0 ? `<a class="h-stay" href="stay.html?id=${st0.id}">
        <div class="h-stay-img">${img(st0.img, st0.alt)}</div>
        <div class="h-stay-t"><span class="h-tag">가상 숙소</span><h3>${esc(st0.name)}</h3><p>${esc(st0.lead)}</p>
          <div class="h-stay-foot">${priceHTML(Math.min(...st0.rooms.map((r) => r.price)), 0, '1박 최저')}<span class="h-btn sm">날짜 고르기</span></div></div>
      </a>` : ''}
      <div class="h-blist">${bookList.map(bookRow).join('')}</div>
    </div>
    <p class="h-fine">결제는 테스트 모드예요. 예약하면 요청이 접수되고, 실제 결제는 진행되지 않아요.</p>
  </div>
</div></section>

<section class="h-sec" id="places" aria-labelledby="pTitle"><div class="wrap">
  <header class="h-head"><div><h2 id="pTitle">확인한 강릉의 장소</h2><p>주소·운영시간·요금을 공개 관광 정보로 확인했어요. 사진이 확인되지 않은 곳은 그렇게 표시했어요.</p></div><a class="h-more" href="explore.html?tab=spots">장소 전체 보기</a></header>
  <div class="h-chips" role="tablist" aria-label="장소 종류">${PLACE_TABS.map(([k, t], i) => `<button type="button" role="tab" data-pc="${k}" aria-selected="${i === 0}">${t}</button>`).join('')}</div>
  <div class="h-places" id="placeGrid">${spots.slice(0, 8).map(placeCard).join('')}</div>
</div></section>

<section class="h-sec h-film" aria-labelledby="fTitle"><div class="wrap"><div class="h-film-in">
  <div class="h-film-v"><iframe src="https://www.youtube-nocookie.com/embed/MJhUJVUqCNU?rel=0" title="WAVE Local 15초 홍보 영상" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>
  <div class="h-film-t">
    <h2 id="fTitle">15초로 먼저 보는 강릉</h2>
    <p>경포의 소나무 숲, 안목의 커피, 300년 고택까지. 서울역에서 KTX로 약 2시간이고, 해변과 호수와 고택이 차로 20분 안에 모여 있어요.</p>
    <div class="h-film-links"><a class="h-btn light" href="destination.html?id=gangneung">강릉 여행 가이드</a><a class="h-link light" href="promo.html">시네마틱 영상</a><a class="h-link light" href="tour.html">스테이 소담 기획전</a></div>
    <p class="h-credit">음악 Aomori Wings — The Mini Vandals (YouTube 오디오 보관함) · 사진 Pexels · 일부 장면 AI 이미지</p>
  </div>
</div></div></section>

<section class="h-sec" id="stories" aria-labelledby="sTitle"><div class="wrap">
  <header class="h-head"><div><h2 id="sTitle">강릉에서 들은 이야기</h2><p>코스에 담지 못한 장소의 사연을 적었어요.</p></div><a class="h-more" href="magazine.html">이야기 전체 보기</a></header>
  <div class="h-stories">
    ${story ? `<a class="h-story" href="article.html?id=${story.id}"><div class="h-story-img">${img(story.img, story.alt)}</div>
      <span class="h-meta">${esc(D.ARTICLE_CATS[story.cat] || '')} · ${fmtDate(story.date, false)}</span><h3>${esc(story.title)}</h3><p>${esc(story.lead)}</p></a>` : ''}
    <div class="h-slist">${storyList.map(storyRow).join('')}</div>
  </div>
</div></section>

<section class="h-sec" id="shop" aria-labelledby="shTitle"><div class="wrap">
  <header class="h-head"><div><h2 id="shTitle">여행을 가져가는 법</h2><p>가이드북과 지역 굿즈예요. 지금은 판매 전 예시 상품이에요.</p></div><a class="h-more" href="shop.html">로컬숍 둘러보기</a></header>
  <div class="h-shops">${shop.slice(0, 4).map(shopTile).join('')}</div>
</div></section>

<section class="h-sec" id="newsletter" aria-labelledby="nTitle"><div class="wrap">
  <div class="h-news">
    <div><h2 id="nTitle">매달 첫 주, 새 코스를 메일로</h2><p>한 달에 한 번, 에디터가 새로 걸어 본 코스를 보내 드려요.</p></div>
    <div>
      <form id="newsForm" novalidate><input type="email" id="newsEmail" name="email" autocomplete="email" spellcheck="false" placeholder="예: name@example.com" aria-label="이메일 주소" required><button type="submit">구독하기</button></form>
      <label class="check small h-agree"><input type="checkbox" id="newsAgree"><span>뉴스레터 발송을 위한 이메일 수집에 동의해요</span></label>
      <p class="small" id="newsMsg" role="status">신청 목록은 저장되지만, 메일 발송 서비스는 아직 연결 전이에요.</p>
    </div>
  </div>
</div></section>`;

/* 히어로 플래너 → 코스 목록 (기간 필터) */
$('#planForm').onsubmit = (e) => { e.preventDefault(); const d = new FormData(e.target).get('days'); location.href = `courses.html?days=${d}`; };

/* 장소 종류 필터 */
$$('[data-pc]').forEach((b) => (b.onclick = () => {
  const k = b.dataset.pc; $$('[data-pc]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
  const list = spots.filter((s) => k === 'all' || s.cat === k).slice(0, 8);
  $('#placeGrid').innerHTML = list.map(placeCard).join('');
}));

/* 뉴스레터 (기존 저장 방식 그대로) */
$('#newsForm').onsubmit = async (e) => {
  e.preventDefault();
  const email = $('#newsEmail').value.trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) { toast('이메일 주소를 확인해 주세요.'); $('#newsEmail').focus(); return; }
  if (!$('#newsAgree').checked) { toast('이메일 수집에 동의해 주세요.'); $('#newsAgree').focus(); return; }
  try { await store.add('subscribers', { email, source: 'home' }); $('#newsMsg').textContent = '신청 목록에 저장했어요. 메일 발송이 연결되면 첫 호를 보내 드릴게요.'; $('#newsEmail').value = ''; }
  catch { toast('지금은 저장하지 못했어요. 잠시 후 다시 시도해 주세요.'); }
};
document.body.classList.add('h-ready');
done();
