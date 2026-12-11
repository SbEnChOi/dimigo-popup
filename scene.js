// 한국디지털미디어고등학교(디미고) · 봄 아침 등굣길 팝업북 — 산비탈 캠퍼스판(v2)
// 배치는 OpenStreetMap(site.js), 땅 높이는 실제 고도 SRTM 30 m(elev.js), 건물 모양은 사용자 사진(data/ref/) 기준.
// 조각은 pieces.js, 지형은 terrain.js, 받침 코드는 harness.js(스킬 + 성능·드래그 2줄), 주인공 모형은 hero-doll.js.
//
// PAPER SPEC
// BRIEF    "디미고를 팝업북처럼": 안산 와동 캠퍼스, 봄 낮, 벚꽃, 등교하는 학생들. 브라우저 3D, 걸어 다니는 주인공.
//          사용자 사진 반영: 본관 = 정면에서 45도 돌아간 "ㄱ"(모서리가 뒤로 간 V, 가운데 흰 원통 코어, 청록 유리 + 벽돌 기둥,
//          앞에 화강암 계단·소나무·홍단풍), 운동장은 길과 같은 높이(그 밑이 반지하 체육관: 석재 벽, 아케이드, 둥근 발코니,
//          빨간 벽돌 문), 뒤로 갈수록 산처럼 높아지는 오르막, 학봉관 기숙사 5층.
// SUBJECT  교문에서 본관으로 오르는 벚꽃 오르막. 첫눈에: 분홍 꽃구름 아래 교복 학생들, 오른쪽 운동장 펜스, 언덕 위 V자 본관.
// STOCK    카드스톡(벽·나무), 얇은 미색 종이(꽃잎), 땅은 연두 종이; 섬유는 조용히.
// PALETTE  땅 #cbd39c 새싹 + #e6dccb 보도, 본관 #5e9a98 청록 유리 · #c98b6f 벽돌 · #eef0ee 흰 코어, 신관 #d6be98 모래 + #3e4e5e 띠창,
//          체육관 #d8d1c6 석재, 강조 #f6c9d4 벚꽃 · #d2386a 로고, 잉크 #2c2a33, 그림자 #8c6c88 연보라(soft-spring).
// LIGHT    복숭아빛 아침 해(왼쪽 위), 연보라 채움, 그림자는 연보라.
// LENS     fov 26, 30도 내려다봄(뒷산 능선이 화면 위 1/4에 보이게), 카메라를 45도 돌려(남동쪽에서 봄) 본관 "ㄱ"이 정면에서 45도 돌아간 V로 보이고 오르막이 화면 위로 올라가게, 선명 띠 ~40 %, 최대 블러 18 px.
// FORMAT   16:9(1600x900 검토), 다른 비율은 harness가 맞춤.
// GROUND   실제 고도로 휜 땅 판(같은 인쇄) + 길 단면·건물 터·운동장은 평평하게 깎음. 스킬의 "땅은 평평" 규칙보다 사용자
//          사진(산비탈 캠퍼스, 오르막)이 우선: 사용자 요청.
// LAYOUT   v3: 네이버 지도와 대조해 실제 배치는 OSM 그대로, 축척을 2배로(1 unit = 2.5 m): 건물·간격·운동장이 사람·나무에 비해 실제 크기에 가깝게.
//          수직 1 m = 0.6 unit(교문 0.7 → 운동장·아래 광장 6.7 → 본관 9.9), 본관 뒤는 실제 고도 + 산자락 강조
//          (terrain.js backRise: 사용자 요청 "뒤로 갈수록 산처럼"), 땅은 해발 3 m마다 한 장씩 쌓은 종이 판.
// MOTION   책장 펴짐: 가까운 카드부터(harness 기본). 나무·덤불은 바람에 살짝.
// LIFE     흩날리는 벚꽃잎(비탈 위에 내려앉음), 새 떼, 걷다 멈추는 학생들, 까치·고양이.
// TYPES    본관 = prismFold 두 날개 + 원통 코어, 신관 = prismFold 띠창 동 + 모서리 원통 + 뒤 높은 동(모임지붕), 체육관 = 비탈에
//          드러난 석재 벽 카드 + 공막이 펜스(운동장은 땅 인쇄), 학봉관 = prismFold 모임지붕, 우정학사·온실·동네 = boxFold.
// SOUND    harness 기본 종이 소리만.
// BANNED   회색 그림자, 매끈한 CG 면, 예제 마을 조각, 눈·겨울 색, 모서리가 칼날처럼 보이는 카드.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from './harness.js';
import { SITE } from './site.js';
import * as K from './pieces.js';
import { buildTerrain, drapeSheet, natural, lift, terrace, polyDist } from './terrain.js';
import { makeStudentDoll } from './hero-doll.js';
import { createMainLobby } from './interior.js';
import { crossesDoor, lobbyPixelRatio } from './lobby-space.mjs';
const { C } = K;

// ---- 1. 빛과 카메라 -------------------------------------------------------------------------------------------------
const moods = { ...MOODS,
  dusk: { ...MOODS.dusk, key: '#ff947c', ki: 2.45, dir: [0.76, 0.35, 0.73], fill: '#99a8ff', fi: 1.0, sky: '#a8b6ff', skyG: '#77739d', si: 0.75, glow: 1.65, lamp: 15,
    post: { ...MOODS.dusk.post, exposure: 0.66, contrast: 1.13, tint: [1.0, 0.98, 1.07], haze: '#c692b3', hazeAmount: 0.31, skyTop: '#7b82bc', skyHorizon: '#e7a4bb', skyCloud: '#f8b4c6' } },
  spring: { key: '#ffeedd', ki: 3.1, dir: [-0.75, 0.9, 0.6], fill: '#d8cbe6', fi: 0.85, sky: '#fff4ec', skyG: '#a9b28c', si: 0.5, leak: '#8c6c88', glow: 0,
    post: { exposure: 0.84, tint: [1.02, 0.99, 1.0], saturation: 1.02, haze: '#e8d6dc', hazeStart: 30, hazeEnd: 95, hazeAmount: 0.35, vignette: 0.05, vignetteColor: '#5a4058', shadowTint: '#4a3048', greenDesat: 0.15 } },
};
const HERO_AT = [-22.0, 38.9];
const H = createHarness({ ground: C.ground, stock: '#f7f1e6', mood: 'spring', moods, play: true,
  view: { pitch: 32, dist: 165, yaw: 45, target: [-4.0, 16.0, 4.0], fpStartYaw: 12 },   // fpStartYaw: 1인칭을 처음 켜면 교문에서 오르막(본관 쪽)을 본다 testView: { dist: 34, target: [1, 2, -2] },
  bounds: { x0: -130, x1: 140, z0: -120, z1: 100 }, light: { shadowExtent: 90 },
  walkArea: { x0: -44, x1: 56, z0: -28, z1: 52 }, camBox: { x0: -16, x1: 12, z0: -4, z1: 24 }, subject: HERO_AT,
  // 캠퍼스 전체를 더 선명하게: 초점 범위를 넓히고 흐림·색수차·노이즈를 줄인다.
  lens: { taps: 16, ao: 0, sharpen: 0.12, focusBand: 0.68, maxBlur: 7, grain: 0.005, chroma: 0.16 } });
const { walk, flags } = H;
let RES = 1;

// ---- 2. 기하 도우미 ---------------------------------------------------------------------------------------------
const segD = (x, z, pts) => { let d = Infinity; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], vx = pts[i + 1][0] - ax, vz = pts[i + 1][1] - az, L2 = vx * vx + vz * vz || 1e-9, t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L2)); d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return d; };
const inPoly = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
const HALF = { primary: 3.0, secondary: 2.6, tertiary: 2.0, residential: 1.3, living_street: 1.2, unclassified: 1.2 };
const B = Object.fromEntries(SITE.buildings.map((b) => [b.name, b]));
const FIELD = { x0: -19.2, x1: 12.6, z0: 13.8, z1: 31.8 };   // 운동장 = 체육관 지붕(체육관 OSM 윤곽에서 굽은 길 안쪽까지)
const INNER = SITE.inner.map((pts) => pts.slice());
const ROADS = [...INNER.map((pts, i) => ({ pts, half: i === 0 ? 2.2 : 1.7, inner: true })), ...SITE.streets.map((s) => ({ pts: s.pts, half: HALF[s.kind] ?? 1.2, name: s.name, kind: s.kind }))];
const roadDist = (x, z) => { let d = Infinity; for (const r of ROADS) d = Math.min(d, segD(x, z, r.pts) - r.half); return d; };
const FOOT = [];   // 건물 발자국 다각형(걷기 막음·채움 피함)
const inFoot = (x, z, m = 0) => FOOT.some((P) => inPoly(x, z, P) || (m > 0 && segD(x, z, [...P, P[0]]) < m));
const inPark = (x, z) => SITE.parking.some((p) => inPoly(x, z, p));
const inCourt = (x, z, m = 0) => SITE.courts.some((c) => { const dx = x - c.c[0], dz = z - c.c[1], lx = dx * Math.cos(c.yaw) - dz * Math.sin(c.yaw), lz = dx * Math.sin(c.yaw) + dz * Math.cos(c.yaw); return Math.abs(lx) < c.w / 2 + m && Math.abs(lz) < c.d / 2 + m; });
const inField = (x, z, m = 0) => x > FIELD.x0 - m && x < FIELD.x1 + m && z > FIELD.z0 - m && z < FIELD.z1 + m;
const inCampus = (x, z) => inPoly(x, z, SITE.campus);
const keepOut = [], mark = (x, z, r) => keepOut.push([x, z, r]);
const free = (x, z, m = 0) => roadDist(x, z) > 0.5 + m && !inFoot(x, z, 1.6 + m) && !inPark(x, z) && !inCourt(x, z, 0.6) && !inField(x, z, 0.8 + m) && keepOut.every(([kx, kz, r]) => Math.hypot(x - kx, z - kz) > r + m);
const offsetLine = (pts, o) => pts.map(([x, z], i) => { const [ax, az] = pts[Math.max(0, i - 1)], [bx, bz] = pts[Math.min(pts.length - 1, i + 1)], tx = bx - ax, tz = bz - az, n = Math.hypot(tx, tz) || 1; return [x - tz / n * o, z + tx / n * o]; });
const densify = (pts, step = 0.6) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step)); for (let k = 0; k < n; k++) out.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); } out.push(pts[pts.length - 1].slice()); return out; };
const rectPts = ({ c, w, d, yaw }, m = 0) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const lx = a * (w / 2 + m), lz = b * (d / 2 + m); return [c[0] + lx * Math.cos(yaw) + lz * Math.sin(yaw), c[1] - lx * Math.sin(yaw) + lz * Math.cos(yaw)]; });
const BLOSSOM_ROAD = INNER[0];

