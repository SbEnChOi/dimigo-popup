// 디미고 팝업북(봄 낮): 이 세계의 색과 조각들. paper spec은 scene.js 맨 위.
// 모든 조각은 평평한 종이 카드: 윤곽(pts) + 겹친 인쇄(paint).
import * as P2 from 'papercraft/lib/paperkit-2d.js';
export const D = P2.draw2;
// 성능: 종이 가장자리 떨림은 유지하되 윤곽 점 간격을 넓게 (기본 roughen은 카드 한 장에 수백 점)
const rough = (pts, r) => { const b = P2.bbox(pts), m = Math.min(b.w, b.h); return P2.roughen(pts, r, { step: Math.max(0.12 * m, Math.max(b.w, b.h) / 60) }); };

// ---- 팔레트: 벚꽃 핀 4월 아침의 학교 -------------------------------------------------------------------------
// 땅은 연한 새싹 초록과 따뜻한 보도, 건물은 크림·흰 벽에 남색 띠, 주인공 색은 벚꽃 분홍.
export const C = {
  ground: '#cbd39c', grass: '#b5c77e', grassB: '#9fb46a', pave: '#e6dccb', paveB: '#d6cab4', asphalt: '#8d8781', line: '#f4efe4', lane: '#e2b64a',
  court: '#c97a5c', courtB: '#5f8f86', turf: '#8aaf78', turfB: '#7a9f68',
  wall: '#f7f5ef', wall2: '#ece7dc', navy: '#2f4a7a', coral: '#d8644e', teal: '#3d8a8a', brick: '#b5644a',
  glass: '#86abc4', glassB: '#b9d3e2', glassD: '#5a7f9c',
  blossom: '#f6c9d4', blossomB: '#eea3b6', blossomW: '#fff1f3', bark: '#5e4436', leaf: '#8dbb5e', leafB: '#6d9e48', pine: '#4f7a52', pineB: '#3a5f40',
  forsythia: '#f2c53d', azalea: '#e0679a', cream: '#f7efdc', ink: '#2c2a33', red: '#d0473a', blue: '#3c62a8', mustard: '#e0a83a', green: '#4f8a5a',
};

/** 한글 글자 인쇄 (모양 좌표: y가 위). size = 글자 높이(단위). */
export function text(g, s, x, y, size, color, { weight = 800, align = 'center' } = {}) {
  g.save(); g.translate(x, y); g.scale(size / 100, -size / 100);
  g.font = `${weight} 100px "Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif`;
  g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, 0, 0); g.restore();
}
/** 벽 밑 화단: 초록 덤불 혹 + 분홍·노랑 꽃점. */
function bedPath(g, x0, x1, h, r) {
  g.beginPath(); g.moveTo(x0 - 0.2, -0.3); g.lineTo(x0 - 0.2, 0);
  let x = x0 - 0.2;
  while (x < x1 + 0.2) { const w = 0.25 + r() * 0.35, hh = h * (0.6 + r() * 0.6); g.quadraticCurveTo(x + w / 2, hh * 2, x + w, 0); x += w; }
  g.lineTo(x, -0.3); g.closePath(); g.fill();
}
const bed = (P, x0, x1, r, h = 0.22) => {
  P.layer((g) => bedPath(g, x0, x1, h, r), C.leafB, { lip: 0.6, depth: 0.5 });
  P.layer((g) => { for (let x = x0; x < x1; x += 0.22) if (r() < 0.55) { g.beginPath(); g.arc(x + r() * 0.1, 0.08 + r() * h * 0.9, 0.05, 0, 7); g.fill(); } }, r() < 0.5 ? C.azalea : C.forsythia, { lip: 0.8, depth: 0.25 });
};

// ---- 학교 건물 -------------------------------------------------------------------------------------------------
export const FLOOR = 0.95, BASE = 0.35, TOPB = 0.8;
export const wallHOf = (floors) => BASE + floors * FLOOR + TOPB;

