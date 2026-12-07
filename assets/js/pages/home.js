import { boot, done, $, esc, img, catalog, productCard, courseCard, articleCard, stayCard, shopCard, store, toast, siteMeta, D } from '../core.js';

await boot({ nav: 'home' });
const [regions, products, courses, articles, stays, shop, meta] = await Promise.all([catalog('regions'), catalog('products'), catalog('courses'), catalog('articles'), catalog('stays'), catalog('shop'), siteMeta()]);
const spots = await catalog('spots');

$('#main').innerHTML = `
<section class="hero-home" id="top"><div class="wrap">
  <div class="mcover">
    ${img('images/gyeongpo-pine.jpg', '경포해변 옆 소나무 숲길', { cls: 'cover-ph', eager: true, pos: 'center 60%' })}
    <div class="cover-t">
      <div>
        <div class="kicker">Local Lifestyle Magazine &amp; Travel</div>
        <h1>바다 마을에서<br>보내는 <b>느린 하루</b></h1>
        <p>${esc(meta.heroText || '유명한 곳보다 오래 머물고 싶은 곳을, 빠른 여행보다 느린 하루를. 웨이브 로컬이 이번 달 고른 여행지는 강릉이에요.')}</p>
        <div class="ctas"><a class="btn" href="destination.html?id=gangneung">강릉 여행 가이드 <span class="arr">→</span></a><a class="btn line" href="courses.html">추천 코스 보기</a></div>
      </div>
      <div class="cover-meta"><div><b class="num">${spots.length}</b>확인한 실제 장소</div><div><b class="num">${courses.length}</b>에디터 코스</div><div><b class="num">07</b>이번 호 · 강릉</div></div>
    </div>
  </div>
  <div class="quick">
    <a href="explore.html"><span><b>여행지 찾기</b><small>지역 · 관광지 · 맛집</small></span><span class="arr">→</span></a>
    <a href="booking.html"><span><b>여행 상품 예약</b><small>패스 · 투어 · 패키지</small></span><span class="arr">→</span></a>
    <a href="stays.html"><span><b>숙소</b><small>객실 · 요금 · 예약</small></span><span class="arr">→</span></a>
    <a href="shop.html"><span><b>로컬 숍</b><small>가이드북 · 굿즈</small></span><span class="arr">→</span></a>
  </div>
</div></section>

<section class="sec dark on-dark" id="feature"><div class="wrap">
  <div class="sec-head"><div class="no">01</div><div><div class="k">This Month's Pick</div><h2>이달의 여행지, <b>강릉</b></h2></div><div class="side">Issue 07 · 바다와 고택, 커피 향이 한 도시에</div></div>
  <div class="feature">
    <div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/qOWrN9LDvO0?rel=0" title="WAVE Local 브랜드 필름" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>
    <div>
      <div class="kicker">Brand Film · 32 sec</div>
      <h3 style="font-weight:300;font-size:30px;line-height:1.4;margin:12px 0 16px">경포의 소나무 숲, 안목의 커피,<br><b style="font-weight:600">300년 고택</b>까지</h3>
      <p style="color:rgba(255,255,255,.72)">강릉은 서울역에서 KTX로 약 2시간. 해변과 호수, 고택과 시장이 차로 20분 안에 모여 있어 1박 2일 여행지로 꼽혀요.</p>
      <div class="chips" style="display:flex;gap:8px;flex-wrap:wrap;margin:18px 0 26px"><span class="chip real">실제 관광지 ${spots.length}곳</span><span class="chip">정보 확인 ${D.VERIFIED_AT}</span></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn gold" href="destination.html?id=gangneung">강릉 종합 가이드 <span class="arr">→</span></a><a class="btn line" href="tour.html">스테이 소담 기획전</a><a class="btn line" href="promo.html">시네마틱 영상 ▶</a></div>
      <p class="small" style="margin-top:16px;color:rgba(255,255,255,.45)">Music: Aomori Wings — The Mini Vandals (YouTube 오디오 보관함) · Photo: Pexels · 직접 준비한 사진</p>
    </div>
  </div>
</div></section>

<section class="sec" id="pass"><div class="wrap">
  <div class="sec-head"><div class="no">02</div><div><div class="k">Popular Travel Products</div><h2>인기 <b>여행 상품</b></h2></div><a class="side link" href="booking.html">전체 상품 보기 →</a></div>
  <div class="grid g3">${products.slice(0, 6).map((p) => productCard(p)).join('')}</div>
  <p class="small muted" style="margin-top:18px">모든 여행 상품은 가상 상품이며 가격 · 잔여 수량은 테스트 데이터예요. 예약은 접수되지만 결제는 테스트 모드로 진행되지 않아요.</p>
</div></section>

<section class="sec tint" id="course"><div class="wrap">
  <div class="sec-head"><div class="no">03</div><div><div class="k">Editor's Course</div><h2>에디터가 걸어 본 <b>추천 코스</b></h2></div><a class="side link" href="courses.html">모든 코스 →</a></div>
  <div class="grid g3">${courses.map(courseCard).join('')}</div>
</div></section>

<section class="sec" id="magazine"><div class="wrap">
  <div class="sec-head"><div class="no">04</div><div><div class="k">Local Magazine</div><h2>로컬 <b>매거진</b></h2></div><a class="side link" href="magazine.html">매거진 전체 →</a></div>
  <div class="grid g3">${articles.slice(0, 3).map(articleCard).join('')}</div>
</div></section>

<section class="sec ivory" id="stays"><div class="wrap">
  <div class="sec-head"><div class="no">05</div><div><div class="k">Where to Stay</div><h2>머무는 시간까지 <b>여행이 되는 숙소</b></h2></div><a class="side link" href="stays.html">숙소 전체 →</a></div>
  <div class="grid g2">${stays.map(stayCard).join('')}
    <div class="card" style="justify-content:center;align-items:center;text-align:center;padding:40px;background:var(--sand2)"><div class="kicker">Partner Wanted</div><h3 style="margin:10px 0 8px">제휴 숙소를 모집하고 있어요</h3><p class="d">부티크 호텔 · 독채 · 한옥 스테이 사장님의 제휴 문의를 기다려요.</p><a class="btn line sm" style="margin-top:16px" href="help.html#inquiry">제휴 문의하기</a></div>
  </div>
</div></section>

<section class="sec" id="shop"><div class="wrap">
  <div class="sec-head"><div class="no">06</div><div><div class="k">Local Shop</div><h2>여행을 오래 기억하는 <b>로컬 숍</b></h2></div><a class="side link" href="shop.html">숍 전체 →</a></div>
  <div class="grid g4 keep2">${shop.slice(0, 4).map(shopCard).join('')}</div>
</div></section>

<section class="sec tint" id="explore"><div class="wrap">
  <div class="sec-head"><div class="no">07</div><div><div class="k">Destinations</div><h2>한 달에 한 도시, <b>다음 여행지</b></h2></div><a class="side link" href="explore.html">전체 여행지 →</a></div>
  <div class="grid g5">${regions.map((r) => r.status === 'open'
    ? `<a class="card region-card" href="destination.html?id=${r.id}">${img(r.img, r.alt)}<div class="ov"><span>${esc(r.issue)}</span><b>${esc(r.name)}</b><small>${esc(r.tagline)}</small></div></a>`
    : `<div class="card region-card" aria-label="${esc(r.name)} 오픈 예정">${img(null, '', { name: r.name, en: r.en })}<div class="ov on-dark" style="background:none;justify-content:flex-end"><span class="chip" style="align-self:flex-start">오픈 예정</span></div></div>`).join('')}</div>
</div></section>

<section class="sec" id="about"><div class="wrap">
  <div class="sec-head"><div class="no">08</div><div><div class="k">About WAVE Local</div><h2>로컬의 파도를 <b>기록하는 플랫폼</b></h2></div><div class="side">가상 브랜드 · 과제 기획</div></div>
  <div class="grid g3">
    <div><div class="kicker">One city, one month</div><h3 class="h3" style="margin-top:8px">한 달에 한 도시</h3><p class="muted">매달 한 지역을 골라 그 동네의 바다와 골목, 카페와 시장을 깊게 들여다보고 코스와 상품으로 엮어요.</p></div>
    <div><div class="kicker">Checked information</div><h3 class="h3" style="margin-top:8px">확인한 정보만</h3><p class="muted">관광지 주소 · 운영시간 · 요금은 공개 관광 정보로 확인해 적고 확인 날짜를 남겨요. 가상 숙소 · 상품에는 따로 표시를 붙여요.</p></div>
    <div><div class="kicker">Local partners</div><h3 class="h3" style="margin-top:8px">지역과 함께</h3><p class="muted">지역 숙소 · 카페 · 공방과 여행자를 연결하고, 예약 수수료로 운영해요. 현재 제휴사는 모두 가상이에요.</p></div>
  </div>
</div></section>

<section class="sec news" id="newsletter"><div class="wrap in">
  <div><div class="kicker">Newsletter</div><h2 style="font-weight:300;font-size:32px;line-height:1.35;margin-top:8px">매달 첫 주, <b style="font-weight:600">새로운 로컬</b>을<br>메일로 받아 보세요</h2></div>
  <div><form id="newsForm" novalidate><input type="email" id="newsEmail" placeholder="이메일 주소" aria-label="이메일 주소" required><button type="submit">SUBSCRIBE</button></form>
  <label class="check small" style="color:rgba(255,255,255,.7);margin-top:12px"><input type="checkbox" id="newsAgree"><span>뉴스레터 발송을 위한 이메일 수집에 동의해요</span></label>
  <p class="small" id="newsMsg" style="color:rgba(255,255,255,.6);margin-top:8px">신청 목록은 저장되지만, 메일 발송 서비스는 아직 연결 전이에요. 첫 호를 준비하고 있어요.</p></div>
</div></section>`;

$('#newsForm').onsubmit = async (e) => {
  e.preventDefault();
  const email = $('#newsEmail').value.trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) return toast('이메일 주소를 확인해 주세요.');
  if (!$('#newsAgree').checked) return toast('이메일 수집에 동의해 주세요.');
  try { await store.add('subscribers', { email, source: 'home' }); $('#newsMsg').textContent = '신청 목록에 저장했어요. 메일 발송이 연결되면 첫 호를 보내 드릴게요.'; $('#newsEmail').value = ''; }
  catch { toast('지금은 저장하지 못했어요. 잠시 후 다시 시도해 주세요.'); }
};
done();
