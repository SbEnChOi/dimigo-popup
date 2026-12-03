// 한국디지털미디어고등학교(디미고) · 봄 아침 등굣길 팝업북
// 배치는 OpenStreetMap에서 뽑은 실제 캠퍼스 모양(site.js). 조각은 pieces.js, 받침 코드는 harness.js(스킬 + 성능 1줄).
//
// PAPER SPEC
// BRIEF    "디미고를 팝업북처럼": 안산 와동 캠퍼스, 봄 낮, 벚꽃, 등교하는 학생들. 브라우저 3D, 걸어 다니는 주인공.
//          꼭 넣을 것: 본관(5층), 신관 정보기술문화센터(6층), 기숙사 학봉관·우정학사, 체육관(옥상 인조잔디 구장),
//          스마트팜 온실, 교문과 이름 담장, 벚꽃길, 교복 입은 학생들.
// SUBJECT  교문에서 본관으로 오르는 벚꽃길. 첫눈에 보이는 것: 분홍 꽃구름 아래 남색 교복 학생들, 그 뒤로 일어선 흰 학교.
// STOCK    카드스톡(벽·나무), 얇은 미색 종이(꽃잎), 땅은 연두 종이; 섬유는 조용히.
// PALETTE  땅 #cbd39c 새싹 + #e6dccb 보도, 리드 #f1ebdf 흰 벽 + #2f4a7a 남색 띠, 강조 #f6c9d4 벚꽃 · #d8644e 산호 · #f2c53d 개나리,
//          잉크 #2c2a33, 그림자 #8c6c88 연보라(soft-spring).
// LIGHT    복숭아빛 아침 해(왼쪽 위), 연보라 채움, 그림자는 연보라; 창은 낮이라 빛나지 않음.
// LENS     fov 26, 46도 내려다봄, 선명 띠 ~40 %, 최대 블러 18 px, 화면 아래에 큰 벚나무가 흐리게 걸침.
// FORMAT   16:9(1600x900 검토), 다른 비율은 harness가 맞춤.
// GROUND   잔디, 교내 보도, 주차장(흰 칸), 농구장, 바깥 큰길(노란 중앙선), 동네 블록, 벚나무 밑 떨어진 꽃잎.
// LAYOUT   실제 배치 그대로(1 unit = 5 m, 교문 쪽 = 카메라). 이끄는 선 = 교문 → 학봉관과 체육관 사이 → 본관 앞 길.
// MOTION   책장 펴짐: 가까운 카드부터(harness 기본). 나무·덤불은 바람에 살짝.
// LIFE     흩날리는 벚꽃잎, 가끔 지나가는 새 떼, 걷다 멈추는 학생들, 까치(쪼다 흩어짐), 고양이.
// TYPES    학교·기숙사·체육관·온실·동네 집 = box fold, 나무 = 교차 카드(한 번 인쇄 여러 번 찍기), 학생·소품 = 단일 카드.
// SOUND    harness 기본 종이 소리만.
// BANNED   회색 그림자, 매끈한 CG 면, 예제 마을 조각, 눈·겨울 색, 모서리가 칼날처럼 보이는 카드.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from './harness.js';
import { SITE } from './site.js';
import * as K from './pieces.js';
const { C, D } = K;

// ---- 1. 빛: 봄 아침(spring)과 해질녘(dusk: harness 기본) -------------------------------------------------------
const moods = { ...MOODS,
  spring: { key: '#ffeedd', ki: 3.1, dir: [-0.75, 0.9, 0.6], fill: '#d8cbe6', fi: 0.85, sky: '#fff4ec', skyG: '#a9b28c', si: 0.5, leak: '#8c6c88', glow: 0.25,
    post: { exposure: 0.84, tint: [1.02, 0.99, 1.0], saturation: 1.02, haze: '#e8d6dc', hazeStart: 30, hazeEnd: 95, hazeAmount: 0.35, vignette: 0.05, vignetteColor: '#5a4058', shadowTint: '#4a3048', greenDesat: 0.15 } },
};
const HERO_AT = [-10.6, 21.0];
const H = createHarness({ ground: C.ground, stock: '#f7f1e6', mood: 'spring', moods, play: true,
  view: { pitch: 47, dist: 74, target: [-7.5, 2.0, 12.0] }, testView: { dist: 34, target: [1, 2, -2] },
  bounds: { x0: -72, x1: 76, z0: -62, z1: 52 },
  walkArea: { x0: -21, x1: 27, z0: -13, z1: 26 }, camBox: { x0: -6, x1: 8, z0: -2, z1: 10 }, subject: HERO_AT,
  // 성능: 초점 흐림 탭 40 -> 24, 화면 접촉 그늘(SSAO) 끔, 샤픈 끔 (three-js.md 9장의 저사양 단계)
  lens: { taps: 24, ao: 0, sharpen: 0 } });