/** 학교 정면: 층마다 긴 띠창(유리 + 창틀), 가끔 열린 창과 커튼, 꼭대기 남색 띠에 이름, 가운데 현관(유리문 + 차양). */
export function paintSchool({ floors, wall = C.wall, band = C.navy, accent = C.coral, name = '', clock = false, entrance = true, sign = '' }) {
  return (P) => {
    const { box, r } = P, x0 = box.x0, W = box.w, cx = x0 + W / 2, wallH = wallHOf(floors);
    P.gradient(P2.shade(wall, -0.06), P2.shade(wall, 0.04), 0); P.felt(0.5);
    P.layer((g) => g.fillRect(x0 - 1, -1, W + 2, BASE + 1), P2.shade(wall, -0.22), { lip: 0.6, depth: 0.5 });
    // 가운데 계단실 기둥(살짝 튀어나온 면)
    const coreW = Math.min(1.6, W * 0.16);
    P.layer((g) => g.fillRect(cx - coreW / 2, BASE, coreW, floors * FLOOR), P2.shade(wall, -0.08), { lip: 0.7, depth: 0.6 });
    const n = Math.max(3, Math.round((W - coreW) / 1.1 / 2)) * 2, uw = (W - coreW) / n;
    const ux = (u) => u < n / 2 ? x0 + u * uw : x0 + coreW + u * uw;
    P.draw((g) => {
      for (let f = 0; f < floors; f++) {
        const y = BASE + f * FLOOR + FLOOR * 0.28, h = FLOOR * 0.5;
        for (let u = 0; u < n; u++) {
          const x = ux(u) + uw * 0.08, w = uw * 0.84, t = r();
          g.fillStyle = t < 0.15 ? C.glassD : t < 0.7 ? C.glass : C.glassB; g.fillRect(x, y, w, h);
          g.fillStyle = P2.rgba('#ffffff', 0.55); g.beginPath(); g.moveTo(x + w * 0.15, y + h); g.lineTo(x + w * 0.35, y + h); g.lineTo(x + w * 0.1, y); g.lineTo(x - w * 0.1 + w * 0.1, y); g.closePath(); g.fill();
          if (r() < 0.35) { g.fillStyle = r() < 0.5 ? C.cream : '#f3d9c8'; g.fillRect(x + (r() < 0.5 ? 0 : w * 0.6), y, w * 0.4, h); }
          g.fillStyle = P2.shade(wall, -0.4); g.fillRect(x + w * 0.49, y, w * 0.03, h);
        }
        // 계단실 창(세로로 작은 창)
        g.fillStyle = C.glassB; g.fillRect(cx - coreW * 0.2, y, coreW * 0.4, h);
      }
    });
    // 층마다 창 아래 띠(흰 창턱) — 한 겹
    P.layer((g) => { for (let f = 0; f < floors; f++) for (let u = 0; u < n; u++) g.fillRect(ux(u) + uw * 0.04, BASE + f * FLOOR + FLOOR * 0.2, uw * 0.92, 0.08); }, '#ffffff', { lip: 0.5, depth: 0.3, shadow: 0.7 });
    // 꼭대기 띠와 이름
    P.layer((g) => g.fillRect(x0 - 1, wallH - TOPB + 0.05, W + 2, box.y1 - wallH + TOPB + 1), band, { lip: 0.8, depth: 0.7 });
    P.layer((g) => g.fillRect(x0 - 1, wallH - TOPB - 0.02, W + 2, 0.09), accent, { lip: 0.6, depth: 0.4 });
    if (name) P.layer((g) => text(g, name, cx, wallH - TOPB / 2 - 0.1, Math.min(0.48, W / name.length * 0.85), C.cream), C.cream, { lip: 0.4, depth: 0.3, shadow: 0.6 });
    if (clock) {   // 계단실 위 둥근 시계 (8시 20분: 등교 시간)
      const cy = BASE + (floors - 0.5) * FLOOR, R = Math.min(0.55, coreW * 0.38);
      P.layer((g) => { g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); }, C.cream, { lip: 0.8, depth: 0.6 });
      P.layer((g) => { g.lineCap = 'round'; g.lineWidth = R * 0.14; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R * 0.5 * Math.cos(Math.PI / 2 - 8.33 / 12 * 2 * Math.PI), cy + R * 0.5 * Math.sin(Math.PI / 2 - 8.33 / 12 * 2 * Math.PI)); g.stroke();
        g.lineWidth = R * 0.1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R * 0.8 * Math.cos(Math.PI / 2 - 4 / 12 * 2 * Math.PI), cy + R * 0.8 * Math.sin(Math.PI / 2 - 4 / 12 * 2 * Math.PI)); g.stroke();
        for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * Math.PI; g.beginPath(); g.arc(cx + Math.cos(a) * R * 0.82, cy + Math.sin(a) * R * 0.82, R * 0.06, 0, 7); g.fill(); } }, C.ink, { lip: 0.4, depth: 0.3, shadow: 0.5 });
    }
    if (sign) {   // 세로 현수막 (축제/모집 안내 같은 천)
      const sx = x0 + W * 0.12, sw = 0.7, sy = BASE + FLOOR * 0.8, sh = Math.min(floors - 1.2, 3.2) * FLOOR;
      P.layer((g) => g.fillRect(sx, sy, sw, sh), accent, { lip: 0.8, depth: 0.5 });
      P.layer((g) => { [...sign].forEach((ch, i) => text(g, ch, sx + sw / 2, sy + sh - 0.38 - i * (sh - 0.4) / Math.max(1, sign.length - 0.4), 0.38, C.cream)); }, C.cream, { lip: 0.3, depth: 0.3, shadow: 0.5 });
    }
    if (entrance) {   // 현관: 유리문 + 남색 차양
      P.draw((g) => { g.fillStyle = C.glassD; g.fillRect(cx - coreW * 0.42, 0, coreW * 0.84, BASE + FLOOR * 0.65); g.fillStyle = P2.shade(wall, -0.45); g.fillRect(cx - 0.02, 0, 0.04, BASE + FLOOR * 0.65); });
      P.layer((g) => g.fillRect(cx - coreW * 0.75, BASE + FLOOR * 0.68, coreW * 1.5, 0.16), band, { lip: 0.8, depth: 0.6 });
    }
    bed(P, x0, cx - coreW * 0.8, r); bed(P, cx + coreW * 0.8, box.x1, r);
    P.innerShade('#4a3a52', { alpha: 0.22, blurPx: 10 });
  };
}
/** 옆벽: 작은 창 세로 줄과 띠. */
export function paintSide({ floors, wall = C.wall, band = C.navy, label = '' }) {
  return (P) => {
    const { box, r } = P, x0 = box.x0, W = box.w, wallH = wallHOf(floors);
    P.gradient(P2.shade(wall, -0.1), P2.shade(wall, 0.02), 0); P.felt(0.5);
    P.layer((g) => g.fillRect(x0 - 1, -1, W + 2, BASE + 1), P2.shade(wall, -0.24), { lip: 0.6, depth: 0.5 });
    const n = Math.max(2, Math.round(W / 1.6));
    P.draw((g) => { for (let f = 0; f < floors; f++) for (let u = 0; u < n; u++) { const x = x0 + (u + 0.5) * W / n - 0.35, y = BASE + f * FLOOR + FLOOR * 0.3; g.fillStyle = r() < 0.2 ? C.glassD : C.glass; g.fillRect(x, y, 0.7, FLOOR * 0.45); } });
    P.layer((g) => g.fillRect(x0 - 1, wallH - TOPB + 0.05, W + 2, box.y1 - wallH + TOPB + 1), band, { lip: 0.8, depth: 0.7 });
    if (label) P.layer((g) => text(g, label, x0 + W / 2, wallH - TOPB / 2 + 0.04, 0.3, C.cream), C.cream, { lip: 0.4, depth: 0.3 });
    bed(P, x0, box.x1, r, 0.18);
    P.innerShade('#4a3a52', { alpha: 0.25, blurPx: 10 });
  };
}
/** 기숙사 정면: 방마다 작은 창 + 난간, 빨래·이불이 걸린 창 몇 개. */
export function paintDorm({ floors, wall = '#f3e6d3', band = C.teal, name = '' }) {
  return (P) => {
    const { box, r } = P, x0 = box.x0, W = box.w, cx = x0 + W / 2, wallH = wallHOf(floors);
    P.gradient(P2.shade(wall, -0.08), P2.shade(wall, 0.04), 0); P.felt(0.5);
    P.layer((g) => g.fillRect(x0 - 1, -1, W + 2, BASE + 1), P2.shade(wall, -0.22), { lip: 0.6, depth: 0.5 });
    const n = Math.max(2, Math.round(W / 1.0)), uw = W / n, quilts = [];
    P.draw((g) => { for (let f = 0; f < floors; f++) for (let u = 0; u < n; u++) {
      const x = x0 + u * uw + uw * 0.15, y = BASE + f * FLOOR + FLOOR * 0.3, w = uw * 0.7, h = FLOOR * 0.48;
      g.fillStyle = r() < 0.25 ? C.glassD : C.glass; g.fillRect(x, y, w, h); g.fillStyle = P2.shade(wall, -0.4); g.fillRect(x + w * 0.48, y, w * 0.04, h);
      if (f > 0 && r() < 0.18) quilts.push([x + w * 0.1, y - 0.05, w * 0.8, h * 0.6, [C.blossomB, C.forsythia, '#9fc3e0', '#ffffff'][Math.floor(r() * 4)]]); } });
    P.layer((g) => { for (let f = 0; f < floors; f++) g.fillRect(x0 + 0.1, BASE + f * FLOOR + FLOOR * 0.22, W - 0.2, 0.09); }, P2.shade(band, 0.1), { lip: 0.6, depth: 0.4, shadow: 0.7 });
    for (const [x, y, w, h, c] of quilts) P.layer((g) => g.fillRect(x, y, w, h), c, { lip: 0.6, depth: 0.3 });
    P.layer((g) => g.fillRect(x0 - 1, wallH - TOPB + 0.05, W + 2, box.y1 - wallH + TOPB + 1), band, { lip: 0.8, depth: 0.7 });
    if (name) P.layer((g) => text(g, name, cx, wallH - TOPB / 2 + 0.04, Math.min(0.34, W / name.length * 0.8), C.cream), C.cream, { lip: 0.4, depth: 0.3, shadow: 0.6 });
    P.draw((g) => { g.fillStyle = C.glassD; g.fillRect(cx - 0.45, 0, 0.9, BASE + FLOOR * 0.62); });
    P.layer((g) => g.fillRect(cx - 0.75, BASE + FLOOR * 0.66, 1.5, 0.14), band, { lip: 0.8, depth: 0.6 });
    bed(P, x0, cx - 0.8, r); bed(P, cx + 0.8, box.x1, r);
    P.innerShade('#4a3a52', { alpha: 0.24, blurPx: 10 });
  };
}
/** 체육관 정면: 높은 아치형 창 줄, 큰 문, 이름. */
export function paintGym({ wallH, wall = '#e9e1d0', band = C.coral, name = '체육관' }) {
  return (P) => {
    const { box, r } = P, x0 = box.x0, W = box.w, cx = x0 + W / 2;
    P.gradient(P2.shade(wall, -0.08), wall, 0); P.felt(0.5);
    P.layer((g) => g.fillRect(x0 - 1, -1, W + 2, 0.45), P2.shade(wall, -0.25), { lip: 0.6, depth: 0.5 });
    const n = Math.max(4, Math.round(W / 1.5)), uw = W / n;
    P.draw((g) => { for (let u = 0; u < n; u++) { if (Math.abs(x0 + (u + 0.5) * uw - cx) < 1.3) continue; const x = x0 + u * uw + uw * 0.2, w = uw * 0.6, y = wallH * 0.42, h = wallH * 0.34;
      g.fillStyle = C.glass; g.fillRect(x, y, w, h); g.beginPath(); g.arc(x + w / 2, y + h, w / 2, 0, Math.PI); g.fill(); g.fillStyle = P2.rgba('#ffffff', 0.5); g.fillRect(x + w * 0.15, y, w * 0.12, h); } });
    P.layer((g) => { g.fillRect(cx - 1.1, 0, 2.2, wallH * 0.42); }, C.glassD, { lip: 0.7, depth: 0.5 });
    P.layer((g) => g.fillRect(cx - 1.35, wallH * 0.42, 2.7, 0.18), band, { lip: 0.8, depth: 0.6 });
    P.layer((g) => g.fillRect(x0 - 1, wallH - 0.5, W + 2, box.y1), band, { lip: 0.8, depth: 0.7 });
    if (name) P.layer((g) => text(g, name, cx, wallH - 0.24, 0.32, C.cream), C.cream, { lip: 0.4, depth: 0.3, shadow: 0.6 });
    bed(P, x0, cx - 1.4, r); bed(P, cx + 1.4, box.x1, r);
    P.innerShade('#4a3a52', { alpha: 0.24, blurPx: 10 });
  };
}
/** 평평한 지붕: 초록 방수 도장 + 가장자리 난간 띠. turf=true면 체육관 옥상 인조잔디 축구장(흰 줄). */
export const paintRoof = ({ color = '#e2d8c4', edge = C.navy, turf = false } = {}) => (P) => {
  const { box, r } = P, x0 = box.x0, W = box.w, y0 = box.y0, Hh = box.h;
  if (turf) {
    P.gradient(C.turfB, C.turf, 0); P.felt(0.4);
    P.draw((g) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? P2.rgba(C.turfB, 0.5) : P2.rgba('#ffffff', 0.06); g.fillRect(x0 + k * W / 8, y0, W / 8, Hh); } });
    P.layer((g) => { g.lineWidth = 0.08; g.strokeStyle = '#000'; g.strokeRect(x0 + W * 0.08, y0 + Hh * 0.2, W * 0.84, Hh * 0.7); g.beginPath(); g.moveTo(x0 + W / 2, y0 + Hh * 0.2); g.lineTo(x0 + W / 2, y0 + Hh * 0.9); g.stroke();
      g.beginPath(); g.arc(x0 + W / 2, y0 + Hh * 0.55, Hh * 0.13, 0, 7); g.stroke(); }, C.line, { lip: 0.3, depth: 0.2, shadow: 0.4 });
  } else {
    P.gradient(P2.shade(color, -0.06), P2.shade(color, 0.05), 0); P.felt(0.5);
    P.marks('dab', { color: P2.shade(color, -0.15), alpha: 0.2, size: 0.08, density: 0.3 });
    P.layer((g) => { const r2 = P2.rng(3); for (let i = 0; i < Math.max(2, Math.round(W / 3)); i++) { const x = x0 + W * (0.12 + 0.76 * r2()), y = y0 + Hh * (0.3 + 0.45 * r2()); g.fillRect(x, y, 0.9, 0.6); } }, '#a9b3b8', { lip: 0.7, depth: 0.6 });
    P.layer((g) => { for (let i = 0; i < Math.max(1, Math.round(W / 5)); i++) { const x = x0 + W * (0.2 + i * 0.3); for (let k = 0; k < 3; k++) g.fillRect(x + k * 0.42, y0 + Hh * 0.62, 0.36, 0.6); } }, '#3e5a86', { lip: 0.6, depth: 0.4 });
  }
  P.layer((g) => g.fillRect(x0 - 1, y0 - 1, W + 2, Math.min(0.25, Hh * 0.04) + 1), edge, { lip: 0.6, depth: 0.4 });
  P.innerShade('#3a3a4a', { alpha: 0.2, blurPx: 10 });
};
/** 스마트팜 온실: 유리면에 줄지은 새싹 화분, 하얀 철골. */
export const paintGreenhouse = (label = '') => (P) => {
  const { box, r } = P, x0 = box.x0, W = box.w;
  P.gradient('#9fd0c4', '#cfeee6', 0); P.felt(0.3);
  P.draw((g) => { for (let row = 0; row < 3; row++) for (let x = x0 + 0.3; x < box.x1 - 0.2; x += 0.42) { const y = 0.25 + row * 0.7; g.fillStyle = '#c98a5a'; g.fillRect(x, y, 0.26, 0.16); g.fillStyle = r() < 0.5 ? C.leaf : C.leafB; g.beginPath(); g.ellipse(x + 0.13, y + 0.26, 0.15, 0.13, 0, 0, 7); g.fill(); } });
  P.layer((g) => { const n = Math.max(3, Math.round(W / 1.1)); for (let i = 0; i <= n; i++) g.fillRect(x0 + i * W / n - 0.04, 0, 0.08, box.h + 1); g.fillRect(x0 - 1, 2.25, W + 2, 0.07); }, '#ffffff', { lip: 0.5, depth: 0.3, shadow: 0.6 });
  if (label) P.layer((g) => text(g, label, x0 + W / 2, 2.6, 0.32, C.green), C.green, { lip: 0.4, depth: 0.3 });
  P.innerShade('#3a5a5a', { alpha: 0.2, blurPx: 10 });
};
/** 이웃 다세대·상가 정면(벽돌·베이지): 창과 작은 발코니. */
export function paintVilla({ floors, wall, r0 = 0 }) {
  return (P) => {
    const { box, r } = P, x0 = box.x0, W = box.w;
    P.gradient(P2.shade(wall, -0.08), wall, 0); P.felt(0.5);
    if (r0 % 2) P.marks('brick', { color: P2.shade(wall, -0.35), alpha: 0.35, size: 0.04 });
    const n = Math.max(2, Math.round(W / 1.2));
    P.draw((g) => { for (let f = 0; f < floors; f++) for (let u = 0; u < n; u++) { const x = x0 + (u + 0.5) * W / n - 0.32, y = 0.4 + f * 0.8; g.fillStyle = r() < 0.3 ? C.glassD : C.glass; g.fillRect(x, y, 0.64, 0.42); } });
    P.layer((g) => { for (let f = 1; f < floors; f++) g.fillRect(x0 + 0.15, 0.3 + f * 0.8, W - 0.3, 0.08); }, P2.shade(wall, -0.2), { lip: 0.5, depth: 0.3, shadow: 0.6 });
    P.innerShade('#4a3a52', { alpha: 0.25, blurPx: 10 });
  };
}

