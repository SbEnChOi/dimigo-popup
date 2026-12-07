// 본관 로비(원통 코어 안). 사용자 사진: 둥근 천창이 뚫린 2층 높이 로비, 가운데 조형물(받침에 "Vision · Passion · Service"),
// 왼쪽 파란 세계지도 벽화, 오른쪽 우주왕복선 발사 벽화, 뒤쪽 흰 계단과 검은 틀 세로창, 붉은 걸레받이, 밝은 돌바닥.
//
// 세계와 한 공간: 원통 벽 안쪽에 안벽을 붙여 만들고, 현관 문 구멍으로 그대로 걸어 들어간다(다른 창·장면으로 넘어가지 않음).
// 책장 접기와 따로: 로비 조각은 경첩(hinge)이 아니다. 클릭해서 책이 접혀도 움직이지 않고, 대신 원통이 다 서 있을 때만 보인다.
//
// 최적화(가까이 갈 때만):
//  1. 처음 열 때는 만들지 않는다(첫 화면이 늦어지지 않게).
//  2. 주인공이 본관에서 26칸 안으로 오면 인쇄를 시작한다. 한 프레임에 7 ms씩만 나눠서 해서 끊기지 않는다.
//  3. 다 만든 뒤에도 가까이 있을 때만 그린다(1인칭: 원통에서 10칸 안, 위에서 보기: 주인공이 10칸 안).
//  4. 카메라가 로비 안에 있으면 먼 동네·뒷산 조각과 날리는 꽃잎을 감춘다(벽에 가려 안 보이는 것을 안 그린다).
//  5. 그림자를 드리우지도 받지도 않는다(그림자 계산 0). 대신 종이가 조금 스스로 밝다(사진처럼 환한 로비).
//  6. 같은 무늬는 한 번 인쇄해서 여러 장에 찍는다(계단 디딤판·챌면, 난간, 창 벽).
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, crossCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { text } from './pieces.js';

const IN = {
  wall: '#f4f3ef', wallB: '#e6e3dc', frame: '#2f3439', pane: '#d7e7ea', paneL: '#f3fafa', base: '#8e2a2e',
  floor: '#ebe9e4', floorB: '#d8d4cc', joint: '#c8c2b8', inset: '#56606c', ceil: '#f6f5f1', coffer: '#e2dfd8',
  ring: '#f3dc86', ringL: '#fbefc0', sky: '#dcf2ea', skyL: '#f6fffb', rail: '#e4eef0', metal: '#a9aeb4', stair: '#f3f2ee', stairB: '#d6d3cc',
  door: '#a3a9b0', red: '#c8373a',
};
const ring = (r, n = 48, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; });
const rectC = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];