// ---- 3. 지형: 실제 고도 + 길·건물 터·운동장은 평평 -------------------------------------------------------------
// 본관 "ㄱ": 서쪽 날개(남북) + 북쪽 날개(동서)가 북서 모서리에서 만난다(OSM 윤곽). 그 안쪽 꺾인 자리에 원통 코어.
const BW = 6.0;                                   // 날개 깊이(15 m)
const MAIN = { corner: [-33.2, -12.6], wEnd: [-33.2, 10.6], nEnd: [-10.6, -12.6] };
const MAIN_Y = lift(38.5), PLAZA_Y = natural(-13.0, 8.8), FIELD_Y = PLAZA_Y, NEW_Y = PLAZA_Y;   // 운동장 = 아래 광장 = 북쪽 길(사진 3: 길과 운동장이 같은 선상)   // 아래 광장 = 북쪽 길 높이(해발 ~33 m): 본관 계단 아래·신관 앞마당·농구장이 한 판
// 아래 광장: 본관 계단 아래에서 북쪽 길까지, 신관 앞마당과 이어진 붉은 벽돌 광장(사진 2)
const PLAZA = [[-17.4, -5.0], [-8.6, -5.0], [-8.6, 9.8], [-14.6, 9.8], [-23.2, 14.8], [-25.6, 12.4], [-25.6, 3.2]];  // 터 높이: 본관 해발 38.5 m, 운동장 31.8 m(북쪽 길·주차장과 같은 높이: 사진 3), 신관 34.2 m(앞마당, 뒤는 산에 묻힘)
// 본관 현관 계단: 원통 코어 앞(남동쪽)에서 광장으로 내려간다
const CC = [MAIN.corner[0] + BW + 1.4, MAIN.corner[1] + BW + 1.4], CR = 4.4, DIR = [Math.SQRT1_2, Math.SQRT1_2];
const EX = [CC[0] + DIR[0] * (CR + 0.15), CC[1] + DIR[1] * (CR + 0.15)], STEPS = 14, RUN = 0.6, S0 = [EX[0] + DIR[0] * 0.5, EX[1] + DIR[1] * 0.5];
const LOW = [S0[0] + DIR[0] * STEPS * RUN, S0[1] + DIR[1] * STEPS * RUN], LOW_Y = PLAZA_Y, STAIR_W = 6.4;
const stairT = (x, z) => ((x - S0[0]) * DIR[0] + (z - S0[1]) * DIR[1]) / (STEPS * RUN);
const LAT = [-DIR[1], DIR[0]], SW2 = STAIR_W / 2 + 0.1;
const STAIR_PAD = [[S0[0] + LAT[0] * SW2 - DIR[0] * 1.2, S0[1] + LAT[1] * SW2 - DIR[1] * 1.2], [S0[0] - LAT[0] * SW2 - DIR[0] * 1.2, S0[1] - LAT[1] * SW2 - DIR[1] * 1.2],
  [LOW[0] - LAT[0] * SW2 + DIR[0] * 0.9, LOW[1] - LAT[1] * SW2 + DIR[1] * 0.9], [LOW[0] + LAT[0] * SW2 + DIR[0] * 0.9, LOW[1] + LAT[1] * SW2 + DIR[1] * 0.9]];
const nearStairs = (x, z, m = 0.4) => { const a = (x - S0[0]) * DIR[0] + (z - S0[1]) * DIR[1], l = (x - S0[0]) * LAT[0] + (z - S0[1]) * LAT[1]; return a > -1.6 && a < STEPS * RUN + 1.0 && Math.abs(l) < SW2 + m; };
// 나무를 놓아도 되는 곳: 옹벽·계단 볼·체육관 벽·건물에서 r만큼 떨어진 곳(카드끼리 베지 않게)
const treeOK = (x, z, r = 1.5) => !inField(x, z, 0.6 + r) && !(x > FIELD.x0 - 2 && x < FIELD.x1 + 2 && z > FIELD.z1 && z < FIELD.z1 + 11) &&   // 체육관 남쪽 벽 앞은 비워 둔다
  polyDist(x, z, MAIN_PAD) > r && polyDist(x, z, NEW_PAD) > r && polyDist(x, z, PLAZA) > r * 0.5 && !nearStairs(x, z, r) && !inFoot(x, z, r + 0.3) && !inCourt(x, z, r * 0.6);
const stairY = (x, z) => MAIN_Y + (LOW_Y - MAIN_Y) * Math.max(0, Math.min(1, stairT(x, z)));
const MAIN_PAD = [[-34.8, -14.2], [-8.8, -14.2], [-8.8, -5.0], [-17.4, -5.0], [-25.6, 3.2], [-25.6, 12.4], [-34.8, 12.4]];   // 현관 바로 앞에서 끊긴다: 그 아래로 계단
const NEW_PAD = [[-8.6, -14.8], [2.6, -14.8], [2.6, 0.6], [16.2, 1.0], [16.2, 9.2], [-8.6, 9.2]];
const STEP = 1.8;    // 땅 층 높이(해발 3 m): 길·터 밖의 땅은 겹쳐 쌓은 종이 판(건축 모형의 등고선 판)처럼 층을 이룬다
// 캠퍼스 안은 매끈한 비탈(옹벽·계단이 단차를 맡는다), 캠퍼스 밖 산은 종이 판 층: 경계 3 단위에 걸쳐 섞는다
const stepW = (x, z) => Math.max(0, Math.min(1, (polyDist(x, z, SITE.campus) + 1) / 5));
const T = buildTerrain({ bounds: H.bounds, res: 0.75, step: STEP, stepW,
  roads: ROADS.map((r) => ({ pts: r.pts, half: r.half + 0.4 })),
  pads: [
    { poly: MAIN_PAD, y: MAIN_Y, margin: -0.45, fall: 0 },
    { poly: PLAZA, y: PLAZA_Y, margin: 0, fall: 3 },
    { poly: NEW_PAD, y: NEW_Y, margin: 0, fall: 2.4 },
    { poly: [[FIELD.x0, FIELD.z0], [FIELD.x1, FIELD.z0], [FIELD.x1, FIELD.z1], [FIELD.x0, FIELD.z1]], y: FIELD_Y, margin: -0.5, fall: 0 },
    // 운동장 북쪽(본관 쪽 길)은 운동장과 같은 높이로 이어진다: 사진 3, "길과 운동장은 같은 선상"
    { poly: [[FIELD.x0 - 3.6, 8.0], [17.0, 8.0], [17.0, FIELD.z0], [FIELD.x0 - 3.6, FIELD.z0]], y: FIELD_Y, margin: 0, fall: 9 },   // 동쪽 끝은 9 단위에 걸쳐 농구장 쪽 길 높이로 오른다   // 북쪽 길·주차장 = 운동장 높이
    // 교문에서 올라오는 길: 운동장 서쪽을 따라 오르막, 북서 모서리에서 운동장 높이에 닿는다
    { poly: [[-29.2, 25.2], [-22.0, 25.2], [-20.4, 16.0], [-12.0, 8.0], [-16.0, 6.4], [-26.4, 12.8]], y: (x, z) => { const t = Math.max(0, Math.min(1, (25.2 - z) / 12.0)), u = t * t * (3 - 2 * t); return natural(-25.6, 25.2) + (PLAZA_Y - natural(-25.6, 25.2)) * u; }, margin: 0, fall: 2.8 },
    { poly: rectPts(B['학봉관'], 0.6), y: natural(...B['학봉관'].c), margin: -0.5, fall: 0 },
    { poly: rectPts(B['우정학사'], 0.8), y: natural(...B['우정학사'].c), margin: 0, fall: 3 },
    { poly: rectPts(B['스마트팜'], 0.8), y: natural(...B['스마트팜'].c), margin: 0, fall: 3 },
    ...SITE.courts.filter((c) => !inPoly(c.c[0], c.c[1], PLAZA)).map((c) => ({ poly: rectPts(c, 0.8), y: natural(c.c[0], c.c[1]), margin: 0, fall: 2.4 })),
    // 운동장 동쪽: 산 쪽이라 흙에 묻힌다(잔디 둑이 운동장 높이에서 동쪽으로 내려간다)
    { poly: [[FIELD.x1, FIELD.z0], [FIELD.x1 + 2.4, FIELD.z0], [FIELD.x1 + 2.4, FIELD.z1 - 5], [FIELD.x1, FIELD.z1 - 5]], y: FIELD_Y, margin: 0, fall: 7 },
    { poly: STAIR_PAD, y: stairY, margin: -0.35, fall: 0 },   // 마지막: 계단 경사가 광장·본관 터보다 우선
  ] });