// ---- 나무와 꽃 덤불 --------------------------------------------------------------------------------------------
/** 벚나무: 굵은 줄기에서 갈라진 가지 위로 몽글몽글한 꽃구름(윤곽이 곧 꽃 덩이). */
export function cherry(r, { h = 6, w = 5.2, color = C.blossom } = {}) {
  const fork = h * 0.32, blobs = [];
  for (let i = 0; i < 11; i++) { const a = Math.PI * (0.06 + 0.88 * i / 10) + (r() - 0.5) * 0.2, k = 0.6 + r() * 0.4; blobs.push([Math.cos(a) * w * 0.36 * k, fork + h * 0.24 + Math.sin(a) * h * 0.3 * k, w * (0.18 + r() * 0.08)]); }
  blobs.push([0, h * 0.68, w * 0.28], [-w * 0.15, h * 0.58, w * 0.22], [w * 0.15, h * 0.58, w * 0.22]);
  const draw = (g) => { g.lineCap = 'round';
    g.beginPath(); g.moveTo(-w * 0.07, 0); g.lineTo(-w * 0.04, fork + 0.2); g.lineTo(w * 0.04, fork + 0.2); g.lineTo(w * 0.07, 0); g.closePath(); g.fill();
    g.lineWidth = w * 0.06; for (const [x, y, rr] of blobs) { g.beginPath(); g.moveTo(0, fork); g.lineTo(x, Math.min(h - rr, y)); g.stroke(); }
    for (const [x, y, rr] of blobs) { g.beginPath(); g.arc(x, Math.min(h - rr, y), rr, 0, 7); g.fill(); } };
  const pts = rough(P2.fromDrawing(draw, { w: w * 1.3, h: h * 1.08, name: 'cherry' }), r);
  const paint = (P) => {
    P.gradient(P2.shade(color, -0.08), P2.shade(color, 0.06), 0); P.felt(0.5);
    P.layer((g) => { g.lineCap = 'round'; g.beginPath(); g.moveTo(-w * 0.06, -0.2); g.lineTo(-w * 0.035, fork + 0.2); g.lineTo(w * 0.035, fork + 0.2); g.lineTo(w * 0.06, -0.2); g.closePath(); g.fill();
      g.lineWidth = w * 0.035; for (const [x, y] of blobs.slice(0, 6)) { g.beginPath(); g.moveTo(0, fork); g.quadraticCurveTo(x * 0.4, fork + (y - fork) * 0.3, x * 0.7, fork + (y - fork) * 0.6); g.stroke(); } }, C.bark, { lip: 0.5, depth: 0.5 });
    // 꽃덩이 겹: 진분홍 그늘 → 연분홍 → 흰 꽃 점
    P.layer((g) => { for (const [x, y, rr] of blobs) { g.beginPath(); g.arc(x + rr * 0.15, Math.min(h - rr, y) - rr * 0.1, rr * 0.82, 0, 7); g.fill(); } }, C.blossomB, { lip: 0.4, depth: 0.5 });
    P.layer((g) => { for (const [x, y, rr] of blobs) { g.beginPath(); g.arc(x - rr * 0.12, Math.min(h - rr, y) + rr * 0.12, rr * 0.7, 0, 7); g.fill(); } }, color, { lip: 0.5, depth: 0.5 });
    P.marks('dab', { color: C.blossomW, alpha: 0.75, size: 0.05, density: 0.9 });
    P.marks('dab', { color: C.blossomB, alpha: 0.4, size: 0.045, density: 0.5 });
    P.layer((g) => { for (let i = 0; i < 10; i++) { const [x, y, rr] = blobs[Math.floor(r() * blobs.length)]; g.beginPath(); g.ellipse(x + (r() - 0.5) * rr, Math.min(h - rr, y) - rr * 0.6, 0.12, 0.07, r(), 0, 7); g.fill(); } }, C.leaf, { lip: 0.6, depth: 0.25 });
    P.innerShade('#8a4a62', { alpha: 0.3, blurPx: 8 });
  };
  return [pts, paint];
}
/** 새잎 난 느티나무: 넓은 우산형 연두 수관. */
export function zelkova(r, { h = 6.5, w = 5.6 } = {}) {
  const pts = rough(P2.shape.radial(r, { cx: 0, cy: h * 0.62, rx: w / 2, ry: h * 0.36, lobes: 8, depth: 0.12, n: 60, stalk: { w: w * 0.12, base: 0 } }), r);
  const paint = (P) => {
    P.gradient(C.leafB, C.leaf, 0); P.felt(0.5);
    P.layer((g) => { g.beginPath(); g.moveTo(-w * 0.07, -0.2); g.lineTo(-w * 0.04, h * 0.4); g.lineTo(w * 0.04, h * 0.4); g.lineTo(w * 0.07, -0.2); g.closePath(); g.fill(); }, C.bark, { lip: 0.5, depth: 0.5 });
    P.marks('leaf', { color: P2.shade(C.leaf, 0.18), alpha: 0.6, size: 0.06, density: 0.8 });
    P.layer((g) => { g.beginPath(); g.ellipse(-w * 0.08, h * 0.7, w * 0.3, h * 0.17, 0, 0, 7); g.fill(); }, P2.shade(C.leaf, 0.12), { lip: 0.5, depth: 0.4 });
    P.innerShade(C.pineB, { alpha: 0.3, blurPx: 8 });
  };
  return [pts, paint];
}
/** 소나무(층층 원뿔). */
export function pine(r, { h = 6, w = 3.6, tiers = 4 } = {}) {
  const tH = h * 0.12, tw = w * 0.07, span = h - tH, R = [[tw, 0], [tw, tH]], tips = [];
  const yb = (k) => tH + span * (k / tiers) * 0.92;
  for (let k = 0; k < tiers; k++) { const hw = (w / 2) * (1 - 0.7 * k / tiers) * (0.92 + r() * 0.16), y0 = yb(k), y1 = yb(k + 1);
    R.push([Math.max(tw, hw * 0.3), y0 + 0.02], [hw, y0 - 0.1], [hw * 0.8, y0 + (y1 - y0) * 0.3], [hw * 0.34, y1]); tips.push([hw, y0]); }
  R.push([0, h]);
  const pts = rough([...R, ...R.slice(0, -1).reverse().map(([x, y]) => [-x, y])], r);
  const paint = (P) => {
    P.gradient(C.pineB, C.pine, 0); P.felt(0.6);
    P.layer((g) => g.fillRect(-tw * 1.1, -0.2, tw * 2.2, tH + 0.4), C.bark, { lip: 0.5, depth: 0.5 });
    P.layer((g) => { for (const [hw, yt] of tips) { g.beginPath(); g.moveTo(-hw * 0.9, yt + 0.02); g.lineTo(hw * 0.9, yt + 0.02); g.lineTo(hw * 0.5, yt + 0.3); g.lineTo(-hw * 0.5, yt + 0.3); g.closePath(); g.fill(); } }, C.pineB, { lip: 0.4, depth: 0.5 });
    P.marks('tick', { color: P2.shade(C.pine, 0.25), alpha: 0.55, size: 0.05, angle: 0.6, density: 0.8 });
    P.innerShade(C.pineB, { alpha: 0.35, blurPx: 8 });
  };
  return [pts, paint];
}
/** 봄 덤불: 개나리(노랑) 또는 철쭉(진분홍) 낮은 카드. */
export function bush(r, { w = 3, h = 1.2, kind = 'forsythia' } = {}) {
  const pts = rough(P2.shape.mound(r, { w, h, lobes: 6, depth: 0.16, n: 40 }), r), col = kind === 'forsythia' ? C.forsythia : C.azalea;
  const paint = (P) => {
    P.gradient(C.leafB, P2.shade(C.leaf, -0.05), 0); P.felt(0.6);
    P.marks('leaf', { color: P2.shade(C.leaf, 0.15), alpha: 0.6, size: 0.12, density: 0.8 });
    P.layer((g) => { for (let i = 0; i < 26; i++) { g.beginPath(); g.arc((r() - 0.5) * w * 0.85, h * (0.25 + r() * 0.6), 0.1 + r() * 0.08, 0, 7); g.fill(); } }, col, { lip: 0.7, depth: 0.35 });
    P.marks('dab', { color: P2.shade(col, 0.25), alpha: 0.6, size: 0.04, density: 0.5 });
    P.innerShade(C.pineB, { alpha: 0.3, blurPx: 8 });
  };
  return [pts, paint];
}