const { walk, flags } = H;
let RES = 1;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });

// ---- 2. 기하 도우미 ---------------------------------------------------------------------------------------------
const segD = (x, z, pts) => { let d = Infinity; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], vx = pts[i + 1][0] - ax, vz = pts[i + 1][1] - az, L2 = vx * vx + vz * vz || 1e-9, t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L2)); d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return d; };
const inPoly = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
const HALF = { primary: 3.0, secondary: 2.6, tertiary: 2.0, residential: 1.3, living_street: 1.2, unclassified: 1.2 };
const ROADS = [...SITE.inner.map((pts, i) => ({ pts, half: i === 0 ? 1.4 : 1.0, inner: true })), ...SITE.streets.map((s) => ({ pts: s.pts, half: HALF[s.kind] ?? 1.2, name: s.name, kind: s.kind }))];
const roadDist = (x, z) => { let d = Infinity; for (const r of ROADS) d = Math.min(d, segD(x, z, r.pts) - r.half); return d; };
const FOOT = [];   // { c, w, d, yaw }
const inFoot = (x, z, m = 0) => FOOT.some(({ c, w, d, yaw }) => { const dx = x - c[0], dz = z - c[1], lx = dx * Math.cos(yaw) - dz * Math.sin(yaw), lz = dx * Math.sin(yaw) + dz * Math.cos(yaw); return Math.abs(lx) < w / 2 + m && Math.abs(lz) < d / 2 + m; });
const inPark = (x, z) => SITE.parking.some((p) => inPoly(x, z, p));
const inCourt = (x, z, m = 0) => SITE.courts.some((c) => { const dx = x - c.c[0], dz = z - c.c[1], lx = dx * Math.cos(c.yaw) - dz * Math.sin(c.yaw), lz = dx * Math.sin(c.yaw) + dz * Math.cos(c.yaw); return Math.abs(lx) < c.w / 2 + m && Math.abs(lz) < c.d / 2 + m; });
const inCampus = (x, z) => inPoly(x, z, SITE.campus);
const keepOut = [], mark = (x, z, r) => keepOut.push([x, z, r]);
const free = (x, z, m = 0) => roadDist(x, z) > 0.5 + m && !inFoot(x, z, 1.4 + m) && !inPark(x, z) && !inCourt(x, z, 0.6) && keepOut.every(([kx, kz, r]) => Math.hypot(x - kx, z - kz) > r + m);
const along = (b, u, v) => { const ca = Math.cos(b.yaw), sa = Math.sin(b.yaw); return [b.hinge[0] + u * ca + v * sa, b.hinge[1] - u * sa + v * ca]; };
const offsetLine = (pts, o) => pts.map(([x, z], i) => { const [ax, az] = pts[Math.max(0, i - 1)], [bx, bz] = pts[Math.min(pts.length - 1, i + 1)], tx = bx - ax, tz = bz - az, n = Math.hypot(tx, tz) || 1; return [x - tz / n * o, z + tx / n * o]; });
const densify = (pts, step = 0.6) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step)); for (let k = 0; k < n; k++) out.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); } out.push(pts[pts.length - 1].slice()); return out; };
const rectPts = ({ c, w, d, yaw }, m = 0) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const lx = a * (w / 2 + m), lz = b * (d / 2 + m); return [c[0] + lx * Math.cos(yaw) + lz * Math.sin(yaw), c[1] - lx * Math.sin(yaw) + lz * Math.cos(yaw)]; });
// 벚꽃길: 교문에서 본관 앞까지 안쪽 길(SITE.inner[0])
const BLOSSOM_ROAD = SITE.inner[0];
const nearBlossom = (x, z) => segD(x, z, BLOSSOM_ROAD) < 4.5;

