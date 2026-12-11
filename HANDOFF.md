# HANDOFF — 디미고 팝업북

## 개발 브랜치: 독립 본관 로비
- `scene.js`는 캠퍼스 현관의 불빛과 입장 판정만 담당한다. 열려 있는 현관을 안으로 가로지르면 `harness.js`가 실내로 바꾸며, 나올 때 문밖 위치와 이전 시점 모드를 복원한다.
- `interior.js`는 별도 Three.js 씬과 WalkField를 가진다. `lobby-space.mjs`의 폭·깊이·높이는 전·후면 사진의 상대 비율을 반영한 추정값이다. 현관(+Z)에서 보면 왼쪽 지도·오른쪽 셔틀, 계단 쪽(-Z)에서 돌아보면 유리 현관 양쪽에 독수리·지도 안내판이 보인다. 계단과 2층 난간은 시각 요소이고 현재 자유 이동 범위는 1층이다.
- 실내에서는 캠퍼스 애니메이션과 초점 흐림 등 후처리를 실행하지 않는다. 실내 픽셀 비율은 출력 크기 지정(`?size`)이나 GPU 제한이 없는 한 기기 DPR을 따르며, 실외의 자동 해상도 정책은 유지한다.
- 테스트: `node --test`. 로비 진입·복귀는 현관 중심선에서 WASD/조이스틱으로 확인하고, 사진 대조와 실기기 프레임 측정을 따로 한다.

아래 내용은 독립 로비 작업 전 `main`의 기록이다. 특히 아래 7절(원통 내부를 캠퍼스에 붙이는 방식)은 위 설명으로 대체한다.

> **이 문서는 디미고 팝업북 하나만 다룬다.** 다른 프로젝트(신안모란 단지 등)는 포함하지 않는다.

| | |
|---|---|
| 프로젝트 | **디미고 팝업북 · 봄 아침 등굣길** |
| 대상 | 한국디지털미디어고등학교(안산 와동) 캠퍼스 |
| 공개 주소 | https://sbenchoi.github.io/dimigo-popup/ |
| 저장소 | https://github.com/SbEnChOi/dimigo-popup (`main` = 배포) |
| 스택 | three.js r187(CDN) + papercraft 스킬 v0.6.0 방식, 빌드 도구 없음 |
| 마지막 커밋 | `032cfec` 본관 로비 1차 구현: interior.js를 세계에 연결 (검증 진행 중) |
| 갱신 | 2026-12-07 |

---

## 1. 무엇을 만들었나

벚꽃 핀 봄 아침, 교복 입은 학생이 교문에서 본관까지 오르막을 걸어 등교하는 3D 팝업북.

- **실제 지형**: SRTM 30 m 고도(`elev.js`)로 교문(해발 ~22~23 m)에서 본관(~38 m)까지 오르막, 뒤로 갈수록 산.
- **실제 배치**: OSM + 네이버 지도 대조(`site.js`). 교문·본관·신관·학봉관·우정학사·스마트팜·운동장·주변 동네.
- **본관**: 정면에서 45° 돌아간 ㄱ자, 청록 유리 두 날개 + 꺾인 자리 흰 원통 코어(로고), 앞에 화강암 계단.
- **체육관**: 운동장 아래 반지하. 운동장은 옆 길과 같은 높이, 낮은 쪽(남·서)만 석재 벽·아케이드·둥근 발코니·벽돌 문이 드러남.
- **본관 로비**(`interior.js`): 원통 코어 안 2층 로비 — 둥근 천창, 가운데 "Vision · Passion · Service" 조형물, 파란 세계지도 벽화, 우주왕복선 벽화, 흰 계단, 붉은 걸레받이.
- 벚꽃길·학생들·통학버스·꽃잎·새 떼·까치·고양이, 해질녘 `?mood=dusk`.
- **1인칭 보기**(V 키 / 우측 버튼)와 **휴대폰 조이스틱**(터치 기기에서만).

### 축척 (중요)
| 상수 | 값 | 의미 |
|---|---|---|
| `terrain.js` `U` | 2 | elev 격자는 옛 단위(1 unit = 5 m) → 좌표를 2로 나눠 조회 |
| 현재 수평 | **1 unit = 2.5 m** | 네이버 지도 대조 후 2배 확대 |
| `terrain.js` `V` | 0.6 | 수직 1 m = 0.6 unit (약 1.5배 강조: 비탈이 읽히게) |
| `terrain.js` `E0` | 22 | 해발 22 m = 높이 0 |