// ---- 사람: 교복 입고 등교하는 학생들 (평평한 카드 한 장) --------------------------------------------------------
const SKIN = ['#f6dcc4', '#efd0b2', '#f3d6bd'];
export function student(r, { skirt = r() < 0.5, bag = [C.coral, C.mustard, C.teal, C.blue, '#7a5ab0'][Math.floor(r() * 5)], step = r() < 0.6 } = {}) {
  const skin = SKIN[Math.floor(r() * SKIN.length)], blazer = C.navy, hair = r() < 0.8 ? '#2a1c16' : '#5a3a26';
  return P2.drawnPiece((g, ink) => {
    // 가방(뒤로 살짝 보임)
    g.fillStyle = ink(bag); D.rect(g, -0.42, 1.0, 0.84, 0.9, 0.18);
    // 다리 / 치마
    g.fillStyle = ink(skirt ? skin : '#3a3a48'); if (step) { D.poly(g, [[-0.2, 1.1], [-0.04, 1.1], [-0.18, 0.1], [-0.34, 0.1]]); D.poly(g, [[0.04, 1.1], [0.2, 1.1], [0.32, 0.1], [0.16, 0.1]]); } else { D.rect(g, -0.2, 0.1, 0.16, 1.0); D.rect(g, 0.04, 0.1, 0.16, 1.0); }
    g.fillStyle = ink('#2a2228'); if (step) { D.rect(g, -0.42, 0, 0.3, 0.14, 0.05); D.rect(g, 0.12, 0, 0.3, 0.14, 0.05); } else { D.rect(g, -0.26, 0, 0.26, 0.14, 0.05); D.rect(g, 0.02, 0, 0.26, 0.14, 0.05); }
    if (skirt) { g.fillStyle = ink('#5a5a78'); D.poly(g, [[-0.34, 0.72], [0.34, 0.72], [0.28, 1.12], [-0.28, 1.12]]); g.fillStyle = ink('#3a3a58', 'print'); for (const x of [-0.16, 0, 0.16]) D.rect(g, x - 0.01, 0.74, 0.02, 0.36); }
    // 상체: 남색 재킷, 흰 셔츠, 넥타이
    g.fillStyle = ink(blazer); D.rect(g, -0.34, 1.0, 0.68, 1.02, 0.12);
    g.fillStyle = ink('#f7f4ee'); D.poly(g, [[-0.12, 1.9], [0.12, 1.9], [0, 1.55]]);
    g.fillStyle = ink(C.red, 'print'); D.poly(g, [[-0.03, 1.86], [0.03, 1.86], [0.05, 1.5], [0, 1.44], [-0.05, 1.5]]);
    g.fillStyle = ink(bag, 'print'); D.rect(g, -0.3, 1.2, 0.06, 0.7); D.rect(g, 0.24, 1.2, 0.06, 0.7);
    // 팔
    g.fillStyle = ink(blazer); D.rect(g, -0.46, 1.05, 0.14, 0.8, 0.06); D.rect(g, 0.32, 1.05, 0.14, 0.8, 0.06);
    g.fillStyle = ink(skin); D.ell(g, -0.39, 1.04, 0.08, 0.08); D.ell(g, 0.39, 1.04, 0.08, 0.08);
    // 머리
    g.fillStyle = ink(skin); D.ell(g, 0, 2.2, 0.27, 0.3);
    g.fillStyle = ink(hair); D.ell(g, 0, 2.32, 0.3, 0.24); if (skirt) D.rect(g, -0.3, 1.95, 0.6, 0.38, 0.12);
    g.fillStyle = ink(skin, 'print'); D.ell(g, 0, 2.14, 0.22, 0.2);
    g.fillStyle = ink('#2a1608', 'print'); D.ell(g, -0.08, 2.17, 0.03, 0.04); D.ell(g, 0.08, 2.17, 0.03, 0.04);
    g.fillStyle = ink('#f0a08a', 'print'); D.ell(g, -0.15, 2.07, 0.05, 0.03); D.ell(g, 0.15, 2.07, 0.05, 0.03);
  }, { w: 1.1, h: 2.6, name: 'student' });
}

