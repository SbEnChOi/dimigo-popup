// 독립 실내 씬. 기존 로비 벽화·천창·조형물을 재사용하되 치수는 lobby-space.mjs에서 조정한다.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, crossCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { text } from './pieces.js';
import { paintDollFace, paintDollHair } from './hero-doll.js';
import { WalkField } from 'papercraft/lib/paper-motion.js';
import { LOBBY, crossesDoor } from './lobby-space.mjs';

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
  const tx = U(0.19), ty0 = V(0.1), ty1 = V(0.84);
  P.layer((g) => { g.fillRect(tx - 0.2, ty0, 0.4, ty1 - ty0); g.fillRect(tx + 0.2, V(0.62), 0.5, 0.08); g.fillRect(tx + 0.2, V(0.44), 0.44, 0.06); g.fillRect(tx - 0.05, ty1, 0.1, 0.35); }, '#76808a', { lip: 0.4, depth: 0.25 });
  P.draw((g) => { g.strokeStyle = '#c3cad0'; g.lineWidth = 0.025; for (let y = ty0; y < ty1 - 0.25; y += 0.3) { g.beginPath(); g.moveTo(tx - 0.16, y); g.lineTo(tx + 0.16, y + 0.3); g.moveTo(tx + 0.16, y); g.lineTo(tx - 0.16, y + 0.3); g.stroke(); } });
  const rx = U(0.30), rb = V(0.2), rt = V(0.9);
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
  const r = LOBBY.openingRadius;
  P.layer((g) => { g.beginPath(); g.arc(0, 0, r + 0.37, 0, 7); g.arc(0, 0, r, 0, 7, true); g.fill('evenodd'); }, IN.ringL, { lip: 0.5, depth: 0.3 });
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
// Two framed alumni grids share one high-density print, with no real alumni data.
const ALUMNI_W = 1.72, ALUMNI_H = 1.51;
const paintAlumni = (P) => {
  P.fill('#635246');
  P.draw((g) => {
    const ink = (color) => color;
    const backgrounds = ['#f0e6d3', '#dce5e1', '#e4ded3', '#e5e7ea'];
    for (let panel = 0; panel < 2; panel++) {
      const left = -ALUMNI_W / 2 + 0.022 + panel * 0.855;
      g.fillStyle = '#e2d9c7'; g.fillRect(left, 0.023, 0.82, 1.465);
      g.fillStyle = '#b89453'; g.fillRect(left + 0.022, 0.045, 0.776, 1.421);
      text(g, '졸업생', left + 0.41, 1.362, 0.078, '#35291c');
      for (let row = 0; row < 5; row++) for (let col = 0; col < 3; col++) {
        const i = panel * 15 + row * 3 + col, egg = i === 25;
        const x = left + 0.045 + col * 0.244, y = 1.076 - row * 0.25;
        g.fillStyle = '#745d3e'; g.fillRect(x, y, 0.234, 0.228);
        g.fillStyle = backgrounds[i % backgrounds.length]; g.fillRect(x + 0.011, y + 0.047, 0.212, 0.169);
        g.save(); g.translate(x + 0.117, y + 0.054); g.scale(0.148, 0.148);
        g.fillStyle = ['#303f55', '#4a4f62', '#39443e'][i % 3]; g.beginPath(); g.ellipse(0, 0.01, 0.49, 0.26, 0, 0, 7); g.fill();
        paintDollFace(g, ink, ['#f6dfc4', '#dfba9d', '#edcdb0'][i % 3]);
        g.translate(0, 0.59); g.scale(0.9, 0.9); paintDollHair(g, ink, egg ? '#2a1c16' : ['#32231d', '#47372d', '#292725', '#624839'][i % 4]); g.restore();
        if (egg) text(g, '최승빈', x + 0.117, y + 0.024, 0.035, '#fff4da', { weight: 750 });
        else {
          g.fillStyle = '#d9c491';
          g.fillRect(x + 0.068, y + 0.021, 0.088 + (i % 3) * 0.01, 0.008);
        }
      }
    }
  });
};