const gy = (x, z) => T.at(x, z);

const SHEET = H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, line, drifts }) => {
  washes(['#bccb86', '#d3d9a4', '#c3cf8e', '#dcd8a8']);
  for (const pts of Object.values(SITE.parks)) torn(pts, P2.rgba('#a9c272', 0.85));
  for (const b of SITE.neighbours) torn(rectPts(b, 0.9), P2.rgba(C.paveB, 0.9));
  torn(SITE.campus, P2.rgba('#b2c67a', 0.95));
  line([...SITE.campus, SITE.campus[0]], 0.28, P2.rgba('#8a7a62', 0.8));
  // 층 색: 종이 판 한 장마다 조금씩 다른 초록(위로 갈수록 짙고 서늘하게). 판 가장자리(오린 면): 흙빛 그늘 띠 + 위 모서리 흰 오린 선
  { const b = H.bounds, st = 0.9, LAY = ['#c3cf8e', '#b6c684', '#a8bc79', '#9ab26f', '#8ca866', '#7f9d5d', '#739356', '#688a4f', '#5f8249', '#577a44', '#507240', '#4a6b3c'];
    for (let z = b.z0; z < b.z1; z += st) for (let x = b.x0; x < b.x1; x += st) { const cx = x + st / 2, cz = z + st / 2; if (stepW(cx, cz) < 0.5 || T.built(cx, cz) > 0.5) continue;
      const L = Math.floor(T.smooth(cx, cz) / STEP + 0.09); if (L < 1) continue;
      g.fillStyle = P2.rgba(LAY[Math.min(LAY.length - 1, L)], 0.8); g.fillRect(X(x), Z(z), st * ppu + 1, st * ppu + 1); }
    // 판 가장자리 = 매끈한 높이의 등고선 (L + 0.91) * STEP(오르막이 시작) ~ (L + 1) * STEP(윗판): 행진 사각형으로 선을 뽑는다
    const iso = (lv) => { const seg = [];
      for (let z = b.z0; z < b.z1; z += st) for (let x = b.x0; x < b.x1; x += st) {
        const c = [T.smooth(x, z), T.smooth(x + st, z), T.smooth(x + st, z + st), T.smooth(x, z + st)], E = [[0, 1, x, z, x + st, z], [1, 2, x + st, z, x + st, z + st], [2, 3, x + st, z + st, x, z + st], [3, 0, x, z + st, x, z]], P = [];
        for (const [i, j, ax, az, bx, bz] of E) if ((c[i] - lv) * (c[j] - lv) < 0) { const t = (lv - c[i]) / (c[j] - c[i]); P.push([ax + (bx - ax) * t, az + (bz - az) * t]); }
        if (P.length >= 2 && T.built((P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2) < 0.3 && stepW((P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2) > 0.6) seg.push(P); }
      return seg; };
    g.lineCap = 'round';
    for (let L = 1; L * STEP < 70; L++) {
      const lo = iso((L - 0.12) * STEP), hi = iso((L - 0.02) * STEP);
      g.strokeStyle = 'rgba(92,84,58,0.55)'; g.lineWidth = 0.32 * ppu; g.beginPath(); for (const [p0, p1] of lo) { g.moveTo(X(p0[0]), Z(p0[1])); g.lineTo(X(p1[0]), Z(p1[1])); } g.stroke();
      g.strokeStyle = 'rgba(252,247,232,0.9)'; g.lineWidth = 0.07 * ppu; g.beginPath(); for (const [p0, p1] of hi) { g.moveTo(X(p0[0]), Z(p0[1])); g.lineTo(X(p1[0]), Z(p1[1])); } g.stroke();
    } }
  // 뒷산: 캠퍼스 밖 높은 땅은 짙은 숲색 얼룩
  for (let i = 0; i < 2400; i++) { const x = H.bounds.x0 + rnd() * (H.bounds.x1 - H.bounds.x0), z = H.bounds.z0 + rnd() * (H.bounds.z1 - H.bounds.z0), h = natural(x, z); if (h < 8 || inCampus(x, z)) continue; const r = 2.4 + rnd() * 4.8;
    const gr = g.createRadialGradient(X(x), Z(z), 0, X(x), Z(z), r * ppu); gr.addColorStop(0, P2.rgba(rnd() < 0.5 ? '#5f8a4a' : '#6f9656', 0.55)); gr.addColorStop(1, P2.rgba('#6f9656', 0)); g.fillStyle = gr; g.fillRect(X(x - r), Z(z - r), 2 * r * ppu, 2 * r * ppu); }
  // 건물 터: 본관 앞 붉은 벽돌 광장(둥근 무늬), 신관 앞 보도
  torn(MAIN_PAD, P2.rgba('#c98a72', 0.92)); torn(PLAZA, P2.rgba('#c4907a', 0.92)); torn(NEW_PAD, P2.rgba(C.pave, 0.95));
  { const cx = -20.4, cz = 2.0; for (let k = 4; k >= 1; k--) { g.strokeStyle = P2.rgba(k % 2 ? '#b4574a' : '#e6cdb8', 0.85); g.lineWidth = 0.3 * ppu; g.beginPath(); g.arc(X(cx), Z(cz), k * 1.1 * ppu, 0, 7); g.stroke(); } }
  for (const b of SITE.buildings) if (b.kind === 'dorm' || b.kind === 'greenhouse') torn(rectPts(b, 1.1), P2.rgba(C.pave, 0.95));
  const road = (r) => {
    const pts = densify(r.pts);
    torn(bandOf(pts, r.half + 0.6), r.inner ? P2.rgba(C.paveB, 0.95) : C.pave);
    torn(bandOf(pts, r.half), r.inner ? '#8f8a84' : C.asphalt, 'rgba(250,244,230,0.6)');
    if (!r.inner && (r.kind === 'secondary' || r.kind === 'tertiary' || r.kind === 'primary')) { line(offsetLine(pts, 0.1), 0.1, C.lane); line(offsetLine(pts, -0.1), 0.1, C.lane); }
    if (r.inner) { line(offsetLine(pts, r.half - 0.12), 0.07, P2.rgba('#f4f0e6', 0.9)); line(offsetLine(pts, -r.half + 0.12), 0.07, P2.rgba('#f4f0e6', 0.9)); }
  };
  for (const r of ROADS.filter((r) => !r.inner)) road(r);
  for (const r of ROADS.filter((r) => r.inner)) road(r);
  for (const p of SITE.parking) { torn(p, C.asphalt); const xs = p.map((q) => q[0]), zs = p.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    for (let x = x0 + 1.0; x < x1 - 0.5; x += 1.0) line([[x, z0 + 0.2], [x, z0 + (z1 - z0) * 0.45]], 0.08, P2.rgba(C.line, 0.85)); }
  for (const c of SITE.courts) { torn(rectPts(c, 0.3), c.c[0] > 0 ? '#3db5aa' : C.court); const q = rectPts(c, -0.15); line([...q, q[0]], 0.07, C.line);
    const m0 = [(q[0][0] + q[3][0]) / 2, (q[0][1] + q[3][1]) / 2], m1 = [(q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2]; line([m0, m1], 0.06, C.line); }
  // 운동장(인조잔디): 줄무늬 + 흰 선 + 센터서클 + 페널티 박스
  { const { x0, x1, z0, z1 } = FIELD; torn([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], '#5c9a3e');
    for (let k = 0; k < 10; k++) { const a = x0 + (x1 - x0) * k / 10; if (k % 2) { g.fillStyle = P2.rgba('#4e8a34', 0.8); g.fillRect(X(a), Z(z0), (x1 - x0) / 10 * ppu, (z1 - z0) * ppu); } }
    const i = 1.4, q = [[x0 + i, z0 + i], [x1 - i, z0 + i], [x1 - i, z1 - i], [x0 + i, z1 - i]]; line([...q, q[0]], 0.14, '#f6f4ec');
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; line([[mx, z0 + i], [mx, z1 - i]], 0.12, '#f6f4ec');
    g.strokeStyle = '#f6f4ec'; g.lineWidth = 0.12 * ppu; g.beginPath(); g.arc(X(mx), Z(mz), 3.0 * ppu, 0, 7); g.stroke();
    for (const s of [-1, 1]) { const ex = s < 0 ? x0 + i : x1 - i, bx = ex - s * 5.2; line([[ex, mz - 5.2], [bx, mz - 5.2], [bx, mz + 5.2], [ex, mz + 5.2]], 0.12, '#f6f4ec'); } }
  // 벚나무 밑 떨어진 꽃잎
  for (let i = 0; i < 5200; i++) { const t = rnd(), seg = Math.min(BLOSSOM_ROAD.length - 2, Math.floor(t * (BLOSSOM_ROAD.length - 1))), f = t * (BLOSSOM_ROAD.length - 1) - seg;
    const [ax, az] = BLOSSOM_ROAD[seg], [bx, bz] = BLOSSOM_ROAD[seg + 1], x = ax + (bx - ax) * f + (rnd() - 0.5) * 10, z = az + (bz - az) * f + (rnd() - 0.5) * 10;
    if (inField(x, z, 0.1) || inPoly(x, z, STAIR_PAD) || Math.hypot(x - LOW[0], z - LOW[1]) < 5.0) continue;
    g.fillStyle = rnd() < 0.6 ? P2.rgba(C.blossom, 0.9) : P2.rgba(C.blossomW, 0.9); g.beginPath(); g.ellipse(X(x), Z(z), 0.09 * ppu, 0.06 * ppu, rnd() * 3, 0, 7); g.fill(); }
  // 둑: 캠퍼스 안 가파른 땅(터 가장자리, 길 옆 깎은 비탈)은 풀 둑 색으로 — 위에서 찍은 무늬가 비탈에 늘어나 하얗게 번지지 않게
  { const b = H.bounds, st = 0.9;
    for (let z = b.z0; z < b.z1; z += st) for (let x = b.x0; x < b.x1; x += st) { const cx = x + st / 2, cz = z + st / 2, k = T.steep(cx, cz);
      if (k < 0.45 || stepW(cx, cz) > 0.5 || inField(cx, cz, -0.6) || roadDist(cx, cz) < -0.2) continue;
      g.fillStyle = P2.rgba(k > 1.2 ? '#7f9658' : '#93a964', Math.min(0.95, (k - 0.45) * 1.6)); g.fillRect(X(x), Z(z), st * ppu + 1, st * ppu + 1); } }
  drifts((x, y) => { if (rnd() < 0.7) { g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#9fb46a' : '#d9e2a8', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y + 3); g.lineTo(x + 1.5, y - 3); g.stroke(); }
    else { g.fillStyle = rnd() < 0.7 ? '#f2d24a' : '#ffffff'; g.beginPath(); g.arc(x, y, 1.4, 0, 7); g.fill(); } });
}, { ppu: 15 });
drapeSheet(H.THREE, SHEET, T, 0.6, { fine: { x0: H.walkArea.x0 - 6, x1: H.walkArea.x1 + 6, z0: H.walkArea.z0 - 6, z1: H.walkArea.z1 + 6 }, coarse: 2.0 });   // 판 바깥(약 430 x 425: 9:16·초광각 화면까지 덮는다)은 성글게

// 비탈 위 놓기: harness의 popup은 땅(y=0)에 경첩을 둔다. 놓은 뒤 경첩 묶음을 그 자리 땅 높이로 올린다.
const popup = (pts, paint, o = {}) => { const { y, ...rest } = o; const h = H.popup(pts, paint, { res: RES, ...rest }); if (!o.parent) h.group.position.y += (y ?? gy(o.x ?? 0, o.z ?? 0)); return h; };
// 걷기: 땅 높이 = 지형, 너무 가파른 곳(깎은 비탈, 체육관 벽 위아래)은 막음
walk.add({ heightAt: (x, z) => gy(x, z) });
walk.block((x, z) => T.steep(x, z) > 0.75);

// ---- 4. 건물 -------------------------------------------------------------------------------------------------------
const F = 1.35, BASE = 0.5;                        // 층 높이·받침(장면 단위): 1 unit = 2.5 m라 한 층 약 3.4 m
const hOf = (floors) => BASE + floors * F + 0.5;
/** prismFold를 지도 좌표 그대로 놓는다: fp[0]→fp[1]이 정면(카메라 쪽 면), 나머지는 그 뒤. */
function prism(fp, { h, y, paints, roof = 'flat', roofH = 1, res = 0.9, name = '', holes = {} }) {
  const [a, b] = fp, node = prismFold(fp, { h, roof, roofH, holes, paper: H.paper, seed: 31 + FOOT.length * 13, paints, print: { ...H.cardOpts(a[0], a[1], 1, null, res), glowColor: '#ffffff' } });
  const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, yaw = -Math.atan2(b[1] - a[1], b[0] - a[0]);   // 로컬 x(정면) → 세계 a→b
  const hd = popup(null, null, { node, height: h, x: mx, z: mz, yaw, y, level: true });
  hd.group.name = name; FOOT.push(fp); return hd;
}
// 원통 윤곽: 첫 변의 바깥 법선이 각도 face(라디안, x 오른쪽·z 카메라 쪽 기준 atan2(z, x))를 향하게, 도형이 변의 뒤쪽에 오도록 감는다
const circle = (cx, cz, r, n = 14, face = Math.PI / 4) => Array.from({ length: n }, (_, i) => { const a = face + Math.PI / n - i / n * Math.PI * 2; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });

/** 본관: "ㄱ" 두 날개(청록 유리 + 벽돌 기둥) + 꺾인 자리 흰 원통 코어(분홍 로고) + 금빛 기둥 현관 + 화강암 계단 + 소나무·홍단풍. */
function mainHall() {
  const floors = 5, h = hOf(floors), y = MAIN_Y - 0.02;
  let rnd2; void rnd2;
  const glassWall = K.paintWing({ floors, F, base: BASE }), endWall = K.paintWing({ floors, F, base: BASE, end: true }), roof = K.paintFlatRoof('#d9d4ca');
  // 서쪽 날개: 정면 = 안쪽(동쪽) 긴 면(남→북), 그 뒤로 서쪽
  const west = prism([[MAIN.wEnd[0] + BW, MAIN.wEnd[1]], [MAIN.corner[0] + BW, MAIN.corner[1]], [MAIN.corner[0], MAIN.corner[1]], [MAIN.wEnd[0], MAIN.wEnd[1]]],
    { h, y, paints: { wall: [glassWall, endWall, glassWall, endWall], roof }, name: '본관 서쪽 날개' });
  // 북쪽 날개: 정면 = 안쪽(남쪽) 긴 면(서→동)
  const north = prism([[MAIN.corner[0] + BW, MAIN.corner[1] + BW], [MAIN.nEnd[0], MAIN.nEnd[1] + BW], [MAIN.nEnd[0], MAIN.nEnd[1]], [MAIN.corner[0] + BW, MAIN.corner[1]]],
    { h, y, paints: { wall: [glassWall, endWall, glassWall, endWall], roof }, name: '본관 북쪽 날개' });
  // 원통 코어: 두 날개 안쪽 모서리에 걸친 원기둥, 날개보다 한 층 높다. 첫 변이 카메라(남동) 쪽
  const drum = K.paintDrum({ floors, F, base: BASE }), cc = CC, R = CR, dir = DIR, ex = EX[0], ez = EX[1], s0 = S0, low = LOW;
  const side = 2 * R * Math.sin(Math.PI / 16), doorway = 0.79, head = 2.7;
  const core = prism(circle(cc[0], cc[1], R, 16, Math.PI / 4), { h: h + 1.35, y, holes: { 0: [[[side / 2 - doorway, 0.03], [side / 2 + doorway, 0.03], [side / 2 + doorway, head], [side / 2 - doorway, head]]] }, paints: { wall: [K.paintDrum({ floors, F, base: BASE, logo: true }), ...Array(15).fill(drum)], roof: K.paintFlatRoof('#e8e8e4') }, name: '본관 원통 코어' });
  for (const part of [west, north, core]) H.glowing(part.group);
  if (flags.WALK) {
    const room = createMainLobby(H), { THREE, renderer } = H;
    const door = { centre: EX, normal: DIR, halfWidth: doorway - 0.12, floor: MAIN_Y };
    const gl = renderer.getContext(), gpuMax = Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE), ...gl.getParameter(gl.MAX_VIEWPORT_DIMS));
    H.lobby = { enters: (a, b) => crossesDoor(a, b, door), canEnter: () => core.p > 0.98 && room.ready, room,
      returnAt: [ex + dir[0] * 0.85, ez + dir[1] * 0.85], floor: MAIN_Y,
      pixelRatio: (b, ss, exact) => lobbyPixelRatio(devicePixelRatio, ss, b.w, b.h, gpuMax, exact) };
    const outline = circle(cc[0], cc[1], R, 16, Math.PI / 4);
    for (let i = 1; i < outline.length; i++) walk.wall(...outline[i], ...outline[(i + 1) % outline.length], { r: 0.09, name: '본관 외벽' });
    const back = [ex - dir[0] * 0.98, ez - dir[1] * 0.98];
    walk.wall(back[0] - LAT[0] * side / 2, back[1] - LAT[1] * side / 2, back[0] + LAT[0] * side / 2, back[1] + LAT[1] * side / 2, { r: 0.09, name: '본관 현관 문턱' });
    const ink = document.createElement('canvas'); ink.width = 64; ink.height = 96;
    const g = ink.getContext('2d'); g.translate(32, 48); g.scale(1, 1.5);
    const grad = g.createRadialGradient(0, 0, 4, 0, 0, 32); grad.addColorStop(0, 'rgba(255,234,179,1)'); grad.addColorStop(1, 'rgba(247,170,91,0)');
    g.fillStyle = grad; g.fillRect(-32, -32, 64, 64);
    const map = new THREE.CanvasTexture(ink); map.colorSpace = THREE.SRGBColorSpace;
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 2.42), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
    glow.name = 'lobby entrance glow'; glow.position.set(ex - dir[0] * 0.68, MAIN_Y + 1.18, ez - dir[1] * 0.68); glow.rotation.y = Math.PI / 4; glow.visible = false; H.scene.add(glow);
    H.onFrame(() => {
      const pos = H.hero.group.position, d = Math.hypot(pos.x - ex, pos.z - ez);
      if (d < 20) room.prepare();
      glow.visible = core.p > 0.98 && d < 8;
      glow.material.opacity = Math.min(0.39, Math.max(0, (8 - d) / 13));
    });
  }
  // A shallow recess with the glazing behind the crossing plane; no overlapping painted door card at the threshold.
  const az = Math.PI / 4, arch = K.entrance(doorway, head);
  const surround = makeCard(arch[0], { paint: arch[1], paper: H.paper, thickness: 0.08, edgeWidth: 0.022, pxPerUnit: 178, seed: 728, folds: [] });
  const front = popup(null, null, { node: surround, height: head + 0.35, x: ex, z: ez, yaw: az, y, level: true, order: core.order, sight: false });
  front.group.name = 'main entrance surround';
  const glass = makeCard(P2.shape.rect(2 * doorway + 0.07, head), { paint: K.paintEntranceGlass, paper: H.paper, thickness: 0.035, edgeWidth: 0, pxPerUnit: 140, seed: 729, folds: [], glowColor: '#fff4e5' });
  const entryGlass = popup(null, null, { node: glass, height: head, x: ex - dir[0] * 0.74, z: ez - dir[1] * 0.74, yaw: az, y, level: true, order: core.order, sight: false });
  H.glowing(entryGlass.group);
  H.lamp(ex + dir[0] * 0.6, y + 2.35, ez + dir[1] * 0.6, 1, 7);
  // 화강암 계단: 현관에서 남동쪽 광장으로 내려가는 디딤판 카드(땅은 같은 기울기의 경사로라 걷기도 된다)
  for (let k = 0; k < STEPS; k++) {
    const sx = s0[0] + dir[0] * RUN * (k + 0.5), sz = s0[1] + dir[1] * RUN * (k + 0.5), sy = MAIN_Y + (LOW_Y - MAIN_Y) * (k + 0.5) / STEPS;
    const card = makeCard(P2.shape.rect(STAIR_W, RUN + 0.1).map(([px, pz]) => [px, pz - (RUN + 0.1) / 2]), { paint: K.paintGranite, paper: H.paper, thickness: 0.12, edgeWidth: 0.05, pxPerUnit: 26, seed: 700 + k, folds: [] });
    card.rotation.x = -Math.PI / 2; const grp = new H.THREE.Group(); grp.add(card); grp.position.set(sx, sy + 0.08, sz); grp.rotation.y = Math.PI * 0.25; H.scene.add(grp);
    // 챌면(세운 판): 디딤판 앞 끝에서 아래 땅까지 — 1인칭으로 가까이 볼 때 계단 사이로 땅이 비치지 않게
    const rh = Math.max(0.2, sy + 0.08 - gy(sx + dir[0] * (RUN / 2 + 0.05), sz + dir[1] * (RUN / 2 + 0.05)) + 0.06);
    const riser = makeCard(P2.shape.rect(STAIR_W, rh), { paint: K.paintGranite, paper: H.paper, thickness: 0.06, edgeWidth: 0.04, pxPerUnit: 22, seed: 730 + k, folds: [] });
    riser.position.set(0, -rh, 0); const rg = new H.THREE.Group(); rg.add(riser);
    rg.position.set(sx + dir[0] * (RUN / 2 + 0.04), sy + 0.08, sz + dir[1] * (RUN / 2 + 0.04)); rg.rotation.y = Math.PI * 0.25; H.scene.add(rg);
  }
  // 계단 옆벽(화강암 볼): 계단 양옆을 따라 비스듬히 내려가는 벽 카드. 그 뒤로 계단 단(端)과 땅의 단차가 숨는다
  for (const sd of [1, -1]) {
    const L = STEPS * RUN + 0.9, m0 = [S0[0] - DIR[0] * 0.4 + LAT[0] * sd * (SW2 + 0.04), S0[1] - DIR[1] * 0.4 + LAT[1] * sd * (SW2 + 0.04)];
    const out = (t) => gy(m0[0] + DIR[0] * t + LAT[0] * sd * 0.7, m0[1] + DIR[1] * t + LAT[1] * sd * 0.7);
    const base = Math.min(...Array.from({ length: 9 }, (_, j) => out(L * j / 8))) - 0.1, topA = MAIN_Y + 0.4 - base, topB = stairY(m0[0] + DIR[0] * L, m0[1] + DIR[1] * L) + 0.35 - base;
    const u = sd > 0 ? DIR : [-DIR[0], -DIR[1]], hA = sd > 0 ? topA : topB, hB = sd > 0 ? topB : topA;   // 카드 x축 = u, 바깥 법선 = (u.z, -u.x) = LAT * sd
    const card = makeCard([[-L / 2, 0], [L / 2, 0], [L / 2, hB], [-L / 2, hA]], { paint: K.paintGranite, paper: H.paper, thickness: 0.12, edgeWidth: 0.05, pxPerUnit: 40, seed: 760 + sd, folds: ['bottom'] });
    popup(null, null, { node: card, height: Math.max(hA, hB), x: m0[0] + DIR[0] * L / 2, z: m0[1] + DIR[1] * L / 2, yaw: Math.atan2(u[1], -u[0]), level: true, y: base, sight: false });
  }
  // 계단 양옆: 다듬은 소나무와 홍단풍
  rnd = P2.rng(88);
  for (const s of [-1, 1]) {
    const ox = s0[0] + dir[0] * 3.0 + LAT[0] * s * 5.2, oz = s0[1] + dir[1] * 3.0 + LAT[1] * s * 5.2;
    if (treeOK(ox, oz, 1.0)) { popup(...K.pine(rnd, { h: 3.4, w: 2.2 }), { x: ox, z: oz, cross: true, sway: 0.2 }); mark(ox, oz, 1.6); }
    const mx2 = s0[0] + dir[0] * 6.5 + LAT[0] * s * 5.4, mz2 = s0[1] + dir[1] * 6.5 + LAT[1] * s * 5.4;
    if (treeOK(mx2, mz2, 1.0)) { popup(...K.maple(rnd, { h: 3.0, w: 2.6 }), { x: mx2, z: mz2, cross: true, scale: 0.85, sway: 0.25 }); mark(mx2, mz2, 1.4); }
  }
  H.spots.main = [ex, ez];
  return { entrance: [ex, ez], stairsLow: low };
}