// ---- 소품 (drawnPiece: 채움 한 번이 종이 한 겹) -----------------------------------------------------------------
export function bench() {
  return P2.drawnPiece((g, ink) => { const wood = '#b07a4e';
    g.fillStyle = ink('#3e3a4e'); D.rect(g, -0.9, 0, 0.1, 0.62); D.rect(g, 0.8, 0, 0.1, 0.62);
    g.fillStyle = ink(wood); D.rect(g, -1.05, 0.48, 2.1, 0.14, 0.03); D.rect(g, -1.05, 0.78, 2.1, 0.12, 0.03); D.rect(g, -1.05, 1.0, 2.1, 0.12, 0.03);
    g.fillStyle = ink('#3e3a4e'); D.rect(g, -0.92, 0.6, 0.08, 0.5); D.rect(g, 0.84, 0.6, 0.08, 0.5);
    g.fillStyle = ink(C.blossomB, 'print'); for (const x of [-0.6, -0.1, 0.5]) D.ell(g, x, 0.62, 0.06, 0.03);
  }, { w: 2.3, h: 1.25, name: 'bench' });
}
export function lampPost() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#3e4a5e'); D.rect(g, -0.16, 0, 0.32, 0.22, 0.04); D.rect(g, -0.06, 0, 0.12, 3.4);
    g.fillStyle = ink('#3e4a5e'); D.poly(g, [[-0.3, 3.34], [0.3, 3.34], [0.22, 3.42], [-0.22, 3.42]]);
    g.fillStyle = ink('#f4ecd4'); D.rect(g, -0.2, 3.42, 0.4, 0.46, 0.05);
    g.fillStyle = ink('#3e4a5e'); D.poly(g, [[-0.32, 3.86], [0.32, 3.86], [0, 4.12]]);
  }, { w: 0.8, h: 4.2, name: 'lamp' });
}
export function car(color) {
  const dark = P2.shade(color, -0.25);
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(color); D.rect(g, -1.3, 0.24, 2.6, 0.5, 0.14);
    g.fillStyle = ink(color); D.poly(g, [[-0.85, 0.7], [0.5, 0.7], [0.26, 1.08], [-0.62, 1.08]]);
    g.fillStyle = ink(C.glassD, 'print'); D.poly(g, [[-0.74, 0.74], [-0.2, 0.74], [-0.2, 1.02], [-0.56, 1.02]]); D.poly(g, [[-0.12, 0.74], [0.4, 0.74], [0.2, 1.02], [-0.12, 1.02]]);
    g.fillStyle = ink(dark, 'print'); D.rect(g, -1.3, 0.42, 2.6, 0.04);
    g.fillStyle = ink('#e64a3a', 'print'); D.rect(g, -1.3, 0.52, 0.09, 0.12);
    g.fillStyle = ink('#3a3644'); D.ell(g, -0.78, 0.24, 0.24, 0.24); D.ell(g, 0.78, 0.24, 0.24, 0.24);
    g.fillStyle = ink('#9aa0ae', 'print'); D.ell(g, -0.78, 0.24, 0.1, 0.1); D.ell(g, 0.78, 0.24, 0.1, 0.1);
    g.fillStyle = ink(C.blossom, 'print'); D.ell(g, -0.3, 1.07, 0.05, 0.025); D.ell(g, 0.1, 0.72, 0.05, 0.025);
  }, { w: 2.8, h: 1.3, name: 'car' });
}
/** 노란 통학버스. */
export function bus() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.forsythia); D.rect(g, -2.4, 0.28, 4.8, 1.55, 0.25);
    g.fillStyle = ink(C.glassD, 'print'); for (let i = 0; i < 5; i++) D.rect(g, -2.1 + i * 0.78, 1.05, 0.62, 0.55, 0.05); D.rect(g, 1.85, 0.9, 0.42, 0.75, 0.05);
    g.fillStyle = ink(C.ink, 'print'); D.rect(g, -2.4, 0.72, 4.8, 0.06);
    g.fillStyle = ink('#3a3644'); D.ell(g, -1.5, 0.28, 0.3, 0.3); D.ell(g, 1.5, 0.28, 0.3, 0.3);
    g.fillStyle = ink('#9aa0ae', 'print'); D.ell(g, -1.5, 0.28, 0.12, 0.12); D.ell(g, 1.5, 0.28, 0.12, 0.12);
  }, { w: 5, h: 1.9, name: 'bus' });
}
/** 국기 게양대 셋: 태극기 + 학교기 + 새마을기 자리에 봄 깃발. */
export function flags() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#8f949e'); for (const x of [-0.9, 0, 0.9]) D.rect(g, x - 0.04, 0, 0.08, x === 0 ? 4.2 : 3.8); D.rect(g, -1.2, 0, 2.4, 0.15, 0.04);
    g.fillStyle = ink('#ffffff'); D.rect(g, 0.04, 3.2, 0.95, 0.65);
    g.fillStyle = ink(C.red, 'print'); g.beginPath(); g.arc(0.515, 3.525, 0.22, 0, Math.PI); g.fill();
    g.fillStyle = ink(C.blue, 'print'); g.beginPath(); g.arc(0.515, 3.525, 0.22, Math.PI, 2 * Math.PI); g.fill();
    g.fillStyle = ink(C.ink, 'print'); for (const [x, y] of [[0.18, 3.75], [0.85, 3.75], [0.18, 3.3], [0.85, 3.3]]) D.rect(g, x - 0.05, y - 0.04, 0.1, 0.08);
    g.fillStyle = ink(C.navy); D.rect(g, -0.86, 2.85, 0.8, 0.55);
    g.fillStyle = ink(C.cream, 'print'); D.ell(g, -0.46, 3.12, 0.15, 0.15);
    g.fillStyle = ink(C.coral); D.rect(g, 0.94, 2.85, 0.8, 0.55);
  }, { w: 4.0, h: 4.5, name: 'flags' });
}
/** 교문 옆 이름 담장(돌 담장 + 새긴 글자). */
export function nameWall(name = '한국디지털미디어고등학교') {
  const w = 7.2, h = 1.35;
  const pts = rough([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], P2.rng(5));
  const paint = (P) => {
    P.gradient('#c9bba4', '#ddd1bc', 0); P.felt(0.6);
    P.marks('brick', { color: '#a8977c', alpha: 0.35, size: 0.05 });
    P.layer((g) => g.fillRect(-w / 2 + 0.3, 0.32, w - 0.6, 0.72), '#f4eee2', { lip: 0.6, depth: 0.5 });
    P.layer((g) => text(g, name, 0, 0.68, 0.48, C.navy), C.navy, { lip: 0.4, depth: 0.3, shadow: 0.5 });
    P.layer((g) => bedPath(g, -w / 2, w / 2, 0.16, P2.rng(9)), C.leafB, { lip: 0.6, depth: 0.5 });
    P.layer((g) => { const r = P2.rng(10); for (let x = -w / 2; x < w / 2; x += 0.2) if (r() < 0.6) { g.beginPath(); g.arc(x, 0.1 + r() * 0.18, 0.05, 0, 7); g.fill(); } }, C.azalea, { lip: 0.8, depth: 0.25 });
    P.innerShade('#4a3a32', { alpha: 0.3, blurPx: 10 });
  };
  return [pts, paint];
}
/** 교문: 두 기둥 + 위에 가로 이름판(남색 바탕 흰 글자) — 한 장으로 오린 문틀. */
export function gateArch(name = '한국디지털미디어고등학교') {
  const w = 6.4, h = 3.6, pw = 0.7;
  const draw = (g) => { g.fillRect(-w / 2, 0, pw, h); g.fillRect(w / 2 - pw, 0, pw, h); g.fillRect(-w / 2 - 0.15, h - 0.95, w + 0.3, 0.95); };
  const pts = P2.fromDrawing(draw, { w: w + 0.6, h: h + 0.2, name: 'gate arch' });
  const paint = (P) => {
    P.gradient('#cbbfa8', '#e0d6c2', 0); P.felt(0.6);
    P.layer((g) => { for (const x of [-w / 2, w / 2 - pw]) for (let y = 0.4; y < h - 1; y += 0.45) g.fillRect(x, y, pw, 0.04); }, '#b3a68c', { lip: 0.3, depth: 0.2, shadow: 0.4 });
    P.layer((g) => g.fillRect(-w / 2 - 0.15, h - 0.95, w + 0.3, 0.95), C.navy, { lip: 0.8, depth: 0.6 });
    P.layer((g) => g.fillRect(-w / 2 - 0.15, h - 0.98, w + 0.3, 0.08), C.coral, { lip: 0.6, depth: 0.4 });
    P.layer((g) => text(g, name, 0, h - 0.47, 0.5, C.cream), C.cream, { lip: 0.4, depth: 0.3, shadow: 0.6 });
    P.layer((g) => { for (const x of [-w / 2 + pw / 2, w / 2 - pw / 2]) { g.beginPath(); g.arc(x, 0.15, 0.5, Math.PI, 0); g.fill(); } }, C.leafB, { lip: 0.6, depth: 0.4 });
    P.layer((g) => { const r = P2.rng(12); for (const x0 of [-w / 2 + pw / 2, w / 2 - pw / 2]) for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(x0 + (r() - 0.5) * 0.8, 0.1 + r() * 0.4, 0.07, 0, 7); g.fill(); } }, C.azalea, { lip: 0.8, depth: 0.25 });
    P.innerShade('#4a3a32', { alpha: 0.3, blurPx: 10 });
  };
  return [pts, paint];
}
/** 교문 기둥(남색 모자 + 작은 등). */
export function gatePost() {
  return P2.drawnPiece((g, ink) => { g.fillStyle = ink('#d8ccb6'); D.rect(g, -0.4, 0, 0.8, 2.6, 0.04); g.fillStyle = ink(C.navy); D.rect(g, -0.5, 2.5, 1.0, 0.3, 0.06); g.fillStyle = ink('#f4ecd4'); D.rect(g, -0.18, 2.8, 0.36, 0.34, 0.05); g.fillStyle = ink('#bba98e', 'print'); for (let y = 0.4; y < 2.4; y += 0.4) D.rect(g, -0.4, y, 0.8, 0.03); }, { w: 1.1, h: 3.2, name: 'gate post' });
}
export function hoop() {
  return P2.drawnPiece((g, ink) => { g.fillStyle = ink('#3e4a5e'); D.rect(g, -0.07, 0, 0.14, 3.0); g.fillStyle = ink('#ffffff'); D.rect(g, -0.6, 2.7, 1.2, 0.8, 0.03); g.fillStyle = ink(C.coral, 'print'); D.rect(g, -0.25, 2.8, 0.5, 0.35); g.fillStyle = ink(C.coral); D.rect(g, -0.3, 2.68, 0.6, 0.06); }, { w: 1.3, h: 3.6, name: 'hoop' });
}
export function bikeRack() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#8f8a96'); D.rect(g, -2.0, 0, 4.0, 0.08);
    for (const [bx, c] of [[-1.25, C.coral], [-0.1, C.teal], [1.05, C.mustard]]) {
      g.fillStyle = ink('#3a3644'); D.ell(g, bx - 0.36, 0.34, 0.32, 0.32); D.ell(g, bx + 0.36, 0.34, 0.32, 0.32);
      g.fillStyle = ink('#c8c2cc', 'print'); D.ell(g, bx - 0.36, 0.34, 0.2, 0.2); D.ell(g, bx + 0.36, 0.34, 0.2, 0.2);
      g.fillStyle = ink(c); D.poly(g, [[bx - 0.36, 0.34], [bx - 0.04, 0.74], [bx + 0.32, 0.74], [bx + 0.36, 0.34], [bx + 0.22, 0.4], [bx - 0.04, 0.62], [bx - 0.26, 0.38]]);
      g.fillStyle = ink('#3a3644'); D.rect(g, bx - 0.12, 0.74, 0.2, 0.06, 0.03); D.rect(g, bx + 0.26, 0.74, 0.06, 0.2);
    }
  }, { w: 4.2, h: 1.0, name: 'bike rack' });
}
export function goal() {
  return P2.drawnPiece((g, ink) => { g.fillStyle = ink('#ffffff'); D.rect(g, -1.4, 0, 0.1, 1.2); D.rect(g, 1.3, 0, 0.1, 1.2); D.rect(g, -1.4, 1.12, 2.8, 0.1); g.fillStyle = ink('#dfe6ea', 'print'); for (let x = -1.2; x < 1.3; x += 0.25) D.rect(g, x, 0, 0.02, 1.1); }, { w: 3, h: 1.3, name: 'goal' });
}
export function magpie() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#2c3a5c'); D.poly(g, [[-0.2, 0.42], [-0.72, 0.56], [-0.7, 0.62], [-0.16, 0.52]]);
    g.fillStyle = ink('#2a2632'); D.ell(g, 0.02, 0.45, 0.26, 0.14); D.ell(g, 0.26, 0.6, 0.12, 0.11); D.rect(g, -0.02, 0, 0.04, 0.34);
    g.fillStyle = ink(C.cream); D.ell(g, 0.0, 0.42, 0.14, 0.08);
    g.fillStyle = ink('#2a2632'); D.poly(g, [[0.36, 0.62], [0.48, 0.58], [0.36, 0.56]]);
  }, { w: 1.6, h: 0.9, name: 'magpie' });
}
export function cat(coat = '#d98a3e') {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(coat); D.poly(g, [[-0.5, 0.36], [-0.78, 0.7], [-0.72, 0.74], [-0.42, 0.44]]);
    D.ell(g, -0.05, 0.36, 0.42, 0.2); D.rect(g, -0.36, 0, 0.1, 0.3); D.rect(g, 0.2, 0, 0.1, 0.3); D.ell(g, 0.36, 0.56, 0.18, 0.16);
    D.poly(g, [[0.24, 0.66], [0.27, 0.82], [0.34, 0.7]]); D.poly(g, [[0.4, 0.7], [0.48, 0.82], [0.5, 0.66]]);
    g.fillStyle = ink(P2.shade(coat, -0.3), 'print'); for (const x of [-0.25, -0.1, 0.05]) D.rect(g, x, 0.3, 0.05, 0.2);
    g.fillStyle = ink('#2a1e20', 'print'); D.ell(g, 0.42, 0.58, 0.025, 0.03);
  }, { w: 1.7, h: 0.9, name: 'cat' });
}

