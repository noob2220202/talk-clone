# 프로필 · 송금 금액(profile) 사용법

잰 값·근거는 `docs/spec/profile.md`, 편집 부품 쓰는 법은 `docs/api/edit.md`, 데이터 쓰기 함수·화면 내용·사진은 `docs/api/data.md` E1~E4.
다른 담당에게 바라는 것은 `docs/requests/video3-profile.md`.

## 1. 화면과 주소

`router.tsx` 가 아래 이름으로 읽는다(이름을 바꾸지 않는다).

| 주소 | 내보내는 이름 | 파일 | 하는 일 |
|---|---|---|---|
| `/profile/:personId` | `ProfilePage` | `screens/profile/ProfilePage.tsx` | `personId` = `me` 또는 친구 id. 모르는 id 면 회색 + ← 만 |
| `/profile/:personId/posts` | `ProfilePostsPage` | `screens/profile/ProfilePostsPage.tsx` | 같은 프로필을 게시물을 읽은 뒤 끝까지 내린 꼴(#21). 머리줄은 접힌 꼴로 시작(스크롤 ≤ 73, 곧 게시물 1줄이면 펼친 꼴) |
| `/profile/:personId/photo` | `ProfilePhotoPage` | `screens/profile/ProfilePhotoPage.tsx` | 프로필 사진 크게(k100). ← = 그 프로필로 |
| `/profile/me/edit` | `ProfileEditPage` | `screens/profile/ProfileEditPage.tsx` | 프로필 편집(#05). ← · 완료 = 내 프로필로 |
| `/pay/send/:friendId` | `SendMoneyPage` | `screens/pay/SendMoneyPage.tsx` | 송금 금액 입력, 모양만(잔액 0원 고정, 숫자판 등은 아무 일 없음) |

화면 안에서 가는 길(기준 영상에 있는 것만):

| 누르는 곳 | 가는 곳 | 근거 |
|---|---|---|
| 내 프로필 "프로필 편집"(`profile-edit-button`) | `/profile/me/edit` | k018→k019 |
| 친구 프로필 ₩(`profile-pay`) | `/pay/send/<친구 id>` | k028→k029 |
| 친구 프로필 사진(`profile-avatar`, 사진이 있을 때만) | `/profile/<친구 id>/photo` | k099→k100 |
| ←(`profile-back` · `profile-edit-back` · `profile-edit-done` · `profile-photo-back` · `pay-back`) | 앞 화면(`useGoBack`, 앞이 없으면 프로필은 `/friends`, 나머지는 그 프로필) | k020 · k021 · k030 · k031 · k101 · k103 |

들어오는 길은 다른 묶음이 만든다: 친구 탭 내 프로필 → `/profile/me`(friends), 채팅방 상대 사진 → `/profile/<친구 id>`(room).

## 2. 데이터 읽기 — `screens/profile/profileData.ts`

```ts
type ProfilePerson = {
  kind: 'me' | 'friend'
  id: string            // 게시물 · 바탕 색의 열쇠. 나 = ME_ID
  name: string
  avatar: AvatarSpec
  statusMessage?: string
  background?: string   // 'img:<id>' · 자산 경로 · data URL
  phone?: string
  me?: Me
  friend?: Friend
}
useProfilePerson(personId): ProfilePerson | null | undefined   // undefined = 읽는 중, null = 없는 사람(지운 친구 · 모르는 id)
useAuthorPosts(authorId): Post[] | undefined                      // 그 사람이 쓴 게시물, 최근 것부터(posts 의 authorId 색인)
isMeParam(personId) · personFromMe(me) · personFromFriend(friend) · sortPosts(posts) · hasStatus(person)
callLabel(person)   // 단추 상자 왼쪽 글자: 전화번호가 있으면 '통화', 없으면 '보이스톡'(갈리는 조건은 미확인)
```

`useAuthorPosts` 는 공용 훅 `usePostsByAuthor`(`data/hooks.ts`, 요청서 2절 처리)를 그대로 쓴다(전에는 이 묶음에서 `db.posts` 를 직접 읽었다 — 후속 2026-12-11 에 문서를 코드에 맞춤).

예시 데이터로 배경·게시물 있는 친구 프로필을 보려면: 채팅 목록 맨 아래 `햇살가득한오후` 방(`/chat/direct-profile`) → 상대 프사 → `/profile/friend-feed-author`(배경 자리 #767676, 게시물 16개 = 손으로 밀어 접힘) →
게시물 모아 보기 · 프로필 사진 크게(`data/seed/profile.ts`, docs/spec/profile.md 4절).

## 3. 바탕 색 — `screens/profile/themeColor.ts`

배경 그림 아래로 이어지는 색(게시물 칸 뒤 · 접힌 머리줄). 배경 그림이 없으면 쓰지 않고 회색 `#788490`.

| 이름 | 하는 일 |
|---|---|
| `THEMES_KEY = 'profile.themes'` | 화면 내용(content) 열쇠. 값 `Record<사람 id, '#rrggbb'>` = 사람마다 직접 고친 색 |
| `useProfileTheme(personId, background)` | `{ color, auto, backgroundUrl }` — `color` = 고친 색 또는 `auto`(그림 아래 1/5 평균 색) |
| `useAutoTheme(url)` · `averageColor(rgba)` | 그림 아래쪽 평균 색(다른 출처라 못 읽으면 undefined) |
| `saveThemeColor(personId, color, auto)` | `color` 가 `auto` 와 같으면 고친 색을 지운다(그림을 따라감), 다르면 남긴다 |

## 4. 편집 시트 — `screens/profile/profileSheets.ts`

| 함수 | 시트 testId | 바꾸는 것 |
|---|---|---|
| `openBackgroundSheet(person, theme)` | `edit-sheet-profile-background` | 배경 그림(`updateMe` / `updateFriend` 의 `background`) + 아래 바탕 색(`profile.themes`) |
| `openProfilePostSheet(post)` | `edit-sheet-profile-post` | 첫 사진 · 올린 시각 · 종류(글/프로필 업데이트), 삭제(`deletePost`) |
| `openNewProfilePostSheet(authorId)` | `edit-sheet-profile-post-new` | 그 사람의 게시물 추가(`addPost`, 사진 없으면 1080x1440 빈 자리) |

이름 · 사진 · 상태 메시지는 공용 시트를 그대로 쓴다: 나 = `openMyProfileSheet`(`components/edit/editMenuActions`), 친구 = `useFriendSheetOpener()`(`screens/friends/friendSheets`).
송금 화면에는 편집 자리가 없다(금액 · 잔액은 고칠 수 없음).

## 5. 부품

| 이름 | 파일 | 쓰는 법 |
|---|---|---|
| `ProfileView({ personId, startAt? })` | `ProfileView.tsx` | 프로필 화면 하나. `startAt: 'top' \| 'bottom'`(모아 보기 — 끝까지 내리고 `nextFolded(true, 스크롤)` 로 시작) |
| `ProfileHeader({ kind, folded, barColor, title, call, onBack, onEditProfile, onPay })` | `ProfileHeader.tsx` | 떠 있는 머리줄. `folded` 는 친구만 쓴다. `call` = 접힌 꼴 수화기의 읽기 이름(`callLabel(person)`, 없는 사람은 '') |
| `ProfileHero({ person, backgroundUrl, themeColor, onAvatar, onEditPerson, onEditBackground })` | `ProfileHero.tsx` | 배경 · 사진 · 이름 · 상태 메시지 · 단추 상자 |
| `ActionBox({ kind, call, top })` | `ActionBox.tsx` | 단추 상자(단추는 아무 일 없음) |
| `PostGrid({ posts })` · `FriendEmpty` · `MyEmpty` · `EMPTY_AREA_H` | `PostGrid.tsx` | 격자 · 빈 상태 |
| `MyNoticeBand` | `MyNoticeBand.tsx` | 내 프로필 아래 띠(처음 보인 뒤 `BAND_SHOW_MS` 에 잰 자리표대로 내려감) |
| `noteProfileEditOpened()` · `noticeStartedAt(now?)` | `noticeBand.ts` | 편집에서 돌아올 때 띠를 다시 띄우지 않게 하는 시각 기록(ProfileEditPage 가 씀) |
| `BAND_SHOW_MS`(3186.5) · `BAND_EXIT_TRACK`(`[초, 내려간 u][]`, f0759~f0766) · `BAND_EXIT_SECONDS`(약 0.207) · `bandExitKeyframes(unitPx)` | `noticeBand.ts` | 띠가 빠지는 움직임: 자리표를 Web Animations 키프레임으로(끝 = `translateY(100%)`). 끝난 때는 미확인(명세 2.6절) |
| `EditToolbar` | `EditToolbar.tsx` | 프로필 편집 아래 판 + 도구 6개(그림만, 읽기 이름은 모양 이름: 스티커 그림 · 손 그림 · T 그림 · 달력 그림 · 음표 그림 · 얼굴 그림) |
| `STATUS_BAR` · `cy` · `CIRCLE` · `PROFILE_GRAY` · `BOX_ROW_H` · `BOX_BOTTOM` · `GRID_TOP` · `TILE_H` · `TILE_GAP` · `HEADER_BOTTOM` · `FOLD_AT` · `UNFOLD_AT` · `nextFolded` · `boxTop` · `heroPlaces` · `gridHeight` | `layout.ts` | 치수와 접힘 판정(명세 2절) |
| `BoxSvg({ box, className? })` 와 아이콘들 | `icons.tsx` · `editIcons.tsx` | viewBox = 기준 화면 좌표, 칸 크기(u)로 그리고 flex 상자 안에서도 줄지 않는다(shrink-0) |
| `PhoneIcon({ scale, stroke })` · `VideoIcon({ scale, stroke })` | `icons.tsx` | 수화기 · 영상. `scale` = 접힌 머리줄(#21) 대비 배율, `stroke` = 획 굵기(화면 u — 크기와 따로). 머리줄 `scale 1 · stroke 3.75`, 단추 상자(#19) 수화기 `0.796 · 2.475` · 영상 `0.836 · 2.8`. 칸 원점 = 머리줄 수화기 570,86 · 영상 645,93 |
| `maskName(name)` | `pay/maskName.ts` | 3자 이상 첫+'*'+끝, 2자 첫+'*', 1자 그대로 |
| `PayBackIcon` · `PayLogo` · `InfoIcon` · `CheckBadge` · `BackspaceIcon` · `GrayDefaultAvatar` | `pay/payIcons.tsx` | 송금 화면 그림 |

## 6. data-testid

| testId | 곳 |
|---|---|
| `profile-page` | 프로필 뿌리. `data-state` = `loading` · `missing` · `ready`, `data-kind` = `me` · `friend`, `data-theme` = 바탕 색 |
| `profile-header`(`data-folded`) · `profile-header-title` · `profile-back` · `profile-edit-button` · `profile-pay` | 머리줄 |
| `profile-background` · `profile-avatar` · `profile-name` · `profile-status` | 윗부분(편집 모드에서 시트) |
| `profile-actions` · `profile-call` · `profile-facetalk` · `profile-ai` · `profile-memo-chat` · `profile-new-post` | 단추 상자 |
| `profile-posts` · `profile-post-<게시물 id>` · `profile-empty` · `profile-upload` | 격자 · 빈 상태 |
| `profile-notice`(`data-shown`) | 내 프로필 아래 띠 |
| `profile-add-post` | 편집 모드 "+" |
| `profile-edit-page` · `profile-edit-back` · `profile-edit-done` · `profile-edit-avatar` · `profile-edit-name` · `profile-edit-status` · `profile-edit-background` · `profile-edit-tools` | 프로필 편집 |
| `profile-photo-page`(`data-has-photo`) · `profile-photo-placeholder` · `profile-photo-back` | 사진 크게 |
| `pay-send-page` · `pay-back` · `pay-masked-name` · `pay-recipient` · `pay-balance` · `pay-confirm` | 송금 금액 |

## 7. 확인하는 법

```sh
node tools/check.mjs profile                       # 7 캡처(명세 8절)
node tools/shot.mjs profile/me out.png --empty      # 빈 계정
# 편집 모드: 내 이름 · 상태 메시지
node tools/shot.mjs profile/me out.png --wait 500 --eval "window.__editMode.set(true)" --wait 300 --click "[data-testid=profile-name]" --wait 900 \
  --type "[data-testid=edit-text-name]=>새 이름" --click "[data-testid=edit-sheet-me-save]" --wait 900
# 게시물 추가
node tools/shot.mjs profile/me out.png --wait 500 --eval "window.__editMode.set(true)" --wait 300 --click "[data-testid=profile-add-post]" --wait 900 \
  --click "[data-testid=edit-sheet-profile-post-new-save]" --wait 900
# 편집에서 3.2초(BAND_SHOW_MS) 넘게 있다 돌아오면 아래 띠가 없다(k020)
node tools/shot.mjs profile/me out.png --wait 600 --click "[data-testid=profile-edit-button]" --wait 3200 --click "[data-testid=profile-edit-back]" --wait 300
```

시험: `screens/profile/layout.test.ts`(접힘 판정 · 세로 배치), `screens/profile/noticeBand.test.ts`(띠 시각 · 빠지는 자리표), `screens/pay/maskName.test.ts`.

누른 뒤 화면이 기준에 없는 단추의 읽기 이름(aria-label)은 기능이 아니라 모양·자리 이름이거나 기준에 글자로 나온 이름이다:
프로필 편집 = 휴지통 · 프로필 사진 · 이름 · 상태메시지, 친구 머리줄 = 선물 · 더보기(⋮, 다른 묶음과 같은 이름), 접힌 머리줄 = `call`(통화 · 보이스톡) · 페이스톡.
