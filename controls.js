// 화면 조작: 1인칭 보기 버튼(모든 기기) + 휴대폰용 작은 조이스틱(터치 화면에서만).
// 조이스틱은 __papercraft.steer(x, z)로 키보드와 같은 가속·회전·막힘 규칙을 쓰고, 방향은 화면 기준(1인칭이면 보는 쪽 기준).
const Q = new URLSearchParams(location.search);
const PLAY = !Q.has('still') && !Q.has('test') && !Q.has('capture');
const touchy = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
const R = 46, KNOB = 20, DEAD = 0.18;   // 조이스틱 바깥 원 반지름, 손잡이 반지름(px), 가운데 쉬는 범위
const P = () => window.__papercraft;

if (PLAY) {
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
      bottom: calc(30px + env(safe-area-inset-bottom)); font-size: 12px; line-height: 1.45; text-align: left; word-break: keep-all; }
    .fpbtn { position: fixed; right: calc(14px + env(safe-area-inset-right)); top: calc(14px + env(safe-area-inset-top)); z-index: 10;
      font: 600 13px/1 "Noto Sans KR", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif; color: #2c2a33; letter-spacing: .02em;
      padding: 9px 12px 9px 10px; border-radius: 18px; border: 2px solid rgba(44, 42, 51, 0.45); background: rgba(250, 244, 230, 0.82);
      box-shadow: 0 2px 6px rgba(60, 40, 60, 0.22); cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none;
      -webkit-tap-highlight-color: transparent; display: flex; align-items: center; gap: 6px; }
    .fpbtn:hover { background: rgba(255, 250, 240, 0.95); }
    .fpbtn.on { background: #f6c9d4; }
    .fpbtn kbd { font: 600 11px/1 ui-monospace, Menlo, monospace; padding: 2px 5px; border-radius: 4px; border: 1px solid rgba(44, 42, 51, 0.35); background: rgba(255,255,255,.6); }
    .cross { position: fixed; left: 50%; top: 50%; width: 10px; height: 10px; margin: -5px 0 0 -5px; border-radius: 50%; z-index: 9;
      border: 2px solid rgba(250, 244, 230, 0.85); box-shadow: 0 0 0 1px rgba(44, 42, 51, 0.35); pointer-events: none; display: none; }
    .cross.on { display: block; }`;
  document.head.appendChild(css);

  // ---- 1인칭 버튼 (V 키와 같다) ---------------------------------------------------------------------------------
  const btn = document.createElement('button'), cross = document.createElement('div');
  btn.className = 'fpbtn'; btn.type = 'button'; cross.className = 'cross';
  document.body.append(btn, cross);
  const hint = document.getElementById('hint');
  const HINT = {
    third: touchy ? '조이스틱을 밀어 걷기 · 화면을 탭하면 책장이 접혔다 펴져요 · 끌어서 둘러보기' : '방향키 · WASD로 걷기 · 클릭하면 책장이 접혔다 펴져요 · 드래그로 둘러보기 · V: 1인칭',
    first: touchy ? '조이스틱을 밀어 걷기 · 화면을 끌어서 고개 돌리기' : 'WASD로 걷기 · ← → 또는 드래그로 고개 돌리기 · V: 위에서 보기',
  };
  const show = (on) => {
    if (P()?.location === 'lobby') {
      btn.innerHTML = `캠퍼스로 나가기${touchy ? '' : ' <kbd>Esc</kbd>'}`;
      btn.classList.add('on'); btn.removeAttribute('aria-pressed'); btn.title = '캠퍼스로 나가기';
      cross.classList.add('on');
      if (hint) hint.textContent = touchy ? '본관 로비 · 조이스틱으로 걷기 · 화면을 끌어서 둘러보기' : '본관 로비 · WASD로 걷기 · 드래그로 둘러보기';
      return;
    }
    btn.innerHTML = on ? `위에서 보기${touchy ? '' : ' <kbd>V</kbd>'}` : `1인칭 보기${touchy ? '' : ' <kbd>V</kbd>'}`;
    btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? '위에서 내려다보는 팝업북 보기로 (V)' : '주인공 눈높이 1인칭으로 보기 (V)';
    cross.classList.toggle('on', on);
    if (hint) hint.textContent = on ? HINT.first : HINT.third;
  };
  btn.addEventListener('pointerdown', (e) => e.stopPropagation());   // 버튼을 누를 때 책장이 접히거나 화면이 돌지 않게
  btn.addEventListener('pointerup', (e) => e.stopPropagation());
  btn.addEventListener('click', (e) => { e.preventDefault(); const p = P(); if (p?.location === 'lobby') p.leaveLobby(); else p?.firstPerson(); btn.blur(); });
  const hook = () => { const p = P(); if (!p?.onFirstPerson) return setTimeout(hook, 200); p.onFirstPerson(show); show(p.fp); };
  hook();

  // ---- 휴대폰 조이스틱 -------------------------------------------------------------------------------------------
  if (touchy) {
    const base = document.createElement('div'), knob = document.createElement('div');
    base.className = 'joy'; base.setAttribute('aria-label', '조이스틱: 밀어서 걷기'); knob.className = 'knob';
    base.appendChild(knob); document.body.appendChild(base);
    if (hint) hint.classList.add('touch');
    let id = null, last = null;
    const steer = (x, z) => P()?.steer?.(x, z);
    const move = (e) => {
      last = e;
      const b = base.getBoundingClientRect(), dx = e.clientX - (b.left + R), dy = e.clientY - (b.top + R), d = Math.hypot(dx, dy), k = Math.min(1, R / Math.max(d, 1e-6));
      knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
      if (d < R * DEAD) { steer(null); return; }
      // 화면 방향 → 땅 방향: 위에서 볼 때는 카메라가 돌아간 만큼, 1인칭이면 보는 쪽만큼 돌린다(위로 밀면 앞으로)
      const yaw = (P()?.inputYaw?.() ?? P()?.view?.yaw ?? 0) * Math.PI / 180, c = Math.cos(yaw), s = Math.sin(yaw);
      steer(dx * c + dy * s, -dx * s + dy * c);
    };
    const end = (e) => { if (e && e.pointerId !== id) return; id = null; last = null; base.classList.remove('on'); knob.style.transform = ''; steer(null); };
    base.addEventListener('pointerdown', (e) => { if (id !== null) return; id = e.pointerId; base.setPointerCapture(id); base.classList.add('on'); move(e); e.preventDefault(); e.stopPropagation(); });
    base.addEventListener('pointermove', (e) => { if (e.pointerId === id) { move(e); e.preventDefault(); e.stopPropagation(); } });
    base.addEventListener('pointerup', end); base.addEventListener('pointercancel', end); base.addEventListener('lostpointercapture', end);
    const release = () => { const held = id; end(); if (held !== null && base.hasPointerCapture(held)) base.releasePointerCapture(held); };
    addEventListener('papercraft:spacechange', release);
    addEventListener('blur', release);
    document.addEventListener('visibilitychange', () => { if (document.hidden) release(); });
    // 1인칭에서 다른 손가락으로 고개를 돌리는 동안, 밀고 있던 방향을 새 시선 기준으로 다시 계산
    setInterval(() => { if (id !== null && last && P()?.fp) move(last); }, 100);
  }
}
