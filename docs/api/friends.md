# 친구 탭(friends) 사용법

친구 탭은 `/friends`(친구 보기)다. 같은 탭의 소식 보기(`/friends?view=feed`)는 `docs/api/feed.md`. 잰 값·근거는 `docs/spec/friends.md`,
편집 단계 설계는 `docs/EDITING.md`, 편집 부품 쓰는 법은 `docs/api/edit.md`, 데이터 쓰기 함수·시계·화면 내용·사진은 `docs/api/data.md` E1~E4.

## 1. 파일 (`app/src/screens/friends/`)

| 파일 | 하는 일 |
|---|---|
| `FriendsTab.tsx` | 탭 화면: 상단바(내 프로필 + 아이콘 넷)·칩(친구·소식)·본문(ViewSlider). 톱니 → 메뉴(공용 `PopoverMenu`, 항목 멀티프로필·친구 목록 편집·친구 관리·전체 설정. `friends-menu-*`). 전체 설정(`friends-menu-settings`)은 메뉴가 닫힌 뒤(`onExited`) 설정 화면 `/settings` 로 간다 — 기준 영상에는 없는 진입(웹 근거, 명세 9.8.3), 일반·편집 모드 같음. 나머지 셋은 기준에 다음 화면이 없어 누르면 닫히기만. 편집 모드의 "+"(친구 추가), 친구 시트를 줄들에 내려 주는 `FriendSheetContext`, 검사용 플래그 `friendsLoading` |
| `MyProfile.tsx` | 상단바 왼쪽 내 그림 + 이름. 누르면 `/profile/me`(이름을 누르면 숨은 3번 누름을 0.4초 기다린 뒤). 누름 표시는 누른 자리에서 퍼지는 칸 물결(공용 `Pressable` `rectFrom="pointer"`, video3 k015 — 2026-12-11 후속 통합). 이름 = 숨은 편집 트리거, 그림 = 편집 모드에서 내 프로필 시트 |
| `FriendsPanel.tsx` | 친구 본문(배너 → 업데이트 프로필 → 생일인 친구 → 친구 목록) |
| `AdBanner.tsx` · `UpdatedProfiles.tsx` · `BirthdaySection.tsx` · `FriendListSection.tsx` · `FriendRow.tsx` · `ListRow.tsx` · `SectionHeader.tsx` | 구역·줄 |
| `bannerReveal.ts` | 다시 들어올 때 배너가 늦게 나타나는 잰 표(`BANNER_REVEAL_TRACK` — ms · 옅기 · 배율)와 Web Animations 키프레임(`bannerRevealAnimation`), 표 값 읽기(`bannerRevealAt`), 검사 캡처가 움직임을 멈춰 세우는 때 `BANNER_REVEAL_AT`(f4420 134.5 · f4437 587.3 ms — f4416 부터). 플래그 `friendsLoading='banner-v3'` 일 때만 `AdBanner` 가 쓴다(그림 `data-testid=friends-banner-reveal`) |
| `IndexBar.tsx` · `indexLabels.ts` | 오른쪽 색인 막대·글자 풍선 |
| `content.ts` | 화면 내용의 기본값·키(`FRIENDS_CONTENT_KEY`)·다듬기(`sanitize…`) |
| `friendSheets.ts` | 친구 시트(`openFriendSheet`, `openNewFriendSheet`), 값 바꾸기(`toFriendView`, `toFriendFields`, `normalizeBirthday`), `useFriendSheetOpener`·`FriendSheetContext`·`useFriendSheet` |
| `contentSheets.ts` | 화면 내용 시트(배너·업데이트 광고 칸·선물 그림·생일 확인 줄·추천친구·채널 줄) |
| `ContentImage.tsx` | 화면 내용에서 고른 사진을 90 프로필 자리에 그리는 `PickedAvatar` |
| `friendsData.ts` · `ViewSlider.tsx` · `slide.ts` · `useRecentScroll.ts` · `metrics.ts` · `icons.tsx` | 데이터 묶음·보기 전환·치수·아이콘 |