// The reverse view has different graphics: flight/eagle to the left, map and emblem to the right.
const paintEntrance = (w, gHeight, half) => (P) => {
  P.gradient(IN.wallB, IN.wall, 0);
  const edge = w / 2 - 0.36, inner = half + 0.36, panelW = edge - inner;
  P.draw((g) => {
    for (const side of [-1, 1]) {
      const x = side < 0 ? -edge : inner, cx = x + panelW / 2;
      g.fillStyle = '#a9aaa3'; g.fillRect(x, 0.73, panelW, 2.4);
      g.fillStyle = side < 0 ? '#c7d9e2' : '#ece8d9'; g.fillRect(x + 0.03, 1.18, panelW - 0.06, 1.91);
      for (let i = 0; i < 5; i++) {
        const cell = panelW / 5, start = x + i * cell;
        g.fillStyle = ['#8e6b48','#ac8051','#b9965f','#95714c','#bd9860'][i];
        g.fillRect(start + 0.035, 0.77, cell - 0.07, 0.36);
        g.fillStyle = '#dbc89d'; g.fillRect(start + 0.14, 0.975, cell - 0.27, 0.013); g.fillRect(start + 0.19, 0.918, cell - 0.37, 0.01);
      }
      if (side < 0) {
        g.fillStyle = '#52667c'; g.beginPath(); g.moveTo(cx - 0.1, 1.63);
        g.lineTo(cx - 1.45, 2.52); g.lineTo(cx - 0.49, 2.25); g.lineTo(cx, 1.99);
        g.lineTo(cx + 0.57, 2.28); g.lineTo(cx + 1.4, 2.58); g.lineTo(cx + 0.37, 1.86);
        g.lineTo(cx + 0.26, 1.65); g.lineTo(cx + 0.38, 1.49); g.lineTo(cx - 0.18, 1.45); g.closePath(); g.fill();
        text(g, '한국디지털미디어고등학교', cx, 1.36, 0.16, '#293e55');
        for (const sx of [x + 0.1, x + panelW - 0.97]) {
          g.fillStyle = '#b79562'; g.fillRect(sx, 1.89, 0.87, 0.92);
          g.fillStyle = '#f0dbb0';
          for (let i = 0; i < 6; i++) g.fillRect(sx + 0.1, 2.06 + i * 0.1, 0.65 - 0.07 * (i % 3), 0.015);
        }
      } else {
        const mapX = x + 1.49;
        g.fillStyle = '#598abc';
        const shapes = [[-.34, .10, .32, .21],[-.24,-.21,.17,.26],[.07,.11,.24,.18],[.02,-.16,.15,.25],[.35,.15,.4,.22],[.55,-.22,.21,.12]];
        for (const [u,v,a,b] of shapes) { g.beginPath(); g.ellipse(mapX + u * 2.25, 1.96 + v, a * 1.18, b, u, 0, 7); g.fill(); }
        g.strokeStyle = '#ad3446'; g.lineWidth = 0.027;
        for (const r of [0.1, 0.17, 0.24]) { g.beginPath(); g.arc(mapX, 2.68, r, 0.4, 6.2); g.stroke(); }
        text(g, 'VISION · MISSION · SERVICE', mapX, 1.39, 0.14, '#193d66');
      }
    }
    g.fillStyle = IN.base; g.fillRect(-edge, 0, edge - half, 0.14); g.fillRect(half, 0, edge - half, 0.14);
  });
  tallWindows(P, -half * 1.9, half * 1.9, gHeight + 0.24, P.box.y1 - 0.5, 2);
};
const paintEntryGlass = (P) => {
  P.gradient('#bdd6dc', '#f5f4d9', 0);
  P.draw((g) => {
    const { x0, w, h } = P.box;
    g.fillStyle = '#b3c9b1'; g.fillRect(x0, 0.48, w, 0.23);
    g.fillStyle = IN.frame;
    for (let i = 0; i <= 4; i++) g.fillRect(x0 + i * (w - 0.06) / 4, 0, 0.06, h);
    for (const y of [0, 0.19, h * 0.76, h - 0.056]) g.fillRect(x0, y, w, 0.056);
    g.fillStyle = '#eff3eb'; g.fillRect(-0.18, 1.11, 0.12, 0.045); g.fillRect(0.07, 1.11, 0.12, 0.045);
  });
};
/** 조형물: 기울어진 가는 각기둥 두 개, 은색·크림·파랑·분홍·흰 면. */
function paintFacets(seed) {
  return (P) => {
    const { box } = P, r = P2.rng(seed), h = box.h, w = box.w, rows = 9;
    P.fill('#e9ecef');
    const L = (y) => -w / 2 + (w / 2 - w * 0.12) * (y / h) - 0.02, Rr = (y) => -L(y), C = (y, j) => (j % 2 ? 0.08 : -0.08) * (1 - y / h);
    const tris = [];
    for (let j = 0; j < rows; j++) { const y0 = j * h / rows, y1 = (j + 1) * h / rows;
      tris.push([[L(y0), y0], [C(y0, j), y0], [L(y1), y1]], [[C(y0, j), y0], [C(y1, j + 1), y1], [L(y1), y1]], [[C(y0, j), y0], [Rr(y0), y0], [Rr(y1), y1]], [[C(y0, j), y0], [Rr(y1), y1], [C(y1, j + 1), y1]]); }
    const COL = ['#c3c8ce', '#f3e7b5', '#2f5bd0', '#bb906c', '#fbfbf8', '#9aa3ad'], by = COL.map(() => []);
    for (const t of tris) by[Math.floor(r() * COL.length)].push(t);
    by.forEach((list, i) => { if (list.length) P.layer((g) => { for (const t of list) { g.beginPath(); g.moveTo(...t[0]); g.lineTo(...t[1]); g.lineTo(...t[2]); g.closePath(); g.fill(); } }, COL[i], { lip: 0.5, depth: 0.2, shadow: 0.4 }); });
  };
}
const paintPedestal = (word) => (P) => {
  const { box } = P;
  P.gradient('#e4e3df', '#f7f6f2', 0); P.felt(0.25);
  if (word) P.layer((g) => text(g, word, (box.x0 + box.x1) / 2, box.y0 + box.h * 0.5, 0.12, '#9a2f33', { weight: 600 }), '#9a2f33', { lip: 0.3, depth: 0.15, shadow: 0.4 });
  P.innerShade('#5a5650', { alpha: 0.15, blurPx: 6 });
};