/** 신관(정보기술문화센터): 모래색 띠창 4층 긴 동 + 동쪽 끝 원통 + 뒤 6층 높은 동(흰 위층, 짙은 회색 모임지붕). */
function newHall() {
  const y = NEW_Y - 0.02, rib = (o = {}) => K.paintRibbon({ floors: 4, F, base: BASE, ...o });
  prism([[-8.1, 8.7], [11.6, 8.4], [11.6, 1.5], [-8.1, 1.6]], { h: hOf(4), y, paints: { wall: [rib({ sign: '정보기술문화센터' }), rib(), rib(), rib()], roof: K.paintFlatRoof('#e4e0d8') }, name: '신관 앞 동' });
  prism(circle(12.0, 4.9, 3.5, 14, Math.PI / 4), { h: hOf(4) - 0.15, y, paints: { wall: rib(), roof: K.paintFlatRoof('#f2efe8') }, name: '신관 원통' });
  prism([[-7.8, 1.1], [1.9, 1.0], [1.9, -13.8], [-7.6, -14.1]], { h: hOf(6), y, roof: 'pyramid', roofH: 3.0, paints: { wall: K.paintRibbon({ floors: 6, F, base: BASE, upperWhite: 2 }), roof: K.paintSlate }, name: '신관 뒤 동' });
}

