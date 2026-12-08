/* 날짜 달력 · 환불 규정 표 · 인원 선택 */
import { esc, ymd, today0, D, catalog, img } from './core.js';

export function calendar(el, { status, selected = '', onPick, months = 6 }) {
  const t = today0(); let cur = selected ? new Date(selected.slice(0, 7) + '-01T00:00:00') : new Date(t.getFullYear(), t.getMonth(), 1);
  const min = new Date(t.getFullYear(), t.getMonth(), 1), max = new Date(t.getFullYear(), t.getMonth() + months - 1, 1);
  const draw = () => {
    const y = cur.getFullYear(), m = cur.getMonth(); const first = new Date(y, m, 1).getDay(); const n = new Date(y, m + 1, 0).getDate();
    let cells = ''; for (let i = 0; i < first; i++) cells += '<span></span>';
    for (let d = 1; d <= n; d++) {
      const ds = ymd(new Date(y, m, d)); const st = status(ds);
      cells += `<button type="button" data-d="${ds}" class="${ds === selected ? 'sel' : ''} ${st.code === 'soldout' ? 'so' : st.code === 'few' ? 'few' : ''}" ${st.ok ? '' : 'disabled'} aria-label="${ds} ${esc(st.label || '')}" title="${esc(st.label || '')}">${d}</button>`;
    }
    el.innerHTML = `<div class="cal"><div class="cal-hd"><button type="button" data-mv="-1" ${cur <= min ? 'disabled' : ''} aria-label="이전 달">‹</button><span>${y}년 ${m + 1}월</span><button type="button" data-mv="1" ${cur >= max ? 'disabled' : ''} aria-label="다음 달">›</button></div>
      <div class="cal-g">${'일월화수목금토'.split('').map((w) => `<span class="dw">${w}</span>`).join('')}${cells}</div>
      <div class="cal-legend"><span>회색: 휴무 · 예약 마감</span><span style="color:var(--warn)">잔여↓: 잔여 적음</span><span style="color:var(--bad)">마감: 매진</span></div></div>`;
    el.querySelectorAll('[data-mv]').forEach((b) => (b.onclick = () => { cur = new Date(y, m + Number(b.dataset.mv), 1); draw(); }));
    el.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => { selected = b.dataset.d; draw(); onPick(selected); }));
  };
  draw();
  return { set(s) { selected = s; cur = new Date(s.slice(0, 7) + '-01T00:00:00'); draw(); } };
}

export function policyTable(key) {
  const p = D.POLICIES[key]; if (!p) return '';
  return `<table class="info-tbl"><tr><th style="width:auto">취소 시점</th><th style="width:auto">환불</th></tr>${p.rules.map(([a, b]) => `<tr><td>${esc(a)}</td><td><b>${esc(b)}</b></td></tr>`).join('')}</table>
  ${p.extra.length ? `<ul class="bul" style="margin-top:12px">${p.extra.map((x) => `<li class="small">${esc(x)}</li>`).join('')}</ul>` : ''}
  <p class="small muted" style="margin-top:10px">${esc(p.name)} 예시 규정이에요. 실제 운영 전 관련 법령 · 소비자분쟁해결기준과 제휴 계약 조건에 맞춰 다시 정해요. <a class="link" href="help.html#refund">전체 규정 보기</a></p>`;
}

export function counter(el, { label, sub = '', value = 0, min = 0, max = 10, onChange }) {
  let v = value;
  const draw = () => { el.innerHTML = `<div class="row" style="border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;padding:10px 0"><span>${esc(label)}${sub ? `<span class="small muted" style="display:block">${esc(sub)}</span>` : ''}</span><span class="qty"><button type="button" data-q="-1" ${v <= min ? 'disabled' : ''} aria-label="${esc(label)} 줄이기">−</button><span aria-live="polite">${v}</span><button type="button" data-q="1" ${v >= max ? 'disabled' : ''} aria-label="${esc(label)} 늘리기">+</button></span></div>`;
    el.querySelectorAll('[data-q]').forEach((b) => (b.onclick = () => { v = Math.max(min, Math.min(max, v + Number(b.dataset.q))); draw(); onChange(v); })); };
  draw();
  return { get value() { return v; }, set(n) { v = n; draw(); }, setMax(n) { max = n; if (v > max) { v = max; onChange(v); } draw(); } };
}

export function gallery(list, max = 5) {
  return `<div class="gallery">${list.slice(0, max).map(([src, cap, real], i) => img(src, cap, { eager: i === 0, real: !!real }).replace('<div class="ph', `<div data-lightbox="${esc(src)}" data-cap="${esc(cap)}" role="button" tabindex="0" aria-label="${esc(cap)} 크게 보기" class="ph`)).join('')}</div>`;
}