// ---- 로비 ----------------------------------------------------------------------------------------------------------
export function createMainLobby(H) {
  const { THREE } = H, { halfWidth: W, frontZ, backZ, ceiling: TOP, gallery: G, openingRadius: R, doorHalf, doorHeight, spawnZ, exitZ, stair: ST } = LOBBY;
  const depth = frontZ - backZ, midZ = (frontZ + backZ) / 2;
  // Underside cards rotate +90° around X, mapping local Y to world +Z.
  const slab = [[-W, backZ], [W, backZ], [W, frontZ], [-W, frontZ]];
  const stairwell = [[ST.x - ST.width / 2 - 0.1, ST.backZ], [ST.x + ST.width / 2 + 0.1, ST.backZ],
    [ST.x + ST.width / 2 + 0.1, ST.frontZ], [ST.x - ST.width / 2 - 0.1, ST.frontZ]];
  const scene = new THREE.Scene(); scene.name = 'main lobby'; scene.background = new THREE.Color('#e2d9cc');
  scene.add(new THREE.HemisphereLight('#fbfaff', '#a99b8c', 1.26));
  const sun = new THREE.DirectionalLight('#fff3d6', 1.15); sun.position.set(2, TOP + 2, 1); scene.add(sun);
  const group = new THREE.Group(); scene.add(group);
  const walk = new WalkField({ step: 0.36, radius: 0.27 });
  const exit = { centre: [0, exitZ], normal: [0, -1], halfWidth: doorHalf - walk.radius, floor: 0 };
  const facing = (a) => Math.atan2(-Math.cos(a), -Math.sin(a));
  let seed = 9000;
  const card = (pts, paint, o = {}) => makeCard(pts, { paint, paper: H.paper, thickness: 0.06, edgeWidth: 0.035, pxPerUnit: 64, back: 'mirror', folds: [], effects: 1, seed: seed++, ...o });
  const lit = (obj, k) => obj.traverse((m) => { if (!m.isMesh) return; m.castShadow = false; m.receiveShadow = false;
    for (const [i, mt] of (Array.isArray(m.material) ? m.material : [m.material]).entries()) if (i !== 1 && mt.map && !mt.userData.lit) { mt.emissive.set('#ffffff'); mt.emissiveMap = mt.map; mt.emissiveIntensity = k; mt.userData.lit = true; mt.needsUpdate = true; } });
  const put = (m, x, y, z, ry = 0, rx = 0, k = 0.24) => { const g = new THREE.Group(); g.add(m); m.rotation.x = rx; g.position.set(x, y, z); g.rotation.y = ry; group.add(g); lit(g, k); return g; };
  const fold = (fp, o2, y, k = 0.22) => { const node = prismFold(fp, { paper: H.paper, seed: seed++, thickness: 0.06, edgeWidth: 0.035, print: { pxPerUnit: 56, effects: 1 }, ...o2 });
    const [a, b] = fp; return put(node, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0, k); };
  const circleW = (cx, cz, r, m, f) => Array.from({ length: m }, (_, i) => { const a = f + Math.PI / m - i / m * Math.PI * 2; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });

  // +Z is the glazed entrance; -Z is the stair bay. Both photos look through the same plinth.
  walk.block((x, z) => Math.abs(x) >= W || z <= backZ || z >= exitZ + 0.7 ||
    (z >= frontZ - 0.05 && Math.abs(x) >= doorHalf) ||
    (Math.abs(x - ST.x) < ST.width / 2 && z >= ST.backZ && z <= ST.frontZ));
  walk.solid(0, 0, 1.05);
  const plants = [[-1.72, 0.03, 1.02], [1.68, -0.09, 0.74]];
  for (const [x, z] of plants) walk.solid(x, z, 0.27);

  const tasks = [];
  const queue = () => {
    const segment = depth / 3;
    for (const side of [-1, 1]) for (let k = 0; k < 3; k++) tasks.push(() => {
      const z = midZ + side * (k - 1) * segment, kind = side < 0 ? 'map' : 'rocket';
      put(card(P2.shape.rect(segment + 0.008, TOP), paintLining({ kind, k, W: segment, TOP, G }), { pxPerUnit: 128 }), side * W, 0, z, -side * Math.PI / 2);
    });
    tasks.push(() => {
      const w = 2 * W, paint = paintLining({ kind: 'back', W: w, TOP, G });
      put(card(P2.shape.rect(w, TOP), (P) => { paint(P); tallWindows(P, -2.2, 2.2, 0.9, TOP - 0.6); }, { pxPerUnit: 104 }), 0, 0, backZ);
    });
    tasks.push(() => {
      const holes = [[[-doorHalf, 0.02], [doorHalf, 0.02], [doorHalf, doorHeight], [-doorHalf, doorHeight]]];
      put(card(P2.shape.rect(2 * W, TOP), paintEntrance(2 * W, G, doorHalf), { holes, pxPerUnit: 126 }), 0, 0, frontZ, Math.PI);
      const alumni = card(P2.shape.rect(ALUMNI_W, ALUMNI_H), paintAlumni, { thickness: 0.034, edgeWidth: 0.012, pxPerUnit: 550, back: 'kraft' });
      alumni.name = 'gold alumni gallery';
      put(alumni, -(W - 0.48 - ALUMNI_W / 2), 1.39, frontZ - 0.065, Math.PI, 0, 0.17);
      put(card(P2.shape.rect(2 * doorHalf + 0.12, doorHeight), paintEntryGlass, { pxPerUnit: 108 }), 0, 0, exitZ + 0.43, Math.PI, 0, 0.46);
      put(card(rectC(1.2, 0.28), (P) => { P.fill('#24453e'); P.draw((g) => text(g, '캠퍼스로', 0, 0, 0.15, '#ffffff')); }, { pxPerUnit: 120 }), 0, doorHeight + 0.19, frontZ - 0.07, Math.PI, 0, 0.1);
    });
    tasks.push(() => put(card([[-W, -exitZ - 0.75], [W, -exitZ - 0.75], [W, -backZ], [-W, -backZ]], paintFloor, { pxPerUnit: 90, back: 'kraft' }), 0, 0, 0, 0, -Math.PI / 2, 0.1));
    tasks.push(() => put(card(slab, paintCeiling, { pxPerUnit: 90, holes: [ring(R, 72), stairwell] }), 0, G, 0, 0, Math.PI / 2, 0.30));
    tasks.push(() => put(card(slab, paintSkylight, { pxPerUnit: 68, back: 'kraft' }), 0, TOP - 0.02, 0, 0, Math.PI / 2, 0.40));
    tasks.push(() => {
      const fascia = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.015, R - 0.015, 0.34, 72, 1, true), new THREE.MeshStandardMaterial({ color: IN.ring, side: THREE.BackSide }));
      fascia.position.y = G + 0.12; group.add(fascia);
      const rail = new THREE.MeshStandardMaterial({ color: IN.rail });
      for (const y of [0.43, 0.72, 1.01]) {
        const bar = new THREE.Mesh(new THREE.TorusGeometry(R, 0.026, 6, 72), rail); bar.rotation.x = -Math.PI / 2; bar.position.y = G + y; group.add(bar);
      }
      const count = 36, posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.045, 0.75, 0.045), rail, count), m = new THREE.Matrix4();
      for (let i = 0; i < count; i++) { const a = i * 2 * Math.PI / count; posts.setMatrixAt(i, m.makeTranslation(R * Math.cos(a), G + 0.66, R * Math.sin(a))); }
      group.add(posts);
    });
    tasks.push(() => {
      const run = (ST.frontZ - ST.backZ) / ST.steps, rise = G / ST.steps;
      const material = new THREE.MeshStandardMaterial({ color: '#e8e5dd', roughness: 0.85 });
      const stairs = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, ST.steps), m = new THREE.Matrix4();
      for (let i = 0; i < ST.steps; i++) {
        const h = (i + 1) * rise, z = ST.frontZ - (i + 0.5) * run;
        stairs.setMatrixAt(i, m.makeScale(ST.width, h, run + 0.01).setPosition(ST.x, h / 2, z));
      }
      group.add(stairs);
      const rail = new THREE.MeshStandardMaterial({ color: IN.metal });
      for (const x of [ST.x - ST.width / 2, ST.x + ST.width / 2]) {
        const a = new THREE.Vector3(x, 0.9, ST.frontZ), b = new THREE.Vector3(x, G + 0.9, ST.backZ), d = b.clone().sub(a);
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, d.length(), 6), rail);
        bar.position.copy(a).lerp(b, 0.5); bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); group.add(bar);
        const posts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 6), rail, 7);
        for (let i = 0; i < 7; i++) posts.setMatrixAt(i, m.makeTranslation(x, 0.45 + G * i / 6, ST.frontZ + (ST.backZ - ST.frontZ) * i / 6));
        group.add(posts);
      }
    });
    tasks.push(() => {
      const fp = circleW(0, 0, 1, 12, Math.PI / 2), words = { 11: 'Vision', 0: 'Passion', 1: 'Service' };
      fold(fp, { h: 0.39, roof: 'flat', paints: { wall: Array.from({ length: 12 }, (_, i) => paintPedestal(words[i])), roof: paintPedestal(null) } }, 0, 0.22);
    });
    tasks.push(() => {
      for (const [h, w, x, lean, sd] of [[4.3, 0.7, -0.33, 0.08, 11], [3.35, 0.59, 0.31, -0.1, 23]]) {
        const node = crossCard([[-w / 2, 0], [w / 2, 0], [w * 0.065, h], [-w * 0.065, h]], { paint: paintFacets(sd), paper: H.paper, thickness: 0.05, edgeWidth: 0.03, pxPerUnit: 120, seed: seed++ });
        put(node, x, 0.39, 0, -0.15, 0, 0.19); node.rotation.z = lean;
      }
    });
    tasks.push(() => {
      const potGeo = new THREE.CylinderGeometry(0.24, 0.16, 0.32, 10), potMat = new THREE.MeshStandardMaterial({ color: '#3d3534' });
      const leafGeo = new THREE.IcosahedronGeometry(1, 0), leaves = new THREE.MeshStandardMaterial({ color: '#42644b' }), r = P2.rng(81);
      for (const [x, z, h] of plants) {
        const pot = new THREE.Mesh(potGeo, potMat); pot.position.set(x, 0.16, z); group.add(pot);
        const tuft = new THREE.InstancedMesh(leafGeo, leaves, 18), leaf = new THREE.Object3D();
        for (let i = 0; i < tuft.count; i++) {
          const a = i * 2.4, d = 0.035 + r() * 0.24;
          leaf.position.set(x + Math.cos(a) * d, 0.35 + r() * (h - 0.35), z + Math.sin(a) * d);
          leaf.scale.set(0.078, 0.24, 0.11); leaf.rotation.set(r() - 0.5, a, 0.4 + r()); leaf.updateMatrix(); tuft.setMatrixAt(i, leaf.matrix);
        }
        group.add(tuft);
      }
    });
  };
  let queued = false, ready = false;
  const pump = (budget) => {
    const t0 = performance.now();
    do { const t = tasks.shift(); if (t) t(); } while (tasks.length && performance.now() - t0 < budget);
    ready = !tasks.length;
  };
  function prepare() {
    if (!queued) { queued = true; queue(); }
    if (!ready) pump(5);
    return ready;
  }
  return { scene, walk, spawnZ, exitZ, exits: (a, b) => crossesDoor(a, b, exit), prepare, get ready() { return ready; } };
}
