# 탭 화면 공통 틀(chrome) 사용법

잰 값과 근거는 `docs/spec/chrome.md`. 여기는 화면 담당이 쓰는 법이다.

> **지금 모습(2026-12-11 코드 기준):** 탭 화면은 다섯 개(친구·채팅·지금·쇼핑·더보기)이고 하단 탭 다섯 칸이 모두 그 탭으로 간다.
> 범위 축소(2026-12-09) 때 지웠다가 탭을 되살리며(2026-12-10) 다시 넣은 것: `ChipTag`(쇼핑 "쿠폰" 표), `TabScreen` 의 `subBarPlacement`,
> `ChipTabs` 의 `rowHeight`·`testId`·`scrollable`, `ChipItem.icon`·`iconGap`, `AppBarAction.dot`, 아이콘 `ScanIcon`·`OpenChatAddIcon`·`MyBagIcon`(아래 2절).
> 지운 채로 남은 것: `GiftIcon`(친구 탭은 잘라 온 그림 `TopbarGift` 를 쓴다), `useTabBadges` 의 `setNow`·`setMoreDot`(탭 배지는 편집 메뉴 "탭 배지" → 2절 "탭 배지 값").

## 1. 화면 담당이 알아야 할 치수(u)

| 무엇 | 값 |
|---|---|
| 상태바(시스템, 가설) | 0..48 = `var(--inset-top)` |
| 상단바 | 48..161 (높이 113, `APP_BAR_H`) |
| 칩 줄 | 161..251 (높이 90 = 칩 71 + 아래 20, `CHIP_ROW_H`) |
| **본문이 시작하는 y(맨 위 상태)** | **251** |
| 머리 영역 높이(상태바 제외) | 203 |
| 하단 탭 | 1467..1572 (내용 높이 105, `TAB_BAR_H`) + `var(--inset-bottom)` |
| 본문이 보이는 영역 | 0..1467 (머리 영역이 숨으면 상태바 밑까지 올라간다) |

상수는 `@/components/chrome/metrics` 에 있다. 본문 안에서 y 를 셀 때는 "본문 맨 위 = 251" 로 생각하면 된다. TabScreen 이 그 높이만큼 빈칸을 넣어 준다.

## 2. 부품

### TabScreen (`@/components/chrome/TabScreen`)

탭 화면 한 장의 틀. 머리 영역(상단바 + 아래 줄) + 스크롤 본문 + 상태바 밑 흰 그라데이션 + 오른쪽 스크롤 막대 + 본문 위에 떠 있는 것 자리.

| props | 타입 | 뜻 |
|---|---|---|
| `appBar` | ReactNode | 상단바(보통 `MainAppBar`) |
| `subBar?` | ReactNode | 상단바 아래 줄(보통 `ChipTabs`). 상단바와 함께 숨고 나타난다 |
| `subBarPlacement?` | `'header' \| 'body'` | `subBar` 자리. 기본 `'header'`(머리 영역 안, 상단바와 함께 숨고 나타남). `'body'` = 본문 맨 위(본문과 함께 스크롤 — 쇼핑 탭, video1 144.2초) |
| `children` | ReactNode | 본문 |
| `className?` | string | 화면 바탕. 기본 `bg-surface`(흰색) |
| `overlay?` | ReactNode | 본문 위에 떠 있는 것(목록과 함께 스크롤되지 않음). 아래 "본문 위에 떠 있는 것" |
| `scrollBar?` | boolean | 오른쪽 스크롤 막대. 기본 `true`. 기준 화면에 막대가 없다고 확인된 탭만 `false` |

- 본문 스크롤 요소에는 `data-scroll-root` 가 붙어 있다(캡처 도구의 `--scrollY` 대상).
- 아래로 스크롤하면 머리 영역이 스크롤 양만큼 올라가 사라지고, 위로 스크롤하면(어디서든) 그만큼 다시 내려온다. 맨 위에서는 항상 다 보인다.
- 다 숨으면 본문이 상태바 밑까지 올라가고 맨 위(0..54)에 흰 그라데이션이 덮인다(video1 t017 친구 탭과 같음 — measure-friends 요청 3번).
- 본문 안에서 `position: sticky` 를 쓰면 기준은 스크롤 요소의 맨 위(y 0, 상태바 밑)다. 머리 영역 밑에 붙이고 싶으면 따로 이야기해 달라(요청서).
- 오른쪽 스크롤 막대는 TabScreen 이 저절로 그린다(아래 "스크롤 막대"). 화면 담당이 할 일은 없다.

#### 스크롤 막대 (`TabScrollBar`, TabScreen 안)

video1 원본 프레임(채팅·안읽음·친구·소식)에서 잰 안드로이드 목록 막대. 근거 표는 명세 4.1절.

