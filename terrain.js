// 지형: 실제 고도(SRTM 30 m, elev.js)를 부드럽게 이어 붙인 높이 + 길 단면은 평평하게 + 건물 터(pad)는 평평하게.
// 장면 단위: 수평 1 = 5 m, 수직은 건물 층 높이와 같은 비율(1 m = V 단위)로 맞춰 "뒤로 갈수록 산처럼 높아지는" 캠퍼스.
import { ELEV } from './elev.js';
// v3: 수평 1 unit = 2.5 m(네이버 지도 기준으로 캠퍼스를 2배로). 수직은 1 m = 0.6 unit(약 1.5배 강조: 산비탈이 읽히게)
export const U = 2;                // elev.js 격자는 옛 단위(1 unit = 5 m)로 만들어져 있다: 좌표를 U로 나눠 찾는다
export const V = 0.6, E0 = 22;     // 해발 22 m(교문 앞 큰길) = 높이 0
export const lift = (m) => (m - E0) * V;

const cr = (p0, p1, p2, p3, t) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
/** 해발 고도(m): 6 단위(30 m) 격자를 Catmull-Rom으로 부드럽게. */
export function elevAt(x, z) {
  const { x0, z0, step, nx, nz, e } = ELEV;
  const fx = (x / U - x0) / step, fz = (z / U - z0) / step;
  const i = Math.max(0, Math.min(nx - 2, Math.floor(fx))), j = Math.max(0, Math.min(nz - 2, Math.floor(fz)));
  const u = Math.max(0, Math.min(1, fx - i)), v = Math.max(0, Math.min(1, fz - j));
  const g = (a, b) => e[Math.max(0, Math.min(nz - 1, b)) * nx + Math.max(0, Math.min(nx - 1, a))];
  const row = (b) => cr(g(i - 1, b), g(i, b), g(i + 1, b), g(i + 2, b), u);
  return cr(row(j - 1), row(j), row(j + 1), row(j + 2), v);
}
/** 자연 지형 높이(장면 단위). */
// 뒷산 강조: 실제 고도 위에, 본관 뒤(카메라에서 멀어지는 쪽)로 갈수록 점점 더 높아지는 산자락을 더한다.
// 사용자 요청 "뒤로 갈수록 점점 높아져야 해(산이라고 생각)". 카메라 방향(yaw 28도) 깊이 d가 10을 넘는 곳부터 제곱으로 오른다.
const BACK = [Math.sin(28 * Math.PI / 180), Math.cos(28 * Math.PI / 180)];
export const backRise = (x, z) => { const d = -(x * BACK[0] + z * BACK[1]) - 16; return d > 0 ? Math.min(31, 0.0057 * d * d) : 0; };
export const natural = (x, z) => Math.max(0.03, (elevAt(x, z) - E0) * V + backRise(x, z));

export const inPoly = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
const segNear = (x, z, pts) => { let best = { d: Infinity, x: 0, z: 0 }; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], vx = pts[i + 1][0] - ax, vz = pts[i + 1][1] - az, L2 = vx * vx + vz * vz || 1e-9, t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L2)), px = ax + vx * t, pz = az + vz * t, d = Math.hypot(x - px, z - pz); if (d < best.d) best = { d, x: px, z: pz }; } return best; };
/** 다각형 밖까지의 거리(안쪽은 음수: 가장 가까운 변까지의 거리에 -). */
export const polyDist = (x, z, P) => { const n = segNear(x, z, [...P, P[0]]); return inPoly(x, z, P) ? -n.d : n.d; };
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/**
 * 높이 격자를 한 번 계산해 둔다. roads: [{ pts, half }] 단면을 평평하게(가운데 선의 자연 높이), pads: [{ poly, y, margin,
 * fall }] 다각형 + margin 안은 y로 평평, 그 밖 fall 거리 동안 자연 지형으로 이어짐(둑·깎은 비탈). margin이 음수면 안쪽으로
 * 들어온 곳부터만 평평(벽 안쪽에 경사를 숨길 때). 반환: at(x, z).
 */