// ---- 인쇄 ----------------------------------------------------------------------------------------------------------
/** 검은 틀 세로창(사진 뒤 벽). n = 1 | 2 개, ya..yb 높이. */
function tallWindows(P, x0, x1, ya, yb, n = 1) {
  const W = x1 - x0, w = Math.min(0.62, W * (n === 1 ? 0.36 : 0.24)), xs = n === 1 ? [(x0 + x1) / 2] : [x0 + W * 0.28, x0 + W * 0.72];
  P.layer((g) => { for (const cx of xs) g.fillRect(cx - w / 2 - 0.05, ya - 0.05, w + 0.1, yb - ya + 0.1); }, IN.frame, { lip: 0.4, depth: 0.3 });
  P.layer((g) => { for (const cx of xs) g.fillRect(cx - w / 2 + 0.035, ya + 0.035, w - 0.07, yb - ya - 0.07); }, IN.pane, { lip: 0.5, depth: 0.2, shadow: 0.5 });
  P.draw((g) => {
    g.fillStyle = P2.rgba(IN.paneL, 0.75);
    for (const cx of xs) { g.beginPath(); g.moveTo(cx - w / 2 + 0.04, ya + 0.2); g.lineTo(cx - w / 2 + 0.2, ya + 0.2); g.lineTo(cx + w / 2 - 0.04, yb - 0.7); g.lineTo(cx + w / 2 - 0.04, yb - 0.4); g.closePath(); g.fill(); }
    g.fillStyle = IN.frame;
    for (const cx of xs) { for (let y = ya + 0.55; y < yb - 0.15; y += 0.55) g.fillRect(cx - w / 2, y - 0.02, w, 0.04); g.fillRect(cx - 0.015, ya, 0.03, yb - ya); }
  });
}
/** 왼쪽 벽화: 파란 세계지도 + 빛나는 지구 + 픽셀 네모 + 연결선. 세 면에 이어지는 한 장(k = 왼쪽부터 0, 1, 2). */
function mapMural(P, k, W, ya, yb) {
  const x0 = -W / 2, TW = 3 * W, u0 = x0 - k * W, H2 = yb - ya, U = (f) => u0 + f * TW, V = (f) => ya + f * H2, r = P2.rng(41);
  P.layer((g) => g.fillRect(x0 - 1, ya - 0.06, W + 2, H2 + 0.12), '#16345e', { lip: 0.5, depth: 0.4 });
  P.draw((g) => { const gr = g.createLinearGradient(0, yb, 0, ya); gr.addColorStop(0, '#173a6a'); gr.addColorStop(0.5, '#2a62a6'); gr.addColorStop(1, '#183d70'); g.fillStyle = gr; g.fillRect(x0 - 1, ya, W + 2, H2); });
  const CONT = [[0.12, 0.66, 0.09, 0.16], [0.2, 0.3, 0.05, 0.2], [0.41, 0.73, 0.05, 0.1], [0.44, 0.4, 0.06, 0.19], [0.6, 0.68, 0.12, 0.16], [0.7, 0.27, 0.05, 0.08]];
  P.layer((g) => { for (const [cu, cv, ru, rv] of CONT) for (let i = 0; i < 8; i++) { const a = r() * 6.28, d = r() * 0.7;
    g.beginPath(); g.ellipse(U(cu + Math.cos(a) * ru * d), V(cv + Math.sin(a) * rv * d), ru * TW * (0.32 + r() * 0.3), rv * H2 * (0.32 + r() * 0.3), r() * 3, 0, 7); g.fill(); } },
  '#6aa2da', { lip: 0.5, depth: 0.3, shadow: 0.5 });
  P.draw((g) => { for (let i = 0; i < 160; i++) { const s = 0.04 + r() * 0.07; g.fillStyle = P2.rgba(r() < 0.5 ? '#a9d3f5' : '#4f86c6', 0.3 + r() * 0.45); g.fillRect(U(r()), V(r()), s, s); } });
  const pts = Array.from({ length: 24 }, () => [U(0.04 + r() * 0.76), V(0.14 + r() * 0.76)]);
  P.draw((g) => { g.strokeStyle = P2.rgba('#d6ecff', 0.55); g.lineWidth = 0.02;
    for (let i = 0; i < pts.length; i++) { const j = (i * 7 + 3) % pts.length; g.beginPath(); g.moveTo(...pts[i]); g.quadraticCurveTo((pts[i][0] + pts[j][0]) / 2, Math.max(pts[i][1], pts[j][1]) + 0.35, ...pts[j]); g.stroke(); } });
  P.layer((g) => { for (const [x, y] of pts) { g.beginPath(); g.arc(x, y, 0.05, 0, 7); g.fill(); } }, '#f2fbff', { lip: 0.3, depth: 0.15, shadow: 0.4 });
  const gx = U(0.885), gyy = V(0.52), R0 = Math.min(0.1 * TW, 0.4 * H2);
  P.layer((g) => { const gr = g.createRadialGradient(gx - R0 * 0.3, gyy + R0 * 0.3, R0 * 0.1, gx, gyy, R0); gr.addColorStop(0, '#e2f4ff'); gr.addColorStop(0.5, '#73b3ea'); gr.addColorStop(1, '#2a64a8'); g.fillStyle = gr; g.beginPath(); g.arc(gx, gyy, R0, 0, 7); g.fill(); }, '#73b3ea', { lip: 0.8, depth: 0.5 });
  P.draw((g) => { g.strokeStyle = P2.rgba('#e8f6ff', 0.7); g.lineWidth = 0.025; for (let k2 = -2; k2 <= 2; k2++) { g.beginPath(); g.ellipse(gx, gyy + k2 * R0 * 0.35, Math.sqrt(1 - (k2 * 0.35) ** 2) * R0, R0 * 0.08, 0, 0, 7); g.stroke(); } for (const s of [0.35, 0.75]) { g.beginPath(); g.ellipse(gx, gyy, R0 * s, R0, 0, 0, 7); g.stroke(); } });
}
/** 오른쪽 벽화: 맑은 하늘, 발사탑, 주황 연료통 + 흰 보조 로켓 + 흰 우주왕복선, 아래로 피어오르는 흰 연기. */
function rocketMural(P, k, W, ya, yb) {
  const x0 = -W / 2, TW = 3 * W, u0 = x0 - k * W, H2 = yb - ya, U = (f) => u0 + f * TW, V = (f) => ya + f * H2, r = P2.rng(57);
  P.layer((g) => g.fillRect(x0 - 1, ya - 0.06, W + 2, H2 + 0.12), '#2d5f95', { lip: 0.5, depth: 0.4 });
  P.draw((g) => { const gr = g.createLinearGradient(0, yb, 0, ya); gr.addColorStop(0, '#3c7cc2'); gr.addColorStop(1, '#b4d8f2'); g.fillStyle = gr; g.fillRect(x0 - 1, ya, W + 2, H2); });
  const tx = U(0.33), ty0 = V(0.1), ty1 = V(0.84);
  P.layer((g) => { g.fillRect(tx - 0.2, ty0, 0.4, ty1 - ty0); g.fillRect(tx + 0.2, V(0.62), 0.5, 0.08); g.fillRect(tx + 0.2, V(0.44), 0.44, 0.06); g.fillRect(tx - 0.05, ty1, 0.1, 0.35); }, '#76808a', { lip: 0.4, depth: 0.25 });
  P.draw((g) => { g.strokeStyle = '#c3cad0'; g.lineWidth = 0.025; for (let y = ty0; y < ty1 - 0.25; y += 0.3) { g.beginPath(); g.moveTo(tx - 0.16, y); g.lineTo(tx + 0.16, y + 0.3); g.moveTo(tx + 0.16, y); g.lineTo(tx - 0.16, y + 0.3); g.stroke(); } });
  const rx = U(0.53), rb = V(0.2), rt = V(0.9);
  P.layer((g) => { g.beginPath(); g.moveTo(rx - 0.2, rb); g.lineTo(rx + 0.2, rb); g.lineTo(rx + 0.2, rt - 0.35); g.quadraticCurveTo(rx + 0.2, rt, rx, rt + 0.05); g.quadraticCurveTo(rx - 0.2, rt, rx - 0.2, rt - 0.35); g.closePath(); g.fill(); }, '#d9823b', { lip: 0.7, depth: 0.4 });
  P.layer((g) => { for (const s of [-1, 1]) { const bx = rx + s * 0.29; g.beginPath(); g.moveTo(bx - 0.08, rb); g.lineTo(bx + 0.08, rb); g.lineTo(bx + 0.08, rt - 0.75); g.lineTo(bx, rt - 0.55); g.lineTo(bx - 0.08, rt - 0.75); g.closePath(); g.fill(); } }, '#f4f2ec', { lip: 0.7, depth: 0.4 });
  const ox = rx + 0.03, oy = rb + 0.3;
  P.layer((g) => { g.beginPath(); g.moveTo(ox - 0.16, oy); g.lineTo(ox + 0.16, oy); g.lineTo(ox + 0.16, oy + 1.25); g.quadraticCurveTo(ox + 0.12, oy + 1.6, ox, oy + 1.7); g.quadraticCurveTo(ox - 0.12, oy + 1.6, ox - 0.16, oy + 1.25); g.closePath(); g.fill();
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(ox + s * 0.16, oy); g.lineTo(ox + s * 0.46, oy); g.lineTo(ox + s * 0.16, oy + 0.7); g.closePath(); g.fill(); } }, '#ffffff', { lip: 0.8, depth: 0.5 });
  P.draw((g) => { g.fillStyle = '#2c2a33'; g.beginPath(); g.moveTo(ox - 0.08, oy + 1.58); g.quadraticCurveTo(ox, oy + 1.76, ox + 0.08, oy + 1.58); g.fill(); g.fillRect(ox - 0.1, oy + 1.35, 0.2, 0.06); g.fillRect(ox - 0.16, oy - 0.02, 0.32, 0.06); });
  for (const [col, n2, top] of [['#c3c9d0', 34, 0.42], ['#e1e5ea', 38, 0.32], ['#ffffff', 34, 0.22]]) P.layer((g) => {
    for (let i = 0; i < n2; i++) { const u = r(), cx = U(u), cy = V(r() * top * (u > 0.38 && u < 0.7 ? 1.25 : 0.75)), rr = 0.16 + r() * 0.36; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); } },
  col, { lip: 0.6, depth: 0.35, shadow: 0.6 });
}
/** 안벽 한 면(사진의 흰 벽): 아래층(벽화 / 세로창 / 문) + 붉은 걸레받이 + 2층 바닥 띠 + 2층 세로창. */
function paintLining({ kind, k = 0, W, TOP, G }) {
  return (P) => {
    const x0 = -W / 2, x1 = W / 2;
    P.gradient(IN.wallB, IN.wall, 0); P.felt(0.3);
    if (kind === 'map') mapMural(P, k, W, 0.45, G - 0.5);
    else if (kind === 'rocket') rocketMural(P, k, W, 0.45, G - 0.5);
    else if (kind === 'window') tallWindows(P, x0, x1, 0.5, G - 0.45, 1);
    else if (kind === 'back') tallWindows(P, x0, x1, 0.5, G - 0.45, 2);
    else if (kind === 'door') {
      P.layer((g) => g.fillRect(-0.62, 0.15, 1.24, 3.25), IN.frame, { lip: 0.4, depth: 0.3 });
      P.layer((g) => { g.fillRect(-0.56, 0.18, 0.54, 3.15); g.fillRect(0.02, 0.18, 0.54, 3.15); }, IN.door, { lip: 0.6, depth: 0.3, shadow: 0.6 });
      P.draw((g) => { g.fillStyle = '#e9ecee'; g.fillRect(-0.12, 1.5, 0.05, 0.4); g.fillRect(0.07, 1.5, 0.05, 0.4); g.fillStyle = P2.rgba('#ffffff', 0.35); g.fillRect(-0.5, 2.3, 0.42, 0.9); g.fillRect(0.08, 2.3, 0.42, 0.9); });
      P.layer((g) => g.fillRect(x1 - 0.42, 1.2, 0.3, 0.42), IN.red, { lip: 0.6, depth: 0.3 });   // 소화전 함
    } else if (kind === 'entry') {   // 현관 위: 유리 채광창 띠
      P.layer((g) => g.fillRect(x0 + 0.05, 3.72, W - 0.1, 0.62), IN.frame, { lip: 0.4, depth: 0.3 });
      P.layer((g) => g.fillRect(x0 + 0.1, 3.77, W - 0.2, 0.52), IN.pane, { lip: 0.5, depth: 0.2 });
    }
    P.layer((g) => g.fillRect(x0 - 1, -1, W + 2, 1.17), IN.base, { lip: 0.5, depth: 0.3 });                 // 붉은 걸레받이
    P.layer((g) => g.fillRect(x0 - 1, G - 0.1, W + 2, 0.36), '#fbfaf7', { lip: 0.6, depth: 0.4 });          // 2층 바닥 띠
    tallWindows(P, x0, x1, G + 0.95, TOP - 0.55, kind === 'back' || kind === 'window' ? 2 : 1);
    P.innerShade('#4a4650', { alpha: 0.14, blurPx: 10 });
  };
}
/** 바닥: 밝은 돌판 격자 + 짙은 작은 박힘돌 + 천창 아래 연노랑 빛. */
const paintFloor = (P) => {
  const { box } = P;
  P.gradient(IN.floorB, IN.floor, 0); P.felt(0.25);
  P.draw((g) => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 2.6); gr.addColorStop(0, 'rgba(250,236,170,0.5)'); gr.addColorStop(1, 'rgba(250,236,170,0)'); g.fillStyle = gr; g.fillRect(box.x0, box.y0, box.w, box.h); });
  P.draw((g) => { g.fillStyle = IN.joint; for (let x = Math.ceil(box.x0); x < box.x1; x += 1) g.fillRect(x - 0.012, box.y0, 0.024, box.h); for (let y = Math.ceil(box.y0); y < box.y1; y += 1) g.fillRect(box.x0, y - 0.012, box.w, 0.024); });
  P.layer((g) => { for (let x = Math.ceil(box.x0 / 2) * 2; x < box.x1; x += 2) for (let y = Math.ceil(box.y0 / 2) * 2; y < box.y1; y += 2) if (Math.hypot(x, y) > 1.4) g.fillRect(x - 0.1, y - 0.1, 0.2, 0.2); }, IN.inset, { lip: 0.4, depth: 0.2 });
  P.innerShade('#6a6058', { alpha: 0.12, blurPx: 12 });
};
/** 천장(아래에서 봄): 우물 반자 격자 + 가운데 천창 구멍 둘레의 넓은 연노랑 빛 띠. */
const paintCeiling = (P) => {
  const { box } = P;
  P.fill(IN.ceil); P.felt(0.2);
  P.layer((g) => { for (let x = Math.floor(box.x0); x < box.x1; x += 0.9) for (let y = Math.floor(box.y0); y < box.y1; y += 0.9) if (Math.hypot(x + 0.45, y + 0.45) > 2.5) g.fillRect(x + 0.08, y + 0.08, 0.74, 0.74); }, IN.coffer, { lip: 0.5, depth: 0.25, shadow: 0.7 });
  P.layer((g) => { for (let x = Math.floor(box.x0); x < box.x1; x += 0.9) for (let y = Math.floor(box.y0); y < box.y1; y += 0.9) if (Math.hypot(x + 0.45, y + 0.45) > 2.5) g.fillRect(x + 0.3, y + 0.3, 0.3, 0.3); }, '#fbfaf6', { lip: 0.3, depth: 0.15 });
  P.layer((g) => { g.beginPath(); g.arc(0, 0, 2.3, 0, 7); g.arc(0, 0, 1.5, 0, 7, true); g.fill('evenodd'); }, IN.ring, { lip: 0.7, depth: 0.5 });
  P.layer((g) => { g.beginPath(); g.arc(0, 0, 1.85, 0, 7); g.arc(0, 0, 1.5, 0, 7, true); g.fill('evenodd'); }, IN.ringL, { lip: 0.5, depth: 0.3 });
};
/** 꼭대기 천창(아래에서 봄): 연한 민트 빛 + 둥근 밝은 가운데 + 방사형 틀. */
const paintSkylight = (P) => {
  const { box } = P;
  P.fill('#eef3ef'); P.felt(0.2);
  P.layer((g) => { g.beginPath(); g.arc(0, 0, 2.6, 0, 7); g.fill(); }, IN.sky, { lip: 0.6, depth: 0.4 });
  P.layer((g) => { g.beginPath(); g.arc(0, 0, 1.7, 0, 7); g.fill(); }, IN.skyL, { lip: 0.5, depth: 0.3 });
  P.draw((g) => { g.strokeStyle = P2.rgba(IN.frame, 0.55); g.lineWidth = 0.04; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 2.6, Math.sin(a) * 2.6); g.stroke(); } g.beginPath(); g.arc(0, 0, 1.7, 0, 7); g.stroke(); });
  P.innerShade('#5a7068', { alpha: 0.12, blurPx: 10 });
  void box;
};
/** 2층 난간: 흰 유리판 + 은색 손잡이. */
const paintRail = (P) => {
  const { box } = P;
  P.gradient('#d8e4e6', IN.rail, 0);
  P.draw((g) => { g.fillStyle = P2.rgba('#ffffff', 0.5); g.beginPath(); g.moveTo(box.x0 + 0.1, box.y0); g.lineTo(box.x0 + 0.35, box.y0); g.lineTo(box.x1 - 0.1, box.y1 - 0.12); g.lineTo(box.x1 - 0.35, box.y1 - 0.12); g.closePath(); g.fill(); });
  P.layer((g) => g.fillRect(box.x0 - 1, box.y1 - 0.1, box.w + 2, 1), IN.metal, { lip: 0.8, depth: 0.3 });
};
/** 계단: 흰 디딤판(앞코 회색 선), 챌면, 옆판. */
const paintTread = (P) => { const { box } = P; P.gradient(IN.stairB, IN.stair, 0); P.felt(0.25); P.draw((g) => { g.fillStyle = '#b9b6ae'; g.fillRect(box.x0, box.y0, box.w, 0.05); }); };
const paintStairSide = (P) => { P.gradient(IN.stairB, IN.stair, 0); P.felt(0.25); P.innerShade('#5a5650', { alpha: 0.18, blurPx: 8 }); };
/** 조형물: 기울어진 가는 각기둥 두 개, 은색·크림·파랑·분홍·흰 면. */
function paintFacets(seed) {
  return (P) => {
    const { box } = P, r = P2.rng(seed), h = box.h, w = box.w, rows = 9;
    P.fill('#e9ecef');
    const L = (y) => -w / 2 + (w / 2 - w * 0.12) * (y / h) - 0.02, Rr = (y) => -L(y), C = (y, j) => (j % 2 ? 0.08 : -0.08) * (1 - y / h);
    const tris = [];
    for (let j = 0; j < rows; j++) { const y0 = j * h / rows, y1 = (j + 1) * h / rows;
      tris.push([[L(y0), y0], [C(y0, j), y0], [L(y1), y1]], [[C(y0, j), y0], [C(y1, j + 1), y1], [L(y1), y1]], [[C(y0, j), y0], [Rr(y0), y0], [Rr(y1), y1]], [[C(y0, j), y0], [Rr(y1), y1], [C(y1, j + 1), y1]]); }
    const COL = ['#c3c8ce', '#f3e7b5', '#2f5bd0', '#f2b9b0', '#fbfbf8', '#9aa3ad'], by = COL.map(() => []);
    for (const t of tris) by[Math.floor(r() * COL.length)].push(t);
    by.forEach((list, i) => { if (list.length) P.layer((g) => { for (const t of list) { g.beginPath(); g.moveTo(...t[0]); g.lineTo(...t[1]); g.lineTo(...t[2]); g.closePath(); g.fill(); } }, COL[i], { lip: 0.5, depth: 0.2, shadow: 0.4 }); });
  };
}
const paintPedestal = (word) => (P) => {
  const { box } = P;
  P.gradient('#e4e3df', '#f7f6f2', 0); P.felt(0.25);
  if (word) P.layer((g) => text(g, word, (box.x0 + box.x1) / 2, box.y0 + box.h * 0.5, 0.2, '#9a2f33', { weight: 600 }), '#9a2f33', { lip: 0.3, depth: 0.15, shadow: 0.4 });
  P.innerShade('#5a5650', { alpha: 0.15, blurPx: 6 });
};