- 사람 데이터는 데이터 층 훅으로 읽는다: `useFriends`(이름 순), `useFriendCount`, `useUpdatedFriends`(`profileUpdatedAt` 최근 순), `useMe`.
  생일 구역은 `useFriends` 의 목록에서 생일이 앱 시계의 오늘·어제인 친구를 고른다(`friendsData.ts` 의 `useFriendsPanelData` → `birthdays: BirthdayEntry[]` = `{ friend, day: 'today' | 'yesterday' }`, 오늘 먼저·각각 이름 순).
  오늘 생일을 따로 읽는 `useBirthdayFriends` 와 섞지 않는다(두 읽기가 따로 바뀌는 순간 같은 친구가 두 줄로 그려졌다).
- 친구 줄(`FriendRow`)을 누르면 `/profile/<친구 id>`(기준에 없는 진입 — 명세 9.3). 편집 모드에서는 친구 시트.
  그래서 머리줄 숫자(업데이트 N · 생일인 친구 N · 친구 N)와 구역의 줄은 데이터를 고치면 바로 따라 바뀐다. 생일의 "오늘"은 앱 시계를 따른다.
- 플래그: `friendsIndexHold`(색인 글자를 누른 상태), `friendsIndexBarPinned`(막대 숨기지 않음), `friendsLoading`(`'entry'`·`'banner'` 불러오는 중 모습, `'banner-v3'` 다시 들어올 때 배너만 450ms 흰 자리 → 0.2초 동안 커지며 짙어짐 — video3 k113, 2026-12-11). 명세 8절 · 9.8.2.

## 2. 편집 모드

편집 모드를 켜는 법·알약·편집 메뉴·시계는 `docs/api/edit.md`(EDITING 1절). 친구 탭에서는 아래를 바꾼다. 편집 모드를 끄면 점선·"+"·알약이 하나도 남지 않는다
(평소 화면은 같은 요소를 그린다 — `Editable`·`EditTrigger` 는 감싸는 요소를 만들지 않는다).

숨은 트리거: 상단바의 **내 이름 글자**를 빠르게 3번 누르면 켜고 끈다(다른 탭의 제목 글자와 같은 자리. `data-testid="friends-my-name"`).

### 무엇을 어디서