/** 층 땅: 판 위는 평평, 판 가장자리(높이의 마지막 18 %)에서 다음 판으로 가파르게 올라간다. 등고선이 매끈한 높이를 따라가 격자 톱니가 없다. */
export const terrace = (y, step, w = 0.18) => { const q = y / step, f = Math.floor(q), t = q - f, u = Math.min(1, Math.max(0, (t - (1 - w)) / w)); return (f + u * u * (3 - 2 * u)) * step; };
export function buildTerrain({ bounds, res = 0.5, roads = [], pads = [], step = 0, stepW = () => 1 }) {
  // step > 0: 길·터 밖의 땅을 step 높이의 층(겹쳐 쌓은 종이 판, 건축 모형의 등고선 판)으로 만든다
  const nx = Math.round((bounds.x1 - bounds.x0) / res) + 1, nz = Math.round((bounds.z1 - bounds.z0) / res) + 1;
  const Y = new Float32Array(nx * nz), S = new Float32Array(nx * nz), Wk = new Float32Array(nx * nz);   // Y = 최종, S = 매끈한 높이, Wk = 길·터 가중(0 = 층 땅)
  const RB = roads.map((r) => { const xs = r.pts.map((p) => p[0]), zs = r.pts.map((p) => p[1]), m = r.half + 2; return { ...r, bx0: Math.min(...xs) - m, bx1: Math.max(...xs) + m, bz0: Math.min(...zs) - m, bz1: Math.max(...zs) + m }; });
  const PB = pads.map((p) => { const xs = p.poly.map((q) => q[0]), zs = p.poly.map((q) => q[1]), m = Math.max(0, p.margin || 0) + (p.fall || 0) + 0.5; return { ...p, bx0: Math.min(...xs) - m, bx1: Math.max(...xs) + m, bz0: Math.min(...zs) - m, bz1: Math.max(...zs) + m }; });
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = bounds.x0 + i * res, z = bounds.z0 + j * res;
    const y0 = natural(x, z); let best = null, wR = 0, wP = 0, yR = y0, yP = null;
    for (const r of RB) { if (x < r.bx0 || x > r.bx1 || z < r.bz0 || z > r.bz1) continue; const n = segNear(x, z, r.pts), e = n.d - r.half; if (!best || e < best.e) best = { e, x: n.x, z: n.z }; }
    if (best && best.e < 1.0) { wR = 1 - sm(0.0, 1.0, best.e); yR = natural(best.x, best.z); }
    for (const p of PB) {
      if (x < p.bx0 || x > p.bx1 || z < p.bz0 || z > p.bz1) continue;
      const d = polyDist(x, z, p.poly) - (p.margin || 0), py = typeof p.y === 'function' ? p.y(x, z) : p.y;
      if (d <= 0) { wP = 1; yP = py; } else if (p.fall && d < p.fall) { const w = 1 - sm(0, p.fall, d); if (w > wP) { wP = w; yP = py; } }
    }
    const ys = y0 + (yR - y0) * wR;                                   // 길까지 반영한 매끈한 땅
    const sw = step > 0 ? stepW(x, z) : 0, yq = sw > 0 ? ys + (terrace(ys, step) - ys) * sw : ys;   // 층 땅(매끈한 등고선을 따라 오린 판), stepW = 0인 곳은 매끈
    let y = yq + (ys - yq) * wR;                                       // 길 위는 매끈한 경사로
    if (yP != null) y += (yP - y) * wP;                               // 터는 평평
    const k = j * nx + i; S[k] = yP != null ? ys + (yP - ys) * wP : ys; Wk[k] = Math.max(wR, wP); Y[k] = Math.max(0.03, y);
  }
  const sample = (A) => (x, z) => {
    const fx = Math.max(0, Math.min(nx - 1.001, (x - bounds.x0) / res)), fz = Math.max(0, Math.min(nz - 1.001, (z - bounds.z0) / res));
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * nx + i;
    return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + nx] * (1 - u) + A[k + nx + 1] * u) * v;
  };
  const at = sample(Y), smooth = sample(S), built = sample(Wk);
  /** 기울기(높이차/거리): 1 = 45도. 걷기 막는 데 쓴다. */
  const steep = (x, z, h = 0.3) => Math.hypot(smooth(x + h, z) - smooth(x - h, z), smooth(x, z + h) - smooth(x, z - h)) / (2 * h);
  return { at, smooth, built, steep, step, Y, nx, nz, res, bounds };
}