건물 층 높이: `pieces.js` `FLOOR = 0.95`, `BASE = 0.35`, `TOPB = 0.8` → 총높이 `wallHOf(floors)`.
운동장 발자국 `scene.js` `FIELD`, 본관 터 `MAIN_PAD`/`MAIN_Y`.

---

## 2. 현재 상태

### 배포된 것
로비까지 연결된 상태로 공개 주소에 올라가 있고, 로딩·빌드 정상(페이지 에러 0).

### 실측 (2026-12-07, 공개 주소를 헤드리스로 열어 측정)
| 항목 | 값 |
|---|---|
| 빌드(인쇄) 시간 | **7.6 s** (조각 722개) |
| 메시 수 | 1,900 |
| 삼각형 | **523,094** |
| 재질 | **3,525** |
| 텍스처 | 1,619 |
| 렌즈 | taps 24 · ao 0 · sharpen 0 · 배율 1 |
| 페이지 에러 | 0 |

> 측정 서버는 GPU가 없어 프레임 시간은 절대값으로 쓸 수 없다. 상대 비교·추세용으로만.

### 검증된 것
- 페이지 로딩·빌드 정상, 콘솔 에러 없음.
- 1인칭·조이스틱·책 접기 동작은 이전 커밋들에서 확인된 상태.
- 지형·건물·운동장 축척은 네이버 지도 대조로 조정 완료(커밋 `ce1730c`).

### 확인 필요 (다음 작업)
1. **로비 육안 검증** — 마지막 커밋 메시지가 "검증 진행 중". 원통 안 조형물·벽화·계단이 사진과 맞는지, 1인칭으로 들어가 천창이 보이는지.
2. **로비 진입 동선** — 현관 문 구멍으로 걸어 들어가는지, 벽·계단에 끼지 않는지.
3. **로비 성능** — 지연 인쇄(프레임당 7 ms)·표시 거리 컬링이 실제로 끊김 없이 동작하는지.
4. **재질 3,525개** — 그리기 호출이 많다. 인쇄 공유(`H.printed` → `materials`)를 더 넓히면 빌드·메모리·호출 모두 줄어든다.

---

## 3. 파일 지도

| 파일 | 줄 | 역할 | 수정 |
|---|---|---|---|
| `index.html` | 25 | 페이지, importmap, 안내, `scene.js` + `controls.js` 로드 | 가능 |
| `scene.js` | 474 | **이 세계 전체**: 빛/mood · 기하 도우미 · 지형 연결 · 건물 · 주인공 · `?test` · `buildWorld()` · 생명 | **주 작업장** |
| `pieces.js` | 578 | 조각 디자인(윤곽+인쇄), 팔레트 `C`, 건물 인쇄 함수 | 자주 |
| `interior.js` | 262 | 본관 로비(원통 안) — 경첩 아님, 조건부 표시 | 로비 작업 시 |
| `terrain.js` | 102 | 고도 → 높이, 길·건물 터 평탄화, 뒷산 강조 | 지형 조정 시 |
| `elev.js` | 2 | SRTM 고도 격자 데이터(생성물) | **손편집 금지** |
| `site.js` | 3 | OSM 캠퍼스 배치(생성물) | **손편집 금지** |
| `hero-doll.js` | 67 | 주인공 종이 인형(교복·넥타이·가방) | 주인공 수정 시 |
| `controls.js` | 83 | 1인칭 버튼 + 휴대폰 조이스틱(화면 기준) | UI 수정 시 |
| `harness.js` | 915 | 스킬 받침 — **아래 5곳만 고쳤다** | 그 외 금지 |
| `lib/*.js` ×5 | — | 스킬 종이 키트 | **금지** |

