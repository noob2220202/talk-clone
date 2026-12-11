# 소식(feed)·시작 화면 사용법

소식은 친구 탭의 한 보기(`/friends?view=feed`), 시작 화면은 `/` 다. 잰 값·근거는 `docs/spec/feed.md`, 편집 단계 설계는 `docs/EDITING.md`.
편집 부품 쓰는 법은 `docs/api/edit.md`, 데이터 쓰기 함수·시계·화면 내용·사진은 `docs/api/data.md` E1~E4.

## 1. 파일 (`app/src/screens/feed/`, `app/src/screens/splash/`)

| 파일 | 하는 일 |
|---|---|
| `FeedPanel.tsx` | 소식 본문(배너 → 게시물·광고 게시물). 친구 탭(`FriendsTab`)이 소식 보기일 때 그린다. 편집 모드의 "+"(게시물 추가)도 여기 |
| `FeedBanner.tsx` | 맨 위 광고 배너(화면 내용 `feed.banner`) |
| `PostCard.tsx` · `PostHeader.tsx` · `PostPhotos.tsx` · `PostActions.tsx` | 게시물 한 개(머리·사진·본문·버튼 줄) |
| `AdPostCard.tsx` | 게시물 사이 광고 게시물(화면 내용 `feed.ads`) |
| `FeedSkeleton.tsx` | 처음 불러오는 동안의 뼈대(플래그 `feedLoading=true` 일 때만) |
| `feedItems.ts` | 게시물 사이에 광고를 끼우는 규칙(`withAds`) |
| `content.ts` | 화면 내용의 기본값(`FEED_BANNER`, `FEED_ADS`)·키(`FEED_BANNER_KEY`, `FEED_ADS_KEY`)·읽은 값 다듬기(`sanitizeBanner`, `sanitizeAds`) |
| `postSheet.ts` | 게시물 편집 시트(`openPostSheet`, `openNewPostSheet`)와 값 바꾸기(`toPostView`, `toPostInput`, `photosOf`, `shapeOf`) |
| `adSheets.ts` | 배너·광고 게시물 편집 시트(`openBannerSheet`, `openAdsSheet`) |
| `metrics.ts` · `icons.tsx` | 치수(u)·아이콘 |
| `splash/SplashPage.tsx` | 시작 화면(1.13초 뒤 `/friends?view=feed` 로 `replace`). 로고 자리는 지금 같은 상자의 빈 자리(`splash-logo-slot`, 명세 1.S "로고 그림") |

- 게시물은 데이터 층에서 읽는다: `useFeedPosts()`(최근 것부터, 쓴 사람의 **지금** 이름·그림이 붙음, 쓴 사람(나·친구)이 저장소에 없으면 빠짐 — docs/api/data.md 2·3절, E2 `deleteFriend`).
- 플래그: `splashHold`(시작 화면에 머묾), `feedLoading`(뼈대로 고정). 검사용 `data-testid` 는 명세 8절(`feed-post-<n>`, `feed-banner`, `feed-ad-apply` …). 광고 게시물의 빈 로고 · 그림 자리는 `feed-ad-logo-slot` · `feed-ad-image-slot`.

## 2. 화면 내용 키 (content 표)

기본값은 `content.ts`, 바꾼 값만 저장소 content 표에 둔다(`useContent(키, 기본값)` — 바꾼 값이 없으면 기본값 그대로라 평소 화면이 기준과 같다).