- 모양: 화면 오른쪽 끝에 붙은 폭 8.5(x 711.5..720) 막대, 검정 31%(흰 바탕에서 #b0b0b0), 끝은 네모. 머리 영역(z-10)·상태바 밑 그라데이션(z-20) 아래(z-5)에 그린다.
- 길이 = 본문 높이(1467) × 1467 ÷ 내용 길이(`scrollHeight − 251`), 가장 짧을 때 16.5. **내용이 길수록 짧다** → 더미 목록이 기준보다 짧으면 막대가 기준보다 길고 위치도 다르다.
- 트랙: 머리 영역 바로 아래(맨 위에서 y 251)에서 시작해 길이 1467. 머리 영역이 숨는 만큼 트랙도 올라간다(다 숨으면 y 0, 상태바 밑 그라데이션 아래).
- 위치 = 트랙 위 끝 + (1467 − 막대 길이) × 스크롤 양 ÷ (내용 길이 − 1467). 스크롤 양 = `scrollTop − 머리 영역이 숨은 양`(머리 영역이 숨고 나타나는 동안은 막대가 트랙과 함께 움직일 뿐 비율은 그대로).
- 움직임: 스크롤 이벤트가 오면 그 프레임에 바로 다 보이고, 마지막 스크롤 0.4초 뒤부터 0.25초 동안 일정하게 옅어진다. 내용이 한 화면에 다 들어가면 그리지 않는다.
- 목록이 처음 뜰 때 잠깐 보이는 동작(원본 5.18·7.76·20.16초)은 머무는 시간이 들쭉날쭉해 하지 않는다. 그래서 맨 위 캡처에는 막대가 없다(friends.jpg·chats.jpg 에도 없음).
- 캡처에서: 스크롤한 뒤 0.6초 넘게 기다렸다 찍으면(지금 묶음들은 `wait 300~400` + 안정화 300) 막대는 거의 사라져 있다(진하기 0.2 이하라 겹침 검사 허용 오차 안). 스크롤 중인 기준 프레임과 겹쳐 볼 때만 플래그 `tabScrollBar: "show"`(4절)로 늘 보이게 한다.
- `data-testid="tab-scroll-thumb"`. 화면에서 직접 쓰는 부품이 아니다(`TabScrollBar` 는 TabScreen 이 넘겨주는 값으로만 그린다).
- 화면별(2026-12-10 잰 값, `seedState=video`): 친구 내용 185,633 → 16.5(기준과 같음). 채팅 전체 5,093 → 422.5(기준 약 127, 원본 목록이 약 17,000 으로 훨씬 길다),
  안읽음 4,080 → 527.5(기준 약 318), 소식 6,203 → 347(기준 369 → 내용이 더 붙으며 214). 길이 차이는 더미 목록 길이 때문이라 막대 쪽에서 맞출 수 없다.
  그래서 `chats-scrolled`(t077)·소식 캡처에는 플래그를 켜지 않는 것이 낫다 — 켜 보면 `chats-scrolled` 6.13% → 6.51%(막대가 520..943 에 생겨 기준 168..292.5 와 안 겹침).
  → 2026-12-11 후속: 막대를 함께 견주려고 `chats-scrolled`·`chats-unread-scrolled` 에 플래그를 켰다(5.71 → 6.11%, 5.78 → 5.89% — 막대만 숨기면 5.71 · 5.78). 폭·자리·색은 같고,
  길이·위치 차이는 위의 더미 목록 길이 때문임을 거꾸로 센 스크롤 양으로 확인했다(안읽음 기준 847 / 우리 825). 막대 계산은 그대로(명세 4.1절 끝).
  검수 뒤 다시 잰 지금 값(그 사이 예시 데이터 파일이 바뀌어 전체 목록이 124 길어짐): 채팅 전체 5,217 → 412.5(막대 508..921), 안읽음 4,080 → 527.5(그대로).

#### 본문 위에 떠 있는 것 (`overlay` prop / `useTabOverlayRoot()`)

목록과 함께 스크롤되지 않고 화면에 붙어 있는 것(친구 탭 색인 막대·글자 풍선 같은 것)을 그리는 공식 자리.

- 기준 상자는 TabScreen 바탕(화면 맨 위 y 0 ~ 하단 탭 위 1467, 폭 720)이다 → `absolute` 좌표를 화면 좌표(u) 그대로 쓴다.
- 겹침 순서: 본문 < 스크롤 막대(z-5) ≤ 이 자리(`z-5` 를 주면 막대 위) < 머리 영역(z-10) < 상태바 밑 그라데이션(z-20).
- 본문 스크롤 길이·가상화 목록 위치 계산에 끼어들지 않는다(스크롤 요소 바깥).
- 본문 바깥에서 바로 그릴 수 있으면 `overlay` prop: `<TabScreen appBar={…} overlay={<Bubble />}>…</TabScreen>`.
- 본문 깊은 곳(목록 ref 가 필요한 부품 등)에서 그려야 하면 `useTabOverlayRoot()`(`@/components/chrome/tabScroller`)로 받은 요소에 포털한다. 처음 한 번은 null.
  이 요소는 상자를 만들지 않는 `display: contents` 라 안의 `absolute` 는 TabScreen 바탕 상자를 기준으로 놓인다. TabScreen 의 children·overlay 안 어디서든 부를 수 있다.

```tsx
import { createPortal } from 'react-dom'
import { useTabOverlayRoot } from '@/components/chrome/tabScroller'

function FloatingThing() {
  const root = useTabOverlayRoot()
  return root && createPortal(<div className="absolute top-316 left-671 z-5">…</div>, root)
}
```

**friends 의 IndexBar 는 이것으로 바꾸면 된다**: `screens/friends/IndexBar.tsx` 의 `const host = scroller?.parentElement` 를 `const host = useTabOverlayRoot()` 로 바꾼다
(스크롤 요소는 `useTabScroller()` 로 그대로 받는다). 기준 상자·z-5·좌표가 지금과 같아 그림은 바뀌지 않는다. TabScreen 안쪽 구조(스크롤 요소의 부모)에 기대지 않게 된다.
지금 방식(`parentElement`)도 이번에 바꾼 TabScreen 에서 그대로 동작한다(스크롤 요소의 부모는 여전히 바탕 상자).

### useTabScroller() (`@/components/chrome/tabScroller`)

본문 스크롤 요소(`HTMLElement | null`, 처음 한 번은 null)를 돌려준다. 긴 목록 가상화에 쓴다(5절). TabScreen 의 children·overlay 안 어디서든 부를 수 있다.

### useTabOverlayRoot() (`@/components/chrome/tabScroller`)

본문 위에 떠 있는 것을 포털로 그릴 자리(`HTMLElement | null`, 처음 한 번은 null). 쓰는 법은 위 "본문 위에 떠 있는 것".

### MainAppBar (`@/components/chrome/MainAppBar`)

| props | 타입 | 뜻 |
|---|---|---|
| `title?` | string | 제목(굵게 41u, 왼쪽 x 30) |
| `leading?` | ReactNode | 제목 대신 왼쪽에 놓을 것(친구 탭의 프로필+이름). 상단바(높이 113) 안에서 직접 `absolute` 로 배치 |
| `actions` | `AppBarAction[]` | 오른쪽 아이콘 버튼. 왼쪽부터 순서대로, **마지막 것이 가장 오른쪽(가운데 x 664)**, 그다음 588, 512, 436 |
| `actionCenters?` | number[] | 아이콘 가운데 x 를 직접 줄 때(왼쪽부터). 친구 탭은 `[437, 512, 588, 664]` |

`AppBarAction = { key, label, icon, onClick?, testId?, dot? }` — `label` 은 화면 읽기용 이름(필수).

- `dot?`: 아이콘 오른쪽 위 빨간 점(지름 7, 가운데 = 아이콘 가운데 +27.5, y 81.5). 더보기·쇼핑의 설정 아이콘(more-top-page1.jpg, 스크린샷 3 #23·#27 — 잉크 688..694 × 78..84 로 기준과 같다).
  점이 있으면 **아이콘을 1 위에 그린다**: 점이 있는 톱니는 잉크 y 84..122, 없는 톱니(chats.jpg·friends.jpg·now.jpg, #01·#02·#22)는 85..123 이다(2026-12-11 잼). 누름 원의 가운데는 그대로.

**숨은 편집 트리거**: `title` 글자(`<h1>`)는 `<EditTrigger>`(`@/components/edit/EditTrigger`)로 감싸 두었다 — 빠르게 3번 누르면 편집 모드가 켜지고 꺼진다(docs/api/edit.md 2절).
감싸는 요소를 만들지 않으므로 평소 그림은 그대로다. `leading` 을 주는 친구 탭은 그 안의 이름 글자를 friends 가 감싼다(docs/requests/friends.md 8).
확인: `node tools/shot.mjs chats out.png --click h1 --click h1 --click h1`(사이에 `--wait` 없이) → 편집 알약이 뜨고 "편집 모드를 켰습니다".

**누르는 동안 아이콘 뒤 회색 원**: 아이콘 버튼이 공용 `Pressable`(`@/components/ui/Pressable`, circle)이라 저절로 나온다. 화면 담당이 할 일은 없다
(`onClick` 이 없어도 원은 나온다 — 누른 뒤 결과가 기준에 없는 버튼은 그렇게 둔다). 값은 video1 의 네 번 누름(친구 사람+, 채팅 검색·새 채팅·톱니)을 원래 프레임으로 잰 것이다(명세 2절):

| Pressable prop | 값 | 근거 |
|---|---|---|
| `circleSize` | 76 | 다 커진 원 지름 76~77, 가운데 = 아이콘 가운데 |
| 색 | 기본(검정 11.5%) | 흰 바탕 253 → 223~224 |
| `circleFrom` | `'pointer'` | 누른 쪽으로 1.5~6.5 어긋나 시작해 가운데로 옮겨 감 |
| `circleGrowDuration` · `circleGrowEase` | 0.24 · `[0.2, 0.8, 0.5, 1]` | 반지름 24 → 38 진행도 35점에 맞춘 값(오차 RMS 0.57u). 0.16초에 지름 75 |
| `pressInDuration` | 0.07 | 진하기가 66~74ms 에 다 오름(직선) |
| `pressMinDuration` | 0.25 | 톱니: 손을 뗀 뒤(팝오버가 열린 뒤)에도 누른 지 0.26초까지 남음 |
| `pressOutDuration` | 0.1 (직선) | 뗀 뒤 5~6프레임에 사라짐. 곡선 모양은 세 번이 서로 달라 정하지 않음 |

움직임 값(지름 76 빼고)은 머리줄 ← 와 같아 공용 `ICON_PRESS`(`@/components/overlay/motion`)를 쓴다(docs/requests/ui.md 3, 값은 위 표와 같다).
확인: `node tools/check.mjs chrome chats-press-new` (아이콘을 누른 채로 찍어 video1@103 과 겹침). 우리 원의 프레임별 지름·가운데·불투명도는 명세 2절 표에 있다.

아이콘(`@/components/icons/AppBarIcons`): 모두 SVG, 크기 48u, 색 currentColor(버튼이 `text-ink`). 기준 화면에서 그 아이콘이 놓인 48x48 칸을 viewBox 로 잡았다.

| 이름 | 쓰는 곳 · 슬롯 가운데 x | 근거 |
|---|---|---|
| `SearchIcon` | 모든 탭의 돋보기 | chats.jpg(슬롯 512). #23·#27 의 돋보기도 잉크 494..530 × 85..121 로 같다 |
| `SettingsIcon` | 친구·채팅·더보기·쇼핑의 톱니(슬롯 664) | chats.jpg. 점(`dot`)이 있으면 1 위(위 `dot?`) |
| `AddFriendIcon` | 친구 탭 사람+ | friends.jpg(슬롯 512) |
| `NewChatIcon` | 채팅 탭 새 채팅 | chats.jpg(슬롯 588) |
| `ScanIcon` | 더보기 탭 스캔 | 스크린샷 3 #27(슬롯 588) |
| `OpenChatAddIcon` | 지금 탭 오픈채팅 만들기 | #22(지금 탭은 아이콘 자리가 515/590/665 → `actionCenters`) |
| `MyBagIcon` | 쇼핑 탭 MY 가방 | #23(슬롯 588) |

세 아이콘(Scan·OpenChatAdd·MyBag)과 설정 점은 2026-12-11 에 #22·#23·#27 과 3배로 겹쳐 다시 보았다: 1 안으로 맞는다(compare/_tmp 에서 본 것, 숫자는 명세 2절).

### ChipTabs (`@/components/chrome/ChipTabs`)

| props | 타입 | 뜻 |
|---|---|---|
| `items` | `ChipItem[]` | `{ key, label, badge?, badgeGap?, icon?, iconGap?, testId? }` |
| `value` | string | 선택된 칩의 key |
| `onChange?` | (key) => void | 칩을 눌렀을 때 |
| `trailing?` | ReactNode | 칩들 뒤에 붙는 것(채팅 탭의 "+" 칩) |
| `rowHeight?` | number | 줄 높이(u). 기본 90(`CHIP_ROW_H`). 쇼핑은 87(칩 71 + 아래 16, docs/spec/shop.md 1절) |
| `testId?` | string | 줄의 `data-testid` |
| `scrollable?` | boolean | 줄을 가로로 스크롤(쇼핑 — 칩이 화면 밖까지 이어짐). 끝에 여백 19 를 붙인다. 기본 false |

- `badge` 는 글자 뒤(기본 간격 9 = 채팅 "안읽음"(chats.jpg), `badgeGap` 으로 바꿈). 2026-12-10 까지 기본값은 11(지금 탭 칩 근거)이었다.
- `icon` 은 글자 앞(기본 간격 9 = now.jpg 의 "취향저격 숏폼" 하트, `iconGap` 으로 바꿈).
- 줄 높이는 90(본문 251 부터). 친구·채팅·지금·더보기의 칩은 화면 폭 안에 다 들어가 스크롤되지 않는다.
- `ChipTag({ children })`(`@/components/chrome/ChipTag`): 칩 글자 뒤 노란 알약 표(쇼핑 "톡딜위크" 칩의 "쿠폰", 29.5 높이, 바탕 #fde401). `badge` 자리에 넣는다.
- `ChipIconButton({ label, children, onClick?, testId? })`: 71x71 둥근 아이콘 칩(바탕 #f2f2f2, 글자색 #696969).

### CountBadge (`@/components/chrome/CountBadge`)

빨간 숫자 배지(높이 29, 숫자 19u 굵게, 좌우 안쪽 8). `<CountBadge count={124} max={999} className="…" style={…} />`. 자릿수가 늘면 좌우로 늘어난다.
좌우 안쪽은 7.5 였는데 2026-12-11 에 스크린샷 3(#01·#22·#27)과 friends.jpg 의 하단 배지 가운데 줄에서 다시 재어 8 로 바꿨다("126"·"124" 폭 47.1, "24"·"25" 폭 38 — 명세 3절).
하단 탭 채팅 배지의 왼쪽 변도 탭 가운데 +10 → **+8.4**(228.0)로 고쳤다. 지금 배지는 +8(368.0) 그대로.

- `max?`(기본 999 = `LIST_BADGE_MAX`, `@/components/ui/Badge`): 이 수를 넘으면 `"999+"`. 카카오 고객센터 도움말("배지 카운트가 300개까지만 표시돼요.", https://cs.kakao.com/helps_html/1073209649)의
  "앱 아이콘·채팅 목록 999+, 채팅방 하나 300+" 중 채팅 목록 쪽을 따랐다(하단 채팅 배지·"안읽음" 칩은 모든 방의 합계). 탭 배지를 콕 집어 말한 곳은 없다.
- 지금 탭 배지도 같은 999+ 다(지금 탭 배지의 상한을 보여 주는 기준이 없다 — 가장 흔한 상한을 그대로 씀, 미확인).

### 탭 배지 값 (`@/components/chrome/tabBadgeValues`, `@/components/chrome/tabBadges`)

하단 탭 배지 셋(채팅 숫자·지금 숫자·더보기 빨간 점)과 채팅 탭 "안읽음" 칩 숫자. **첫 그림부터 맞는 숫자다**(기준 화면 숫자를 박아 두지 않는다 — 빈 계정은 처음부터 배지 없음).

| 훅·함수 | 값 | 쓰는 곳 |
|---|---|---|
| `useChatsBadgeCount()` | number — 채팅 배지 숫자. 0 이면 그리지 않는다 | **채팅 탭 "안읽음" 칩**: `badge: unread > 0 && <CountBadge count={unread} />` |
| `useTabBadgeValues()` | `{ chats, now, moreDot }` | 하단 탭(`BottomTabBar`) |
| `resolveTabBadges(stored, unreadTotal)` | 위 값(순수 함수) | 테스트 |
| `readUnreadTotal()` (`tabBadges`) | number — 안 읽은 수 합계(자동 값) | 훅 밖(편집 메뉴 "탭 배지" 시트의 처음 값) |

- 값이 오는 곳: 편집 메뉴 "탭 배지" 시트가 화면 내용 키 `chrome.tabBadges` 에 저장한 `{ now, moreDot, chats: number | null }`(키·기본값·형은 `@/components/edit/editMenuActions` 의
  `TAB_BADGES_KEY`·`TAB_BADGES_DEFAULT`·`TabBadgeContent`). 저장한 값이 없으면 `TAB_BADGE_CONTENT`(지금 24·더보기 점) + 채팅 자동.
  저장하면 다시 그리지 않아도 바로 바뀐다(`useContent`). 깨진 칸은 그 칸만 기본값으로 본다.
- 채팅 숫자: `chats` 가 숫자면 그 숫자(직접 정함), `null`·없음이면 **안 읽은 수 합계(자동)**. 하단 채팅 배지와 "안읽음" 칩은 늘 같은 숫자다(chats.jpg: 둘 다 124 — 진짜 앱에서 같은 수).
- 자동 값: `TabLayout` 이 저장소의 합계(`useUnreadTotal()`, `@/data/hooks`)를 읽을 때마다 적는다. 탭 틀은 어느 탭에서나 떠 있으므로 채팅 탭을 열지 않아도 맞다
  (데이터 플래그 `seedState=video` 면 128). 앱을 막 켜 아직 못 읽었으면 `prepareData()` 가 첫 화면 전에 읽어 둔 값(`getUnreadTotalSnapshot()`, `@/data/bootstrap`),
  채팅방에 갔다 와서 탭 틀이 새로 그려질 때는 마지막으로 읽은 값을 그 사이에 쓴다.
- `useTabBadges`(`tabBadges`)에는 자동 값(`auto`·`known`·`setUnreadTotal`)만 있다. 화면은 이 스토어를 직접 읽지 말고 위 훅을 쓴다.
  예전의 `now`·`moreDot`·`setChats`(쓰던 곳은 `BottomTabBar` 뿐), 그리고 `TabLayout` 이 적어 주던 호환 복사본 `chats`·`setShownChats`
  (첫 그림에서 0 이었다. "안읽음" 칩이 `useChatsBadgeCount()` 로 바꾼 뒤 읽는 곳이 없었다)는 지웠다(2026-12-10 cleanup).

### BottomTabBar, PromoTooltip, TabLayout

`TabLayout` 이 그려 주므로 화면 담당이 직접 쓸 일은 없다.

- 배지 값은 위 "탭 배지 값".
- 탭 이동은 움직임 없이 바로 바뀌고, 탭 화면은 새로 그려진다(스크롤은 맨 위부터).
- **하단 탭을 누를 때의 주소 기록**(`@/components/chrome/tabNavigation`, ARCHITECTURE 9절 "하단 탭 이동 기록"): 시작 탭은 친구.
  친구 → 채팅은 한 칸 쌓고(채팅에서 뒤로 = 친구), 채팅 → 친구는 떠나왔던 친구 칸으로 되돌아간다(친구에서 뒤로 = 앱 밖). 채팅 "안읽음"에서 채팅 탭은 채팅 탭 첫 칸으로 되돌아간다.
  되돌아갈 칸을 모르면(채팅 탭 주소로 바로 엶·새로 고침) 지금 칸을 바꾼다. 같은 탭을 빠르게 두 번 눌러도 한 칸만 쌓인다(쌓기·바꾸기는 `useNavigateOnce`(`@/app/navigation`), 그리고 기록 칸이 바뀌기 전 누름은 무시 — 1초 지나면 다시 받음).
  탭 안의 칩·시트·채팅방·검색이 기록을 쌓는 방법은 그대로다. 판단은 순수 함수 `planTabMove`(테스트 `tabNavigation.test.ts`).
- 하단 탭 버튼 `data-testid`: `tab-friends` `tab-chats` `tab-now` `tab-shop` `tab-more`. 다섯 칸 모두 `NavLink` 로 그 탭(`/friends` `/chats` `/now` `/shop` `/more`)에 간다
  (`TabDef.tab` 이 없는 칸만 아무 일 없는 `<button>` 으로 그리는데, 지금은 그런 칸이 없다).
- 앱을 연 직후 불러오는 중(video1 t001): `TabLayout` 이 플래그 `moreLoading`(더보기 탭이 그 순간을 그리는 검수용 플래그)을 읽어
  `<BottomTabBar loading />`(채팅·지금 배지와 더보기 점을 그리지 않음)·`<PromoTooltip iconPending />`(왼쪽 그림 자리는 남기고 그림만 숨김)으로 넘긴다(2026-12-11, docs/requests/more.md 1).
  두 prop 모두 기본 false — 평소 앱은 기다림을 재현하지 않으므로 이 플래그 밖에서는 켜지 않는다.
- 안내 말풍선(`PromoTooltip`): 기본으로 떠 있고 × 를 누르거나 **쇼핑 탭을 열면 닫힌다**(video1 t127 — `ShopTab` 이 `usePromoTooltip` 의 `dismiss` 를 부른다). 닫힌 상태는 메모리에만 있다(새로 고치면 다시 뜸).
  영상 3 과 스크린샷 3(2026-12-10)에는 말풍선이 한 번도 없다 — 쇼핑 탭을 이미 열었던 것인지, 행사가 끝난 것인지는 미확인이라 기본값은 그대로 둔다.

## 3. 화면 내용 (`@/components/chrome/content`)

ARCHITECTURE 10.1절대로 탭 틀이 그리는 광고·배지 값은 JSX 가 아니라 이 파일의 자료다. 편집 단계에서 저장소로 옮긴다.

| 이름 | 값 | 뜻 |
|---|---|---|
| `PROMO_TOOLTIP` | `{ text: '겨울맞이 더블 할인!' } \| null` | 하단 탭 위 안내 말풍선. `null` 이면 그리지 않는다. 문구가 길면 알약이 오른쪽으로 늘어나다 화면 끝에서 말줄임(기준에 없는 모습) |
| `TAB_BADGE_CONTENT` | `{ now: 24, moreDot: true }` | 하단 지금 배지(0 이면 숨김)·더보기 빨간 점의 **기본값**. 편집 메뉴 "탭 배지"로 바꾼 값(`chrome.tabBadges`)이 있으면 그 값(2절 "탭 배지 값") |

## 4. 플래그

| 이름 | 기본값 | 뜻 |
|---|---|---|
| `promoTooltip` | `true` | 하단 탭 위 안내 말풍선("겨울맞이 더블 할인!"). 스크린샷과 비교할 때는 `"flags": { "promoTooltip": false }` |
| `tabScrollBar` | `"auto"` | 탭 본문 스크롤 막대. `"show"` = 스크롤하지 않아도 늘 보임(스크롤 중인 기준 프레임과 겹쳐 볼 때), `"hide"` = 그리지 않음 |
| `moreLoading` | `false` | (더보기 담당 플래그, docs/api/more.md) 탭 틀도 읽는다: 켜면 하단 탭 배지·더보기 점과 말풍선 왼쪽 그림을 그리지 않는다(video1 t001) |

말풍선은 × 를 누르거나 쇼핑 탭을 열면 닫힌다(그 뒤로 안 나옴, 새로 고치면 다시 뜸 — 2절 "BottomTabBar, PromoTooltip, TabLayout"). `data-testid="promo-tooltip"`.
영상 프레임과 겹칠 때는 데이터 플래그 `"seedState": "video"` 를 함께 주면 하단·칩의 채팅 배지가 영상과 같은 128 이 된다(배지를 가릴 필요가 없다).

## 5. 긴 목록 가상화

본문 스크롤 요소는 TabScreen 이 갖고 있으므로, react-virtuoso 에는 그 요소를 `customScrollParent`(타입 `HTMLElement`, `react-virtuoso/dist/index.d.ts`)로 넘긴다. 이렇게 해야 머리 영역 숨김·캡처 도구의 스크롤이 그대로 동작한다.

```tsx
import { Virtuoso } from 'react-virtuoso'
import { useTabScroller } from '@/components/chrome/tabScroller'

function FriendList({ friends }: { friends: Friend[] }) {
  const scroller = useTabScroller()
  if (!scroller) return null // 첫 렌더에서는 아직 없다
  return (
    <Virtuoso
      customScrollParent={scroller}
      data={friends}
      itemContent={(_, f) => <FriendRow friend={f} />}
    />
  )
}
```

`FriendList` 는 `TabScreen` 의 children 안에 있어야 한다(컨텍스트로 받는다).

## 6. 색 이름 (`app/src/index.css` 의 `@theme`)

| 이름 | 값 | 쓰는 곳 | 클래스 예 |
|---|---|---|---|
| `ink` | #191919 | 본문·제목 글자, 상단바 아이콘, 선택 칩 바탕 | `text-ink` `bg-ink` |
| `ink-sub` | #595959 | 선택 안 된 칩 글자 | `text-ink-sub` |
| `ink-icon` | #696969 | 칩 안 회색 아이콘 | `text-ink-icon` |
| `chip` | #f2f2f2 | 선택 안 된 칩 바탕 | `bg-chip` |
| `surface` | #ffffff | 화면·상단바·하단 탭 바탕 | `bg-surface` |
| `tab-on` | #2f363e | 하단 탭 선택 아이콘 | `text-tab-on` |
| `tab-off` | #b8bcbf | 하단 탭 비선택 아이콘 | `text-tab-off` |
| `badge` | #ff472b | 빨간 배지·점 | `bg-badge` |
| `accent` | #fde500 | 강조 노랑 | `bg-accent` |
| `tooltip` | #434343 | 안내 말풍선 | `bg-tooltip` |

구분선·흐린 글자(목록의 미리보기 등)는 이 구역에서 재지 않았다. 화면 담당이 잰 값을 `text-[#…]` 로 쓴다.

## 7. 단위 변환 (`@/app/unit`)

```ts
import { getUnitPx, useUnitPx } from '@/app/unit'
const px = 120 * getUnitPx()   // 120u → px (지금 이 순간)
const unit = useUnitPx()       // 컴포넌트 안에서. 화면 폭이 바뀌면 다시 그린다
```

1u = `.app-frame` 폭 ÷ 720.

## 8. 탭 화면 하나를 만드는 전체 예

```tsx
import { Outlet, useNavigate, useSearchParams } from 'react-router'
import { ChipTabs } from '@/components/chrome/ChipTabs'
import { MainAppBar } from '@/components/chrome/MainAppBar'
import { TabScreen } from '@/components/chrome/TabScreen'
import { NewChatIcon, SearchIcon, SettingsIcon } from '@/components/icons/AppBarIcons'

export function ChatsTab() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const filter = params.get('filter') === 'unread' ? 'unread' : 'all'
  return (
    <>
      <TabScreen
        appBar={
          <MainAppBar
            title="채팅"
            actions={[
              { key: 'search', label: '검색', icon: <SearchIcon />, onClick: () => navigate('/search'), testId: 'chats-search' },
              { key: 'new', label: '새로운 채팅', icon: <NewChatIcon />, onClick: () => navigate('/chats/new'), testId: 'chats-new' },
              { key: 'settings', label: '설정', icon: <SettingsIcon />, testId: 'chats-settings' },
            ]}
          />
        }
        subBar={
          <ChipTabs
            value={filter}
            onChange={(key) => setParams(key === 'unread' ? { filter: 'unread' } : {}, { replace: true })}
            items={[
              { key: 'all', label: '전체' },
              { key: 'unread', label: '안읽음' },
            ]}
          />
        }
      >
        {/* 본문: 맨 위가 y 251 */}
      </TabScreen>
      <Outlet />
    </>
  )
}
```

친구·채팅 탭은 자식 주소(시트)를 위해 `TabScreen` 바깥에 `<Outlet />`(또는 ui 의 `<OverlayOutlet />`)을 둔다(`screens/friends/FriendsTab.tsx` 참고).

## 9. 친구 탭 보기 기억 (`@/components/chrome/friendsView`)

하단 탭 "친구" 는 앱을 연 뒤 처음에는 `/friends?view=feed`(소식), 그 뒤로는 마지막에 본 보기로 연다(ARCHITECTURE 9절).
친구 탭은 주소의 보기가 바뀔 때마다 `useFriendsView.getState().setView(view)` 를 부른다(지금 `FriendsTab` 이 `useEffect` 로 하고 있다. 친구 화면 담당은 이 연결을 지우지 않는다).

## 10. 검사 명세 (`tools/specs/chrome.json`)

| 이름 | 기준 | 보는 것 |
|---|---|---|
| `friends-top` · `chats-top` | friends.jpg · chats.jpg | 맨 위 머리 영역 + 하단 탭(본문 가림) |
| `chats-scrolled-header` | chats.jpg | 700 내렸다 300 으로 올린 뒤 머리 영역이 다시 다 보이는지 |
| `friends-scrolled-tabbar` | friends.jpg | 1200 내려 머리 영역이 숨은 상태의 하단 탭 |
| `chats-tooltip` | video1@73 | 안내 말풍선(데이터 `seedState=video` 로 배지 128) |
| `friends-press-add` · `chats-press-search` · `chats-press-new` | video1@28.2 · @87.2 · @103 | 아이콘을 누른 채의 회색 원(아이콘 가운데에서 `pointerdown` 만 보냄) |
| `friends-scrollbar-top` | video1@8.3 | 맨 위 상태의 스크롤 막대(250.5..267, 친구 1496명이라 가장 짧은 16.5). 막대 둘레 15x50 만 비교, 플래그 `tabScrollBar: "show"` |
| `friends-scrollbar-header` | video1@9.605 | 머리 영역이 92 숨은 순간 트랙이 함께 올라가 막대가 159 에 있는지. 막대 둘레 15x60 만 비교 |
| `friends-top-s3` · `now-top-s3` · `shop-top-s3` · `more-top-s3` | 스크린샷 3 #01 · #22 · #23 · #27 | 다섯 탭의 상단바(스캔·오픈채팅 만들기·MY 가방·설정 점)와 하단 탭. 넷 모두 플래그 `promoTooltip: false`(스크린샷 3 에는 말풍선이 없다 — `shop-top-s3`·`more-top-s3` 은 2026-12-11 에 더함). 캡처 단계에서 `window.__talkEdit.setContent('chrome.tabBadges', { now: 24, moreDot: true, chats: 126 })` 로 배지를 기준 값으로 맞춰 배지 알약·숫자까지 견준다(2026-12-11 — 전에는 배지 칸 190×38 을 가렸다). `friends-top-s3` 은 상단바 셋째 그림도 #01 과 같은 파랑 쿠폰(`friends.topbarGift` ← `/assets/friends/topbar-coupon.png`)으로 바꾸고 내 이름 칸(104,82,130,46 — 개인정보, 홍길동)만 가린다. 본문 가림, `tol` 28 |

## 편집 모드

- **켜고 끄기**: 채팅 탭 제목 "채팅"(`MainAppBar` 의 `title`, `EditTrigger`)을 빠르게 3번 누르면 켜지고, 다시 3번이면 꺼진다(토스트 "편집 모드를 켰습니다/껐습니다").
  친구 탭은 `leading` 안의 내 이름 글자(friends 의 `MyProfile`). 한 번·두 번·느린 세 번(누름 사이 0.4초 이상 — `tripleTap.ts` 의 TRIPLE_TAP)은 아무 일 없다. 주소는 바뀌지 않는다.
- **탭 틀은 편집 모드에서 그림이 바뀌지 않는다**(알약·"+" 는 `EditHost`). 끄면 편집 흔적이 남지 않는다.
- **탭 배지**: 알약 → 편집 메뉴 "탭 배지" 시트에서 채팅(자동/숫자)·지금 숫자·더보기 점을 고친다. 저장하면 바로 하단 탭과 "안읽음" 칩에 보인다(999 넘으면 "999+", 0 이면 숨김).
  자동을 켜면 안 읽은 수 합계로 돌아가고, "기본값으로" 는 저장 값을 지운다(지금 24 · 더보기 점 · 채팅 자동). 값이 오는 곳은 2절 "탭 배지 값".
- **빈 계정**: 채팅 배지·칩 숫자가 처음부터 없다(합계 0). 지금 24 · 더보기 점은 기본값이라 보인다(EDITING 1절). 시트로 숫자를 넣으면 빈 계정에서도 보인다.
- 확인(verify-shared, 2026-12-10, playwright): 위 흐름을 예시 데이터·빈 계정에서 해 봄. 새 브라우저로 열어 하단 탭이 처음 그려진 프레임부터 맞는 숫자(예시 "124")인지 매 프레임 기록.
