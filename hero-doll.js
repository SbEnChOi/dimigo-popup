// 주인공: 남색 교복에 빨간 넥타이, 노란 가방 멘 학생 (앞 카드 + 뒤에 선 옆 카드 = T, 서로 베지 않게 층을 나눔)
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { C, D } from './pieces.js';
export function paintDollFace(g, ink, skin = '#f6dfc4') {
  g.fillStyle = ink(skin); D.ell(g, 0, 0.38, 0.36, 0.38);
  g.fillStyle = ink('#2a1608', 'print'); D.ell(g, -0.12, 0.38, 0.045, 0.055); D.ell(g, 0.12, 0.38, 0.045, 0.055);
  g.fillStyle = ink('#f08a7a', 'print'); D.ell(g, -0.2, 0.26, 0.07, 0.05); D.ell(g, 0.2, 0.26, 0.07, 0.05);
  g.fillStyle = ink('#8a3a22', 'print'); g.beginPath(); g.ellipse(0, 0.2, 0.08, 0.045, 0, Math.PI, 2 * Math.PI); g.fill();
}
export function paintDollHair(g, ink, c = '#2a1c16') {
  g.fillStyle = ink(c); D.ell(g, 0, 0.12, 0.4, 0.3); D.rect(g, -0.4, -0.12, 0.1, 0.24, 0.04); D.rect(g, 0.3, -0.12, 0.1, 0.24, 0.04);
  g.fillStyle = ink(P2.shade(c, 0.25), 'print'); D.ell(g, -0.12, 0.26, 0.12, 0.04, -0.4);
}
export function makeStudentDoll(H) {
  const THREE = H.THREE, g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const PROFILE = -Math.PI / 2, T = 0.05, GAP = 0.03, SIDE = 0.01;
  const card = ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body, back = 'mirror', name = '', cut = null } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: T, edgeWidth: 0.04, pxPerUnit: 72, seed, back, folds: [], geomPts: cut });
    m.position.set(x, y, z); m.rotation.y = ry; m.name = name; parent.add(m); return m;
  };
  const ext = ([pts]) => pts.reduce((e, [x, y]) => ({ x0: Math.min(e.x0, x), x1: Math.max(e.x1, x), y0: Math.min(e.y0, y), y1: Math.max(e.y1, y) }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;
  const band = (pts, lo, hi, k = 1) => [[lo, 1], [hi, -1]].reduce((poly, [v, s]) => { const out = [], ok = (p) => s * (p[k] - v) >= 0;
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; if (ok(a)) out.push(a); if (ok(a) !== ok(b)) { const t = (v - a[k]) / (b[k] - a[k]); out.push(k ? [a[0] + (b[0] - a[0]) * t, v] : [v, a[1] + (b[1] - a[1]) * t]); } }); return out; }, pts);
  const plain = (c) => (P) => { P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.1), 0.5); P.felt(); P.innerShade(P2.shade(c, -0.5), { alpha: 0.25, blurPx: 8 }); };
  const jacket = C.navy, jacketSide = '#26406a', shirt = '#f7f4ee', tie = C.red, bag = C.forsythia, pants = '#4a4a5c', shoe = '#2a2228', skin = '#f6dfc4', hair = '#2a1c16';
  const Z = { hair: 0.16, face: 0.08, coat: 0, legs: -0.16 };
  // 몸통: 남색 재킷, 흰 셔츠 V, 빨간 넥타이, 가방끈, 가슴 명찰
  const coatFront = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(jacket); D.rect(gg, -0.4, 0, 0.8, 1.28, 0.16);
    gg.fillStyle = ink(shirt); D.poly(gg, [[-0.2, 1.28], [0.2, 1.28], [0, 0.72]]);
    gg.fillStyle = ink(tie, 'print'); D.poly(gg, [[-0.05, 1.24], [0.05, 1.24], [0.08, 0.78], [0, 0.68], [-0.08, 0.78]]);
    gg.fillStyle = ink('#1e3054', 'print'); D.poly(gg, [[-0.2, 1.28], [-0.06, 0.74], [-0.02, 0.74], [-0.15, 1.28]]); D.poly(gg, [[0.2, 1.28], [0.06, 0.74], [0.02, 0.74], [0.15, 1.28]]);
    gg.fillStyle = ink(P2.shade(bag, -0.15), 'print'); D.rect(gg, -0.36, 0.1, 0.08, 1.15); D.rect(gg, 0.28, 0.1, 0.08, 1.15);
    gg.fillStyle = ink('#f4eee2', 'print'); D.rect(gg, 0.08, 0.95, 0.18, 0.06);
    gg.fillStyle = ink('#e8c25a', 'print'); for (const y of [0.5, 0.3]) D.ell(gg, 0, y, 0.03, 0.03);
  }, { w: 0.85, h: 1.3, name: 'jacket' });
  const coatY = 0.78, cx = ext(coatFront), coatTop = coatY + cx.y1;
  card(coatFront, 401, { y: coatY, z: Z.coat, back: plain(bag), name: 'jacket' });
  // 옆 카드: 재킷 옆선 + 뒤로 불룩한 노란 가방
  const coatSidePiece = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(jacketSide); D.rect(gg, -0.26, 0, 0.52, 1.24, 0.14); gg.fillStyle = ink(bag, 'print'); D.rect(gg, -0.26, 0.3, 0.12, 0.8, 0.04); }, { w: 0.6, h: 1.3, name: 'jacket side' });
  const TORSO = 0.32, coatSideZ = behind(coatSidePiece, Z.coat), coatBack = Z.coat - T / 2 - GAP - TORSO;
  card(coatSidePiece, 402, { y: 0.8, z: coatSideZ, ry: PROFILE, name: 'jacket side', cut: band(coatSidePiece[0], coatBack - coatSideZ, 9, 0) });
  // 다리: 회색 교복 바지 + 검은 구두, 흰 양말 한 줄
  const legFront = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(pants); D.rect(gg, -0.1, 0.16, 0.2, 0.82, 0.05); gg.fillStyle = ink(shoe); D.rect(gg, -0.12, 0, 0.24, 0.18, 0.06); gg.fillStyle = ink('#f4f1ea'); D.rect(gg, -0.09, 0.16, 0.18, 0.05); }, { w: 0.3, h: 1.0, name: `leg ${i}` });
  const legSide = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade(pants, -0.08)); D.rect(gg, -0.1, 0.16, 0.2, 0.82, 0.05); gg.fillStyle = ink(shoe); D.rect(gg, -0.1, 0, 0.34, 0.18, 0.07); gg.fillStyle = ink('#f4f1ea'); D.rect(gg, -0.09, 0.16, 0.18, 0.05); }, { w: 0.45, h: 1.0, name: `leg ${i} side` });
  const hipX = ext(legFront(0)).x1 + T / 2 + SIDE;
  const legs = [-hipX, hipX].map((x, i) => { const hip = new THREE.Group(); hip.position.set(x, 0.95, Z.legs); body.add(hip); const side = legSide(i);
    card(legFront(i), 410 + i, { y: -0.97, parent: hip, name: `leg ${i}` }); card(side, 420 + i, { y: -0.97, z: behind(side, 0), ry: PROFILE, parent: hip, name: `leg ${i} side` }); return hip; });
  // 머리: 웃는 얼굴, 볼 홍조
  const face = P2.drawnPiece(paintDollFace, { w: 0.8, h: 0.8, name: 'face' });
  card(face, 404, { y: 1.88, z: Z.face, back: plain(hair), name: 'face' });
  const hairY = 2.32, headY = 1.86;
  const headSide = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade(skin, -0.04)); D.ell(gg, 0, 0.38, 0.34, 0.38); gg.fillStyle = ink(hair); D.ell(gg, -0.1, 0.5, 0.3, 0.3);
    gg.fillStyle = ink('#f08a7a', 'print'); D.ell(gg, 0.12, 0.26, 0.06, 0.05); gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, 0.22, 0.38, 0.03, 0.045); }, { w: 0.85, h: 0.9, name: 'head side' });
  card(headSide, 405, { y: headY, z: behind(headSide, Z.face), ry: PROFILE, name: 'head side', cut: band(band(headSide[0], coatTop + GAP - headY, hairY - GAP - headY), ext(headSide).x1 - 0.42, 9, 0) });
  // 머리카락: 앞머리 있는 단정한 짧은 머리 (모자 자리)
  const hairPiece = (c) => P2.drawnPiece((g, ink) => paintDollHair(g, ink, c), { w: 1.0, h: 0.75, name: 'hair' });
  card(hairPiece(hair), 406, { y: hairY, z: Z.hair, name: 'hair' });
  // 팔: 재킷 소매 + 흰 셔츠 소맷부리 + 손
  const armArt = (c, name) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(c); D.rect(gg, -0.11, 0.16, 0.22, 0.64, 0.08); gg.fillStyle = ink(shirt); D.rect(gg, -0.1, 0.14, 0.2, 0.06); gg.fillStyle = ink(skin); D.ell(gg, 0, 0.08, 0.09, 0.09); }, { w: 0.3, h: 0.85, name });
  const shoulderX = cx.x1 + ext(armArt(jacket, 'arm')).x1 + SIDE;
  const arms = [-shoulderX, shoulderX].map((x, i) => { const sh = new THREE.Group(); sh.position.set(x, 1.98, Z.coat); body.add(sh); const side = armArt(jacketSide, `arm ${i} side`);
    card(armArt(jacket, `arm ${i}`), 430 + i, { y: -0.8, parent: sh, name: `arm ${i}` }); card(side, 440 + i, { y: -0.8, z: behind(side, 0), ry: PROFILE, parent: sh, name: `arm ${i} side`, cut: band(side[0], -1, 0.55) }); return sh; });
  const legLen = 0.97, stepLen = 1.0, R = stepLen / (2 * legLen);
  const leg = (ph, gait) => { const u = (ph / Math.PI) % 2, A = gait * R; if (u >= 1) return A * (3 - 2 * u); const e = u * u * (3 - 2 * u); return A * (2 * e - 1); };
  g.userData.stride = (walked, gait) => { const ph = walked / stepLen * Math.PI, l0 = leg(ph, gait), l1 = leg(ph + Math.PI, gait);
    legs[0].rotation.x = -l0; legs[1].rotation.x = -l1; arms[0].rotation.x = l0 * 0.7; arms[1].rotation.x = l1 * 0.7; body.position.y = Math.abs(Math.sin(ph)) * 0.05 * gait; };
  return g;
}