// ---- 3. 인쇄된 땅 --------------------------------------------------------------------------------------------
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, line, drifts }) => {
  washes(['#bccb86', '#d3d9a4', '#c3cf8e', '#dcd8a8']);
  for (const pts of Object.values(SITE.parks)) torn(pts, P2.rgba('#a9c272', 0.85));
  // 동네 블록: 집 둘레의 보도 판
  for (const b of SITE.neighbours) torn(rectPts(b, 0.9), P2.rgba(C.paveB, 0.9));
  // 캠퍼스: 담장 선 + 안쪽 잔디
  torn(SITE.campus, P2.rgba('#b2c67a', 0.95));
  line([...SITE.campus, SITE.campus[0]], 0.28, P2.rgba('#8a7a62', 0.8));
  // 건물 둘레 보도(앞마당)
  for (const b of SITE.buildings) torn(rectPts(b, 1.1), P2.rgba(C.pave, 0.95));
  // 바깥 길: 아스팔트, 큰길엔 노란 중앙선, 보도
  const road = (r) => {
    const pts = densify(r.pts);
    torn(bandOf(pts, r.half + 0.6), r.inner ? P2.rgba(C.paveB, 0.95) : C.pave);
    torn(bandOf(pts, r.half), r.inner ? C.pave : C.asphalt, 'rgba(250,244,230,0.6)');
    if (!r.inner && (r.kind === 'secondary' || r.kind === 'tertiary' || r.kind === 'primary')) { line(offsetLine(pts, 0.1), 0.1, C.lane); line(offsetLine(pts, -0.1), 0.1, C.lane); }
    if (r.inner) for (let k = 0; k < pts.length; k += 3) { const [x, z] = pts[k]; g.fillStyle = P2.rgba('#c9bca4', 0.6); g.fillRect(X(x) - 0.4 * ppu, Z(z) - 0.03 * ppu, 0.8 * ppu, 0.06 * ppu); }
  };
  for (const r of ROADS.filter((r) => !r.inner)) road(r);
  for (const r of ROADS.filter((r) => r.inner)) road(r);
  // 주차장: 아스팔트 + 흰 칸
  for (const p of SITE.parking) { torn(p, C.asphalt); const xs = p.map((q) => q[0]), zs = p.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    for (let x = x0 + 0.6; x < x1 - 0.3; x += 0.6) line([[x, z0 + 0.15], [x, z0 + (z1 - z0) * 0.45]], 0.06, P2.rgba(C.line, 0.85)); }
  // 농구장·작은 구장: 산호색 바닥 + 흰 선
  for (const c of SITE.courts) { torn(rectPts(c, 0.3), C.court); const q = rectPts(c, -0.15); line([...q, q[0]], 0.07, C.line);
    const m0 = [(q[0][0] + q[3][0]) / 2, (q[0][1] + q[3][1]) / 2], m1 = [(q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2]; line([m0, m1], 0.06, C.line); }
  // 벚나무 밑 떨어진 꽃잎(길 위에 분홍 점이 모임)
  for (let i = 0; i < 2600; i++) { const t = rnd(), seg = Math.min(BLOSSOM_ROAD.length - 2, Math.floor(t * (BLOSSOM_ROAD.length - 1))), f = t * (BLOSSOM_ROAD.length - 1) - seg;
    const [ax, az] = BLOSSOM_ROAD[seg], [bx, bz] = BLOSSOM_ROAD[seg + 1], x = ax + (bx - ax) * f + (rnd() - 0.5) * 7, z = az + (bz - az) * f + (rnd() - 0.5) * 7;
    g.fillStyle = rnd() < 0.6 ? P2.rgba(C.blossom, 0.9) : P2.rgba(C.blossomW, 0.9); g.beginPath(); g.ellipse(X(x), Z(z), 0.09 * ppu, 0.06 * ppu, rnd() * 3, 0, 7); g.fill(); }
  // 잔디 결: 짧은 풀 획과 민들레 점
  drifts((x, y) => { if (rnd() < 0.7) { g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#9fb46a' : '#d9e2a8', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y + 3); g.lineTo(x + 1.5, y - 3); g.stroke(); }
    else { g.fillStyle = rnd() < 0.7 ? '#f2d24a' : '#ffffff'; g.beginPath(); g.arc(x, y, 1.4, 0, 7); g.fill(); } });
}, { ppu: 26 });

// ---- 4. 건물: box fold ----------------------------------------------------------------------------------------
function building(b, { res = 1.6 } = {}) {
  const narrow = b.w < b.d * 0.6;
  let wallH, roofH = 0.3, front, gable, roof;
  if (b.kind === 'school') {
    wallH = K.wallHOf(b.floors);
    const name = b.name === '신관' ? '정보기술문화센터' : '디미고 본관';
    front = K.paintSchool({ floors: b.floors, band: C.navy, accent: b.name === '신관' ? C.teal : C.coral, name, clock: b.name === '본관', sign: b.name === '신관' ? '해커톤' : '' });
    gable = K.paintSide({ floors: b.floors, band: C.navy, label: b.name });
    roof = K.paintRoof({ edge: C.navy });
  } else if (b.kind === 'dorm') {
    wallH = K.wallHOf(b.floors);
    const dorm = K.paintDorm({ floors: b.floors, band: C.teal, name: b.name }), side = K.paintSide({ floors: b.floors, band: C.teal, label: b.name });
    front = narrow ? side : dorm; gable = narrow ? dorm : side; roof = K.paintRoof({ color: '#c98a6a', edge: C.teal });
  } else if (b.kind === 'gym') {
    wallH = 3.4; front = K.paintGym({ wallH }); gable = K.paintSide({ floors: 2, band: C.coral }); roof = K.paintRoof({ turf: true, edge: C.coral });
  } else {   // greenhouse: 뾰족 지붕 유리온실
    wallH = 2.9; roofH = 1.6; front = K.paintGreenhouse('스마트팜'); gable = K.paintGreenhouse(''); roof = K.paintGreenhouse('');
  }
  const print = H.cardOpts(b.hinge[0], b.hinge[1], 1, null, res);
  const node = boxFold({ w: b.w, d: b.d, wallH, roofH, overhang: 0.15, paper: H.paper, seed: 11 + FOOT.length * 7, print, paints: { front, gable, roof } });
  const h = popup(null, null, { node, height: wallH + roofH, x: b.hinge[0], z: b.hinge[1], yaw: b.yaw });
  h.group.name = b.name;
  FOOT.push({ c: b.c, w: b.w, d: b.d, yaw: b.yaw });
  return h;
}
const VILLA = ['#e6d7c0', '#c98a6a', '#e9e2d4', '#d9b48c', '#bfc7c9', '#e4c9b0'];
function villa(b, i) {
  const floors = Math.min(5, Math.max(2, b.floors)), wallH = 0.4 + floors * 0.8 + 0.2, wall = VILLA[i % VILLA.length];
  const paint = K.paintVilla({ floors, wall, r0: i });
  const node = boxFold({ w: b.w, d: b.d, wallH, roofH: i % 3 === 0 ? 0.9 : 0.25, overhang: 0.12, paper: H.paper, seed: 900 + i, print: H.cardOpts(b.hinge[0], b.hinge[1], 1, null, 0.55),
    paints: { front: paint, gable: paint, roof: K.paintRoof({ color: i % 3 === 0 ? '#b5644a' : '#9ab0a0', edge: P2.shade(wall, -0.3) }) } });
  popup(null, null, { node, height: wallH, x: b.hinge[0], z: b.hinge[1], yaw: b.yaw });
  FOOT.push({ c: b.c, w: b.w, d: b.d, yaw: b.yaw });
}
walk.block((x, z) => inFoot(x, z, 0.1));

// ---- 5. 주인공: 남색 교복에 빨간 넥타이, 노란 가방 멘 학생 (앞 카드 + 뒤에 선 옆 카드 = T) -------------------------
function studentDoll() {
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
  const face = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.38, 0.36, 0.38);
    gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, -0.12, 0.38, 0.045, 0.055); D.ell(gg, 0.12, 0.38, 0.045, 0.055);
    gg.fillStyle = ink('#f08a7a', 'print'); D.ell(gg, -0.2, 0.26, 0.07, 0.05); D.ell(gg, 0.2, 0.26, 0.07, 0.05);
    gg.strokeStyle = 'rgba(0,0,0,0)'; gg.fillStyle = ink('#8a3a22', 'print'); gg.beginPath(); gg.ellipse(0, 0.2, 0.08, 0.045, 0, Math.PI, 2 * Math.PI); gg.fill();
  }, { w: 0.8, h: 0.8, name: 'face' });
  card(face, 404, { y: 1.88, z: Z.face, back: plain(hair), name: 'face' });
  const hairY = 2.32, headY = 1.86;
  const headSide = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade(skin, -0.04)); D.ell(gg, 0, 0.38, 0.34, 0.38); gg.fillStyle = ink(hair); D.ell(gg, -0.1, 0.5, 0.3, 0.3);
    gg.fillStyle = ink('#f08a7a', 'print'); D.ell(gg, 0.12, 0.26, 0.06, 0.05); gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, 0.22, 0.38, 0.03, 0.045); }, { w: 0.85, h: 0.9, name: 'head side' });
  card(headSide, 405, { y: headY, z: behind(headSide, Z.face), ry: PROFILE, name: 'head side', cut: band(band(headSide[0], coatTop + GAP - headY, hairY - GAP - headY), ext(headSide).x1 - 0.42, 9, 0) });
  // 머리카락: 앞머리 있는 단정한 짧은 머리 (모자 자리)
  const hairPiece = (c) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(c); D.ell(gg, 0, 0.12, 0.4, 0.3); D.rect(gg, -0.4, -0.12, 0.1, 0.24, 0.04); D.rect(gg, 0.3, -0.12, 0.1, 0.24, 0.04);
    gg.fillStyle = ink(P2.shade(c, 0.25), 'print'); D.ell(gg, -0.12, 0.26, 0.12, 0.04, -0.4); }, { w: 1.0, h: 0.75, name: 'hair' });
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
const placeHero = (x, z, yaw = 0) => { const doll = studentDoll(), h = popup(null, null, { node: doll, height: 3.0, x, z, sway: 0.2, scale: 1.0 }); h.group.rotation.y = yaw; H.setHero(h, { stride: doll.userData.stride }); return h; };

