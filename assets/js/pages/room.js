import { boot, done, $, esc, img, findIn, qs, notFound, won, priceHTML, stayAvailability, ymd, today0, addDays, trackRecent } from '../core.js';
import { reviewsBlock } from '../reviews.js';
import { policyTable, gallery, calendar } from '../widgets.js';

const sid = qs('stay'), rid = qs('room');
await boot({ nav: 'explore', crumbs: [['여행지', 'explore.html'], ['숙소', 'stays.html'], ['숙소', `stay.html?id=${sid}`], ['객실', '#']], mbar: true });
const s = sid && (await findIn('stays', sid)); const r = s?.rooms.find((x) => x.id === rid);
if (!r) { notFound($('#main'), '객실'); done(); }
else {
  document.title = `${s.name} ${r.name} | WAVE Local`; trackRecent('room', `${s.id}:${r.id}`);
  $$c('.crumbs a')[3].textContent = s.name; $('.crumbs [aria-current]').textContent = r.name;
  let checkin = qs('date') || '', nights = Number(qs('nights')) || 1;
  const others = s.rooms.filter((x) => x.id !== r.id);
  const q = `${checkin ? `&date=${checkin}` : ''}&nights=${nights}`;
  $('#main').innerHTML = `
  <div class="wrap st-head">
    <div class="st-head-tags"><span class="chip demo">가상 숙소 · 테스트 요금</span><a class="chip plain" href="stay.html?id=${s.id}">${esc(s.name)} 숙소 보기</a></div>
    <h1>${esc(r.name)} <span class="en">${esc(r.en)}</span></h1>
    <p class="st-head-area">${esc(s.name)} · ${esc(s.area)}</p>
  </div>
  <div class="wrap">${gallery([...r.gallery, ...s.gallery.filter(([src]) => !r.gallery.some(([g]) => g === src))])}</div>
  <div class="wrap"><div class="detail">
    <div class="main">
      <section><p class="st-lead">${esc(r.desc)}</p>
        <dl class="st-facts st-facts-4">
          <div><dt>객실 크기</dt><dd>${r.size}㎡</dd></div>
          <div><dt>인원</dt><dd>기준 ${r.base} · 최대 ${r.max}인</dd></div>
          <div><dt>침대</dt><dd>${esc(r.bed)}</dd></div>
          <div><dt>전망</dt><dd>${esc(r.view)}</dd></div>
        </dl></section>
      <section><h2 class="h3">객실 어메니티</h2><ul class="st-amen">${r.amenities.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></section>
      <section><h2 class="h3">요금 · 이용 정보</h2>
        <table class="info-tbl"><tr><th>1박 요금</th><td>${priceHTML(r.price, r.orig)}<div class="small muted">테스트 요금 · 1실 기준</div></td></tr><tr><th>인원 추가</th><td>${r.extra ? `기준 인원 초과 1인당 ${won(r.extra)} (1박)` : '인원 추가 불가'}</td></tr><tr><th>조식</th><td>${r.breakfast ? '2인 조식 포함 가능 · ' : '별도 · '}${esc(s.breakfast)}</td></tr><tr><th>체크인 · 아웃</th><td>${s.checkin} 이후 · ${s.checkout} 이전</td></tr></table></section>
      <section><h2 class="h3">취소 · 환불 규정</h2>${policyTable(s.policy)}</section>
      <section><h2 class="h3">이용자 리뷰</h2><div id="rv"></div></section>
      ${others.length ? `<section><h2 class="h3">${esc(s.name)}의 다른 객실</h2><div class="st-others">${others.map((x) => `<a class="st-other" href="room.html?stay=${s.id}&room=${x.id}${q}">${img(x.img, x.alt)}<span class="st-other-b"><b>${esc(x.name)}</b><small>${esc(x.view)} · ${x.size}㎡ · 최대 ${x.max}인</small>${priceHTML(x.price, x.orig, '1박')}</span></a>`).join('')}</div></section>` : ''}
    </div>
    <aside><div class="side-box">
      <div class="kicker">예약 가능 날짜 확인</div><h3 style="margin:6px 0 8px">${esc(s.name)} · ${esc(r.name)}</h3>
      <div style="margin-bottom:14px">${priceHTML(r.price, r.orig, '1박')}</div>
      <div class="lb small" style="margin-bottom:6px;font-weight:500">체크인 날짜</div><div id="cal"></div>
      <div class="field" style="margin-top:12px"><label for="rnt">숙박</label><select class="inp" id="rnt">${[1, 2, 3].map((n) => `<option value="${n}" ${n === nights ? 'selected' : ''}>${n}박</option>`).join('')}</select></div>
      <div id="avail" class="small" style="min-height:22px"></div>
      <div class="total"><span class="muted">예상 요금</span><b class="num" id="tot">-</b></div>
      <a class="btn block" id="go" href="#">예약하기</a><p class="small muted" style="margin-top:10px">인원 · 추가 요금은 다음 단계에서 선택해요. 결제는 테스트 모드예요.</p>
    </div></aside>
  </div></div>
  <div class="mbar"><div><div class="small muted" id="mbSub">1박</div><b class="num" id="mbTot">${won(r.price)}</b></div><a class="btn" id="mbGo" href="#">예약하기</a></div>`;
  const upd = () => {
    const a = checkin ? stayAvailability(r, s.id, checkin, nights) : null;
    $('#avail').innerHTML = !checkin ? '<span class="muted">달력에서 체크인 날짜를 골라 주세요.</span>' : a.ok ? `<span style="color:var(--ok)">✓ 예약 가능 · ${esc(a.label)} (테스트 데이터)</span>` : `<span style="color:var(--bad)">${esc(a.label)} — 다른 날짜를 골라 주세요.</span>`;
    $('#tot').textContent = checkin ? won(r.price * nights) : '-'; $('#mbTot').textContent = won(r.price * nights); $('#mbSub').textContent = `${nights}박 · ${checkin || '날짜 미선택'}`;
    const ok = checkin && a.ok; const href = ok ? `reserve.html?kind=room&stay=${s.id}&room=${r.id}&date=${checkin}&nights=${nights}` : '#';
    for (const b of [$('#go'), $('#mbGo')]) { b.href = href; b.classList.toggle('disabled', !ok); b.setAttribute('aria-disabled', !ok); }
  };
  calendar($('#cal'), { selected: checkin, status: (ds) => stayAvailability(r, s.id, ds, 1), onPick: (d) => { checkin = d; upd(); } });
  $('#rnt').onchange = (e) => { nights = Number(e.target.value); upd(); };
  upd();
  reviewsBlock($('#rv'), 'room', `${s.id}:${r.id}`, `${s.name} ${r.name}`);
  done();
}
function $$c(s) { return [...document.querySelectorAll(s)]; }