### `harness.js`에서 고친 곳
1. 위에서 보기 해상도: `overview-quality.mjs` — 최대 DPR 1.5, 약 240만 픽셀 한도, 프레임 속도에 따라 단계적으로 낮추고 복구. 1인칭과 실내 해상도는 별도 정책.
2. 첫 드래그 튐 방지: `pointerup`에서 `drag.moved < 6 && !FP.on` 일 때만 접기
3. 1인칭 카메라 `setFP(on)` + `V` 키 + `H.firstPerson()` API
4. 방향키를 **화면 기준**으로 해석(1인칭이면 보는 쪽 기준)
5. 꽃잎이 비탈에 내려앉도록 `groundAt` 전달(`createLife({ groundAt })`)

### `scene.js` 절 구성
1. 빛/카메라 — `moods.spring`, `createHarness({ view, walkArea, camBox, lens })`
2. 기하 도우미 — `segD`, `inPoly`, `densify`, `along`, `mark/free`
3. 지형 — `elevAt` → 높이, 길·터 평탄, 성토벽(`retaining`)
4. 건물 — `mainHall()`(본관) `newHall()` `gymField()` `hakbong()` `boxBuilding()` …
5. 주인공 — `placeHero()` (hero-doll.js)
6. `?test` 재료 시험 카드
7. `buildWorld()` — 7a 건물 · 7b 교문/게양대 · 7c 주인공+등교생 · 7d 소품 · 7e 동물 · 7f 나무(한 번 인쇄, 여러 장)
8. 살아 있는 학교 — 꽃잎 320, 새 떼, 동물, **먼 카드 그림자/뒷면 정리(성능)**

### 자주 만질 값
- `HERO_AT = [-22.0, 38.9]` — 학생 시작점(교문 쪽). 회전 `Math.PI * 0.85`.
- `view: { pitch: 32, dist: 165, yaw: 45, target, fpStartYaw: 12 }` — 팝업북 구도와 1인칭 첫 방향.
- `BLOSSOM_ROAD = SITE.inner[0]` — 벚꽃길(등교 경로).
- `C` 팔레트(`pieces.js` 10행~).

---

## 4. 로컬에서 열기

```bash
git clone https://github.com/SbEnChOi/dimigo-popup.git
cd dimigo-popup
python3 -m http.server 8000      # 또는 npx serve .
# 브라우저 → http://localhost:8000/
```

- **인터넷 필요** — three.js를 CDN에서 받는다.
- **처음 7~8초 빈 화면은 정상** — 카드 인쇄가 끝나야 나타난다(로비는 더 나중에, 조건 충족 시).
- 조작
  - 방향키/WASD: 화면 기준 걷기 · 클릭: 책 접기/펴기 · 드래그: 둘러보기
  - `V` 또는 우측 버튼: 1인칭(눈높이). 1인칭에선 `←→` 고개 돌리기
  - 터치 기기: 왼쪽 아래 조이스틱

### URL 스위치
| 파라미터 | 기능 |
|---|---|
| `?mood=dusk` | 해질녘 |
| `?still` | 걷기 끔(고정 구도) |
| `?test` | 재료 시험 카드 |
| `?capture` | 안내·조작 UI 제거 |
| `?size=1920x1080` | 프레임 지정 |
| `?ss=2` | 2배 슈퍼샘플 캡처 |

---

## 5. 캡처·측정

```bash
python3 -m venv venv && ./venv/bin/pip install numpy pillow playwright
./venv/bin/playwright install chromium
SC=~/.hermes/skills/papercraft/scripts      # 스킬 경로는 환경마다 다름

./venv/bin/python $SC/capture.py . overview --out frames
./venv/bin/python $SC/capture.py . test overview midrise --out frames
./venv/bin/python $SC/capture.py . "gate:spot=gate" --out frames
./venv/bin/python $SC/capture.py . "walk=...;..." --out frames
./venv/bin/python $SC/measure.py frames/overview.png --profile storybook
```

브라우저 콘솔 API: `__papercraft.printStats()` · `cards()` · `clips()` · `walkMap(x0,z0,x1,z1)` · `firstPerson(true)` · `fp`.

> 캡처는 **한 번에 하나만**. 동시에 돌리면 메모리 부족으로 죽는다.

---

## 6. 성능: 지금 걸려 있는 것