// ==== 사진 기준 건물 인쇄 (본관 · 신관 · 체육관 · 학봉관) ====================================================
// 본관: 청록 유리 커튼월 + 테라코타 벽돌 기둥·1층, 가운데 흰 띠 원통 코어(분홍 원 로고), 납작한 지붕.
export const BG = { glass: '#5e9a98', glassD: '#3f6f72', glassL: '#8fb8c0', mull: '#3a4e50', brick: '#c98b6f', brickD: '#a8705a', white: '#eef0ee', grey: '#dadde0', logo: '#d2386a', bronze: '#8a6a4c', gold: '#c8ae85' };
/** 본관 날개 한 면(길이 L): 1층 벽돌 + 위 4층 유리 격자, 양 끝 벽돌 기둥. 짧은 면은 벽돌 탑. */
export function paintWing({ floors = 5, F = 0.85, base = 0.35, end = false } = {}) {
  return (P) => {
    const { box, r } = P, x0 = box.x0, W = box.w, top = box.y1;
    P.gradient(BG.brickD, BG.brick, 0); P.felt(0.5);
    P.marks('brick', { color: P2.shade(BG.brick, -0.3), alpha: 0.35, size: 0.035 });
    const g0 = base + F, pier = end ? W : Math.min(0.8, W * 0.14);
    if (!end) {
      // 유리 커튼월: 바탕 청록, 하늘 반사 사선, 멀리언 격자, 층 띠
      P.layer((g) => g.fillRect(x0 + pier, g0, W - 2 * pier, top - g0 - 0.35), BG.glass, { lip: 0.6, depth: 0.5 });
      P.draw((g) => {
        for (let k = 0; k < 6; k++) { const x = x0 + pier + r() * (W - 2 * pier), w = 0.4 + r() * 0.8; g.fillStyle = P2.rgba(BG.glassL, 0.45); g.beginPath(); g.moveTo(x, g0); g.lineTo(x + w, g0); g.lineTo(x + w + 1.2, top - 0.35); g.lineTo(x + 1.2, top - 0.35); g.closePath(); g.fill(); }
        g.fillStyle = P2.rgba(BG.glassD, 0.5); for (let k = 0; k < 5; k++) { const x = x0 + pier + r() * (W - 2 * pier - 0.5); g.fillRect(x, g0 + Math.floor(r() * (floors - 1)) * F + 0.05, 0.42, F - 0.1); }
        g.fillStyle = BG.mull; const n = Math.max(3, Math.round((W - 2 * pier) / 0.5));
        for (let i = 0; i <= n; i++) g.fillRect(x0 + pier + i * (W - 2 * pier) / n - 0.015, g0, 0.03, top - g0 - 0.35);
        for (let f = 0; f <= floors - 1; f++) g.fillRect(x0 + pier, g0 + f * F - 0.03, W - 2 * pier, 0.06);
      });
      P.glow((g) => {
        const n = Math.max(3, Math.round((W - 2 * pier) / 0.5)), cell = (W - 2 * pier) / n;
        for (let f = 0; f < floors - 1; f++) for (let i = 0; i < n; i++) {
          const k = (i * 17 + f * 29 + i * f * 3) % 31;
          if (k >= 11) continue;
          g.fillStyle = k < 6 ? '#ffce9f' : '#c9d8ff';
          g.globalAlpha = 0.43 + k * 0.046;
          g.fillRect(x0 + pier + i * cell + 0.038, g0 + f * F + 0.12, cell - 0.076, F - 0.25);
        }
      });
      // 1층: 벽돌 사이 띠창
      P.draw((g) => { g.fillStyle = '#4a5a5c'; g.fillRect(x0 + pier + 0.15, base + F * 0.3, W - 2 * pier - 0.3, F * 0.4); g.fillStyle = P2.rgba('#e8dcc8', 0.5); for (let x = x0 + pier + 0.6; x < x0 + W - pier - 0.2; x += 0.6) g.fillRect(x, base + F * 0.3, 0.03, F * 0.4); });
    } else {
      // 날개 끝 벽돌 탑: 작은 창 세로 줄 + 꼭대기 처마돌
      P.draw((g) => { g.fillStyle = '#4a5a5c'; for (let f = 1; f < floors; f++) g.fillRect(x0 + W / 2 - 0.18, base + f * F + F * 0.3, 0.36, F * 0.45); });
    }
    P.layer((g) => g.fillRect(x0 - 1, top - 0.35, W + 2, 1), BG.grey, { lip: 0.7, depth: 0.5 });   // 지붕 테두리 띠
    P.layer((g) => g.fillRect(x0 - 1, -1, W + 2, base + 1), P2.shade(BG.brick, -0.25), { lip: 0.5, depth: 0.4 });
    P.innerShade('#3a2a24', { alpha: 0.22, blurPx: 10 });
  };
}
/** 원통 코어 한 조각: 층마다 유리 띠와 흰 띠, 꼭대기 흰 띠. */
export function paintDrum({ floors = 5, F = 0.85, base = 0.35, logo = false } = {}) {
  return (P) => {
    const { box } = P, x0 = box.x0, W = box.w, top = box.y1;
    P.gradient(BG.grey, BG.white, 0); P.felt(0.4);
    P.draw((g) => { for (let f = 1; f < floors; f++) { const y = base + f * F; g.fillStyle = BG.glass; g.fillRect(x0 - 1, y + F * 0.22, W + 2, F * 0.56); g.fillStyle = P2.rgba(BG.glassL, 0.5); g.fillRect(x0 - 1, y + F * 0.6, W + 2, F * 0.08); } });
    P.draw((g) => { g.fillStyle = '#3a4e50'; g.fillRect(x0 - 1, base, W + 2, F * 0.8); });   // 1층 유리 현관 홀
    P.layer((g) => g.fillRect(x0 - 1, top - 0.75, W + 2, 1), '#f7f7f4', { lip: 0.7, depth: 0.5 });
    P.glow((g) => {
      for (let f = 1; f < floors; f++) for (let i = 0; i < 4; i++) {
        if ((i + 2 * f + Math.round(W * 100)) % 5 > 1) continue;
        g.fillStyle = '#dabab0';
        g.fillRect(x0 + (i + 0.14) * W / 4, base + (f + 0.28) * F, W * 0.17, F * 0.45);
      }
    });
    if (logo) { const cx = x0 + W / 2, cy = top - 0.38, R = Math.min(0.3, W * 0.4);
      const spiral = (g) => { g.lineWidth = R * 0.3; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, R * 0.62, 0.5, Math.PI * 1.85); g.stroke(); g.beginPath(); g.arc(cx + R * 0.1, cy, R * 0.22, 0, 7); g.fill(); };
      P.layer(spiral, BG.logo, { lip: 0.6, depth: 0.4 });
      P.glow((g) => { g.strokeStyle = g.fillStyle = '#a171ff'; spiral(g); });
    }
    P.innerShade('#3a3a40', { alpha: 0.18, blurPx: 8 });
  };
}
/** 분홍 원 로고(소용돌이) 원판. */
export const paintLogo = (P) => {
  const { box } = P, cx = box.x0 + box.w / 2, cy = box.y0 + box.h / 2, R = box.w / 2;
  P.fill('#f7f7f4');
  P.layer((g) => { g.lineWidth = R * 0.26; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, R * 0.55, 0.5, Math.PI * 1.85); g.stroke(); g.beginPath(); g.arc(cx + R * 0.08, cy, R * 0.18, 0, 7); g.fill(); }, BG.logo, { lip: 0.6, depth: 0.4 });
};
/** A single cut-paper surround, with an actual opening aligned to the core. */
export function entrance(half, head) {
  const w = half + 0.16, top = head + 0.35;
  const outline = [[-w, 0], [-half, 0], [-half, head], [half, head], [half, 0], [w, 0], [w, top], [-w, top]];
  return [outline, (P) => {
    P.fill('#d4c7a7');
    P.draw((g) => {
      g.fillStyle = '#eae5d8'; g.fillRect(-w, head + 0.05, 2 * w, 0.31);
      g.fillStyle = '#ac9062'; g.fillRect(-w, head + 0.03, 2 * w, 0.04);
      text(g, '한국디지털미디어고등학교', 0, head + 0.197, 0.098, '#344749');
    });
  }];
}