/** 체육관: 운동장(옆 길과 같은 높이) 밑 반지하. 땅이 운동장보다 낮은 변(남·서·동)에서만 석재 벽이 드러난다. */
function gymField() {
  const { x0, x1, z0, z1 } = FIELD, Y = FIELD_Y;
  const face = (ax, az, bx, bz, { balcony = false, portalAt = null, seed = 0 } = {}) => {
    const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, nx = uz, nz = -ux, n = 24;   // n = 바깥 법선(오른쪽)
    const yaw = Math.atan2(nx, nz);
    const lows = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return gy(ax + (bx - ax) * t + nx * 0.6, az + (bz - az) * t + nz * 0.6); });
    const base = Math.min(...lows) - 0.12, top = Y + 0.45;   // 위 0.45 = 운동장 가장자리 난간벽(뒤의 단차를 가린다)
    if (top - base < 0.9) return null;
    const gyU = (u) => Math.max(0, lows[Math.round(u * n)] - base);
    const card = makeCard([[-L / 2 - 0.12, 0], [L / 2 + 0.12, 0], [L / 2 + 0.12, top - base], [-L / 2 - 0.12, top - base]], { paint: K.paintGymFace({ gy: gyU, balcony }), paper: H.paper, thickness: 0.1, edgeWidth: 0.06, pxPerUnit: 40, seed: 600 + seed, folds: ['bottom'] });
    const hd = popup(null, null, { node: card, height: top - base, x: (ax + bx) / 2, z: (az + bz) / 2, yaw, level: true, y: base, sight: false }); hd.group.name = 'gym wall';
    walk.wall(ax, az, bx, bz, { r: 0.3 });   // 1인칭으로 벽에 코를 박지 않게: 벽 카드도 걷기를 막는다
    if (portalAt != null) {
      const pw = 4.2, t = portalAt, px = ax + (bx - ax) * t + nx * 0.14, pz = az + (bz - az) * t + nz * 0.14, py = lows[Math.round(t * n)] - 0.05, ph = Math.min(top - py - 0.15, 3.4);
      if (ph > 0.8) { const pc = makeCard(P2.shape.rect(pw, ph), { paint: K.paintGymFace({ portal: true }), paper: H.paper, thickness: 0.1, edgeWidth: 0.06, pxPerUnit: 40, seed: 650 + seed, folds: ['bottom'] });
        popup(null, null, { node: pc, height: ph, x: px, z: pz, yaw, level: true, y: py }); }
    }
    return hd;
  };
  // 정면 법선이 바깥을 보게 시계 방향(위에서 볼 때, z가 아래)으로 돈다: 남(동→서) · 서(남→북) · 동(북→남) · 북(서→동)
  face(x1, z1, x0, z1, { portalAt: 0.86, seed: 1 });   // 남쪽: 아케이드 + 서쪽 끝 빨간 벽돌 기둥 통로
  face(x0, z1, x0, z0, { balcony: true, seed: 2 });   // 서쪽(교문 오르막에서 오른쪽으로 보이는 면, 사진 3): 둥근 발코니
  face(x1, z1 - 2.5, x1, z1, { seed: 3 });   // 동쪽은 남쪽 끝만 드러난다
  face(x0, z0, x1, z0, { seed: 4 });
  // 공막이 펜스(남색): 운동장 네 변, 북쪽 가운데는 출입구
  const fi = 0.85;   // 펜스는 단차 안쪽 평평한 운동장 위
  const cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v));   // 안쪽으로 fi만큼 밀린 운동장 사각형 안에 펜스 끝을 가둔다(출입구 틈은 그대로)
  const fence = (ax, az, bx, bz, h) => { ax = cl(ax, x0 + fi, x1 - fi); bx = cl(bx, x0 + fi, x1 - fi); az = cl(az, z0 + fi, z1 - fi); bz = cl(bz, z0 + fi, z1 - fi);
    const L = Math.hypot(bx - ax, bz - az), [pts, paint, holes] = K.ballFence(L, h), ux = (bx - ax) / L, uz = (bz - az) / L;
    const card = makeCard(pts, { paint, paper: H.paper, thickness: 0.05, edgeWidth: 0.03, pxPerUnit: 30, seed: 680, folds: ['bottom'], holes, back: 'mirror' });
    popup(null, null, { node: card, height: h, x: (ax + bx) / 2, z: (az + bz) / 2, yaw: Math.atan2(uz, -ux), level: true, y: Y + 0.1, sight: false }); walk.wall(ax, az, bx, bz, { r: 0.25 }); };
  fence(x1, z1, x0, z1, 2.6); fence(x1, z0, x1, z1, 2.6); fence(x0, z1, x0, z0, 2.2);
  fence(x0, z0, x0 + (x1 - x0) * 0.44, z0, 2.0); fence(x0 + (x1 - x0) * 0.56, z0, x1, z0, 2.0);
  // 북쪽 관람석(낮은 계단 스탠드, 파랑·분홍 좌석)
  { const L = (x1 - x0) * 0.38, card = makeCard([[-L / 2, 0], [L / 2, 0], [L / 2, 1.3], [-L / 2, 1.3]], { paint: K.paintBleacher, paper: H.paper, thickness: 0.1, edgeWidth: 0.05, pxPerUnit: 40, seed: 690, folds: ['bottom'] });
    popup(null, null, { node: card, height: 1.3, x: x0 + (x1 - x0) * 0.2, z: z0 - 1.0, yaw: 0, level: true }); }
  for (const s of [-1, 1]) popup(...K.goal(), { x: s < 0 ? x0 + 2.4 : x1 - 2.4, z: (z0 + z1) / 2, yaw: s * Math.PI / 2, scale: 1.3, y: Y + 0.02 });
  H.spots.field = [(x0 + x1) / 2, (z0 + z1) / 2];
}