// ---- 로비 ----------------------------------------------------------------------------------------------------------
/**
 * createMainLobby(H, { CC, R, n, face, y0, G, TOP, drum, student })
 * CC: 원통 가운데 [x, z], R: 원통 반지름, n: 원통 면 수, face: 면 0(현관)의 바깥 방향(라디안, atan2(z, x)), y0: 바닥 높이,
 * G: 2층 바닥(천장) 높이, TOP: 천창 높이, drum: 원통의 경첩(다 서 있을 때만 보인다), student: [pts, paint]를 돌려주는 함수.
 * 걷기 벽·받침·계단은 지금 바로 걷기 장에 넣고(값싸다), 종이는 가까이 왔을 때 만든다.
 */
export function createMainLobby(H, { CC, R, n = 12, face = Math.PI / 4, y0, G = 4.55, TOP = 7.45, drum = null, student = null }) {
  const THREE = H.THREE, ap = R * Math.cos(Math.PI / n), rin = ap - 0.12, side = 2 * rin * Math.tan(Math.PI / n) + 0.02;
  const group = new THREE.Group(); group.name = 'main lobby'; group.visible = false; H.scene.add(group);
  const ang = (i) => face - i * 2 * Math.PI / n;                         // 면 i의 바깥 방향
  const at = (a, r) => [CC[0] + Math.cos(a) * r, CC[1] + Math.sin(a) * r];
  const facing = (a) => Math.atan2(-Math.cos(a), -Math.sin(a));             // 카드 앞면(+z)이 방 가운데를 보게
  let seed = 9000;
  const card = (pts, paint, o = {}) => makeCard(pts, { paint, paper: H.paper, thickness: 0.06, edgeWidth: 0.035, pxPerUnit: 64, back: 'mirror', folds: [], effects: 1, seed: seed++, ...o });
  const lit = (obj, k) => obj.traverse((m) => { if (!m.isMesh) return; m.castShadow = false; m.receiveShadow = false;
    for (const [i, mt] of (Array.isArray(m.material) ? m.material : [m.material]).entries()) if (i !== 1 && mt.map && !mt.userData.lit) { mt.emissive.set('#ffffff'); mt.emissiveMap = mt.map; mt.emissiveIntensity = k; mt.userData.lit = true; mt.needsUpdate = true; } });
  const put = (m, x, y, z, ry = 0, rx = 0, k = 0.24) => { const g = new THREE.Group(); g.add(m); m.rotation.x = rx; g.position.set(x, y, z); g.rotation.y = ry; group.add(g); lit(g, k); return g; };
  const fold = (fp, o2, y, k = 0.22) => { const node = prismFold(fp, { paper: H.paper, seed: seed++, thickness: 0.06, edgeWidth: 0.035, print: { pxPerUnit: 56, effects: 1 }, ...o2 });
    const [a, b] = fp; return put(node, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0, k); };
  const circleW = (cx, cz, r, m, f) => Array.from({ length: m }, (_, i) => { const a = f + Math.PI / m - i / m * Math.PI * 2; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });

  // 사진의 방향: 현관(면 0)에서 들어와 보면 왼쪽(면 8~10) 세계지도, 오른쪽(면 2~4) 로켓, 뒤(면 5~7) 계단과 창.
  const KIND = { 0: ['entry'], 1: ['window'], 11: ['window'], 2: ['rocket', 2], 3: ['rocket', 1], 4: ['rocket', 0], 5: ['door'], 6: ['back'], 7: ['door'], 8: ['map', 2], 9: ['map', 1], 10: ['map', 0] };
  const ST = { a0: -175 * Math.PI / 180, a1: -95 * Math.PI / 180, r1: rin - 1.05, steps: 12 };   // 뒤 벽을 따라 2층으로 오르는 흰 계단
  const inStairs = (x, z, m = 0) => { const dx = x - CC[0], dz = z - CC[1], r = Math.hypot(dx, dz), a = Math.atan2(dz, dx); return r > ST.r1 - m && r < rin + 0.2 && a > ST.a0 - m / r && a < ST.a1 + m / r; };

  // ---- 걷기(지금 바로): 안벽(현관 면 빼고), 조형물 받침, 계단, 서 있는 학생
  const vR = rin / Math.cos(Math.PI / n), vtx = (i) => at(face + Math.PI / n - i * 2 * Math.PI / n, vR);
  for (let i = 1; i < n; i++) { const [ax, az] = vtx(i), [bx, bz] = vtx(i + 1); H.walk.wall(ax, az, bx, bz, { r: 0.15, name: 'lobby wall' }); }
  H.walk.solid(CC[0], CC[1], 1.05);
  H.walk.block((x, z) => inStairs(x, z));
  const PEOPLE = [[2.5, 118, 0.2], [2.7, -28, -0.3]].map(([r, deg, turn]) => { const a = deg * Math.PI / 180, p = at(a, r); H.walk.solid(p[0], p[1], 0.3); return { p, yaw: facing(a) + Math.PI + turn }; });

  // ---- 종이(가까이 왔을 때, 나눠서 인쇄)
  const tasks = [];
  const queue = () => {
    const shared = {};
    for (let i = 0; i < n; i++) tasks.push(() => {
      const [kind, k = 0] = KIND[i] || ['window'], key = kind === 'map' || kind === 'rocket' ? null : kind;
      const pts = P2.shape.rect(side, TOP), paint = paintLining({ kind, k, W: side, TOP, G });
      const doorHalf = Math.min(0.79, side / 2 - 0.03);
      const holes = i === 0 ? [[[-doorHalf, 0.04], [doorHalf, 0.04], [doorHalf, 2.68], [-doorHalf, 2.68]]] : null;
      const mats = key && shared[key];
      const m = card(pts, paint, { pxPerUnit: kind === 'map' || kind === 'rocket' ? 92 : 64, holes, ...(mats ? { materials: mats } : {}) });
      if (key && !mats && i !== 0) shared[key] = m.material;
      const [x, z] = at(ang(i), rin); put(m, x, y0, z, facing(ang(i)));
    });
    tasks.push(() => put(card(ring(rin + 0.1, 56), paintFloor, { pxPerUnit: 60 }), CC[0], y0 + 0.04, CC[1], 0, -Math.PI / 2, 0.16));
    tasks.push(() => put(card(ring(rin + 0.1, 56), paintCeiling, { pxPerUnit: 60, holes: [ring(1.5, 40)] }), CC[0], y0 + G, CC[1], 0, Math.PI / 2, 0.5));
    tasks.push(() => put(card(ring(rin + 0.1, 48), paintSkylight, { pxPerUnit: 40 }), CC[0], y0 + TOP - 0.02, CC[1], 0, Math.PI / 2, 0.75));
    tasks.push(() => { const m0 = card(P2.shape.rect(2 * 1.62 * Math.tan(Math.PI / 12) + 0.02, 0.95), paintRail, { pxPerUnit: 60 }), mats = m0.material;
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, [x, z] = at(a, 1.62), m = i ? card(P2.shape.rect(2 * 1.62 * Math.tan(Math.PI / 12) + 0.02, 0.95), null, { materials: mats }) : m0; put(m, x, y0 + G, z, facing(a), 0, 0.3); } });
    // 계단: 디딤판·챌면은 한 장씩만 인쇄해 찍는다. 안쪽 옆판은 키 큰 한 장을 잘라 찍는다(무늬는 그대로).
    tasks.push(() => {
      const da = (ST.a1 - ST.a0) / ST.steps, rm = (ST.r1 + rin) / 2, wr = rin - ST.r1, dt = rm * da, rise = G / ST.steps;
      const tread = card(rectC(wr, dt + 0.02), paintTread, { pxPerUnit: 70, thickness: 0.08 }), riser = card(P2.shape.rect(wr, rise), paintStairSide, { pxPerUnit: 60 });
      const sideTall = card(P2.shape.rect(dt + 0.03, G), paintStairSide, { pxPerUnit: 50 });
      for (let s = 0; s < ST.steps; s++) {
        const a = ST.a0 + (s + 0.5) * da, hTop = (s + 1) * rise, [x, z] = at(a, rm);
        put(s ? card(rectC(wr, dt + 0.02), null, { materials: tread.material, thickness: 0.08 }) : tread, x, y0 + hTop, z, -a, -Math.PI / 2, 0.2);
        const [rx2, rz2] = at(a - da / 2, rm); put(s ? card(P2.shape.rect(wr, rise), null, { materials: riser.material }) : riser, rx2, y0 + hTop - rise, rz2, Math.atan2(Math.sin(a), -Math.cos(a)), 0, 0.2);
        const [sx, sz] = at(a, ST.r1); put(s ? card(P2.shape.rect(dt + 0.03, G), null, { materials: sideTall.material, geomPts: P2.shape.rect(dt + 0.03, hTop) }) : card(P2.shape.rect(dt + 0.03, G), null, { materials: sideTall.material, geomPts: P2.shape.rect(dt + 0.03, hTop) }), sx, y0, sz, facing(a), 0, 0.2);
      }
      void sideTall;
    });
    // 조형물: 둥근 흰 받침(현관 쪽 세 면에 붉은 글씨) + 기울어진 각기둥 둘
    tasks.push(() => { const fp = circleW(CC[0], CC[1], 1.0, 8, face), words = { 7: 'Vision', 0: 'Passion', 1: 'Service' };
      fold(fp, { h: 0.75, roof: 'flat', paints: { wall: Array.from({ length: 8 }, (_, i) => paintPedestal(words[i])), roof: paintPedestal(null) } }, y0, 0.25); });
    tasks.push(() => { const lat = [-Math.sin(face), Math.cos(face)];
      for (const [h, w, s, lean, sd] of [[3.5, 0.78, 0.22, 0.06, 11], [2.9, 0.62, -0.26, -0.07, 23]]) {
        const node = crossCard([[-w / 2, 0], [w / 2, 0], [w * 0.12, h], [-w * 0.12, h]], { paint: paintFacets(sd), paper: H.paper, thickness: 0.05, edgeWidth: 0.03, pxPerUnit: 80, seed: seed++ });
        const g = put(node, CC[0] + lat[0] * s, y0 + 0.75, CC[1] + lat[1] * s, facing(face) + 0.4, 0, 0.22); node.rotation.z = lean; } });
    // 로비 학생 둘
    if (student) tasks.push(() => { const rr = P2.rng(515); for (const { p, yaw } of PEOPLE) { const [pts, paint] = student(rr); put(card(pts, paint, { pxPerUnit: 60, back: 'mirror', folds: ['bottom'] }), p[0], y0 + 0.04, p[1], yaw, 0, 0.18); } });
  };
  let built = false, building = false, wasIn = false, auto = false, farHidden = false, lifeG = null, compiled = false;
  const pump = (budget) => {
    const t0 = performance.now();
    do { const t = tasks.shift(); if (t) t(); } while (tasks.length && performance.now() - t0 < budget);
    if (!tasks.length) { building = false; built = true; }
  };
  const hideFar = (on) => { farHidden = on; for (const h of H.hinges) if (h.far) h.group.visible = !on; lifeG = lifeG || H.scene.getObjectByName('life'); if (lifeG) lifeG.visible = !on; };
  function update() {
    const hp = H.hero && H.hero.group.position; if (!hp) return;
    const P = window.__papercraft, dH = Math.hypot(hp.x - CC[0], hp.z - CC[1]);
    if (!built && !building && dH < 26) { building = true; queue(); }
    if (building) pump(dH < ap + 1 ? 1e9 : 7);                               // 이미 들어와 있으면(순간 이동 등) 한 번에 마저
    if (built && !compiled && H.renderer.compileAsync) { compiled = true; group.visible = true; H.renderer.compileAsync(group, H.camera, H.scene).catch(() => {}); group.visible = false; }
    const fp = !!(P && P.fp), cam = H.camera.position, dC = Math.hypot(cam.x - CC[0], cam.z - CC[1]);
    const open = !drum || drum.p > 0.98;                                      // 책이 접히는 중이면 감춘다(로비는 경첩이 아니라서)
    group.visible = built && open && (fp ? dC < rin + 10 : dH < 10);
    const camIn = group.visible && dC < rin && cam.y > y0 && cam.y < y0 + TOP;
    if (camIn !== farHidden) hideFar(camIn);
    // 들어가면 바로 안이 보이게: 위에서 보기 중이면 문 안으로 들어서는 순간 1인칭, 걸어 나오면 다시 위에서 보기
    if (P && P.firstPerson) {
      if (!wasIn && dH < rin - 0.7) { wasIn = true; if (!fp) { auto = true; P.firstPerson(true); } }
      else if (wasIn && dH > ap + 0.6) { wasIn = false; if (auto && P.fp) P.firstPerson(false); auto = false; }
    }
  }
  function reset() { wasIn = false; auto = false; group.visible = false; if (farHidden) hideFar(false); }
  return { group, update, reset, inside: (x, z) => Math.hypot(x - CC[0], z - CC[1]) < rin, get built() { return built; }, get tasks() { return tasks.length; }, rin, ap };
}
