# friend-add 의 요청

## 1. ui: 주소로 연 위 시트를 시스템 뒤로 가기로 닫으면 console.error 가 나고 닫힘 움직임이 없다 — 처리됨

- ui 후속 작업이 `TopSheet` 의 뒤로 가기 훅을 자식 부품(`components/overlay/BackDismiss.tsx`)으로 옮겼다. 다시 재 보니 시스템 뒤로 가기에서 오류 없이 층이 0.35초 남짓 위로 올라간 뒤 사라진다(60ms 0 → 314ms −1080 → 440ms 없어짐). 아래는 처음 요청의 기록.

- 무엇이: 친구 탭에서 사람+ → 친구 추가 시트(`/friends/add`)를 연 뒤 **시스템 뒤로 가기**(`history.back()`)를 하면
  - 콘솔에 `Encountered two children with the same key, \`top-sheet\`` (React)가 찍히고,
  - 시트가 닫히는 움직임 없이 그 자리에서 바로 사라진다(50ms 간격으로 재 보니 첫 50ms 에 이미 시트 요소가 없음).
  - 시트의 ← 로 닫을 때(`open=false` → 닫힘 움직임 → `onExited` → `navigate(-1)`)는 문제없다.
- 재현: `tools/shot.mjs` 로 `friends` 를 열고 `--click "[data-testid=friends-add]" --wait 700 --eval "history.back()" --wait 600` → 페이지 오류에 위 문구.
- 원인(코드를 읽고 짐작한 것, 확인은 ui 담당이):
  1. `TopSheet` 가 `useBackDismiss(dismissOnBack && open, onClose)` 를 늘 부르고, `useBackDismiss` 가 `useLocation()` 을 쓴다 → 주소가 바뀌면 `TopSheet` 가 다시 그려진다(OverlayOutlet 이 자식을 붙잡아 둔 동안에도).
  2. 다시 그릴 때 안쪽 `<AnimatePresence propagate>` 의 children(`{open && <TopSheetBody key="top-sheet" …/>}`)이 새 요소가 된다.
  3. motion 15.0.2 의 `AnimatePresence`(`app/node_modules/framer-motion/dist/es/components/AnimatePresence/index.mjs`)는 `propagate` 이고 바깥이 빠지는 중이면 `presentKeys = []` 로 두는데, children 이 바뀌어 다시 비교할 때 `nextChildren = [...presentChildren]`(key `top-sheet`) 에 같은 key 의 빠지는 자식을 또 끼워 넣는다 → 같은 key 두 개.
- 제안: `TopSheet` 안에서 바깥 AnimatePresence 에 넘기는 요소를 `useMemo` 로 고정하거나(`[open, onClose, children, below, dismissOnDim, testId]` — 주소만 바뀔 때는 이 값들이 그대로다), `useBackDismiss` 를 `dismissOnBack` 일 때만 그리는 작은 자식 부품으로 옮긴다.
- 그 사이에는: friend-add 쪽에서 할 수 있는 것이 없다(시트 화면은 주소가 바뀌어도 다시 그려지지 않는다). 겹침 검사(`tools/specs/friend-add.json`)에는 이 흐름이 없어 검사 결과에는 나오지 않는다.
- 같은 부품을 쓰는 "새로운 채팅" 시트(`/chats/new`)도 TopSheet 로 바뀌면 같은 일이 생길 것이다(지금은 임시 화면이라 안 생김).

## 2. data: "연락처로 추가" 의 등록된 친구 번호 (총괄이 데이터 작업자에게 전달한 내용의 기록) — 처리됨

- 데이터 작업자가 `app/src/data/seed/friend-add.ts`(담당 friend-add)에 넣었다: 01000000001 옛 값(2차 개인정보 재점검에서 다시 지음, 보라), 01000000002 옛 값(2차 개인정보 재점검에서 다시 지음, 파랑, 빈 방 `empty` 의 상대). 겹침 검사 t046 1.10% · t066 1.15% 로 확인. 아래는 처음 요청의 기록.