/** 학봉관(기숙사, 5층): 모래색 벽돌 + 갈색 벽돌 테두리, 가운데 돌출 계단탑, 갈색 모임지붕. 정면 = 동쪽 긴 면. */
function hakbong() {
  const floors = 5, wallH = BASE + floors * F + 0.5, y = gy(-32.8, 24.4) - 0.02;
  const front = K.paintHakbong({ floors, F, base: BASE }), side = K.paintHakbong({ floors, F, base: BASE, gable: true });
  prism([[-29.8, 34.6], [-29.8, 14.2], [-35.9, 14.2], [-35.9, 34.6]], { h: wallH, y, roof: 'pyramid', roofH: 2.6, paints: { wall: [front, side, front, side], roof: K.paintHipRoof }, name: '학봉관', res: 1.4 });
}
function boxBuilding(b, { floors, front, gable, roof, roofH = 0.3, wallH = null, res = 1.4 }) {
  const wh = wallH ?? hOf(floors), node = boxFold({ w: b.w, d: b.d, wallH: wh, roofH, overhang: 0.15, paper: H.paper, seed: 11 + FOOT.length * 7, print: H.cardOpts(b.hinge[0], b.hinge[1], 1, null, res * 0.6), paints: { front, gable, roof } });
  const h = popup(null, null, { node, height: wh + roofH, x: b.hinge[0], z: b.hinge[1], yaw: b.yaw, y: gy(b.c[0], b.c[1]) - 0.02, level: true });
  h.group.name = b.name; FOOT.push(rectPts(b, 0)); return h;
}
const VILLA = ['#e6d7c0', '#c98a6a', '#e9e2d4', '#d9b48c', '#bfc7c9', '#e4c9b0'];
function villa(b, i) {
  const floors = Math.min(5, Math.max(2, b.floors)), wallH = 0.6 + floors * 1.3 + 0.3, wall = VILLA[i % VILLA.length], paint = K.paintVilla({ floors, wall, r0: i });
  const node = boxFold({ w: b.w, d: b.d, wallH, roofH: i % 3 === 0 ? 1.6 : 0.35, overhang: 0.2, paper: H.paper, seed: 900 + i, print: H.cardOpts(b.hinge[0], b.hinge[1], 1, null, 0.35),
    paints: { front: paint, gable: paint, roof: K.paintRoof({ color: i % 3 === 0 ? '#b5644a' : '#9ab0a0', edge: P2.shade(wall, -0.3) }) } });
  popup(null, null, { node, height: wallH, x: b.hinge[0], z: b.hinge[1], yaw: b.yaw, y: Math.min(...rectPts(b, 0).map(([x, z]) => gy(x, z))) - 0.05, level: true });
  FOOT.push(rectPts(b, 0));
}
/** 옹벽: 터 다각형의 변을 따라 2 단위 조각마다, 바깥 땅이 터보다 낮은 만큼 석재 벽 카드(아래는 땅을 따라 풀). gaps: 비울 구간 [중심 x, z, 반폭]. */
function retaining(poly, yTop, { gaps = [], out = 0.05, skip = null } = {}) {
  for (let i = 0; i < poly.length; i++) {
    const [ax, az] = poly[i], [bx, bz] = poly[(i + 1) % poly.length], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
    let nx = uz, nz = -ux; const mx = (ax + bx) / 2, mz = (az + bz) / 2; if (inPoly(mx + nx * 0.3, mz + nz * 0.3, poly)) { nx = -nx; nz = -nz; }
    const nSeg = Math.max(1, Math.round(L / 3.6)), sl = L / nSeg;
    for (let k = 0; k < nSeg; k++) {
      const t0 = k * sl, cx = ax + ux * (t0 + sl / 2) + nx * out, cz = az + uz * (t0 + sl / 2) + nz * out;
      if (gaps.some(([gx2, gz2, r]) => Math.hypot(cx - gx2, cz - gz2) < r)) continue;
      if (skip && [0, 0.5, 1].some((f) => skip(ax + ux * (t0 + sl * f), az + uz * (t0 + sl * f)))) continue;
      const lows = Array.from({ length: 9 }, (_, j) => { const t = t0 + sl * j / 8; return gy(ax + ux * t + nx * (out + 0.5), az + uz * t + nz * (out + 0.5)); });
      const base = Math.min(...lows) - 0.08, hh = yTop + 0.35 - base; if (hh < 0.6) continue;
      const card = makeCard([[-sl / 2 - 0.02, 0], [sl / 2 + 0.02, 0], [sl / 2 + 0.02, hh], [-sl / 2 - 0.02, hh]], { paint: K.paintRetain({ gy: (u) => Math.max(0, lows[Math.round(u * 8)] - base) }), paper: H.paper, thickness: 0.1, edgeWidth: 0.05, pxPerUnit: 24, seed: 820 + i * 17 + k, folds: ['bottom'] });
      popup(null, null, { node: card, height: hh, x: cx, z: cz, yaw: Math.atan2(nx, nz), level: true, y: base, sight: false });
      walk.wall(cx - ux * sl / 2, cz - uz * sl / 2, cx + ux * sl / 2, cz + uz * sl / 2, { r: 0.3 });
    }
  }
}
walk.block((x, z) => inFoot(x, z, 0));

// ---- 5. 주인공 ------------------------------------------------------------------------------------------------------
const placeHero = (x, z, yaw = 0) => { const doll = makeStudentDoll(H), h = popup(null, null, { node: doll, height: 3.0, x, z, sway: 0.2, scale: 1.0 }); h.group.rotation.y = yaw; H.setHero(h, { stride: doll.userData.stride }); return h; };

// ---- 6. ?test ------------------------------------------------------------------------------------------------------
let rnd = P2.rng(11);
if (flags.TEST) {
  placeHero(1.5, 0.5);
  popup(...K.cherry(rnd, { h: 6, w: 5.2 }), { x: 6, z: -2, cross: true, sway: 0.4 });
  popup(...K.koreanPine(rnd), { x: 9.5, z: -6, cross: true, sway: 0.2 });
  popup(...K.maple(rnd, { h: 3.2, w: 2.8 }), { x: 4.5, z: 2.2, cross: true });
} else buildWorld();

