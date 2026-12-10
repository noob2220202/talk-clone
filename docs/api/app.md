# app (앱 틀) — 공용 API

`app/src/app/**` 가 다른 묶음에 내주는 것. 담당: app-nav. 코드의 머리 주석이 더 자세하다.

| 무엇 | 어디 | 한 줄 |
|---|---|---|
| `useGoBack(fallback)` | `@/app/navigation` | 화면 안 ← : 앱 안에 앞 항목이 있으면 한 칸 뒤로, 없으면 fallback 으로 바꿔 연다 |
| `useNavigateOnce()` | `@/app/navigation` | 같은 곳으로 가는 이동이 겹쳐도 기록이 한 칸만 쌓이는 navigate |
| `hasPreviousEntry()` | `@/app/navigation` | 지금 history 항목 앞에 이 앱의 항목이 있는가(훅이 아닌 함수) |
| 화면 전환 틀 | `@/app/RouteStage` (AppFrame 이 그림) | 주소가 바뀔 때 빠지는 화면을 잠깐 붙잡아 움직인다. 화면이 할 일은 없다 |
| `useRouteStageHold(active)` | `@/app/stageHold` | 들어오는 화면이 준비될 때까지 새 화면을 보이는 때를 미룬다(아래로 밀기만, 길어야 0.3초 — TabScreen 이 씀) |

## useGoBack(fallback)

```ts
import { useGoBack } from '@/app/navigation'

const goBack = useGoBack('/friends')        // fallback: To(문자열 또는 { pathname, search })
<SubAppBar onBack={goBack} … />
```

- 앞 항목이 있으면 `navigate(-1)`(시스템 뒤로와 같음), 없으면(주소로 바로 연 화면) `navigate(fallback, { replace: true })`.
- "앞 항목이 있는가"는 React Router 가 `history.state.idx` 에 적는 순번으로 안다(처음 연 항목 0, push +1, replace 그대로 —
  `node_modules/react-router/dist/development/lib/router/history.js` 의 getUrlBasedHistory).
  `location.key === 'default'` 로 가르면 안 된다: 첫 항목을 replace 한 화면(친구 추가 시트 → QR 스캔)은 key 가 새로 생기지만 앞 항목은 없어,
  `navigate(-1)` 이 앱 밖(빈 페이지)으로 나간다.
- 겹친 뒤로 막기: 한 번 뒤로를 시작한 뒤 0.4초 안의 두 번째 부름은 버린다(정한 값, `BACK_GUARD_MS`). ← 를 빠르게 두 번 누르면
  두 번째가 아직 사라지지 않은 화면에 닿아 두 칸 뒤로 가는 것을 막는다. 시스템 뒤로 가기는 이 훅을 거치지 않으므로 막지 않는다.
- 주소를 구독하지 않으므로 주소로 여는 시트(OverlayOutlet 안) 안에서 써도 된다(OverlayOutlet.tsx 머리 주석의 "주의").

### 옮기는 법 — 끝남(2026-12-10)

네 벌의 복사본(`screens/friend-add/useGoBack.ts`, `NewChatSheet.tsx` 안의 `useGoBack`, `screens/search/useSearchBack.ts`, `screens/room/useRoomBack.ts`)은
모두 지워졌고 각 화면이 위 `useGoBack` 을 쓴다(방은 `GeneralRoom` 이 `useGoBack('/chats')`). 할 일 없음(요청 app-nav 2).

## useNavigateOnce()

```ts
import { useNavigateOnce } from '@/app/navigation'

const go = useNavigateOnce()
onClick={() => go('/chats/new')}
onClick={() => go({ pathname: '/chats/new', search: window.location.search })}   // 지금 ?값을 붙여 열기
onChange={(key) => go({ search: key === 'unread' ? '?filter=unread' : '' })}       // 같은 경로에서 ?값만 바꾸기
onClick={() => go('/friends/add')}
```

- 인자와 옵션은 `useNavigate()` 의 `navigate(to, options)` 와 같다(`replace`, `state` 등 그대로 넘김). 돌려주는 값은 없다.
- 막는 두 경우(점검 byPkg.chats·friends "빠른 두 번 누름", 30~60ms 간격 두 번 누르기):
  1. 주소가 이미 그곳이다(주소는 바뀌었는데 화면이 아직 다시 그려지지 않아 같은 단추가 또 눌림) → 아무것도 하지 않는다.
  2. 같은 곳으로 가는 이동이 아직 끝나지 않았다(처음 여는 화면의 파일을 불러오는 동안 — 주소가 아직 안 바뀜) → 버린다.
     "끝남"은 데이터 라우터의 navigate 가 돌려주는 Promise 로 알고, 1.5초가 지나면 풀린다.
