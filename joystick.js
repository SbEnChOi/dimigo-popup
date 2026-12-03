// 휴대폰용 작은 조이스틱: 터치 화면에서만 왼쪽 아래에 나타나 주인공을 걷게 한다.
// 방향은 화면 기준(위로 밀면 화면 위쪽으로), 키보드와 같은 가속·회전·막힘 규칙을 쓰도록 __papercraft.steer(x, z)로 보낸다.
// 손가락을 떼면 멈춘다. 데스크톱(마우스)에서는 보이지 않는다.
const Q = new URLSearchParams(location.search);
const touchy = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
if (touchy && !Q.has('still') && !Q.has('test') && !Q.has('capture')) {
  const R = 46, KNOB = 20, DEAD = 0.18;   // 바깥 원 반지름, 손잡이 반지름(px), 가운데 쉬는 범위
  const css = document.createElement('style');
  css.textContent = `
    .joy { position: fixed; left: calc(18px + env(safe-area-inset-left)); bottom: calc(22px + env(safe-area-inset-bottom));
      width: ${R * 2}px; height: ${R * 2}px; border-radius: 50%; z-index: 10; touch-action: none; user-select: none; -webkit-user-select: none;
      background: rgba(250, 244, 230, 0.3); border: 2px solid rgba(44, 42, 51, 0.25); box-shadow: 0 2px 8px rgba(60, 40, 60, 0.18);
      -webkit-tap-highlight-color: transparent; }
    .joy .knob { position: absolute; left: 50%; top: 50%; width: ${KNOB * 2}px; height: ${KNOB * 2}px; margin: -${KNOB}px 0 0 -${KNOB}px;
      border-radius: 50%; background: #f6c9d4; border: 2px solid rgba(44, 42, 51, 0.55); box-shadow: 0 2px 4px rgba(60, 40, 60, 0.3);
      transition: transform .12s ease-out; pointer-events: none; }
    .joy.on .knob { transition: none; background: #f2b0c2; }
    .joy.on { background: rgba(250, 244, 230, 0.6); }
    .hint.touch { z-index: 10; white-space: normal; left: calc(${R * 2 + 30}px + env(safe-area-inset-left)); right: 12px; transform: none;
      bottom: calc(30px + env(safe-area-inset-bottom)); font-size: 12px; line-height: 1.45; text-align: left; word-break: keep-all; }`;
  document.head.appendChild(css);
  const base = document.createElement('div'), knob = document.createElement('div');
  base.className = 'joy'; base.setAttribute('aria-label', '조이스틱: 밀어서 걷기'); knob.className = 'knob';
  base.appendChild(knob); document.body.appendChild(base);

  let id = null;
  const steer = (x, z) => window.__papercraft?.steer?.(x, z);
  const move = (e) => {
    const b = base.getBoundingClientRect(), dx = e.clientX - (b.left + R), dy = e.clientY - (b.top + R), d = Math.hypot(dx, dy), k = Math.min(1, R / Math.max(d, 1e-6));
    knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
    if (d < R * DEAD) { steer(null); return; }
    // 화면 방향 → 땅 방향: 카메라가 돌아간 만큼(view.yaw) 돌린다. 위로 밀면 화면 위쪽(카메라가 보는 쪽)으로 걷는다
    const yaw = (window.__papercraft?.view?.yaw ?? 0) * Math.PI / 180, c = Math.cos(yaw), s = Math.sin(yaw);
    steer(dx * c + dy * s, -dx * s + dy * c);
  };
  const end = (e) => { if (e.pointerId !== id) return; id = null; base.classList.remove('on'); knob.style.transform = ''; steer(null); };
  base.addEventListener('pointerdown', (e) => { if (id !== null) return; id = e.pointerId; base.setPointerCapture(id); base.classList.add('on'); move(e); e.preventDefault(); e.stopPropagation(); });
  base.addEventListener('pointermove', (e) => { if (e.pointerId === id) { move(e); e.preventDefault(); } });
  base.addEventListener('pointerup', end); base.addEventListener('pointercancel', end); base.addEventListener('lostpointercapture', end);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { id = null; base.classList.remove('on'); knob.style.transform = ''; steer(null); } });

  const hint = document.getElementById('hint');
  if (hint) { hint.classList.add('touch'); hint.textContent = '조이스틱을 밀어 걷기 · 화면을 탭하면 책장이 접혔다 펴져요 · 끌어서 둘러보기'; }
}