export function paintEntranceGlass(P) {
  const { x0, x1, w, h } = P.box;
  P.gradient('#435f60', '#a6c2bb', 0);
  P.glow((g) => {
    const frames = [x0 + 0.046, -w * 0.26, 0, w * 0.26, x1 - 0.046];
    g.fillStyle = '#d5c2a9';
    for (let i = 1; i < frames.length; i++) g.fillRect(frames[i - 1] + 0.045, 0.13, frames[i] - frames[i - 1] - 0.09, h * 0.67);
  });
  P.draw((g) => {
    g.fillStyle = '#557577'; g.fillRect(x0, h * 0.78, w, h * 0.22);
    g.fillStyle = '#d4e1c9'; g.fillRect(x0, h * 0.75, w, 0.033);
    for (const x of [x0 + 0.026, -w * 0.26, 0, w * 0.26, x1 - 0.026]) {
      g.fillStyle = '#344749'; g.fillRect(x - 0.018, 0, 0.036, h);
      g.fillStyle = '#d0c8ae'; g.fillRect(x + 0.019, 0, 0.014, h);
    }
    g.fillStyle = '#f1e9cf';
    for (const x of [-0.075, 0.058]) g.fillRect(x, 1.03, 0.017, 0.19);
  });
}
// 신관: 모래색 벽 + 짙은 띠창(층마다 가로로 이어짐), 모서리 원통, 뒤쪽 높은 동은 흰 위층·사각 창 + 짙은 회색 모임지붕.
export const SG = { wall: '#d6be98', wallL: '#ede3d2', ribbon: '#3e4e5e', ribbonL: '#6a7e90', white: '#f2efe8', roof: '#6b6b6b' };
export function paintRibbon({ floors = 4, F = 0.85, base = 0.35, upperWhite = 0, sign = '' } = {}) {
  return (P) => {
    const { box, r } = P, x0 = box.x0, W = box.w, top = box.y1;
    P.gradient(P2.shade(SG.wall, -0.08), SG.wall, 0); P.felt(0.5);
    const ribbonFloors = floors - upperWhite;
    if (upperWhite) P.layer((g) => g.fillRect(x0 - 1, base + ribbonFloors * F, W + 2, top), SG.white, { lip: 0.6, depth: 0.4 });
    P.draw((g) => {
      for (let f = 0; f < ribbonFloors; f++) { const y = base + f * F + F * 0.3; g.fillStyle = SG.ribbon; g.fillRect(x0 - 1, y, W + 2, F * 0.45); g.fillStyle = P2.rgba(SG.ribbonL, 0.6); for (let x = x0 + 0.35; x < x0 + W; x += 0.55) g.fillRect(x, y, 0.03, F * 0.45); g.fillStyle = P2.rgba('#ffffff', 0.18); g.fillRect(x0 - 1, y + F * 0.32, W + 2, F * 0.05); }
      for (let f = ribbonFloors; f < floors; f++) { const y = base + f * F + F * 0.28; for (let x = x0 + 0.3; x < x0 + W - 0.3; x += 0.7) { g.fillStyle = SG.ribbon; g.fillRect(x, y, 0.36, 0.36); } }
    });
    P.layer((g) => { for (let f = 0; f < ribbonFloors; f++) g.fillRect(x0 - 1, base + f * F + F * 0.26, W + 2, 0.05); }, SG.wallL, { lip: 0.4, depth: 0.25, shadow: 0.6 });
    P.layer((g) => g.fillRect(x0 - 1, top - 0.22, W + 2, 1), SG.white, { lip: 0.7, depth: 0.5 });   // 흰 난간 테두리
    P.layer((g) => g.fillRect(x0 - 1, -1, W + 2, base + 1), P2.shade(SG.wall, -0.25), { lip: 0.5, depth: 0.4 });
    if (sign) { P.layer((g) => g.fillRect(x0 + 0.3, base + F * 0.82, Math.min(W - 0.6, sign.length * 0.3 + 0.4), 0.36), C.navy, { lip: 0.7, depth: 0.5 });
      P.layer((g) => text(g, sign, x0 + 0.3 + Math.min(W - 0.6, sign.length * 0.3 + 0.4) / 2, base + F * 0.82 + 0.18, 0.24, C.cream), C.cream, { lip: 0.3, depth: 0.25 }); }
    P.innerShade('#3a3024', { alpha: 0.22, blurPx: 10 });
  };
}
export const paintSlate = (P) => { P.gradient('#5e5e60', SG.roof, 0); P.felt(0.5); P.marks('hatch', { color: '#4a4a4c', alpha: 0.4, size: 0.04, angle: 0 }); P.innerShade('#2a2a2c', { alpha: 0.25, blurPx: 8 }); };
export const paintFlatRoof = (color = '#d9d4ca', edge = '#f2efe8') => (P) => { const { box } = P; P.gradient(P2.shade(color, -0.05), color, 0); P.felt(0.5); P.marks('dab', { color: P2.shade(color, -0.12), alpha: 0.25, size: 0.08, density: 0.3 }); P.innerShade(P2.shade(color, -0.5), { alpha: 0.18, blurPx: 10 }); };
// 체육관(운동장 아래 반지하): 밝은 회베이지 석재 패널, 1층 들어간 아케이드(사각 기둥 + 짙은 유리), 가운데 둥근 발코니,
// 한쪽 끝은 빨간 벽돌 기둥 문(차가 드나드는 통로). 위쪽 가장자리 = 운동장 높이. gy(u) = 그 자리 땅 높이(카드 바닥 기준).
export const GY = { stone: '#d8d1c6', stoneD: '#c9c1b5', joint: '#bfb6a8', recess: '#b8aea1', glass: '#2f3438', brick: '#a8553f' };
export function paintGymFace({ gy = () => 0, balcony = false, portal = false } = {}) {
  return (P) => {
    const { box, r } = P, x0 = box.x0, W = box.w, top = box.y1;
    P.gradient(GY.stoneD, GY.stone, 0); P.felt(0.45);
    P.draw((g) => { g.fillStyle = GY.joint; for (let x = x0 + 0.9; x < x0 + W; x += 0.9) g.fillRect(x, -1, 0.025, top + 1); for (let y = top - 0.5; y > -1; y -= 0.45) g.fillRect(x0 - 1, y, W + 2, 0.025); });
    if (portal) {   // 빨간 벽돌 기둥 문 + 어두운 통로
      P.layer((g) => { g.fillRect(x0 + W * 0.18, -1, W * 0.64, top - 0.55 + 1); }, '#3a3632', { lip: 0.7, depth: 0.6 });
      P.layer((g) => { g.fillRect(x0 + W * 0.08, -1, W * 0.14, top - 0.4 + 1); g.fillRect(x0 + W * 0.78, -1, W * 0.14, top - 0.4 + 1); g.fillRect(x0 + W * 0.05, top - 0.62, W * 0.9, 0.22); }, GY.brick, { lip: 0.7, depth: 0.6 });
      P.marks('brick', { color: '#7a3a2a', alpha: 0.35, size: 0.03 });
    } else {
      // 아케이드: 드러난 높이만큼(땅을 따라) 짙은 유리 + 사각 기둥. 묻힌 곳은 그리지 않음
      const room = (u) => Math.max(0, Math.min(1.05, top - 0.75 - gy(u)));
      const n = Math.max(2, Math.round(W / 0.25));
      P.layer((g) => { g.beginPath(); g.moveTo(x0, gy(0) - 0.05); for (let i = 0; i <= n; i++) { const u = i / n; g.lineTo(x0 + u * W, gy(u) - 0.05); } for (let i = n; i >= 0; i--) { const u = i / n; g.lineTo(x0 + u * W, gy(u) + room(u)); } g.closePath(); g.fill(); }, GY.glass, { lip: 0.6, depth: 0.6 });
      P.layer((g) => { for (let x = x0 + 0.5; x < x0 + W - 0.2; x += 1.0) { const u = (x - x0) / W; if (room(u) < 0.4) continue; g.fillRect(x - 0.11, gy(u) - 0.1, 0.22, room(u) + 0.15); } }, GY.stone, { lip: 0.6, depth: 0.5 });
      P.draw((g) => { g.fillStyle = P2.rgba('#8fa0a8', 0.35); for (let x = x0 + 0.2; x < x0 + W; x += 0.5) { const u = (x - x0) / W; if (room(u) < 0.3) continue; g.fillRect(x, gy(u), 0.04, room(u)); } });
      P.layer((g) => { for (let x = x0 + 0.6; x < x0 + W - 0.5; x += 1.8) { const u = (x - x0) / W; if (gy(u) + 1.4 < top - 0.45) g.fillRect(x, top - 0.95, 0.5, 0.42); } }, GY.recess, { lip: 0.4, depth: -0.5, shadow: 0.8 });
      if (balcony) {   // 가운데 둥근 캔틸레버 발코니 + 사각 패널 셋
        const cx = x0 + W * 0.5, bw = Math.min(W * 0.4, 3.2);
        P.layer((g) => { g.beginPath(); g.moveTo(cx - bw / 2, top - 0.25); g.lineTo(cx + bw / 2, top - 0.25); g.quadraticCurveTo(cx + bw / 2, top - 1.15, cx, top - 1.15); g.quadraticCurveTo(cx - bw / 2, top - 1.15, cx - bw / 2, top - 0.25); g.fill(); }, '#e6e0d6', { lip: 0.8, depth: 0.8 });
        P.layer((g) => { for (const dx of [-0.6, 0, 0.6]) g.fillRect(cx + dx - 0.17, top - 0.85, 0.34, 0.34); }, GY.recess, { lip: 0.3, depth: -0.5, shadow: 0.7 });
      }
    }
    P.layer((g) => g.fillRect(x0 - 1, top - 0.2, W + 2, 1), '#e9e4da', { lip: 0.7, depth: 0.5 });   // 운동장 가장자리 갓돌
    P.innerShade('#3a3630', { alpha: 0.25, blurPx: 10 });
  };
}
/** 운동장 북쪽 낮은 관람석: 회색 계단 띠 + 파랑·분홍 좌석 줄. */
export const paintBleacher = (P) => {
  const { box } = P, x0 = box.x0, W = box.w, h = box.y1;
  P.gradient('#b9bcbe', '#cfd1d2', 0); P.felt(0.4);
  const n = Math.max(2, Math.round(h / 0.22));
  P.layer((g) => { for (let k = 0; k < n; k++) g.fillRect(x0 - 1, (k + 1) * h / (n + 1) - 0.02, W + 2, 0.04); }, '#a3a6a8', { lip: 0.4, depth: 0.3, shadow: 0.6 });
  P.layer((g) => { for (let k = 0; k < n; k++) for (let x = x0 + 0.2; x < x0 + W - 0.2; x += 0.32) if ((Math.floor(x / 0.32) + k) % 5 !== 0) g.fillRect(x, (k + 1) * h / (n + 1) + 0.02, 0.22, 0.09); }, '#3a6fb0', { lip: 0.5, depth: 0.3 });
  P.layer((g) => { for (let k = 0; k < n; k++) for (let x = x0 + 0.2; x < x0 + W - 0.2; x += 0.32) if ((Math.floor(x / 0.32) + k) % 5 === 0) g.fillRect(x, (k + 1) * h / (n + 1) + 0.02, 0.22, 0.09); }, '#b0506a', { lip: 0.5, depth: 0.3 });
  P.innerShade('#3a3a40', { alpha: 0.2, blurPx: 8 });
};
/** 운동장 공막이 펜스: 짙은 남색 기둥과 가로대(사이는 뚫림). 반환 [pts, paint, holes]. */
export function ballFence(L, h = 1.5) {
  const pts = [[-L / 2, 0], [L / 2, 0], [L / 2, h], [-L / 2, h]], holes = [], pw = 0.08, rails = [0.05, 0.5, 1.0, h - 0.06];
  const n = Math.max(1, Math.round(L / 1.6)), sp = L / n;
  for (let i = 0; i < n; i++) for (let k = 0; k < rails.length - 1; k++) { const xa = -L / 2 + i * sp + pw / 2 + 0.02, xb = -L / 2 + (i + 1) * sp - pw / 2 - 0.02, ya = rails[k] + 0.04, yb = rails[k + 1] - 0.04; if (xb - xa > 0.1 && yb - ya > 0.1) holes.push([[xa, ya], [xa, yb], [xb, yb], [xb, ya]]); }
  const paint = (P) => { P.fill('#2c3550'); P.felt(0.3); };
  return [pts, paint, holes];
}
/** 붉은 단풍(홍단풍) — 벚나무 윤곽에 짙은 자주 잎. */
export function maple(r, o = {}) { return cherry(r, { ...o, color: '#9a3346' }); }
/** 학봉관(기숙사): 모래색 벽돌 + 짙은 갈색 벽돌 테두리, 방마다 창. */
export function paintHakbong({ floors = 5, F = 0.85, base = 0.35, gable = false } = {}) {
  return (P) => {
    const { box, r } = P, x0 = box.x0, W = box.w, wallH = base + floors * F + 0.35;
    P.gradient('#cfb488', '#dcc49c', 0); P.felt(0.5);
    P.marks('brick', { color: '#a88a62', alpha: 0.3, size: 0.035 });
    const n = Math.max(2, Math.round(W / 0.75)), uw = W / n;
    P.draw((g) => { for (let f = 0; f < floors; f++) for (let u = 0; u < n; u++) { const x = x0 + u * uw + uw * 0.22, y = base + f * F + F * 0.28, w = uw * 0.56, h = F * 0.48; g.fillStyle = r() < 0.2 ? '#4a5a66' : '#7d97a8'; g.fillRect(x, y, w, h); g.fillStyle = '#efe6d6'; g.fillRect(x - 0.03, y - 0.05, w + 0.06, 0.05); } });
    P.layer((g) => { g.fillRect(x0 - 1, -1, W + 2, base + 1); g.fillRect(x0 - 1, wallH - 0.35, W + 2, 0.3); for (let f = 1; f < floors; f++) g.fillRect(x0 - 1, base + f * F + 0.02, W + 2, 0.06); g.fillRect(x0 - 0.5, -1, 0.75, wallH + 1); g.fillRect(x0 + W - 0.25, -1, 0.75, wallH + 1); }, '#8a5a3e', { lip: 0.6, depth: 0.5 });
    if (!gable) { const cx = x0 + W / 2; P.layer((g) => g.fillRect(cx - 0.9, -1, 1.8, wallH + 1), '#9a6a4c', { lip: 0.8, depth: 0.7 });
      P.draw((g) => { for (let f = 0; f < floors; f++) { g.fillStyle = '#7d97a8'; g.fillRect(cx - 0.55, base + f * F + F * 0.25, 1.1, F * 0.5); g.fillStyle = '#efe6d6'; g.fillRect(cx - 0.7, base + f * F + F * 0.2, 1.4, 0.07); } }); }
    P.innerShade('#3a2a1c', { alpha: 0.24, blurPx: 10 });
  };
}
export const paintHipRoof = (P) => { P.gradient('#6e6052', '#7b6b5c', 0); P.felt(0.5); P.marks('hatch', { color: '#5a4e42', alpha: 0.4, size: 0.04, angle: 0 }); P.innerShade('#2a2018', { alpha: 0.25, blurPx: 8 }); };