| 누르는 곳(편집 모드) | 열리는 것 | 바꾸는 것 |
|---|---|---|
| 상단바 내 그림(`friends-my-avatar`) | **내 프로필** 시트(`edit-sheet-me`, 편집 메뉴의 "내 프로필 편집"과 같은 것) | 이름, 사진(기본 그림 세 색·사진), 상태 메시지, 카카오톡 아이디 |
| 친구 줄(목록 — 가상화된 줄도 같다), 생일 줄, 업데이트 프로필 칸 | **친구** 시트(`edit-sheet-friend`) | 이름, 사진, 상태 메시지, 생일(월-일), 전화번호, "업데이트 프로필에 보이기", 친구가 된 시각. "삭제", "1:1 채팅" |
| 오른쪽 아래 "+"(친구 보기일 때만) | **친구 추가** 시트(`edit-sheet-friend-new`) | 같은 필드. 처음 값: 이름 빈칸, 파란 기본 그림, 시각 지금(시계) |
| 맨 위 광고 배너(`friends-banner`) | **친구 탭 배너** 시트(`edit-sheet-friends-banner`) | 배너 그림. "기본값으로", "업데이트 광고 칸", "생일 확인 줄", "추천친구·채널 줄"(각 시트로) |
| 업데이트 프로필의 광고 칸(`friends-update-ad`) | **업데이트 광고 칸** 시트(`edit-sheet-friends-update-ad`) | 보이기(끄면 광고 칸 없음), 이름, 그림, 자리(친구 몇 명 뒤). "기본값으로" |
| 상단바 선물 그림(`friends-topbar-gift`) | **상단바 선물 그림** 시트(`edit-sheet-friends-topbar-gift`) | 그림. "기본값으로(선물 상자)"(`…-action-0`), "쿠폰 그림으로"(`…-action-1`, #01 의 파랑 쿠폰 `TOPBAR_COUPON_SRC`) |
| "친구의 생일을 확인해 보세요." 줄(`friends-birthday-check`) | **생일 확인 줄** 시트(`edit-sheet-friends-birthday-check`) | 글자, 그림. "기본값으로" |
| 추천친구·채널 줄(`friends-recommend`, `friends-channel`) | **추천친구·채널 줄** 시트(`edit-sheet-friends-shortcuts`) | 줄 목록(추가·순서·빼기). 한 줄마다 제목, 제목 뒤 숫자, 그림. "기본값으로" |

- **생일**: `12-25`, `12/25`, `12.25`, `1225`, `3-1` 꼴을 받아 `MM-DD` 로 저장한다(`normalizeBirthday`). 없는 날(13월, 4월 31일 …)은 "생일은 12-25 꼴(월-일)로 적어 주세요" 알림을 띄우고 시트를 닫지 않는다. 비우면 생일 없음.
  오늘(앱 시계)과 같으면 "생일인 친구"에 나온다. 편집 메뉴의 "시계"로 날짜를 옮기면 다시 열지 않아도 바로 바뀐다.
- **업데이트 프로필에 보이기**: 켜면 `profileUpdatedAt` 을 지금(앱 시계)으로 적어 업데이트 줄 맨 앞에 나오고, 이미 켜져 있던 친구는 원래 시각을 지킨다. 끄면 그 칸을 지운다(줄에서 빠짐).
- **이름**을 바꾸면 목록의 자리(가나다순)·색인 막대의 칸도 바뀐다. 1:1 방의 제목도 따라 바뀐다(`updateFriend` 가 함께 고친다 — data.md E2).
- **전화번호**는 숫자만 남겨 저장한다. "연락처로 추가"(friend-add)에서 이 번호로 찾는다.
- **삭제**: 친구 목록에서 지운다. 대화(1:1 방)는 남는다.
- **1:1 채팅**: 그 친구와의 1:1 방(없으면 빈 방을 만든다 — 평소 기능의 `openDirectRoom`)으로 들어간다. 친구 탭 위에 쌓으므로 방에서 ← 하면 친구 탭으로 돌아온다.
- **화면 내용**(아래 3절)의 사진 칸: "사진 고르기"로 앨범 사진, "지우기"로 비운다. 비우면 배너는 옅은 회색 자리(#f4f4f4), 프로필 자리는 같은 색의 아바타 모양 칸, 선물 그림은 빈 칸이 된다(누를 자리는 그대로라 다시 고칠 수 있다).
- 화면에서 없어질 수 있는 칸(광고 칸을 숨김 · 오늘 생일인 친구가 없어 생일 구역이 없음 · 추천친구·채널 줄을 모두 뺌)은 늘 보이는 **배너 시트의 단추**로 다시 연다.
- **배너·선물 그림의 점선**: `Pressable`(배너)·위치 지정된 그림(선물)은 칸의 점선보다 나중에 칠해져 그림이 점선을 덮는다(배너는 곱하기 섞기로 점선이 검게 — 잰 값 #050d19).
  그래서 편집 모드에서만 칸에 `isolate`, 그림에 `-z-1`(그 칸 맨 아래)을 더한다(`AdBanner.tsx`·`icons.tsx`, verify-friends). 평소 모드의 클래스는 그대로다.
- **빈 계정**: 친구 0명이면 머리줄 "친구 0" + 추천친구·채널 줄만 보인다(업데이트·생일 구역과 색인 막대 없음). 내 이름은 "나". "+"로 첫 친구를 만든다.
- 즐겨찾기 구역은 기준에 없어 만들지 않았다(EDITING 4절의 "즐겨찾기 구역"은 해당 없음).

### 쓴 함수

| 함수 | 어디서 |
|---|---|
| `addFriend` · `updateFriend` · `deleteFriend` (`@/data/edit`) | 친구 시트·친구 추가 시트 |
| `openMyProfileSheet` (`@/components/edit/editMenuActions`) → `updateMe` | 내 프로필 시트 |
| `setContent` · `resetContent` (`@/data/edit`), `readContent` · `useContent` (`@/data/content`) | 화면 내용 시트, 화면 |
| `useImageSrc` (`@/data/images`), `Avatar` | 화면 내용 사진 그리기(`'img:<id>'` → 주소, 자산 경로는 그대로) |
| `openDirectRoom` (`@/data/actions`) | "1:1 채팅" |
| `now` (`@/lib/clock`) | 새 친구의 친구가 된 시각, "업데이트 프로필에 보이기"를 새로 켠 시각 |
| `openEditSheet` · `Editable` · `EditTrigger` · `EditAddButton` (`@/components/edit/*`) | 시트·누름·숨은 트리거·"+" |
| `useNavigateOnce` (`@/app/navigation`) | 사람+ · 칩(빠르게 두 번 눌러도 기록 한 칸) |

시트의 값은 저장 꼴 그대로가 아니다(docs/api/edit.md 5절의 "보기 좋은 꼴"):

```ts
// friendSheets.ts
type FriendView = { name: string; avatar: AvatarSpec; statusMessage: string; birthday: string; phone: string; updated: boolean; addedAt: number }
toFriendView(friend)                              // Friend → 시트 값(없는 칸은 빈 글자, updated = profileUpdatedAt 이 있는지)
toFriendFields(view, previousUpdatedAt, now())    // 시트 값 → Friend 칸(틀리면 Error). 빈 글자 → undefined(updateFriend 가 그 칸을 지움)
normalizeBirthday('3/1')                          // '03-01'. 빈 글자 → undefined, 알아볼 수 없으면 null
```

줄에서 친구 시트를 여는 법: 줄은 `useFriendSheet()` 로 받은 함수를 부른다. FriendsTab 이 `FriendSheetContext` 로 "1:1 채팅" 이동(navigate)까지 넣은 함수를 내려 준다
(줄마다 `useNavigate` 를 부르면 주소가 바뀔 때마다 memo 한 줄까지 다시 그리게 되어서).

## 3. 화면 내용 키 (content 표)

기본값은 `content.ts`, 바꾼 값만 저장소 content 표에 둔다(`useContent(키, 기본값)` — 바꾼 값이 없으면 기본값 그대로라 평소 화면이 기준과 같다).

| 키 | 값의 꼴 | 기본값 | 뜻 |
|---|---|---|---|
| `friends.banner` | `{ src: string; label: string }` | `BANNER`(screenshots3 #01 의 보험 광고 `ad-banner-insurance.png`) | 맨 위 배너. `src` 는 자산 경로 또는 `'img:<id>'`, 빈 글자면 회색 자리. 고른 사진은 660×187 을 꽉 채워 자른다. `label` 은 화면 읽기용 이름. 옛 기준의 `ad-banner-bmart.png` 는 옛 검사가 이 키로 넣는다 |
| `friends.updateAd` | `{ name: string; src: string; position: number } \| null` | `UPDATE_AD`(#01 "NICE지키미" `update-ad-nice.png`, 친구 2명 뒤) | 업데이트 프로필 줄 사이 광고 칸. `null` = 광고 칸 없음. 자산 그림은 원래 크기(97×97)로 칸 가운데 − 49.5 · 위 12.5, 칸 폭 = 이름 폭 + 8.5(최소 129, 이름은 150 에서 말줄임). 고른 사진은 친구 칸과 같은 90 아바타 모양 |
| `friends.topbarGift` | `{ src: string; label: string }` | `TOPBAR_GIFT`(선물 상자) | 상단바 셋째 그림. 시트 단추로 `TOPBAR_COUPON_SRC`(#01 쿠폰)를 넣는다. 고른 사진은 48×48 칸 안에 다 들어가게(`object-contain`) |
| `friends.birthdayCheck` | `{ text: string; label: string; avatarSrc: string }` | `BIRTHDAY_CHECK`(그림 `avatar-birthday-check.svg`) | 생일 구역 끝 줄(글자·그림). 생일이 오늘·어제인 친구가 없으면 구역째 없다. 래스터 자산은 자른 그대로, SVG·고른 사진은 아바타 모양. `label`(줄 단추의 화면 읽기용 이름)은 시트에서 글자를 바꿨을 때만 새 글자를 따른다(그림만 바꾸거나 글자를 비우면 그대로 — `fromBirthdayCheckView`) |
| `friends.listShortcuts` | `ListShortcut[]` = `{ key; title; count; avatarSrc; avatarHeight }[]` | `LIST_SHORTCUTS`(추천친구 34, 채널 26 — #03, 그림 90) | "친구 N" 머리줄 아래 고정 줄. 빈 배열이면 줄 없음. `avatarHeight` 는 자산 그림의 높이(지금 90, 고른 사진에는 쓰지 않음) |

- 내보내는 것(`content.ts`): `FRIENDS_CONTENT_KEY`, 기본값 `BANNER` · `UPDATE_AD` · `TOPBAR_GIFT` · `TOPBAR_COUPON_SRC` · `BIRTHDAY_CHECK` · `LIST_SHORTCUTS` · `SHORTCUT_AVATAR_H`, 형 `ImageContent` · `UpdateAdContent` · `BirthdayCheckContent` · `ListShortcut`, `isAssetSrc`, `sanitize…`.
- 다른 묶음이 쓰는 friends 자산: `/assets/friends/ad-banner-bmart.png`(friends.jpg 정확 자름 660×187, HD 짝 `app/assets-hd/friends/ad-banner-bmart.png`) — 옛 검사 · `tools/specs/profile.json` 의 배경,
  소식 보기 배너의 기본 그림(feed `FEED_BANNER`, 2026-12-11 — 요청서 7 처리). 지우거나 이름을 바꾸지 않는다.

- 저장소는 "배열인지·객체인지"만 본다. 화면은 읽은 값을 `sanitizeImage`·`sanitizeUpdateAd`·`sanitizeBirthdayCheck`·`sanitizeShortcuts` 로 다듬는다(빠진 칸 → 빈 글자·0, 줄 `key` 가 빠졌거나 겹치면 새로 지음). 편집 시트는 늘 모든 칸을 채워 저장한다.
- 1차 수정(2026-12-11)에서 키 · 형 · 기본값은 바뀌지 않았다. 바뀐 것은 모습뿐이다(#03 글자색 · 정렬 알약 · 색인 막대 자리, 생일 확인 SVG 의 크림 띠 — 명세 friends.md 9.6).
  상단바 셋째 그림이 저절로 바뀌는 움직임은 없다(시트로 넣은 그림이 그대로 보인다 — 명세 9.5).
  기본 더미(업데이트 13 · 오늘 생일 5)는 그대로이고, #01 꼴로 바꾸는 일은 data · feed 에 요청했다(`docs/requests/video3-friends.md` 6).

### 확인하는 법

```sh
# 편집 모드 모습(점선·+·알약)
node tools/shot.mjs friends out.png --eval "window.__editMode.set(true)" --wait 300
# 생일 줄 → 친구 시트 → 생일을 바꿔 저장(생일인 친구 5 → 4)
node tools/shot.mjs friends out.png --eval "window.__editMode.set(true)" --wait 300 --click "[data-testid=friends-gift-1]" --wait 900 \
  --type "[data-testid=edit-text-birthday]=>1-5" --click "[data-testid=edit-sheet-friend-save]" --wait 900
# 가상화된 목록 깊은 곳의 줄 → 친구 시트
node tools/shot.mjs friends out.png --eval "window.__editMode.set(true)" --wait 300 --scrollY 60000 --wait 400 --click "[data-testid=virtuoso-item-list] [data-editable]" --wait 900
# 시계를 하루 뒤로 → 생일인 친구 구역이 바뀜(다시 열지 않아도)
node tools/shot.mjs friends out.png --eval "window.__talkEdit.clock.setClockTo(Date.parse('2026-12-10T10:00:00+09:00'), false)" --wait 400
# 빈 계정 → "+" → 첫 친구
node tools/shot.mjs friends out.png --empty --eval "window.__editMode.set(true)" --wait 300 --click "[data-testid=edit-add]" --wait 900 \
  --type "[data-testid=edit-text-name]=>첫 친구" --click "[data-testid=edit-sheet-friend-new-save]" --wait 900
```

- 생일 줄의 선물하기 단추를 눌러도 친구 시트가 열린다(줄 전체가 편집 칸이다).
- 시험: `screens/friends/friendSheets.test.ts`(생일 꼴, 친구 ↔ 시트 값), `screens/friends/content.test.ts`(화면 내용 다듬기, 업데이트 광고 칸 보이기/숨기기, 생일 확인 줄의 화면 읽기 이름), `screens/friends/indexLabels.test.ts`(손가락 자리, ㄱ 칸 위, 이웃 진하기, 글자마다 첫 줄).