// ---- 7. 세계 --------------------------------------------------------------------------------------------------------
function buildWorld() {
  // 7a. 건물
  const MH = mainHall(); newHall(); gymField(); hakbong();
  retaining(MAIN_PAD, MAIN_Y, { skip: (x, z) => nearStairs(x, z, 0.3) });
  retaining(rectPts(B['학봉관'], 0.6), natural(...B['학봉관'].c));
  boxBuilding(B['우정학사'], { floors: 4, front: K.paintSide({ floors: 4, band: C.teal, label: '우정학사' }), gable: K.paintDorm({ floors: 4, band: C.teal, name: '우정학사' }), roof: K.paintRoof({ color: '#c98a6a', edge: C.teal }) });
  boxBuilding(B['스마트팜'], { wallH: 4.6, roofH: 2.6, front: K.paintGreenhouse('스마트팜'), gable: K.paintGreenhouse(''), roof: K.paintGreenhouse('') });
  SITE.neighbours.forEach((b, i) => { if (!H.inReach(b.c[0], b.c[1], 0.15, 3) || inCampus(b.c[0], b.c[1])) return; if (b.c[1] > SITE.gate[1] - 1 && H.inFrame(b.c[0], b.c[1], 0.05, 1)) return; villa(b, i); });

  // 7b. 교문과 게양대
  const [gx, gz] = SITE.gate;
  popup(...K.gateArch(), { x: gx + 0.5, z: gz + 0.4, yaw: 0, scale: 1.1 }); walk.solid(gx - 2.65, gz + 0.4, 0.6); walk.solid(gx + 3.65, gz + 0.4, 0.6);
  mark(gx, gz, 4.4);
  { const mx = MH.stairsLow[0] + 5.5, mz = MH.stairsLow[1] - 3.0; popup(...K.flags(), { x: mx, z: mz, yaw: 0.6, solid: 0.6 }); mark(mx, mz, 2); }

  // 7c. 주인공과 등교하는 학생들(오르막 벚꽃길)
  const hero = placeHero(...HERO_AT, Math.PI * 0.85); mark(...HERO_AT, 2.0);
  H.spots.gate = [gx, gz - 1]; H.spots.hero = HERO_AT;
  const path = densify(BLOSSOM_ROAD, 1.5).filter(([x, z]) => z > 8.0), STU = [];
  for (let k = 1; k < path.length - 1; k++) {
    rnd = P2.rng(400 + k); if (rnd() < 0.3) continue;
    const [x0, z0] = path[k], [x1, z1] = path[k + 1], tx = x1 - x0, tz = z1 - z0, n = Math.hypot(tx, tz) || 1, side = (k % 3 === 0 ? -1.1 : k % 3 === 1 ? 0.8 : (rnd() - 0.5) * 2.6), x = x0 - tz / n * side + tx / n * (rnd() - 0.5) * 0.6, z = z0 + tx / n * side + tz / n * (rnd() - 0.5) * 0.6;
    if (Math.hypot(x - HERO_AT[0], z - HERO_AT[1]) < 1.6 || Math.abs(z - gz) < 2.6 || inFoot(x, z, 0.3) || inField(x, z, 1.2) || nearStairs(x, z, 0.6) || Math.abs(polyDist(x, z, MAIN_PAD)) < 0.9 || Math.abs(polyDist(x, z, NEW_PAD)) < 0.9 || STU.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 1.0)) continue;
    const h = popup(...K.student(rnd), { x, z, scale: 0.92 + rnd() * 0.1, sway: 0.15 }); STU.push([x, z, h]);
  }
  for (const [x, z] of [[-10.8, 42.8], [-34.0, 42.8], [-21.2, 3.8], [7.2, 11.8], [-2.0, 4.0]]) for (let i = 0; i < 3; i++) { rnd = P2.rng(700 + x * 10 + i); const sx = x + (i - 1) * 0.75, sz = z + (rnd() - 0.5) * 0.5;
    if (inFoot(sx, sz, 0.2) || inField(sx, sz, 1.2) || nearStairs(sx, sz, 0.4) || Math.abs(polyDist(sx, sz, NEW_PAD)) < 0.8 || !H.inReach(sx, sz, 0.1, 1)) continue; const h = popup(...K.student(rnd), { x: sx, z: sz, scale: 0.92 }); STU.push([sx, sz, h]); }
  // 운동장에서 공 차는 학생들
  for (const [x, z] of [[-7.0, 21.0], [-2.0, 25.6], [5.0, 19.0], [1.6, 23.2], [-13.0, 24.0], [8.0, 27.0], [-9.0, 28.5]]) { rnd = P2.rng(750 + x * 10); const h = popup(...K.student(rnd, { step: true }), { x, z, scale: 0.85, y: FIELD_Y + 0.02 }); STU.push([x, z, h]); }
  for (const [x, z] of STU) mark(x, z, 0.7);

  // 7d. 소품
  { const c = SITE.courts[0], q = rectPts(c, -0.2); for (const e of [0, 1]) { const [ax, az] = q[e ? 1 : 0], [bx, bz] = q[e ? 2 : 3], x = (ax + bx) / 2 + (e ? 0.3 : -0.3), z = (az + bz) / 2; popup(...K.hoop(), { x, z, scale: 0.9, solid: 0.3 }); mark(x, z, 1.2); } }
  for (const [x, z, yaw] of [[22.0, 10.8, 0], [-27.2, 17.2, 1.3], [29.2, 31.2, 0], [-38.0, 5.0, 0.3], [23.0, 21.0, -0.2], [-2.0, 10.6, 0], [4.0, 10.6, 0]]) if (free(x, z, 0)) { popup(...K.bench(), { x, z, yaw, scale: 0.9, solid: 0.6 }); mark(x, z, 1.4); }
  for (const [x, z] of [[19.2, 30.4], [-30.0, 37.2]]) if (free(x, z, 0)) { popup(...K.bikeRack(), { x, z, yaw: 0, scale: 0.9, solid: 1.0 }); mark(x, z, 2.2); }
  { const bx = SITE.gate[0] + 12.0, bz = SITE.gate[1] + 4.2; popup(...K.bus(), { x: bx, z: bz, yaw: 0, scale: 1.0, solid: 1.4 }); mark(bx, bz, 3.2);
    const CARS = ['#f4f1ea', '#3c62a8', '#2e2a36', '#d0473a', '#9aa0ae', '#4f8a5a'];
    let ci = 0; for (const p2 of SITE.parking) { const xs = p2.map((q) => q[0]), zs = p2.map((q) => q[1]), z0 = Math.min(...zs), z1 = Math.max(...zs);
      for (let x = Math.min(...xs) + 1.6; x < Math.max(...xs) - 1.2; x += 2.3) { rnd = P2.rng(800 + ci); const zz = z0 + (z1 - z0) * 0.3; if (rnd() < 0.45 || inField(x, zz, 0.3) || keepOut.some(([kx, kz, r]) => Math.hypot(x - kx, zz - kz) < r)) { ci++; continue; }
        popup(...K.car(CARS[ci++ % CARS.length]), { x, z: zz, yaw: Math.PI / 2 + (rnd() - 0.5) * 0.1, scale: 0.6, solid: 0.9 }); mark(x, zz, 1.0); } } }
  for (const i of [0, 1]) { const pts = densify(INNER[i], 9); for (let k = 1; k < pts.length; k++) { const [x0, z0] = pts[k - 1], [x1, z1] = pts[k], tx = x1 - x0, tz = z1 - z0, n = Math.hypot(tx, tz) || 1, x = x1 + tz / n * 2.8, z = z1 - tx / n * 2.8;
    if (!free(x, z, 0) || polyDist(x, z, PLAZA) < 1.0 || (z < FIELD.z0 && z > 7 && x > FIELD.x0 - 4 && x < FIELD.x1 + 2) || T.steep(x, z) > 0.5 || !H.inReach(x, z, 0.1, 2)) continue; popup(...K.lampPost(), { x, z, scale: 0.8, solid: 0.3 }); mark(x, z, 1.1); } }

  // 7e. 까치·고양이
  const LIFE = [];
  for (const [k, x0, z0] of [['magpie', -18.0, 7.0], ['magpie', 18.0, 13.6], ['magpie', 32.0, 1.0], ['cat', -37.6, 9.2], ['cat', 25.6, 26.4], ['magpie', -24.0, 30.0]]) { let x = x0, z = z0; rnd = P2.rng(900 + x0); for (let t = 0; t < 8 && !free(x, z, 0); t++) { x = x0 + (rnd() - 0.5) * 6; z = z0 + (rnd() - 0.5) * 6; }
    const h = popup(...(k === 'cat' ? K.cat(rnd() < 0.5 ? '#d98a3e' : '#f4efe6') : K.magpie()), { x, z, scale: k === 'cat' ? 0.9 : 0.8 }); LIFE.push([h, k === 'cat' ? 'pet' : 'peck']); mark(x, z, 1); }

  // 7f. 나무(한 번 인쇄, 여러 장에 찍기)
  rnd = P2.rng(77);
  const variants = (make, n) => Array.from({ length: n }, () => { const [pts, paint] = make(); return { pts, paint, mat: H.printed(pts, paint, { cross: true }) }; });
  const CHERRY = variants(() => K.cherry(rnd, { h: 5.6 + rnd() * 1.4, w: 4.8 + rnd() * 1.2, color: rnd() < 0.3 ? '#f8d8e0' : C.blossom }), 5);
  const ZELK = variants(() => K.zelkova(rnd, { h: 6 + rnd() * 1.2, w: 5 + rnd() }), 3), PINE = variants(() => K.pine(rnd, { h: 5.5 + rnd(), w: 3.4 + rnd() * 0.6 }), 3);
  const trees = [], TREE = 1.35;
  const tree = (x, z, s = 1, kind = null) => {
    if (!treeOK(x, z, 1.5 * s * TREE)) return;
    const r = rnd(), k = kind || (r < 0.4 ? 'cherry' : r < 0.7 ? 'zelkova' : 'pine'), set = k === 'cherry' ? CHERRY : k === 'zelkova' ? ZELK : PINE, v = set[Math.floor(rnd() * set.length)];
    const S = s * TREE;   // v3: 캠퍼스를 2배로 키운 만큼 나무도 1.35배(실제 나무 12~18 m)
    popup(v.pts, v.paint, { x, z, cross: true, scale: S, sway: 0.35, solid: 0.5, materials: v.mat }); trees.push([x, z]); mark(x, z, 1.6 * S);
  };
  { const pts = densify(BLOSSOM_ROAD, 3.6);
    for (let k = 0; k < pts.length - 1; k++) for (const s of [-1, 1]) { const [x0, z0] = pts[k], [x1, z1] = pts[k + 1], tx = x1 - x0, tz = z1 - z0, n = Math.hypot(tx, tz) || 1, x = x0 - tz / n * s * 3.4, z = z0 + tx / n * s * 3.4;
      if (inFoot(x, z, 2.2) || inPark(x, z) || inCourt(x, z, 0.3) || inField(x, z, 2.0) || polyDist(x, z, MAIN_PAD) < 2.0 || polyDist(x, z, NEW_PAD) < 2.0 || nearStairs(x, z, 2.0) || Math.hypot(x - HERO_AT[0], z - HERO_AT[1]) < 2.2 || Math.hypot(x - gx, z - gz) < 4.2 || trees.some(([a, b]) => Math.hypot(x - a, z - b) < 4.4)) continue;
      tree(x, z, 0.7 + rnd() * 0.12, 'cherry'); }
    for (const [x, z] of [[gx - 1.9, gz - 3.0]]) if (!inFoot(x, z, 0.9) && !inField(x, z, 0.4)) tree(x, z, 0.55, 'cherry');
    for (let x = gx - 44; x < gx + 60; x += 4.2) { const z = gz + 6.5; if ((x > gx - 6.5 && x < gx + 13) || trees.some(([a, b]) => Math.hypot(x - a, z - b) < 3)) continue; tree(x, z, 0.8 + rnd() * 0.15, 'cherry'); } }
  { const poly = SITE.campus;
    for (let i = 0; i < poly.length - 1; i++) { const [ax, az] = poly[i], [bx, bz] = poly[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / 3.6);
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, px = ax + (bx - ax) * t, pz = az + (bz - az) * t; let nx = -(bz - az) / L, nz = (bx - ax) / L;
        if (!inPoly(px + nx, pz + nz, poly)) { nx = -nx; nz = -nz; }
        const x = px + nx * 2.4, z = pz + nz * 2.4;
        if (!free(x, z, 0.5) || inFoot(x, z, 2.0) || T.steep(x, z) > 0.6 || !H.inReach(x, z, 0.15, 3) || trees.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 3.0)) continue;
        tree(x, z, 0.85 + rnd() * 0.2, rnd() < 0.5 ? 'cherry' : null); } } }
  const cellSeed = (gx2, gz2, salt) => (Math.imul(Math.round(gx2 * 10), 73856093) ^ Math.imul(Math.round(gz2 * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const lush = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.13 + 1.3) * Math.sin(z * 0.15 + 4.1) + 0.18 * Math.sin(x * 0.22 + z * 0.17 + 2.2);
  const parks = Object.values(SITE.parks), inParkLand = (x, z) => parks.some((p) => inPoly(x, z, p));
  const fill = (see, st = 3.2) => { for (let gz2 = H.bounds.z0 + 2; gz2 <= H.bounds.z1 - 4; gz2 += st) for (let gx2 = H.bounds.x0 + 4; gx2 <= H.bounds.x1 - 4; gx2 += st) {
    rnd = P2.rng(cellSeed(gx2, gz2, 31)); const x = gx2 + (rnd() - 0.5) * st * 0.8, z = gz2 + (rnd() - 0.5) * st * 0.8;
    if (!see(x, z, 0.12, gy(x, z) + 3)) continue;
    const inside = inCampus(x, z), hill = !inside && natural(x, z) > 8.0, l = lush(x, z) + (inParkLand(x, z) ? 0.3 : 0) + (hill ? 0.45 : 0);
    if (!free(x, z, 0.7) || polyDist(x, z, MAIN_PAD) < 1.5 || polyDist(x, z, NEW_PAD) < 1.5 || nearStairs(x, z, 1.5) || inField(x, z, 2.0)) continue;
    if (!inside && l < 0.45) continue;
    if ((l > 0.55 || inParkLand(x, z)) && !inFoot(x, z, 2.0) && trees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > (inside ? 5.5 : hill ? 4.6 : 4.4))) { tree(x, z, 0.8 + rnd() * 0.3, hill ? (rnd() < 0.55 ? 'pine' : 'zelkova') : null); continue; }
    if (!inside && rnd() < 0.6) continue;
    if (T.steep(x, z) > 0.6) continue;
    popup(...K.bush(rnd, { w: 2.4 + rnd(), kind: rnd() < 0.5 ? 'forsythia' : 'azalea' }), { x, z, scale: 0.85 + rnd() * 0.2, sway: 0.2, solid: 0.5 }); mark(x, z, 1.3);
  } };
  fill(H.inFrame, 3.8);
  rnd = P2.rng(303);
  for (const [sx, dz, s] of [[-1.0, 4.5, 1.5], [0.75, 6, 1.45], [1.08, 4.5, 1.6]]) { const p = H.groundAt(sx, -1); if (!p) continue; tree(p.x, p.z + dz, s, 'cherry'); }
  RES = 0.7; fill((x, z, m, y) => H.inReach(x, z, 0.02, y) && !H.inFrame(x, z, m, y), 4.6); RES = 1;

  // 8. 살아 있는 학교
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 23, wind: [0.8, 0.35], groundAt: gy });
  // [성능] 걷는 곳에서 먼 조각(동네·뒷산, 렌즈가 흐리게 보는 곳)은 그림자를 드리우지 않는다: 그림자 패스 그리기 호출이 절반 이하로.
  //        종이 인쇄의 접힘선 그늘(contact)은 그대로 남아 땅에 붙어 보인다.
  { const A = H.walkArea, M = 14;
    // 먼 카드는 앞면만 그린다: 두께 띠(옆면)와 크라프트 뒷면은 흐린 먼 곳에서 1~2 px라 안 보이는데 그리기 호출은 카드마다 3번 → 1번.
    //   (양면 인쇄된 십자 나무의 뒷면은 그대로: 옆에서 보면 보이는 면이다)
    const trim = (o) => { const g = o.geometry, M2 = o.material; if (!Array.isArray(M2) || !g.groups.length) return;
      const mirror = M2[2] && M2[0] && M2[2].map && M2[0].map && M2[2].map.image === M2[0].map.image;
      g.groups = g.groups.filter((q) => q.materialIndex === 0 || (q.materialIndex === 2 && mirror)); };
    for (const h of H.hinges) { const { x, z } = h.group.position; if (x > A.x0 - M && x < A.x1 + M && z > A.z0 - M && z < A.z1 + M) continue; h.group.traverse((o) => { if (o.isMesh) { o.castShadow = false; trim(o); } }); h.far = true; } }
  life.fallers({ count: 320, cut: 'petal', colors: ['#f8d0da', '#f6c0ce', '#fff0f3', '#f2b0c2'], size: [0.07, 0.11], fall: [0.25, 0.45], sway: 0.8, tumble: 1.6, land: 6 });
  life.flock({ size: 6, height: 9.0, colors: ['#3a3440', '#f2efe8'] });
  for (const [h, behaviour] of LIFE) life.critter(h.group, { behaviour, hero: H.hero.group.position, walk: H.walk, roam: 1.2 });
  STU.forEach(([x, z, h], i) => { if (i % 3 === 0) life.critter(h.group, { behaviour: 'pet', hero: H.hero.group.position, walk: H.walk, roam: 0.8, speed: 0.5 }); else H.walk.solid(x, z, 0.12); });   // 서 있는 학생은 통과하지 않는다(1인칭에서 얼굴에 붙지 않게)
  life.setNight(0);
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
  void hero;
}

H.start();

const picker = document.getElementById('mood-picker');
if (picker && !flags.TEST && !new URLSearchParams(location.search).has('capture')) {
  const player = window.__papercraft, buttons = [...picker.querySelectorAll('button')];
  const updateMoodUI = () => {
    picker.hidden = player.location === 'lobby';
    document.body.dataset.mood = picker.hidden ? '' : player.mood;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.mood === player.mood));
  };
  for (const button of buttons) button.addEventListener('click', () => {
    const name = button.dataset.mood;
    if (!player.setMood(name)) return;
    const url = new URL(location.href);
    if (name === 'spring') url.searchParams.delete('mood'); else url.searchParams.set('mood', name);
    history.replaceState(history.state, '', url);
    updateMoodUI();
  });
  player.onFirstPerson(updateMoodUI);
  updateMoodUI();
}