| 설정 | 위치 | 효과 |
|---|---|---|
| 초점 흐림 taps 24 | `scene.js` `lens` | 후처리 비용의 대부분 |
| AO 0 · 샤픈 0 | `scene.js` `lens` | 저사양 단계 |
| 화면 배율 상한 1.25 | `harness.js` | 레티나에서 2.56배 절감 |
| 카드 윤곽 점 간격 | `pieces.js` `rough()` | 삼각형 급감 |
| 나무 한 번 인쇄 → 여러 장 | `scene.js` 7f | 빌드 단축 |
| 먼 카드: 그림자 끔 + 앞면만 | `scene.js` 8 | 그림자 패스 호출 절반 이하 |
| 로비 지연 인쇄(7 ms/프레임)·거리 컬링 | `interior.js` | 첫 화면 지연 없음 |

**남은 여지 (효과 큰 순)**
1. 재질 3,525개 → 인쇄 공유 확대(`const m = H.printed(pts, paint)` → `popup(pts, null, { materials: m })`). 그리기 호출·메모리·빌드가 같이 준다.
2. 그림자 맵 축소(`light: { mapSize: 2048 }`) — 현재 기본 4096.
3. `?mood=dusk` 같은 어두운 무드에서 그림자 거리(`shadowExtent`) 재확인.

---

## 7. 본관 로비(`interior.js`) 구조와 주의

- **경첩 아님**: 로비 조각은 `hinge`가 아니다. 책을 접어도 움직이지 않고, **원통이 다 서 있을 때만** 보인다.
- **지연 인쇄**: 처음 열 때 만들지 않는다. 주인공이 본관에서 26칸 안으로 오면 인쇄 시작, 프레임당 7 ms만 나눠서.
- **조건부 표시**: 다 만든 뒤에도 가까이 있을 때만 그린다(1인칭: 원통 10칸 안 / 위에서 보기: 주인공 10칸 안).
- **컬링**: 카메라가 로비 안이면 먼 동네·뒷산 조각과 꽃잎을 감춘다.
- **그림자 없음**: 드리우지도 받지도 않는다(계산 0). 대신 종이가 스스로 밝다.
- 연결부: `scene.js` 223~224행 `createMainLobby(...)` → `H.onFrame(lobby.update)`, `H.onRestart(lobby.reset)`.

---

## 8. 알려진 문제·주의

| 항목 | 상태 | 대응 |
|---|---|---|
| 로비 육안 검증 | **미완**(커밋 메시지 "검증 진행 중") | 1인칭으로 진입해 천창·조형물·벽화 확인 |
| 로비 진입 동선 | 미확인 | 현관 문 구멍 통과, 계단·벽 끼임 확인 |
| `site.js` / `elev.js` 재생성 | README가 `data/build_site.py`를 언급하지만 **저장소에 없다** | 지금은 손편집 금지. 재생성하려면 스크립트부터 복구 |
| 재질 3,525개 | 구조적 부하 | 6절 1번 |
| 로컬에서 열 때 흰 화면 | 정상(인쇄 중) | 7~8초 대기 |
| 휴대폰 | 조이스틱 있음, 그림자·후처리가 무거움 | 자동 해상도를 사용하거나 `?dpr=1`로 고정 |

색·재료를 바꾸면 `scene.js` 1절 `moods`, `pieces.js` 팔레트 `C`를 함께 보고, 문서(이 파일)의 수치도 갱신할 것.

---

## 9. 배포

`main` push → GitHub Pages 자동 배포(1~3분). Settings → Pages → `main` / `/ (root)`. `.nojekyll` 포함.

```bash
git add -A && git commit -m "설명" && git push
```

**토큰 정리**: 배포에 쓴 classic 토큰은 권한이 거의 전부다(repo, admin:org, delete_repo …). 더 쓰지 않으면 GitHub → Settings → Developer settings → Tokens 에서 **Delete**.

---

## 10. 다음 작업 체크리스트

- [ ] 1인칭으로 본관 로비 진입 → 천창·조형물·벽화·계단 확인, 스크린샷 1장
- [ ] 로비 안에서 벽·계단 끼임 없는지 걷기 테스트
- [ ] 로비 들어갈 때/나올 때 끊김 확인(지연 인쇄 7 ms)
- [ ] 재질 공유 최적화 적용 → `printStats()` 전후 비교
- [ ] `data/build_site.py` 복구 여부 결정(재생성 가능하게)
- [ ] 토큰 삭제