- 다른 곳으로 가는 이동은 막지 않는다(뒤에 누른 것이 이긴다 — React Router 의 기본).
- 비교는 누르는 그 순간의 `window.location`(경로 + ?값 + #값)과 한다. 양쪽을 같은 꼴로 바꿔 비교하므로(URL 로 풀어 decodeURI)
  `go('/chat/한글')` 과 브라우저 주소 `/chat/%ED%95%9C%EA%B8%80` 도 같은 곳이다(%꼴의 대소문자 차이도 같음). 상대 경로(`'..'`, `'add'`)는 지금 **주소**의 경로를 기준으로 풀린다
  (React Router 의 navigate 는 지금 **경로 정의**를 기준으로 푼다). 헷갈리지 않게 절대 경로나 `{ search }` 꼴로 쓴다.
- 주소를 구독하지 않으므로 시트 안에서 써도 된다.
- 시험: `app/src/app/navigation.test.ts`(불러오기를 붙잡아 둔 채 두 번 불러 한 칸만 쌓이는지, 같은 주소·같은 ?값, 한글 경로·?값, useGoBack 의 replace·두 번 부름).

## 화면 전환 틀(RouteStage)

AppFrame 이 `<Outlet />` 대신 `<RouteStage />` 를 그린다. 경로(pathname)가 바뀔 때 `routeTransitions.ts` 의 표로 움직임을 고른다.
시스템 뒤로(popstate)·replace 도 같은 길이다.

값은 모두 기준 영상의 연속 프레임에서 잰 자리 표다(60Hz 프레임마다, 사이는 직선). 근거 프레임은 `routeTransitions.ts` 머리 주석.

| 길 | 움직임 | 길이 |
|---|---|---|
| 채팅방(`/chat/:id`)·오픈채팅방(`/open/:id`)에서 뒤로(POP·REPLACE). 방이 없어 아무것도 그리지 않았으면 움직이지 않고 바로 바뀐다 | 방 나가기: 방은 오른쪽으로 밀려 나가고(가장자리 0 → 296 → 391 → 475 …), 밑 화면은 x = −0.25 × (720 − 방 가장자리)에서 따라 들어오며 검은 막 0.18 × 덮은 비율이 걷힌다 | 10프레임(0.17초) |
| QR·연락처·카카오톡 ID 로 추가에서 어디로든, 검색·설정·프로필 묶음(`/profile/…` 전부)에서 뒤로 | 아래로 밀기: 화면 전체가 70 아래로 밀린다(그동안 새 화면은 안 보이고 드러난 윗부분은 흰 바탕). 그 뒤 새 화면이 11 위에서 나타나 내려와 자리 잡는다 | 7프레임(0.12초) + 8프레임(0.13초) |
| 방 → 친구 프로필, 내 프로필 → 프로필 편집, 프로필 → 사진 크게, 더보기 → 설정(PUSH) | 올라오기: 새 화면이 268.5 아래에서 진해지며(불투명도 0.43 → 1, 4프레임) 올라온다. 앞 화면은 34 위로 조금 밀린 뒤 덮인다 | 22프레임(0.37초) |
| 친구 탭 → 검색, 친구 탭 → 내 프로필(PUSH) | 옅어지며 나타남: 새 화면이 제자리에서 진해진다(0.4 → 1) | 5프레임(0.08초) |
| 송금 금액(`/pay/send/:id`)에서 뒤로 | 천천히 겹쳐 바뀜: 프로필이 제자리에서 진해진다(0.01 → 1) | 11프레임(0.18초) |
| 방 → 채팅방 서랍(PUSH) / 서랍에서 뒤로 | 서랍 열기·닫기: 서랍이 오른쪽에서 곧게 밀려 들어오고 / 나간다. 방은 그대로, 어두워지지 않음 | 18프레임(0.3초) |
| 그 밖(방·QR·연락처·오픈채팅방 열기, 채팅 탭 → 검색, 프로필 → 송금, 친구 줄 → 친구 프로필, 하단 탭, 칩, 시작 화면) | 없음(바로 바뀜. 기준도 한 프레임 사이에 바뀜 — 친구 줄 → 친구 프로필만 기준 영상이 없어 미확인) | — |

화면이 할 일: **없다.** 알아 둘 것:

- 빠지는 화면은 새로 그려지지 않고 마지막 모습 그대로 움직인다. 그동안 그 화면 안의 `useLocation()` 은 새 주소를 돌려주지만
  `useParams()` 는 앞 값 그대로다(OverlayOutlet 의 Frozen 과 같은 처지). 빠지는 동안 주소를 보고 다시 이동하는 코드를 두지 않는다.
- 빠지는 화면은 `inert`(누름·초점 없음)이고, 움직이는 동안 화면 전체 위에 빈 막이(`data-route-shield`)가 있어 누름을 받아 버린다.
  #overlay-root(시트·토스트)와 편집 층(EditHost)은 그 위라 그대로다.
- 움직이지 않을 때 화면은 `absolute inset-0` 상자 하나에 들어 있다. transform·z-index 가 없어 겹침 순서·화소는 상자가 없을 때와 같다
  (8묶음 겹침 검사 그대로).
- 움직임은 주소가 바뀐 커밋에서 곧바로 Web Animations(`element.animate`)로 시작한다(손을 뗀 뒤 약 0.01~0.04초, 배포 빌드). 브라우저의 합성 단계에서 돌아
  새 탭 화면을 그리느라 주 스레드가 멈춰도 끊기지 않는다. 검사 도구로 ← 를 누른 직후(0.2초 안) 찍으면 빠지는 화면이 함께 찍힌다. 나간 뒤를 찍으려면 0.4초쯤(올라오기로 연 화면은 0.5초쯤) 기다린다.
- 새 화면이 첫 내용을 그리는 동안(데이터 읽기·스크롤 되살리기) 그 화면을 **보이는 때**를 미루려면 `useRouteStageHold(active)` 를 쓴다.
  움직임 시작은 미루지 않는다. 새 화면을 숨겨 두는 움직임(아래로 밀기)만 끝난 자리에서 놓을 때까지(길어야 0.3초 `MAX_HOLD_MS`, 주소가 바뀐 때부터)
  기다렸다가 새 화면을 보인다(자리 잡기는 보인 때부터). 밑 화면이 처음부터 보이는 움직임(방 나가기·서랍 닫기·송금에서 뒤로)은 기다리지 않는다.
  TabScreen 이 이미 쓴다: 본문 높이가 한 번 바뀌고 한 프레임 그대로일 때까지(길어야 6프레임), 스크롤 위치를 되살릴 때까지.
  방 나가기 밑에서 되살리는 동안은 TabScreen 이 본문을 숨겨 두어(머리 영역은 보임) 맨 위 목록이 보이지 않는다(배포 빌드에서 약 2프레임).
  (2026-12-10 전에는 시작을 미뤄 손을 뗀 뒤 0.1~0.2초 동안 아무것도 움직이지 않았다 — 요청 app-nav 1.)

## 탭 화면의 스크롤 기억(TabScreen, chrome 묶음 파일이지만 app-nav 가 고침)

- 탭 틀 밖 화면(채팅방·검색·QR·연락처)에 갔다가 뒤로(POP) 돌아오면 떠날 때 보이던 줄을 되살린다. 머리 영역은 다 보이고 스크롤 막대는 깨우지 않는다
  (video1 t115~t120).
- 되살리는 값은 같은 scrollTop 이 아니라 **scrollTop − 그때 숨어 있던 머리 영역 양**이다: 떠날 때 머리 영역 바로 아래(다 숨었으면 화면 맨 위)에
  있던 줄이 돌아온 뒤 머리 영역 바로 아래에 온다. 기준: t115 와 t120 의 목록을 맞대 보면 t120 의 줄이 251(= 머리 영역 높이) 아래다.
  (verify-app-nav 2026-12-10 이 고침. 그 전에는 같은 scrollTop 이라 그 줄들이 다시 나타난 머리 영역 밑에 가려졌다.)
- 하단 탭으로 오갈 때는 그대로 맨 위부터다: 다른 탭으로 가며 탭 화면이 지워지면 그 항목의 위치를 잊는다(하단 탭이 `navigate(-n)` 으로
  되돌아가는 경우도 POP 이지만 되살리지 않는다).
- 위치는 history 항목(location.key)마다 앱 세션 동안만 기억한다(새로 고침하면 잊음).
- 되살리는 동안 본문(스크롤 요소)은 숨긴다(visibility). 되살린 그 프레임에 보인다.

## 코드로 본문 옮기기(useTabScrollTo, tabScroller.ts)

```ts
const scrollTabTo = useTabScrollTo()
scrollTabTo(scroller, target)   // 머리 영역은 지금 숨은 만큼 그대로(숨은 양은 target 을 넘지 않음)
```

- 색인 막대(IndexBar)처럼 코드가 목록을 옮길 때 쓴다. `scroller.scrollTop = …` 로 바로 바꾸면 "위로 스크롤한 만큼 머리 영역이 내려온다" 규칙에 따라
  머리 영역이 내려와 옮긴 자리의 첫 줄들을 가린다(기준 video1 t014~t017 은 숨은 채 — 요청 chrome 7).
- 맨 위로 미끄러지며 머리 영역도 따라 내려와야 하면(t018) 이것을 쓰지 않고 scrollTop 을 바로 바꾼다. 스크롤 막대는 어느 쪽이든 깨어난다.
- TabScreen 밖에서는 그냥 scrollTop 을 바꾼다.

## 앱을 켤 때의 바탕(index.html)

시작 화면 주소(`/`)로 열면 `<html class="boot-dark">` 로 첫 그림부터 #111111(시작 화면 색)이다. 시작 화면이 끝나 주소가 바뀌면 AppFrame 이 뗀다.
다른 주소로 바로 열면 붙이지 않는다. (docs/requests/feed.md 3)
