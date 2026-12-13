/* PLACES 전용 에디토리얼 커버
 * 실제 촬영 장소가 확인된 사진이 아직 없는 관광지에 쓰는 WAVE Local 일러스트 커버예요.
 * 사진처럼 보이지 않도록 선 그림(라인 아트)으로만 그리고, 화면에 '일러스트 · 실제 사진 아님'을 함께 적어요.
 * 실제 사진이 확인되면 imgmeta.js에 kind:'real'로 등록하고 data.js의 img를 바꾸면 자동으로 사진이 나와요. */
import { esc } from './core.js';
import { imgMeta } from './imgmeta.js';

const G = '#C7AA7E';
const line = (d, w = 1.6, o = 1) => `<path d="${d}" fill="none" stroke="${G}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const waves = (y, n = 3, gap = 12, o = 0.55) => Array.from({ length: n }, (_, i) => {
  const yy = y + i * gap; let d = `M40 ${yy}`;
  for (let x = 40; x < 360; x += 40) d += ` q10 -5 20 0 t20 0`;
  return line(d, 1.1, o - i * 0.12);
}).join('');

/* 장소별 선 그림 — 400 × 300 기준, 가운데 위쪽에 그려요 */
const MOTIF = {
  'gyeongpo-beach': () => `<circle cx="200" cy="112" r="34" fill="none" stroke="${G}" stroke-width="1.6"/>${line('M60 150 H340')}${waves(166)}
    ${line('M78 150 v-46 M70 116 l8 -10 l8 10 M66 128 l12 -12 l12 12', 1.3, .8)}${line('M322 150 v-38 M314 122 l8 -10 l8 10 M310 134 l12 -12 l12 12', 1.3, .8)}`,
  'gyeongpodae': () => `${line('M110 118 L200 84 L290 118')}${line('M124 116 Q200 96 276 116', 1.1, .7)}${line('M134 120 V156 M166 120 V156 M234 120 V156 M266 120 V156')}${line('M120 156 H280 M114 162 H286', 1.3)}
    ${line('M70 170 Q140 160 200 170 T330 170', 1.1, .6)}${waves(184, 2, 11, .45)}`,
  'ojukheon': () => `${line('M120 128 L200 98 L280 128')}${line('M136 126 V160 M264 126 V160 M136 160 H264')}${line('M186 160 V138 H214 V160', 1.2, .8)}
    ${[84, 96, 304, 316].map((x, i) => line(`M${x} 170 V${70 + i % 2 * 10}`, 1.4, .85) + [96, 116, 136].map((y) => line(`M${x - 4} ${y + i % 2 * 6} h8`, 1.1, .7)).join('')).join('')}
    ${line('M92 92 q10 -6 18 2 M308 86 q-10 -6 -18 2', 1.1, .7)}`,
  'seongyojang': () => `${line('M90 122 Q150 100 200 110 Q250 100 310 122')}${line('M104 120 V160 M296 120 V160 M104 160 H296')}${[136, 168, 200, 232, 264].map((x) => line(`M${x} 124 V160`, 1, .55)).join('')}
    ${line('M70 170 H330', 1.3)}${line('M60 182 H340', 1, .5)}${line('M330 160 v-48 M320 128 l10 -14 l10 14 M316 142 l14 -14 l14 14', 1.3, .8)}`,
  'anmok-coffee': () => `${line('M158 104 H232 V136 Q232 160 195 160 Q158 160 158 136 Z')}${line('M232 114 q18 0 18 12 t-18 12', 1.4)}${line('M146 166 H244', 1.3)}
    ${line('M178 92 q-6 -10 0 -20 t0 -20 M198 92 q-6 -10 0 -20 t0 -20 M218 92 q-6 -10 0 -20 t0 -20', 1.1, .65)}${waves(182, 3, 11, .5)}`,
  'chodang-tofu': () => `${line('M140 124 H260 Q256 168 200 168 Q144 168 140 124 Z')}${line('M128 124 H272', 1.3)}${line('M176 122 l8 -10 h32 l8 10', 1.2, .85)}
    ${line('M168 104 q-6 -10 0 -20 t0 -20 M200 100 q-6 -10 0 -20 t0 -20 M232 104 q-6 -10 0 -20 t0 -20', 1.1, .6)}${line('M150 182 H250', 1, .5)}`,
  'jungang-market': () => `${[0, 1, 2].map((i) => line(`M${90 + i * 74} 170 V122 Q${127 + i * 74} 84 ${164 + i * 74} 122 V170`, 1.5)).join('')}${line('M78 170 H322', 1.3)}
    ${[127, 201, 275].map((x) => `<ellipse cx="${x}" cy="138" rx="9" ry="12" fill="none" stroke="${G}" stroke-width="1.2" opacity=".85"/>${line(`M${x} 122 v4 M${x} 150 v6`, 1.1, .8)}`).join('')}
    ${line('M64 184 H336', 1, .5)}`,
  'jeongdongjin': () => `<path d="M160 132 A40 40 0 0 1 240 132" fill="none" stroke="${G}" stroke-width="1.6"/>${line('M60 132 H340')}${[112, 96, 82].map((r, i) => line(`M${200 - r} ${70 + i * 2} Q200 ${40 + i * 6} ${200 + r} ${70 + i * 2}`, 1, .25 + i * .1)).join('')}
    ${line('M150 190 L184 140 M250 190 L216 140', 1.3)}${[148, 160, 172, 184].map((y, i) => line(`M${180 - (190 - y) * 0.68 + 6} ${y} H${220 + (190 - y) * 0.68 - 6}`, 1, .6)).join('')}${waves(146, 1, 0, .4)}`,
  'jumunjin-port': () => `${line('M300 168 V92 M292 168 L296 104 H304 L308 168 M290 92 H310 M294 92 V82 H306 V92 M300 82 V76')}${line('M286 98 L250 90 M314 98 L350 90', 1, .5)}
    ${line('M120 150 H210 L196 166 H132 Z')}${line('M152 150 V112 M152 116 L186 146 M152 112 L124 146', 1.3, .85)}${waves(176, 3, 11, .55)}`,
};
const DEFAULT = () => `${line('M60 150 H340')}${waves(166)}`;

/* 사진 사용 기준: 촬영 장소가 확인된 실제 사진(kind:'real')만 장소 사진 자리에 써요 */
export const hasRealPhoto = (s) => !!s.img && imgMeta(s.img)?.kind === 'real';

export function placeArt(s, o = {}) {
  const no = o.no ? String(o.no).padStart(2, '0') : '';
  const svg = `<svg class="pa-svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid ${o.cls === 'pa-hero' ? 'meet' : 'slice'}" aria-hidden="true" focusable="false">
    <g class="pa-motif">${(MOTIF[s.id] || DEFAULT)()}</g></svg>`;
  return `<div class="ph pa ${o.cls || ''}" role="img" aria-label="${esc(s.name)} — WAVE Local 일러스트 커버 (실제 사진 아님)">${svg}
    <div class="pa-t">${no ? `<span class="pa-no">PLACE ${no}</span>` : ''}<b>${esc(s.name)}</b><span class="pa-en">${esc(s.en || '')}</span><span class="pa-kind">일러스트 · 실제 사진 아님</span></div></div>`;
}
