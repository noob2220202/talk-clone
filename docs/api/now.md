# 지금 탭·오픈채팅방 사용법 (`app/src/screens/now/`, `app/src/screens/room-open/`)

주소 `now`(하단 탭 "지금", `NowTab`)와 `open/:openId`(오픈채팅방, `OpenRoomPage`)의 화면. 담당: now 묶음.
명세는 `docs/spec/now.md` · `docs/spec/room-open.md`, 검사는 `tools/specs/now.json` · `tools/specs/room-open.json`.
다른 묶음에 바라는 것은 `docs/requests/video3-now.md`.

## 1. 내용 키(content 표, `@/data/content`)

| 키 | 값 | 종류 | 값이 없을 때 |
|---|---|---|---|
| `now.banner` | `NowBanner`(`screens/now/content.ts`) | 화면 내용(광고) | 광고 묶음의 배너(플래그 `nowAds`, 기본 `shot` = 스크린샷 3 #22) |
| `now.ads` | `NowAd[]` | 화면 내용(광고) | 광고 묶음의 광고 줄 3개 |
| `now.rows` | `OpenChatRow[]` | 사람이 만든 내용(오픈채팅 목록 줄) | 예시 데이터에서 시작한 계정 → 예시 25줄(`sample.ts`), 빈 계정 → 없음 |
| `now.openRooms` | `OpenRoom[]`(`screens/room-open/content.ts`) | 사람이 만든 내용(오픈채팅방과 글) | 예시 계정 → 예시 두 방 open-1·open-2(`buildSampleOpenRooms`), 빈 계정 → 없음 |

- 오픈채팅은 데이터 층(`data/types.ts`)에 없어서 사람이 만든 내용도 content 표에 둔다(요청 1). 빈 계정 만들기는 모든 표를 비우므로 이 키들도 지워진다.
- 저장소는 꼴을 깊이 보지 않으므로 읽을 때마다 `sanitizeBanner` · `sanitizeAds` · `sanitizeRows` · `sanitizeOpenRooms` 가 칸마다 다듬는다(틀린 칸은 기본값, 객체가 아닌 줄은 뺌).
- 저장은 늘 목록 전체를 한 번에(`setContent(key, 전체)` — `@/data/edit`). 줄 하나 고치기도 전체를 다시 쓴다.
- 줄의 `openId` 가 방 id 와 같으면 줄을 눌러 그 방으로 들어간다. 방이 없으면(지워졌거나 빈 값) 눌림 표시만.
- 예시 줄·예시 방(값이 없을 때)은 저장하지 않고, 앱을 열 때마다 그때의 앱 시계로 만든다(`sampleRows()` · `sampleOpenRooms()` 가 그 실행 동안만 기억).
  데이터 층의 예시처럼 심은 때에 묶이지 않아 다른 날 다시 열면 "어제" 같은 표기가 그날 기준으로 다시 정해진다. 화면이 저절로 `setContent` 하면 데이터 종류가 'user' 로 바뀌므로 저장하지 않는다(요청 6 — 데이터 층이 심은 시각을 남겨 주면 그 시각으로 만든다). 편집으로 저장하면 그때의 목록 전체가 남는다.

## 2. 지금 탭 부품 (`screens/now/`)

| 파일 | 내보내는 것 | 하는 일 |
|---|---|---|
| `NowTab.tsx` | `NowTab()` | 화면 전체. 공용 `TabScreen` + `MainAppBar`("지금", 아이콘 가운데 515·590·665, 검색 → `/search`) + `ChipTabs`("오픈채팅" + `useTabBadgeValues().now` 배지 / "숏폼") + 배너 + 목록 + 편집 "+" |
| `NowBanner.tsx` | `NowBanner({ banner, hidden? })` | 맨 위 광고 배너(30,262,660,187). 비운 줄은 빠지고 나머지가 세로 가운데. `hidden` 이면 같은 높이의 빈 자리(불러오는 중). 편집 모드에서 누르면 배너 시트 |
| `OpenChatRow.tsx` | `OpenChatRow({ row, now, onEnter, onEdit })` | 오픈채팅 줄 하나(그림·왕관·이름·인원 수·알림 끔·미리보기 2줄/이모티콘·시각·안 읽은 수/"N"·흐림). 안 읽은 수는 공용 `Badge` 와 같은 꼴을 좌우 여백 11 로 직접 그린다(#22 폭 46, `ROOM_BADGE_MAX` 300 넘으면 "300+"). 누르면 `onEnter(row.openId)`(빈 값이면 부르지 않음). 편집 모드에서 오른쪽 연필 → `onEdit(row)` |
| `NowAdRow.tsx` | `NowAdRow({ ad, index })`, `NowSkeletonRow()` | 광고 줄(그림·제목·AD·광고주·알약 단추), 불러오는 중의 회색 자리 줄. 편집 모드에서 광고 줄을 누르면 광고 줄 시트 |
| `list.ts` | `buildItems(rows, ads)`, 형 `NowItem` | 줄을 시각의 늦은 순으로 놓고 광고를 `afterRows` 자리에 끼운다. 줄이 `afterRows` 개보다 적으면 그 광고는 뺀다 |
| `useNowContent.ts` | `useNowBanner()`, `useNowAds()`, `useOpenChatRows()`, `readNowBanner()`, `readNowAds()`, `adSetDefaults()`, `useSampleAccount()`, `sampleRows()` | 내용 읽기. `useOpenChatRows`·`useSampleAccount` 는 계정을 읽는 동안 `undefined` |
| `sheets.ts` | `openBannerSheet()`, `openAdsSheet()`, `openRowSheet(row, { rows, rooms, openRooms })`, `openNewRowSheet({ rows, rooms, openRooms })`, 형 `OpenRoomChoice` | 편집 시트(4절) |
| `content.ts` | 키 3개, 형 `NowBanner`·`NowAd`·`OpenChatRow`·`BannerImageBox`·`NowAdSet`·`NowAdSetKey`, `NOW_AD_SETS`, `BANNER_IMAGE_BOX`, `TITLE_SIZE_MIN`·`TITLE_SIZE_MAX`, `isAdSetKey`, `isBuiltInPicture`, `sanitize…` | 내용의 꼴과 기본 광고 묶음 셋(`shot`·`video3a`·`video3b`). `NowBanner.titleSize` = 배너 제목 글자 크기(u, 10~36 — 밖이거나 없으면 묶음의 값: shot 27.5, video3a·video3b 27) |
| `sample.ts` | `buildSampleRows(anchor)` | 예시 25줄(앱 시계 기준 "며칠 전 몇 시") |
| `metrics.ts` | `BANNER_GAP_TOP`, `BANNER_H`, `LIST_GAP_TOP`, `ROW_MIN_H`, `ROW_PAD_TOP`·`ROW_PAD_BOTTOM`, `TITLE_LINE_H`(`_WITH_COUNT`), `LINE_H`, `AVATAR_*`, `TEXT_LEFT`·`TEXT_RIGHT`, `TITLE_INK`·`SUB_INK` | 잰 치수(근거는 주석) |
| `icons.tsx` | `CrownCircleIcon`, `MuteIcon`, `EyebrowChevronIcon` | 왕관 원, 알림 끔(채팅 탭의 알림 끔과 같은 모양·수치를 이 탭에 따로 둠 — 다른 구역 내부 부품을 빌리지 않으려고), 배너 머리줄 꺾쇠(SVG) |

## 3. 오픈채팅방 부품 (`screens/room-open/`)

| 파일 | 내보내는 것 | 하는 일 |
|---|---|---|
| `OpenRoomPage.tsx` | `OpenRoomPage()` | 주소의 방을 찾아 `OpenRoomView`. 계정을 읽는 동안 아무것도 그리지 않음. 처음부터 없는 방이면 `/now` 로 바꿔 간다(replace), 보던 중 지워지면 들어오기 전 칸으로 한 칸 뒤로(일반 방 `RoomPage` 와 같은 규칙). 방 id 마다 새로 그린다(대화상자가 들어올 때마다 뜸) |
| `OpenRoomView.tsx` | `OpenRoomView({ room, rooms })` | 화면 전체: 방 배경 → 글 목록(`data-scroll-root`, 맨 아래부터. 맨 아래에 있는 동안은 높이가 바뀌어도 맨 아래에 남고, 글 수가 늘면(편집 "+") 위로 올려 보던 중이어도 맨 아래로) → 상단바 → ↳ 단추(`commentsButton`) → "대화할 수 없는 상태입니다." 줄 → 대화상자(공용 `AlertDialog`, `state` 에 따라 kicked/deleted). 뒤로 = `useGoBack('/now')` |
| `OpenRoomAppBar.tsx` | `OpenRoomAppBar({ room, theme, onBack, onEditRoom })` | 상단바(뒤로 · 이름 + 인원 수 · "공유하기 ∨" · 검색 · 메뉴). 이름이 길면 이름만 "…"(제목 줄 끝 x 503.5). 이름 = 편집 모드 트리거(`EditTrigger`), 편집 모드에서 제목 줄 끝에 연필(`onEditRoom`) |
| `rows.ts` | `buildOpenRows(messages, notice)`, `sideOf(message)`, 형 `OpenRow`·`OpenMessageRow`·`OpenDateRow`·`OpenNoticeRow`·`OpenSystemRow`·`OpenSide` | 글 → 줄. 시각 순, 날짜 바뀜에 날짜 줄, 첫 날짜 줄 뒤 운영정책 상자(`notice`), 일반 방 묶음 규칙(같은 사람·같은 날·같은 분)과 간격(room `GAP`), 안내 줄은 묶음을 끊음. 글이 없으면 줄도 없음 |
| `OpenRowView.tsx` | `OpenRowView({ row, theme, onEdit })` | 줄 하나: 날짜 줄(room `DateDividerRow`), 운영정책 상자, 가운데 안내 줄, 말풍선(room `TextBubble`)·댓글 말풍선(room `BubbleShell` + 머리·원래 글·구분선·본문)·"댓글 N" 알약·방장 표시. 편집 모드에서 글·안내 줄을 누르면 `onEdit(message)` |
| `sheets.ts` | `openOpenRoomSheet(room, rooms)`, `openOpenMessageSheet(room, message, rooms)`, `openNewOpenMessageSheet(room, rooms)`, `newOpenRoom(title, memberCount)` | 편집 시트(4절). `newOpenRoom` 은 새 id(`newId('open')`), 초록·kicked·글 없음 |
| `content.ts` | `OPEN_ROOMS_KEY`, `OPEN_TEXT`, 형 `OpenRoom`·`OpenMessage`·`OpenRoomThemeKey`·`OpenRoomState`, `buildSampleOpenRooms(anchor)`, `sanitizeOpenRooms(value)` | 내용의 꼴, 고정 문구(대화상자·"공유하기"·"[이름]에게 댓글"·"댓글 N"·운영정책 글·"대화할 수 없는 상태입니다."), 예시 두 방 |
| `useOpenRooms.ts` | `useOpenRooms()`, `sampleOpenRooms()` | 방 목록 읽기(계정을 읽는 동안 `undefined`) |
| `theme.ts` | `OPEN_THEMES`, 형 `OpenRoomTheme` | 초록·보라 색 묶음. `room` 칸은 일반 방 부품이 읽는 `RoomTheme` |
| `metrics.ts` | `APPBAR`, `COMMENT_PILL`, `COMMENT`, `SYSTEM_PILL`, `NOTICE`, `BLOCKED`, `FLOATING`, `FLOATING_SHADOW`, `HOST_BADGE` | 오픈채팅방에서만 쓰는 치수(나머지는 room `metrics.ts`) |
| `icons.tsx` | `CommentArrowIcon`, `FloatingArrowIcon`, `BlockedIcon`, `HostBadgeIcon`, `ShareChevronIcon` | SVG |

빌려 쓰는 일반 방 부품(고치지 않음): `BubbleShell`·`TextBubble`(`room/Bubble`), `DateDividerRow`(`room/MessageRowView`), `useTightWidth`, `BackIcon`·`SearchIcon`·`MenuIcon`(`room/icons`), `GENERAL_THEME`, room `metrics.ts` 의 `APPBAR_H`·`PILL`·`PILL_BOTTOM_GAP`·`INPUT_AREA_H`·`LIST_BOTTOM_GAP`·`LIST_TOP_GAP`·`GAP`·`OTHER`·`MINE_RIGHT`·`BUBBLE`·`TIME`·`REPLY`.

## 4. 편집 모드

| 자리 | 여는 것 | 칸 | 동작 |
|---|---|---|---|
| 지금 탭 배너 | `openBannerSheet` (`edit-sheet-now-banner`) | 머리줄 그림·글, 제목, 제목 글자 크기(`edit-number-titleSize`, 10~36), 부제, 작은 글, 오른쪽 그림, 그림 자리(왼쪽·위·폭·높이) | 기본값으로, 광고 줄 고치기 |
| 광고 줄 | `openAdsSheet` (`edit-sheet-now-ads`) | 목록: 자리(`afterRows`), 광고주 그림, 제목, 광고주 이름, 단추 글자 | 기본값으로 |
| 오픈채팅 줄 연필 | `openRowSheet` (`edit-sheet-now-row`) | 방 이름, 방 그림, 왕관, 인원 수, 알림 끔, 미리보기, 이모티콘 그림, 시각, 안 읽은 수, "N", 흐림, 들어갈 방(없음 + 지금 있는 방) | 삭제, 새 오픈채팅방 만들어 잇기(줄 이름·인원 수로 빈 방을 만들어 이 줄에 이음), 목록 기본값으로 |
| 지금 탭 "+" | `openNewRowSheet` (`edit-sheet-now-new-row`) | 위와 같음(시각 = 지금 → 맨 위) | 이름이 비면 저장 안 됨 |
| 방 상단바 연필 | `openOpenRoomSheet` (`edit-sheet-room-open`) | 방 이름, 인원 수, "공유하기" 줄, 방 색(초록·보라), 들어가면 뜨는 창(kicked·deleted), ↳ 단추, 운영정책 상자 | 삭제(방과 글 — 확인 창), 오픈채팅방 모두 기본값으로 |
| 방의 글·안내 줄 | `openOpenMessageSheet` (`edit-sheet-room-open-message`) | 종류(말풍선·안내 줄), 보낸 사람(비우면 나), 그림, 방장 표시, 글, 시각, 댓글 대상·원래 글, "댓글 N" | 삭제 |
| 방 "+" | `openNewOpenMessageSheet` (`edit-sheet-room-open-new-message`) | 위와 같음(시각 = 지금, 보낸 사람 = 마지막 말풍선의 사람) | |

- 편집 모드 켜고 끄기: 지금 탭은 제목 "지금"(chrome `MainAppBar`), 방은 방 이름을 3번 누름. 편집 모드가 꺼져 있으면 `Editable` 은 자식을 그대로 그린다(화면 차이 없음).
- 줄 자체는 편집 모드에서도 평소처럼 눌러 방으로 들어간다(줄 시트는 연필로).

## 5. 플래그(검사용 — 기본 동작은 플래그 없이 완전하다)

| 플래그 | 값 | 뜻 |
|---|---|---|
| `nowLoading` | `true` | 지금 탭 본문이 빈 흰 면(영상 3 f1334) |
| `nowAdPlaceholder` | `true` | 배너 자리가 비고 광고 줄이 회색 자리(f1337~f1340) |
| `nowAds` | `shot`(기본) · `video3a` · `video3b` | 광고 묶음(#22 · f1367 · f3386). 바꾼 값(`now.banner`·`now.ads`)이 있으면 그것이 이긴다 |
| `openRoomLoading` | `true` | 오픈채팅방 글이 아직 없는 순간(video1 t116) |

## 6. 선택자(`data-testid`)

- 지금 탭: `now-search`, `now-chip-openchat`, `now-chip-shortform`, `now-banner`, `now-banner-image`, `now-list`, `now-row-<openId 또는 줄 id>`(예 `now-row-open-1`), `now-row-fresh`, `now-row-unread`, `now-row-ad-<광고 순번>`, `now-row-skeleton`, 편집 `now-row-edit-<줄 id>`, `now-edit-add`.
- 오픈채팅방: `room-open`(뿌리, `data-open-id`), `room-open-appbar`, `room-open-back`, `room-open-title`, `room-open-member-count`, `room-open-share`, `room-open-search`, `room-open-menu`,
  `room-open-floating`, `room-open-blocked`, `room-open-dialog`(+ `-cancel` · `-join` · `-ok`), 글 줄 `[data-open-message="<글 id>"]`, `room-open-comment`, `room-open-comments`, `room-open-system`, `room-open-notice`, `room-open-host`, 편집 `room-open-edit-pencil`, `room-open-edit-add`.