- 무엇을: 전화번호(`Friend.phone`)가 있는 친구 둘.
  | 번호 | 아바타 | 이름 꼴 | 기준 |
  |---|---|---|---|
  | `01000000001` | 기본 그림, 보라(`tone('purple')`) | `[6자]` (새로 지은 이름) | video1 t046 결과 카드 |
  | `01000000002` | 기본 그림, 파랑(`tone('blue')`) | `[6자]` | video1 t066 결과 카드 = 빈 방 `empty` 의 상대(지금 `01012345678` 인 `friend-empty`) |
- 왜: 명세 4절의 더미 번호 규칙. 결과 카드 두 상태(t046 보라 · t066 파랑)를 겹침 검사로 견주려면 두 친구가 있어야 한다. 그 밖의 번호는 "입력하신 번호를 친구로 추가할 수 없습니다."(검사는 `01000000009`).
- 그 사이에는: (처리 전) 등록된 친구 캡처 두 장이 "추가할 수 없습니다" 화면으로 찍혀 크게 어긋났다.

## 3. ui(또는 공용 훅): "← 로 돌아가되, 앱 안에 이전 항목이 없으면 정한 주소로" 훅을 공용으로 — 낮은 우선순위 — 처리됨(2026-12-10, app-nav: `@/app/navigation` 의 useGoBack(fallback). 옮기는 법은 docs/api/app.md, 복사본 지우기는 각 묶음 담당)

- friend-add(2026-12-10): `screens/friend-add/useGoBack.ts` 를 지우고 QR 스캔·연락처·친구 추가 시트가 `@/app/navigation` 의 `useGoBack('/friends')` 를 쓴다. 시트의 "QR 코드"·"연락처" 이동은 `useNavigateOnce`.

- 무엇이: 같은 일을 하는 코드가 두 벌 있다. `app/src/screens/friend-add/useGoBack.ts`(QR 스캔·연락처 화면·친구 추가 시트의 ←)와 `app/src/screens/chats/NewChatSheet.tsx` 132~140줄(새로운 채팅 시트의 ←). 둘 다 `window.history.state.idx`(React Router 가 적는 순번, 처음 0 · push 마다 +1)가 0 보다 크면 `navigate(-1)`, 아니면 `navigate(fallback, { replace: true })`.
- 왜: 주소로 바로 연 화면에서 `navigate(-1)` 만 하면 앱 밖(빈 페이지)으로 나간다. 위 시트·전체 화면을 만드는 다른 묶음도 같은 처리가 필요할 것이다.
- 제안: `components/overlay/` 나 `lib/` 에 `useGoBack(fallback)` 하나를 두고 두 곳이 그것을 쓴다. 생기면 friend-add 는 자기 것을 지우고 공용 것으로 바꾼다(검증 단계에서는 공용 것이 아직 없어 그대로 둠).

## 4. tools: 영상 프레임(480폭)을 늘린 그림은 원본 화소 가운데 기준보다 오른쪽·아래로 약 0.5u 밀려 있다 — 알림(고칠지는 판단 요청) — 처리됨(총괄: 도구는 그대로 두고 tools/lib.mjs extractFrame 주석에 0.5u 밀림과 세로 배율을 적음)

- 무엇이: `tools/lib.mjs` 가 영상 프레임을 720폭으로 늘릴 때(sharp `resize` lanczos3, `fill`) 원본 화소 i 의 가운데(1.5i + 0.75)가 약 1.5i + 1.24 에 온다. 검증에서 480폭 그림에 1화소 세로선(원본 x 20, 가운데 기준 30.75u)을 그려 같은 함수로 늘렸더니 무게중심이 31.24 였다(+0.49). 세로 방향도 같다.
- 영향: 겹침 검사와 늘린 프레임에서 잰 값은 같은 그림을 쓰므로 서로 맞는다. 원본 화소에서 직접 잰 값(friend-add 의 플래시 아이콘처럼)은 +0.5 를 더해야 검사와 맞는다. 녹화기가 화면을 어느 기준으로 줄였는지는 미확인이라, 어느 쪽이 "진짜" 자리인지는 모른다.
- 제안: 고친다면 모든 묶음의 영상 기준 캡처 불일치가 조금씩 바뀐다. 고치지 않는다면 `tools/lib.mjs` 의 늘리는 곳에 이 0.5 밀림을 적어 두면 원본 화소로 재는 작업자가 헷갈리지 않는다.