// ---- 6. ?test: 재료 시험 카드 ----------------------------------------------------------------------------------
let rnd = P2.rng(11);
if (flags.TEST) {
  placeHero(1.5, 0.5);
  building({ name: '본관', kind: 'school', floors: 5, c: [-2, -8], hinge: [-2, -3], yaw: 0.1, w: 10, d: 10 });
  popup(...K.cherry(rnd, { h: 6, w: 5.2 }), { x: 6, z: -2, cross: true, sway: 0.4 });
  popup(...K.zelkova(rnd), { x: 9.5, z: -6, cross: true, sway: 0.4 });
  popup(...K.bush(rnd, { kind: 'azalea' }), { x: 4.5, z: 2.2 }); popup(...K.student(rnd), { x: -1.2, z: 1.6, scale: 0.95 });
  popup(...K.student(rnd, { skirt: true }), { x: -2.6, z: 1.2, scale: 0.95 }); popup(...K.bus(), { x: -6, z: 2.5, yaw: 0 }); popup(...K.flags(), { x: 2.6, z: 1.0, yaw: 0 });
} else buildWorld();

// ---- 7. 세계 ----------------------------------------------------------------------------------------------------
function buildWorld() {
  // 7a. 캠퍼스 건물(실제 배치)과 동네
  for (const b of SITE.buildings) building(b, { res: b.kind === 'school' ? 1.8 : 1.4 });
  SITE.neighbours.forEach((b, i) => { if (!H.inReach(b.c[0], b.c[1], 0.15, 3) || inCampus(b.c[0], b.c[1])) return; if (b.c[1] > SITE.gate[1] - 1 && H.inFrame(b.c[0], b.c[1], 0.05, 1)) return; villa(b, i); });

  // 7b. 교문: 기둥 둘, 이름 담장, 게양대
  const [gx, gz] = SITE.gate;
  popup(...K.gateArch(), { x: gx + 0.5, z: gz + 0.4, yaw: 0, scale: 1.1 }); walk.solid(gx - 2.65, gz + 0.4, 0.6); walk.solid(gx + 3.65, gz + 0.4, 0.6);
  mark(gx, gz, 4.4);
  { const [mx, mz] = along(SITE.buildings[0], 2.5, 2.6); popup(...K.flags(), { x: mx, z: mz, yaw: 0.05, solid: 0.6 }); mark(mx, mz, 2); }

  // 7c. 주인공과 같이 걷는 학생들(벚꽃길 위)
  const hero = placeHero(...HERO_AT, Math.PI * 0.62); mark(...HERO_AT, 2.0);
  H.spots.gate = [gx, gz - 1]; H.spots.hero = HERO_AT; H.spots.main = along(SITE.buildings[0], 0, 3);
  const path = densify(BLOSSOM_ROAD, 1.0).filter(([x, z]) => z > 6.8), STU = [];
  for (let k = 1; k < path.length - 1; k++) {
    rnd = P2.rng(400 + k); if (rnd() < 0.25) continue;
    const [x0, z0] = path[k], [x1, z1] = path[k + 1], tx = x1 - x0, tz = z1 - z0, n = Math.hypot(tx, tz) || 1, side = (k % 3 === 0 ? -0.75 : k % 3 === 1 ? 0.55 : (rnd() - 0.5) * 1.8), x = x0 - tz / n * side + tx / n * (rnd() - 0.5) * 0.6, z = z0 + tx / n * side + tz / n * (rnd() - 0.5) * 0.6;
    if (Math.hypot(x - HERO_AT[0], z - HERO_AT[1]) < 1.6 || Math.abs(z - SITE.gate[1]) < 2.6 || inFoot(x, z, 0.3) || STU.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 1.0)) continue;
    const yaw = Math.atan2(tx, tz) + (rnd() < 0.5 ? Math.PI / 2 : -Math.PI / 2) * 0.35;
    const h = popup(...K.student(rnd), { x, z, scale: 0.92 + rnd() * 0.1, sway: 0.15 }); STU.push([x, z, h]);
  }
  // 운동장 쪽 작은 무리(벤치 옆 수다)
  for (const [x, z] of [[-5.4, 21.4], [-17.0, 21.4], [12.5, 4.8], [-18.4, 4.0], [12.0, 12.0]]) for (let i = 0; i < 3; i++) { rnd = P2.rng(700 + x * 10 + i); const sx = x + (i - 1) * 0.75, sz = z + (rnd() - 0.5) * 0.5;
    if (inFoot(sx, sz, 0.2) || !H.inReach(sx, sz, 0.1, 1)) continue; const h = popup(...K.student(rnd), { x: sx, z: sz, scale: 0.92 }); STU.push([sx, sz, h]); }
  for (const [x, z] of STU) mark(x, z, 0.7);

  // 7d. 운동장·코트 소품: 농구 골대, 미니 골대, 벤치, 자전거 거치대, 통학버스와 차
  { const c = SITE.courts[0], q = rectPts(c, -0.2); for (const e of [0, 1]) { const [ax, az] = q[e ? 1 : 0], [bx, bz] = q[e ? 2 : 3], x = (ax + bx) / 2 + (e ? 0.3 : -0.3), z = (az + bz) / 2; popup(...K.hoop(), { x, z, scale: 0.9, solid: 0.3 }); mark(x, z, 1.2); } }
  { const c = SITE.courts[1]; popup(...K.goal(), { x: c.c[0], z: c.c[1] + c.d / 2 - 0.2, scale: 0.8 }); popup(...K.goal(), { x: c.c[0], z: c.c[1] - c.d / 2 + 0.2, scale: 0.8 }); }
  for (const [x, z, yaw] of [[-7.6, 3.0, 0.1], [11.0, 5.4, 0], [-13.6, 8.6, 1.3], [14.6, 15.6, 0], [-19.0, 2.5, 0.3], [11.5, 10.5, -0.2]]) if (free(x, z, 0)) { popup(...K.bench(), { x, z, yaw, scale: 0.9, solid: 0.6 }); mark(x, z, 1.4); }
  for (const [x, z] of [[9.6, 15.2], [-15.0, 18.6]]) if (free(x, z, 0)) { popup(...K.bikeRack(), { x, z, yaw: 0, scale: 0.9, solid: 1.0 }); mark(x, z, 2.2); }
  { const p = SITE.parking[1]; const z = (p[0][1] + p[1][1]) / 2; popup(...K.bus(), { x: 2.2, z, yaw: 0, scale: 1.0, solid: 1.4 }); mark(2.2, z, 3.2);
    const CARS = ['#f4f1ea', '#3c62a8', '#2e2a36', '#d0473a', '#9aa0ae', '#4f8a5a'];
    let ci = 0; for (const p2 of SITE.parking) { const xs = p2.map((q) => q[0]), zs = p2.map((q) => q[1]), z0 = Math.min(...zs), z1 = Math.max(...zs);
      for (let x = Math.min(...xs) + 1.6; x < Math.max(...xs) - 1.2; x += 2.0) { rnd = P2.rng(800 + ci); const zz = z0 + (z1 - z0) * 0.3; if (rnd() < 0.45 || keepOut.some(([kx, kz, r]) => Math.hypot(x - kx, zz - kz) < r)) { ci++; continue; }
        popup(...K.car(CARS[ci++ % CARS.length]), { x, z: zz, yaw: Math.PI / 2 + (rnd() - 0.5) * 0.1, scale: 0.6, solid: 0.9 }); mark(x, zz, 1.0); } } }
  for (const i of [0, 1]) { const pts = densify(SITE.inner[i], 7); for (let k = 1; k < pts.length; k++) { const [x0, z0] = pts[k - 1], [x1, z1] = pts[k], tx = x1 - x0, tz = z1 - z0, n = Math.hypot(tx, tz) || 1, x = x1 + tz / n * 1.8, z = z1 - tx / n * 1.8;
    if (!free(x, z, 0) || !H.inReach(x, z, 0.1, 2)) continue; popup(...K.lampPost(), { x, z, scale: 0.8, solid: 0.3 }); mark(x, z, 1.1); } }

  // 7e. 까치·고양이
  const LIFE = [];
  for (const [k, x0, z0] of [['magpie', -9.0, 9.5], ['magpie', 8.0, 8.4], ['magpie', 16.0, 0.5], ['cat', -18.8, 4.6], ['cat', 12.8, 13.2]]) { let x = x0, z = z0; rnd = P2.rng(900 + x0); for (let t = 0; t < 8 && !free(x, z, 0); t++) { x = x0 + (rnd() - 0.5) * 4; z = z0 + (rnd() - 0.5) * 4; }
    const h = popup(...(k === 'cat' ? K.cat(rnd() < 0.5 ? '#d98a3e' : '#f4efe6') : K.magpie()), { x, z, scale: k === 'cat' ? 0.9 : 0.8 }); LIFE.push([h, k === 'cat' ? 'pet' : 'peck']); mark(x, z, 1); }

  // 7f. 나무: 한 번 인쇄해서 여러 장에 찍는다(벚나무 5종, 느티나무 3종, 소나무 2종) — 성능 3번 권장안을 처음부터
  rnd = P2.rng(77);
  const variants = (make, n) => Array.from({ length: n }, () => { const [pts, paint] = make(); return { pts, paint, mat: H.printed(pts, paint, { cross: true }) }; });
  const CHERRY = variants(() => K.cherry(rnd, { h: 5.6 + rnd() * 1.4, w: 4.8 + rnd() * 1.2, color: rnd() < 0.3 ? '#f8d8e0' : C.blossom }), 5);
  const ZELK = variants(() => K.zelkova(rnd, { h: 6 + rnd() * 1.2, w: 5 + rnd() }), 3), PINE = variants(() => K.pine(rnd, { h: 5.5 + rnd(), w: 3.4 + rnd() * 0.6 }), 2);
  const trees = [];
  const tree = (x, z, s = 1, kind = null) => {
    const r = rnd(), k = kind || (r < 0.45 ? 'cherry' : r < 0.75 ? 'zelkova' : 'pine'), set = k === 'cherry' ? CHERRY : k === 'zelkova' ? ZELK : PINE, v = set[Math.floor(rnd() * set.length)];
    popup(v.pts, v.paint, { x, z, cross: true, scale: s, sway: 0.35, solid: 0.5, materials: v.mat }); trees.push([x, z]); mark(x, z, 1.6 * s);
  };
  // 벚꽃길: 교문 → 본관 앞, 길 양옆 2.6 간격
  { const pts = densify(BLOSSOM_ROAD, 3.2);
    for (let k = 0; k < pts.length - 1; k++) for (const s of [-1, 1]) { const [x0, z0] = pts[k], [x1, z1] = pts[k + 1], tx = x1 - x0, tz = z1 - z0, n = Math.hypot(tx, tz) || 1, x = x0 - tz / n * s * 2.7, z = z0 + tx / n * s * 2.7;
      if (inFoot(x, z, 1.8) || inPark(x, z) || inCourt(x, z, 0.3) || Math.hypot(x - HERO_AT[0], z - HERO_AT[1]) < 2.2 || Math.hypot(x - gx, z - gz) < 4.2 || trees.some(([a, b]) => Math.hypot(x - a, z - b) < 2.6)) continue;
      tree(x, z, 0.7 + rnd() * 0.12, 'cherry'); }
    for (const [x, z] of [[gx - 1.9, gz - 3.0], [gx + 2.1, gz - 3.0], [gx + 2.3, gz - 6.6]]) if (!inFoot(x, z, 0.9)) tree(x, z, 0.55, 'cherry');
    for (let x = gx - 22; x < gx + 30; x += 4.2) { const z = gz + 4.3; if ((x > gx - 6.5 && x < gx + 13) || trees.some(([a, b]) => Math.hypot(x - a, z - b) < 3)) continue; tree(x, z, 0.8 + rnd() * 0.15, 'cherry'); } }
  // 캠퍼스 담장 따라 안쪽 1.4
  { const poly = SITE.campus;
    for (let i = 0; i < poly.length - 1; i++) { const [ax, az] = poly[i], [bx, bz] = poly[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / 3.6);
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, px = ax + (bx - ax) * t, pz = az + (bz - az) * t; let nx = -(bz - az) / L, nz = (bx - ax) / L;
        if (!inPoly(px + nx, pz + nz, poly)) { nx = -nx; nz = -nz; }
        const x = px + nx * 1.4, z = pz + nz * 1.4;
        if (!free(x, z, 0.5) || inFoot(x, z, 2.4) || !H.inReach(x, z, 0.15, 3) || trees.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 3.0)) continue;
        tree(x, z, 0.85 + rnd() * 0.2, rnd() < 0.6 ? 'cherry' : null); } } }
  // 빈 땅: 느린 잡음으로 숲·무리·빈터, 캠퍼스 안은 덤불(개나리·철쭉)
  const cellSeed = (gx2, gz2, salt) => (Math.imul(Math.round(gx2 * 10), 73856093) ^ Math.imul(Math.round(gz2 * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const lush = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.13 + 1.3) * Math.sin(z * 0.15 + 4.1) + 0.18 * Math.sin(x * 0.22 + z * 0.17 + 2.2);
  const parks = Object.values(SITE.parks), inParkLand = (x, z) => parks.some((p) => inPoly(x, z, p));
  const fill = (see) => { for (let gz2 = -58; gz2 <= 48; gz2 += 3.0) for (let gx2 = -68; gx2 <= 72; gx2 += 3.0) {
    rnd = P2.rng(cellSeed(gx2, gz2, 31)); const x = gx2 + (rnd() - 0.5) * 2.4, z = gz2 + (rnd() - 0.5) * 2.4;
    if (!see(x, z, 0.12, 3)) continue;
    const inside = inCampus(x, z), l = lush(x, z) + (inParkLand(x, z) ? 0.3 : 0);
    if (!free(x, z, 0.7)) continue;
    if (!inside && l < 0.45) continue;
    if ((l > 0.55 || inParkLand(x, z)) && !inFoot(x, z, 2.4) && trees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > (inside ? 4.0 : 3.2))) { tree(x, z, 0.8 + rnd() * 0.3); continue; }
    if (!inside && rnd() < 0.6) continue;
    popup(...K.bush(rnd, { w: 2.4 + rnd(), kind: rnd() < 0.5 ? 'forsythia' : 'azalea' }), { x, z, scale: 0.85 + rnd() * 0.2, sway: 0.2, solid: 0.5 }); mark(x, z, 1.3);
  } };
  fill(H.inFrame);
  // 화면 아래 가장자리에 크게 걸친 흐린 벚나무 (미니어처 느낌)
  rnd = P2.rng(303);
  for (const [sx, dz, s] of [[-1.0, 4.5, 1.5], [0.75, 6, 1.45], [1.08, 4.5, 1.6]]) { const p = H.groundAt(sx, -1); if (!p) continue; tree(p.x, p.z + dz, s, 'cherry'); }
  RES = 0.7; fill((x, z, m, y) => H.inReach(x, z, 0.02, y) && !H.inFrame(x, z, m, y)); RES = 1;

  // 8. 살아 있는 학교: 꽃잎, 새 떼, 걷다 멈추는 학생들, 까치·고양이
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 23, wind: [0.8, 0.35] });
  life.fallers({ count: 260, cut: 'petal', colors: ['#f8d0da', '#f6c0ce', '#fff0f3', '#f2b0c2'], size: [0.07, 0.11], fall: [0.25, 0.45], sway: 0.8, tumble: 1.6, land: 6 });
  life.flock({ size: 5, height: 3.4, colors: ['#3a3440', '#f2efe8'] });
  for (const [h, behaviour] of LIFE) life.critter(h.group, { behaviour, hero: H.hero.group.position, walk: H.walk, roam: 1.2 });
  STU.forEach(([, , h], i) => { if (i % 3 === 0) life.critter(h.group, { behaviour: 'pet', hero: H.hero.group.position, walk: H.walk, roam: 0.8, speed: 0.5 }); });
  life.setNight(0);
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
  void hero;
}

H.start();