/** 인쇄된 땅 판(harness의 평평한 sheet)을 지형 모양으로 휜다: 같은 인쇄, 세분한 평면. */
export function drapeSheet(THREE, sheet, T, seg = 0.6, { fine = null, coarse = 1.2 } = {}) {
  // [성능] 걷는 곳(fine 상자) 안은 seg 간격, 밖(멀리 보이는 산·동네)은 coarse 간격. 가로·세로 좌표를 따로 정한 격자라
  // 간격이 바뀌는 곳에도 틈이 생기지 않는다. 전부 0.6이면 삼각형 약 100만 개 → 약 16만 개.
  const b = T.bounds, gw = b.x1 - b.x0, gd = b.z1 - b.z0, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
  const axis = (a0, a1, f0, f1) => { const out = [a0]; let v = a0; while (v < a1 - 1e-6) { const st = (v >= f0 - 1e-6 && v < f1) ? seg : coarse; v = Math.min(a1, v + st); if (v > f0 && out[out.length - 1] < f0 - 1e-6) v = Math.min(v, f0); out.push(v); } return out; };
  const F = fine || b, xs = axis(b.x0, b.x1, F.x0, F.x1), zs = axis(b.z0, b.z1, F.z0, F.z1), nx = xs.length, nz = zs.length;
  const PO = new Float32Array(nx * nz * 3), UV = new Float32Array(nx * nz * 2);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {   // PlaneGeometry와 같은 짜임: 로컬 x = 세계 x, 로컬 y = -세계 z, 로컬 z = 높이
    const k = j * nx + i, x = xs[i], z = zs[j];
    PO[k * 3] = x - cx; PO[k * 3 + 1] = cz - z; PO[k * 3 + 2] = T.at(x, z); UV[k * 2] = (x - b.x0) / gw; UV[k * 2 + 1] = (b.z1 - z) / gd;
  }
  const IX = new Uint32Array((nx - 1) * (nz - 1) * 6); let q = 0;
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b2 = a + nx, c = b2 + 1, d = a + 1; IX[q++] = a; IX[q++] = b2; IX[q++] = d; IX[q++] = b2; IX[q++] = c; IX[q++] = d; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(PO, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(UV, 2)); geo.setIndex(new THREE.BufferAttribute(IX, 1));
  geo.computeVertexNormals(); geo.computeBoundingSphere();
  sheet.geometry.dispose(); sheet.geometry = geo; sheet.position.y = 0;
  const sx = Math.round(gw / Math.max(seg, coarse)), sz = Math.round(gd / Math.max(seg, coarse));
  // 둘레 치마: 판 가장자리에서 바닥(0)까지 내려오는 띠(가장자리가 화면에 걸려도 허공이 안 보이게)
  const ring = [], N = 4 * Math.max(sx, sz);
  const per = 2 * (gw + gd), pt = (s) => { s = ((s % per) + per) % per; if (s < gw) return [b.x0 + s, b.z1]; s -= gw; if (s < gd) return [b.x1, b.z1 - s]; s -= gd; if (s < gw) return [b.x1 - s, b.z0]; s -= gw; return [b.x0, b.z0 + s]; };
  for (let k = 0; k <= N; k++) { const [x, z] = pt(per * k / N); ring.push([x, z, T.at(x, z)]); }
  const P = new Float32Array(ring.length * 6);
  ring.forEach(([x, z, y], k) => { P.set([x, y, z, x, -0.05, z], k * 6); });
  const idx = []; for (let k = 0; k < ring.length - 1; k++) { const a = k * 2, b2 = a + 1, c = a + 2, d = a + 3; idx.push(a, b2, c, c, b2, d); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(P, 3)); sg.setIndex(idx); sg.computeVertexNormals();
  const skirt = new THREE.Mesh(sg, new THREE.MeshLambertMaterial({ color: '#9aa87a', side: THREE.DoubleSide })); skirt.name = 'terrain skirt';
  sheet.parent.add(skirt);
  return sheet;
}
