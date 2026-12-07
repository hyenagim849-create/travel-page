/* 리뷰 — 로그인한 회원이 직접 쓴 리뷰만 보여 줘요. 예시 리뷰를 만들어 넣지 않아요. */
import { $, esc, store, S, requireLogin, toast, maskName, fmtDate, byNewest, confirmBox, isAdmin } from './core.js';

export async function reviewsBlock(el, type, id, title = '') {
  const key = `${type}:${id}`;
  let list = [];
  try { list = (await store.where('reviews', 'target', key)).filter((r) => !r.hidden).sort(byNewest); } catch (e) { console.warn('reviews', e); }
  const avg = list.length ? list.reduce((s, r) => s + Number(r.rating || 0), 0) / list.length : 0;
  const stars = (n) => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n));
  el.innerHTML = `
    ${list.length ? `<div class="rv-sum"><div class="big num">${avg.toFixed(1)}</div><div><div class="stars" aria-label="평점 ${avg.toFixed(1)}점">${stars(avg)}</div><div class="small muted">회원 리뷰 ${list.length}개</div></div><button class="btn line sm" id="rvWrite" style="margin-left:auto">리뷰 쓰기</button></div>
      ${list.map((r) => `<div class="rv"><div class="who"><b>${esc(maskName(r.name))}</b><span class="stars">${stars(r.rating)}</span><span>${fmtDate(r.createdAt, false)}</span>${r.uid === S.user?.uid || isAdmin() ? `<button class="link small" data-rvdel="${r.id}" style="background:none;border:none;border-bottom:1px solid var(--gold)">삭제</button>` : ''}</div><p>${esc(r.text)}</p></div>`).join('')}`
    : `<div class="empty"><h4>아직 리뷰가 없어요</h4><p>예시 리뷰를 꾸며 넣지 않아요. 이용해 보셨다면 첫 리뷰를 남겨 주세요.</p><button class="btn line sm" id="rvWrite">첫 리뷰 쓰기</button></div>`}
    <form id="rvForm" hidden style="margin-top:18px" class="panel" novalidate>
      <div class="field"><span class="lb">별점 <em>*</em></span><div style="display:flex;gap:6px" role="radiogroup" aria-label="별점">${[1, 2, 3, 4, 5].map((n) => `<label class="chip plain" style="cursor:pointer"><input type="radio" name="rvStar" value="${n}" ${n === 5 ? 'checked' : ''}> ${n}점</label>`).join('')}</div></div>
      <div class="field"><label for="rvText">리뷰 <em>*</em></label><textarea class="inp" id="rvText" maxlength="1000" placeholder="10자 이상 적어 주세요. 개인정보(연락처 등)는 쓰지 말아 주세요."></textarea><span class="ferr" id="rvErr"></span></div>
      <p class="small muted" style="margin-bottom:12px">사진 리뷰는 사진 저장소(Firebase Storage, 유료 요금제) 연결 후 열릴 예정이에요.</p>
      <div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn ghost sm" id="rvCancel">취소</button><button class="btn sm">리뷰 등록</button></div>
    </form>`;
  const form = el.querySelector('#rvForm');
  el.querySelector('#rvWrite').onclick = () => { if (!requireLogin('리뷰는 로그인한 회원만 쓸 수 있어요.')) return; form.hidden = false; form.querySelector('#rvText').focus(); };
  el.querySelector('#rvCancel').onclick = () => (form.hidden = true);
  form.onsubmit = async (e) => {
    e.preventDefault();
    const text = form.querySelector('#rvText').value.trim();
    if (text.length < 10) { form.querySelector('#rvErr').textContent = '10자 이상 적어 주세요.'; return; }
    const rating = Number(form.querySelector('input[name=rvStar]:checked').value);
    try {
      await store.add('reviews', { target: key, targetTitle: title, type, itemId: id, uid: S.user.uid, name: S.profile?.name || '회원', rating, text, hidden: false });
      toast('리뷰를 등록했어요.'); reviewsBlock(el, type, id, title);
    } catch (e2) { console.warn(e2); toast('리뷰를 저장하지 못했어요.'); }
  };
  el.querySelectorAll('[data-rvdel]').forEach((b) => (b.onclick = async () => { if (await confirmBox('리뷰 삭제', '이 리뷰를 삭제할까요?', '삭제', true)) { await store.del('reviews', b.dataset.rvdel); reviewsBlock(el, type, id, title); } }));
  return { count: list.length, avg };
}