## 5. data: 명세 1.7 의 친구 이름 꼴 표기와 2번 기록의 옛 이름 (2차 개인정보 재점검, 2026-12-10) — 처리됨(2026-12-10, friend-add: 명세 1.7 `[6자]` · 1.1 `[7자]`, 2번 기록의 이름·꼴을 바꿈)

- 무엇을:
  - `docs/spec/friend-add.md` 1.7 표 "친구 이름" 줄의 비고 칸: 기준 이름의 기호 배열을 적고 있다 → `[6자]` 처럼 글자 수만(4절 표는 data 가 이미 그렇게 고쳤다).
  - (선택) 1.1 표 "카드 아이디" 줄(57행)의 비고도 글자 종류를 빼고 `[7자]` 로: 4절 표는 글자 수만 남겼다(카드 아이디는 기준 사용자 본인의 아이디다).
  - 이 요청서 2번의 기록(첫 줄의 두 이름, 표의 "이름 꼴" 칸): 옛 더미 이름과 기준의 기호 배열이 남아 있다 → 이름은 "옛 값(2차 개인정보 재점검에서 다시 지음)", 꼴은 `[6자]` 같은 자리 표기로. 옛 값은 다시 적지 않는다.
- 왜: 점검(docs/audit/before-edit.json, from audit-privacy-2)이 결과 카드 이름이 기준의 배열을 그대로 따른다고 짚었고, 명세의 꼴 표기가 그 원인으로 지적됐다.
- 데이터는 이미 바뀌었다(`seed/friend-add.ts`, SEED_VERSION 6): 01000000001 = 보라 `차은비`, 01000000002 = 파랑 `한유진`(빈 방 `empty` 의 상대). 검사가 이름 칸에 치는 글자는 `하`(tools/specs/friend-add.json, 기준 영상에서 친 적 없는 음절). 결과 카드 이름 가림 칸(280,758,160,40) 안에 든다.

## 6. friend-add: 명세의 "닫을 때 아래로 밀림" 줄들을 앱 동작에 맞게 (app-nav, 2026-12-10) — 처리됨(2026-12-10, friend-add: 3절 세 줄·7절을 잰 값과 docs/api/app.md 로 고치고 앱에서 잰 곡선·시작 지연을 적음, useGoBack 옮김)

- 무엇이: QR 스캔·연락처로 추가 화면에서 나갈 때(←·시스템 뒤로·1:1채팅) 화면 전체가 70 아래로 0.12초 밀린 뒤 다음 화면이 나오는 전환을 앱 틀(`app/src/app/RouteStage.tsx`, 값 `app/src/app/routeTransitions.ts`)에 만들었다. 화면 파일은 고치지 않았다. 그런데 `docs/spec/friend-add.md` 는 3절 연락처 ← 줄이 "즉시", QR 뒤로 줄이 "원인 미확인", 7절이 "앱인지 시스템인지 미확인"으로 서로 어긋나 있다(명세는 friend-add 구역).
- 잰 값(60장/초, 제목 줄 세로 이동): 1:1채팅 68.142 0 → +1 @68.161 → +5 @68.180 → +15 @68.196 → +30 @68.213 → +47 @68.229 → +61 @68.246 → +70 @68.264 → 68.284 다음 화면. 연락처 ← 38.281 +1 … 38.385 +70 → 38.407, QR 뒤로 33.116 +1 … 33.225 +70 → 33.249. 옅어짐 없음, 드러난 윗부분은 흰 바탕.
- 앱이 정한 것: cubic-bezier(0.6, 0, 0.5, 0.5) · 0.12초(1:1채팅 표에 맞춘 오차 0.4u). APK 는 WebView 하나라 시스템이 그려 주지 않으므로 앱이 그린다.
- 어떻게: 3절의 세 줄과 7절 줄을 위 값으로 고치고 `docs/api/app.md` "화면 전환 틀"을 가리킨다. 화면이 할 일은 없다. 자기 `useGoBack.ts` 를 공용 `@/app/navigation` 것으로 바꾸는 것은 docs/api/app.md "옮기는 법".