/** 정원 소나무(다듬은 구름 모양 가지): 휘어진 줄기 + 납작한 솔잎 덩이 3~4단. */
export function koreanPine(r, { h = 4.2, w = 4.0 } = {}) {
  const pads = [[0.05, h * 0.92, w * 0.22, h * 0.09], [-w * 0.28, h * 0.68, w * 0.24, h * 0.09], [w * 0.3, h * 0.58, w * 0.22, h * 0.08], [-w * 0.05, h * 0.45, w * 0.3, h * 0.09]];
  const trunk = (g, k = 1) => { g.lineCap = 'round'; g.lineWidth = w * 0.08 * k; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(w * 0.12, h * 0.3, -w * 0.15, h * 0.55, 0.05, h * 0.9); g.stroke();
    g.lineWidth = w * 0.04 * k; for (const [x, y] of pads) { g.beginPath(); g.moveTo(x * 0.2, y - h * 0.08); g.lineTo(x, y); g.stroke(); } };
  const draw = (g) => { g.strokeStyle = '#000'; trunk(g); for (const [x, y, rx, ry] of pads) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); } };
  const pts = rough(P2.fromDrawing(draw, { w: w * 1.45, h: h * 1.2, name: 'korean pine' }), r);
  const paint = (P) => {
    P.gradient(C.pineB, C.pine, 0); P.felt(0.6);
    P.layer((g) => { g.strokeStyle = C.bark; trunk(g, 1.05); }, '#7a4a34', { lip: 0.5, depth: 0.5 });
    P.layer((g) => { for (const [x, y, rx, ry] of pads) { g.beginPath(); g.ellipse(x, y + ry * 0.15, rx * 0.95, ry * 0.85, 0, 0, 7); g.fill(); } }, C.pine, { lip: 0.6, depth: 0.5 });
    P.marks('tick', { color: P2.shade(C.pine, 0.3), alpha: 0.55, size: 0.05, angle: 0.4, density: 0.8 });
    P.innerShade(C.pineB, { alpha: 0.35, blurPx: 8 });
  };
  return [pts, paint];
}
/** 본관 앞 화강암 계단 한 단(디딤판 인쇄). */
export const paintGranite = (P) => { P.gradient('#aeb0b2', '#c4c6c7', 0); P.felt(0.4); P.marks('dot', { color: '#8e9092', alpha: 0.4, size: 0.03, density: 0.6 }); P.innerShade('#5a5c60', { alpha: 0.2, blurPx: 6 }); };

/** 옹벽(테라스 벽): 화강암 판석 줄눈 + 위 갓돌 + 아래 풀. gy(u) = 그 자리 땅 높이(카드 바닥 기준, 0..1 = 왼→오). */
export function paintRetain({ gy = () => 0 } = {}) {
  return (P) => {
    const { box } = P, x0 = box.x0, W = box.w, top = box.y1;
    P.gradient('#b9b2a6', '#cdc6ba', 0); P.felt(0.5);
    P.draw((g) => { g.fillStyle = '#a69e91'; for (let y = top - 0.35; y > -1; y -= 0.32) { g.fillRect(x0 - 1, y, W + 2, 0.025); const off = (Math.round(y * 10) % 2) * 0.35; for (let x = x0 + off; x < x0 + W; x += 0.7) g.fillRect(x, y, 0.025, 0.32); } });
    P.layer((g) => g.fillRect(x0 - 1, top - 0.16, W + 2, 1), '#e2ddd2', { lip: 0.7, depth: 0.5 });
    P.layer((g) => { const n = 30; g.beginPath(); g.moveTo(x0 - 0.1, -1); for (let i = 0; i <= n; i++) { const u = i / n; g.lineTo(x0 + u * W, gy(u) + 0.12 + 0.06 * Math.sin(i * 1.7)); } g.lineTo(x0 + W + 0.1, -1); g.closePath(); g.fill(); }, '#8fb060', { lip: 0.5, depth: 0.3 });
    P.innerShade('#3a3630', { alpha: 0.22, blurPx: 8 });
  };
}
