import { boot, done, $, $$, esc, D } from '../core.js';
import { policyTable } from '../widgets.js';

await boot({ crumbs: [['고객센터', 'help.html'], ['약관 및 정책', 'policy.html']] });
$('#main').innerHTML = `
<header class="page-head"><div><div class="k">Policies</div><h1>약관 및 <b>정책</b></h1><p>시행일 2026년 12월 7일 · 실제 운영 전 법령과 계약 조건에 맞춰 다시 검토할 예정이에요.</p></div></header>
<div class="wrap" style="padding-bottom:90px;max-width:900px">
  <div class="tabs" style="margin-bottom:30px">${[['terms', '이용약관'], ['privacy', '개인정보처리방침'], ['refund', '취소 · 환불 규정']].map(([k, t]) => `<a href="#${k}" data-t="${k}">${t}</a>`).join('')}</div>
  <section id="terms" class="prose"><h2>서비스 이용약관</h2>${D.TERMS.map(([h, b]) => `<h3 style="font-size:16px;margin-top:18px;color:var(--navy)">${esc(h)}</h3><p>${esc(b)}</p>`).join('')}</section>
  <section id="privacy" class="prose" style="margin-top:60px"><h2>개인정보처리방침</h2><table class="info-tbl">${D.PRIVACY.map(([h, b]) => `<tr><th>${esc(h)}</th><td>${esc(b)}</td></tr>`).join('')}</table><p class="small muted" style="margin-top:10px">문의: ${esc(D.BIZ.email)} (예시)</p></section>
  <section id="refund" style="margin-top:60px"><h2 class="h3" style="font-size:22px">상품 유형별 취소 · 환불 규정</h2>${Object.entries(D.POLICIES).map(([k, p]) => `<h3 style="font-size:17px;margin:26px 0 10px;color:var(--navy)">${esc(p.name)}</h3>${policyTable(k)}`).join('')}</section>
</div>`;
const mark = () => { const k = location.hash.slice(1) || 'terms'; $$('[data-t]').forEach((a) => a.classList.toggle('on', a.dataset.t === k)); document.getElementById(k)?.scrollIntoView({ block: 'start' }); };
addEventListener('hashchange', mark); setTimeout(mark, 50);
done();