| 키 | 값의 꼴 | 기본값 | 뜻 |
|---|---|---|---|
| `feed.banner` | `{ src: string; label: string }` | `FEED_BANNER` = `{ src: '/assets/friends/ad-banner-bmart.png', label: '광고 배너' }`(friends.jpg 에서 자른 돈워리 B마트 그림 — video1@20.4 소식 보기의 배너. 2026-12-11 까지는 영상에서 자른 `/assets/feed/ad-banner-bmart-feed.png` 였고 흐려서 뺌) | 맨 위 배너. `src` 는 자산 경로 또는 고른 사진 `'img:<id>'`, 빈 글자면 회색 자리만. `label` 은 화면 읽기용 이름(보이지 않음) |
| `feed.ads` | `FeedAd[]` | `FEED_ADS`(기준 화면의 광고 1개, 게시물 2개 뒤. 로고 · 그림은 영상에만 있어 `logoSrc` · `imageSrc` 가 `''` — 빈 자리, 2026-12-11) | 게시물 사이 광고 게시물. 빈 배열이면 광고 게시물 없음 |

`FeedAd` = `{ id: string; position: number; advertiser: string; logoSrc: string; imageSrc: string; buttonLabel: string; title: string; description: string; likeCount: number }`

- `position`: 게시물 몇 개 뒤에 끼우는지. 앞에 게시물이 그 수만큼 없으면 그리지 않는다(0 = 배너 바로 아래, 게시물이 없어도 보임).
- `logoSrc`·`imageSrc`: 자산 경로 또는 `'img:<id>'`. 빈 글자면 같은 크기의 회색(#f4f4f4) 빈 자리 — 로고 69×69(`data-testid=feed-ad-logo-slot`), 광고 그림 660×660(`feed-ad-image-slot`). 편집 모드 광고 게시물 시트의 "광고주 로고" · "광고 그림"으로 채운다. 바꾼 그림은 자리(69×69, 660×660)를 꽉 채워 자른다.
- `title`(굵게)·`description`: 빈 글자면 그 줄을 그리지 않는다. 둘 다 비면 버튼 줄이 광고 카드 바로 아래(25 띄움, 일반 게시물의 사진 아래와 같은 값)로 올라온다 — 기준에 없어 정한 값(미확인, AdPostCard 주석). 길면 한 줄로 자른다.
- 저장소는 배열인지만 보므로, 화면은 읽은 값을 `sanitizeAds` 로 다듬는다(빠진 칸 → 빈 글자·0, 객체가 아닌 항목은 뺌, `id` 가 빠졌거나 앞 항목과 같으면 `ad-<자리 번호>` 로 새로 지어 key 가 겹치지 않게). 편집 시트는 늘 모든 칸을 채워 저장한다.
- 배너도 같은 까닭으로 `sanitizeBanner` 로 다듬어 읽는다(`FeedBanner` · 배너 시트): 글자가 아닌 `src` → 빈 글자(회색 자리), 빈 `label` → 기본 이름.
- **옛 기본 그림 경로**: 2026-12-11 에 뺀 흐린 그림 셋(`_removed/2026-12-11/app/public/assets/feed/`)의 경로가 그 전에 시트로 저장한 값이나 백업에 남아 있으면(시트는 모든 칸을 저장한다), 파일이 없어 깨진 그림이 되므로 읽을 때 **지금 기본값**으로 바꾼다:
  `feed.banner` 의 `'/assets/feed/ad-banner-bmart-feed.png'` → `FEED_BANNER.src`, `feed.ads` 의 `logoSrc` · `imageSrc` 가 `'/assets/feed/ad-post-logo.png'` · `'/assets/feed/ad-post-image.png'` → `''`(회색 빈 자리).
  저장된 값 자체는 그대로 두고(시트에서 다시 저장하면 새 값으로 바뀜), 화면과 시트가 같은 다듬은 값을 쓴다. 확인: 편집 손잡이로 옛 값을 넣어 찍으면 배너 자리(y 250..459)가 기본 배너 캡처와 화소까지 같고, 광고 그림(x 360 세로줄 294..953) · 로고(y 237 가로줄 30..98)는 #f4f4f4(깨진 그림의 회색 테 #c0c0c0 없음), 시트는 기본 배너 그림 · "사진 없음" 두 칸(feed 명세 8.2).

## 3. 편집 모드

편집 모드를 켜는 법·알약·편집 메뉴·시계는 `docs/api/edit.md`(EDITING 1절). 소식에서는 아래를 바꾼다. 편집 모드를 끄면 점선·"+"·알약이 하나도 남지 않는다.

### 무엇을 어디서

| 누르는 곳(편집 모드) | 열리는 것 | 바꾸는 것 |
|---|---|---|
| 게시물(어디를 눌러도) | **게시물** 시트(`edit-sheet-post`) | 쓴 사람(나·친구), 올린 시각, 종류(글 / 프로필 업데이트), 사진(여러 장, 순서), 사진 모양(1:1 / 4:5 / 사진 그대로), 하트 수, 댓글 수, 본문. "삭제" |
| 오른쪽 아래 "+" | **새 게시물** 시트(`edit-sheet-post-new`) | 같은 필드. 처음 값: 쓴 사람 나, 시각 지금(시계), 글, 사진 없음, 4:5 |
| 맨 위 광고 배너 | **소식 배너** 시트(`edit-sheet-feed-banner`) | 배너 그림. "기본값으로", "광고 게시물 고치기"(광고 게시물 시트로) |
| 광고 게시물(어디를 눌러도) | **광고 게시물** 시트(`edit-sheet-feed-ads`) | 광고 게시물 목록(추가·순서·빼기). 한 개마다: 자리(게시물 몇 개 뒤), 광고주 이름, 로고, 광고 그림, 그림 아래 단추 글자, 첫 줄(굵게), 둘째 줄, 하트 수. "기본값으로" |

- **시각 표기**("3일 전", "11월 27일", 오늘이면 "오후 7:08")는 앱 시계의 지금과 게시물 시각으로 계산한다(`formatPostTime`). 편집 메뉴의 "시계"로 날짜를 옮기면 소식을 다시 열지 않아도 바로 바뀌고, 그 밖에는 30초마다 다시 계산한다(`FeedPanel` 이 `useNow()` 를 한 번 받아 게시물에 넘김).
- **순서**는 올린 시각이다(최근 것부터). 시각을 바꾸면 자리가 바뀐다.
- **쓴 사람**의 이름·사진은 그 사람의 지금 프로필이다(게시물에 따로 적지 않는다). 바꾸려면 친구 탭의 친구 시트·내 프로필 시트나 편집 메뉴의 "내 프로필 편집"에서(EDITING 4절 friends). 친구를 지우면 그 친구의 게시물은 소식에서 빠진다(데이터는 남음, docs/api/data.md E2).
- **종류**: 프로필 업데이트는 시각 뒤에 "· 프로필 업데이트"가 붙고 단추가 하트·댓글뿐이다. 글은 하트·댓글·공유·저장.
- **사진**: "추가" → "사진 고르기"(앨범). 고르지 않은 칸은 회색 자리로 보인다(예시 데이터의 사진 자리와 같다). 두 장 이상이면 옆으로 넘기는 줄이 되고, 모든 장이 첫 장의 모양을 따른다.
  사진 모양 1:1·4:5 는 사진을 그 틀에 꽉 채워 자른다(기준에서 본 두 모양). "사진 그대로"는 첫 사진의 비율 그대로다.
- **하트·댓글 수**: 0 이면 숫자를 쓰지 않는다(기준). 위 끝 99999(큰 수를 "1.2만"처럼 줄여 쓰는지는 미확인이라 그대로 쓴다).
- **광고 게시물**은 앞에 게시물이 "자리" 수만큼 있어야 보인다. 그래서 빈 계정에서는 게시물을 2개 넣어야 기본 광고가 보인다. 목록에서 모두 빼면 광고 게시물이 없어진다 — 그때도 배너 시트의 "광고 게시물 고치기"로 다시 넣거나 "기본값으로" 되돌린다.
- **"기본값으로"**는 바꾼 값을 지워 `content.ts` 의 기본값(기준 화면의 광고)으로 돌아간다.
- 빈 계정: 게시물이 없으면 배너만 보인다(빈 피드의 안내 그림·문구는 기준에 없어 그리지 않는다). "+"로 첫 게시물을 만든다(쓴 사람은 처음에 "나").
- 시작 화면에는 바꿀 것이 없다(로고는 앱 자체의 그림. 지금은 빈 자리이고, 스크린샷에서 잘라 채울 자리라 편집으로 바꾸지 않는다).

### 쓴 함수

| 함수 | 어디서 |
|---|---|
| `addPost` · `updatePost` · `deletePost` (`@/data/edit`) | 게시물 시트 저장·삭제 |
| `getImageSize` (`@/data/edit`) | "사진 그대로"일 때 고른 사진의 크기 |
| `setContent` · `resetContent` (`@/data/edit`), `readContent` · `useContent` (`@/data/content`) | 배너·광고 시트, 화면 |
| `useImageSrc` (`@/data/images`) | 배너·광고·게시물 사진 그리기(`'img:<id>'` → 주소, 자산 경로는 그대로) |
| `useNow` (`@/lib/clock`) | 게시물 시각 표기의 '지금' |
| `openEditSheet` · `Editable` · `EditAddButton` (`@/components/edit/*`) | 시트·누름·"+" |

시트의 값은 저장 꼴 그대로가 아니다(docs/api/edit.md 5절의 "보기 좋은 꼴"):

```ts
// postSheet.ts
type PostView = {
  author: PersonRef            // { id: ME_ID 또는 친구 id, name, avatar, kind: 'me' | 'friend' }
  createdAt: number
  kind: 'post' | 'profileUpdate'
  photos: { src?: string; width: number; height: number }[]
  shape: 'square' | 'portrait' | 'original'   // 저장할 때 photos 의 width·height 가 된다(1080x1080 · 1080x1350 · 사진 크기)
  text: string                 // 띄어쓰기·줄바꿈뿐이면 본문 없음으로 저장
  likeCount: number
  commentCount: number
}
toPostView(post: FeedPost): PostView
toPostInput(view: PostView, sizeOf?): Promise<Omit<Post, 'id'>>   // 쓴 사람이 친구가 아닌 사람이면 Error. sizeOf(사진 크기 읽기)는 시험용, 기본 getImageSize
```

### 확인하는 법

```sh
# 편집 모드 모습(점선·+·알약)
node tools/shot.mjs "friends?view=feed" out.png --eval "window.__editMode.set(true)" --wait 300
# 게시물 1 시트 → 하트 수 바꿔 저장
node tools/shot.mjs "friends?view=feed" out.png --eval "window.__editMode.set(true)" --wait 300 --click "[data-testid=feed-post-1]" --wait 900 \
  --type "[data-testid=edit-number-likeCount]=>345" --click "[data-testid=edit-sheet-post-save]" --wait 900
# 시계를 닷새 뒤로 → "3일 전" 이 "12월 6일" 로(다시 열지 않아도)
node tools/shot.mjs "friends?view=feed" out.png --eval "window.__talkEdit.clock.setClockTo(Date.parse('2026-12-14T19:08:00+09:00'), false)" --wait 400
# 빈 계정 → "+" → 첫 게시물
node tools/shot.mjs "friends?view=feed" out.png --empty --eval "window.__editMode.set(true)" --wait 300 --click "[data-testid=edit-add]" --wait 900 \
  --type "[data-testid=edit-text-text]=>첫 게시물" --click "[data-testid=edit-sheet-post-new-save]" --wait 900
```

- 사진 고르기는 playwright 의 `filechooser`(docs/api/edit.md 11절).
- 시험: `screens/feed/feedSheets.test.ts`(사진 모양, 게시물 ↔ 시트 값, 사진 저장 크기, 광고 · 배너 값 다듬기 — 옛 기본 그림 경로 포함), `feedItems.test.ts`(광고 끼우기).
