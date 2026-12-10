# 통합 검색(search) 사용법

통합 검색은 `/search` 다(채팅 탭 머리줄의 검색 단추 `chats-search`, 친구 탭 머리줄의 검색 단추 `friends-search` 로 들어온다). 잰 값·근거는 `docs/spec/search.md`, 편집 단계 설계는 `docs/EDITING.md`.
편집 부품 쓰는 법은 `docs/api/edit.md`, 데이터 쓰기 함수·시계·화면 내용·사진은 `docs/api/data.md` E1~E4.

## 1. 파일 (`app/src/screens/search/`)

| 파일 | 하는 일 |
|---|---|
| `SearchPage.tsx` | 화면 틀: 입력줄(`SearchBar`) + 검색어가 없으면 `InitialView`, 있으면 `ResultsView`. ← 는 공용 `useGoBack('/chats')`(docs/api/app.md) |
| `InitialView.tsx` | 첫 화면(screenshots3 #06·#07): 최근 검색(검색어가 없으면 "검색 내역이 없습니다." 카드) · 위 광고 · 추천 이모티콘 스타일 · 아래 광고(젝시믹스) 카드 · 맨 위로 단추(`search-back-to-top`, 누르면 눌림만), 내리면 머리 아래 선. 편집 표시(Editable)·"+" |
| `ResultsView.tsx` | 결과: 탭 줄 + 카드들(채팅방 → 친구 → 메시지 → 프로필 → 채널 → 예약 → 쇼핑). 결과가 없는 구역은 카드도 탭도 없다 |
| `RoomResults` · `FriendResults` · `MessageResults` | 저장소에서 찾은 결과(`useSearch`, `@/data/search`) |
| `ProfileResults` · `ChannelResults` · `ReserveResults` · `ShopResults` | 검색어별 고정 결과(아래 2절 `search.fixedResults`) |
| `ResultCard.tsx` | 결과 카드 틀(제목·ⓘ·"더보기 >"). `onEdit` 을 주면 편집 모드에서 카드를 누르면 그 시트 |
| `ResultPhoto.tsx` | 예약·쇼핑 줄의 사진(고른 사진 `'img:<id>'` 도 그린다. 없으면 회색 자리 #e5e5e5) |
| `content.ts` | 화면 내용의 **기본값**과 키(`SEARCH_AD`, `SEARCH_BOTTOM_AD`, `EMOTICON_STYLES`, `FIXED_RESULTS`, `…_KEY`), `fixedResultsFor(list, query)`. 영상에만 있는 채널 로고는 중립 색 자리(`VIDEO_ONLY_LOGO`), 예약·쇼핑 사진은 빈 칸(회색 자리) |
| `contentGuards.ts` | 저장소에서 읽은 내용을 그릴 수 있는 꼴로 맞춤(`sanitizeAd` · `sanitizeEmoticonStyles` · `sanitizeFixedResults`) |
| `useSearchContent.ts` | 내용 읽기: 화면용 훅 `useSearchAd` · `useSearchBottomAd` · `useEmoticonStyles` · `useFixedResults`, 시트용 `read…()` |
| `initialSheets.ts` | 첫 화면 시트: `openRecentSearchSheet` · `openAdSheet('top' \| 'bottom')` · `openEmoticonSheet` |
| `resultSheets.ts` | 고정 결과 시트: `openFixedResultsSheet(query, section?)` |
| `metrics.ts` | 치수·색. 여러 파일이 함께 쓰는 값(`DEFAULT_FACE`, `LIST_TEXT_RIGHT`, `DATE_RIGHT`, `TAB_ROW_H`, `CARD_GAP` …) |
| `snippet.ts` | 메시지 줄의 앞 자르기·강조(`messageSnippet`), 한 줄로 잇기(`oneLine`, 채팅방 미리보기도 씀) |

## 2. 화면 내용 키 (content 표)

기본값은 `content.ts`, 바꾼 값만 저장소 content 표에 둔다(`useContent(키, 기본값)` — 바꾼 값이 없으면 기본값 그대로라 평소 화면이 기준과 같다).
저장소는 "배열인지·객체인지"까지만 보므로 화면은 읽은 값을 `contentGuards.ts` 로 다듬는다(빠진 글자 → 빈 글자, 참거짓 → false,
목록 → 빈 배열, 객체가 아닌 항목은 뺌, `id`·`key` 가 빠졌거나 겹치면 자리 번호로 새로 지음, 그릴 수 없는 그림 → 파랑 기본 그림). 편집 시트는 늘 모든 칸을 채워 저장한다.

| 키 | 값의 꼴 | 기본값 | 뜻 |
|---|---|---|---|
| `search.ad` | `SearchAd \| null` | `SEARCH_AD`(#06 드립백 광고 `ad-card-dripbag.png`, 672 × 185) | 첫 화면 위 광고 카드. `null`(또는 그림이 빈 글자)이면 카드 없음 |
| `search.bottomAd` | `SearchAd \| null` | `SEARCH_BOTTOM_AD`(#06 젝시믹스 `ad-card-xexymix.png`, 672 × 422) | 첫 화면 아래 광고 카드(이모티콘 카드 아래). `null` 이면 카드 없음 |
| `search.emoticonStyles` | `EmoticonStyle[]` | `EMOTICON_STYLES`(#06 의 네 칸 그림) | 첫 화면 "추천 이모티콘 스타일". 빈 배열이면 카드 없음 |
| `search.fixedResults` | `FixedResults[]` | `FIXED_RESULTS`(검색어 '남' 하나) | 검색어별 프로필·채널·예약·쇼핑 카드 |

```ts
type SearchAd = { src: string; label: string; width?: number; height?: number }
// src: 자산 경로 또는 고른 사진 'img:<id>'. label: 화면 읽기용 이름(보이지 않음).
// width·height(u): 둘 다 있으면 그 크기로 잰 자리(x 25)에 깐다(기준에서 잘라 온 그림). 없으면 카드(672 × 185)를 꽉 채워 자른다(고른 사진).

type EmoticonStyle = { key: string; label: string; image: string; imageWidth?: number }
// image: 자산 경로 또는 'img:<id>'. 빈 글자면 회색 칸(#e5e5e5). imageWidth: 기준에서 일부만 잘라 온 그림의 폭(고른 사진에는 없다 → 칸 168 × 167 을 꽉 채워 자름)

type FixedResults = {
  query: string                                    // 입력한 검색어(앞뒤 빈칸 무시)가 이것과 같을 때만 보인다
  profiles: { items: ProfileResult[]; more: boolean }
  channels: { business: ChannelResult[]; others: ChannelResult[]; more: boolean }  // business 뒤에 "비즈니스 채널 전체 >" 줄
  reserve: { items: ReserveResult[]; more: boolean }
  shop: { items: ShopResult[]; more: boolean }
}
// more = 카드 아래 "더보기 >" 줄. 줄 하나의 칸은 content.ts 의 형(ProfileResult · ChannelResult · ReserveResult · ShopResult) 그대로다.
// 글자 칸 중 선택 칸(상태 메시지, 주소, 쿠폰, 분류, 할인율, 영업시간, 알약, 배송, 판매처 뒤 글자)은 없거나 빈 글자면 그 줄·표시를 그리지 않는다.
// 사진(photo)은 자산 경로 또는 'img:<id>', 없으면 회색 자리. 쇼핑 photoHeight 가 없거나 틀리면 232(DEFAULT_SHOP_PHOTO_H).
```

## 3. 편집 모드

편집 모드를 켜는 법·알약·편집 메뉴·시계는 `docs/api/edit.md`(EDITING 1절). 검색에서는 아래를 바꾼다. 편집 모드를 끄면 점선·"+"·알약이 하나도 남지 않는다
(켰다 끈 화면과 처음 화면의 픽셀 차 0 — 첫 화면·결과 화면 둘 다 확인).
점선은 결과 카드 네 변에 모두 보인다: "더보기 >" 바닥줄의 바탕은 단추(위치 지정됨)가 아닌 감싸개에 칠한다 — 단추에 칠하면 카드 아래 끝의 점선을 덮었다
(docs/requests/edit-core.md 9). 추천 이모티콘 카드 오른쪽 끝에 걸친 넷째 칸은 아직 그 자리의 점선을 덮는다(칸 그림도 덮으므로 공용 쪽 판단으로 남김).

### 무엇을 어디서

| 누르는 곳(편집 모드) | 열리는 것 | 바꾸는 것 |
|---|---|---|
| 최근 검색 카드(칩·×·전체삭제·자동저장 끄기 어디든) | **최근 검색어** 시트(`edit-sheet-search-recent`) | 검색어 목록(추가·순서·빼기, 1번 = 맨 왼쪽 칩). 단추 "광고 카드 고치기"·"추천 이모티콘 스타일 고치기" |
| 첫 화면 오른쪽 아래 "+"(`edit-add-search-recent`) | 같은 시트, 맨 앞에 빈 칸 하나 | 새 검색어(맨 왼쪽 칩이 된다) |
| 위 광고 카드(`search-ad`) | **검색 광고 카드** 시트(`edit-sheet-search-ad`) | 광고 그림(고르기·지우기 — 지우면 카드 없음). "기본값으로" |
| 아래 광고 카드(`search-bottom-ad`) | **검색 아래 광고 카드** 시트(`edit-sheet-search-bottom-ad`) | 같음(672 × 422) |
| 추천 이모티콘 스타일 카드(칸 어디든) | **추천 이모티콘 스타일** 시트(`edit-sheet-search-emoticons`) | 칸 목록(추가·순서·빼기). 한 칸마다 이름·그림. "기본값으로" |
| 결과의 프로필·채널·예약·쇼핑 카드(어디든) | **"<검색어>" 프로필/채널/예약/쇼핑 결과** 시트(`edit-sheet-search-profiles` · `-channels` · `-reserve` · `-shop`) | 그 카드의 줄 목록(추가·순서·빼기)과 "더보기" 줄. "모든 검색어의 고정 결과를 기본값으로" |
| 결과 화면 오른쪽 아래 "+"(`edit-add-search-fixed`) | **"<검색어>" 고정 결과** 시트(`edit-sheet-search-fixed`) | 검색어 + 네 카드 전부. 그 검색어의 결과가 있으면 "삭제"(네 카드 모두 지움) |

카드 시트의 줄 하나의 필드:

- 프로필: 프로필 그림(기본 그림 세 색 또는 사진), 이름, 상태 메시지(비우면 줄 없음 — 줄 높이가 줄어듦), 태그(쉼표로 나눔. 예 `남, 여행`)
- 채널: 로고, 채널 이름, 인증 표시, 친구 수 글자(`9.2만`), "상담" 표시, 주소(셋째 줄), 쿠폰 띠 글자. 비즈니스 채널·그 밖의 채널 두 목록
- 예약: 사진, 이름, 분류, 할인율(주황), 가격, 주소, 영업시간, 아래 회색 알약
- 쇼핑: 사진, 사진 높이(60..600), 상품 이름, 가격, 배송, 판매처, 판매처 뒤 글자(`톡딜`)

- **채팅방·친구·메시지 카드는 이 화면에서 고치지 않는다.** 저장소의 방·친구·메시지를 검색해 그리므로(`useSearch`), 채팅 탭·친구 탭·채팅방에서 고치면 저절로 바뀐다.
  보낸 사람의 이름·그림은 그 사람의 지금 프로필(나 = 내 프로필, 친구 = 친구 목록)이다.
  채팅방 줄의 안 읽은 수는 채팅 목록의 방 줄과 같은 상한이다: 300 을 넘으면 "300+"(`ROOM_BADGE_MAX`, 고객센터 도움말 — docs/research/edit-research.md).
- **시각 표기**(채팅방·메시지 줄의 "12월 4일", "어제", "오후 2:03")는 앱 시계의 지금으로 계산한다. 카드가 `useNow()` 를 한 번 받아 줄에 넘기므로
  편집 메뉴의 "시계"로 날짜를 옮기면 검색을 다시 하지 않아도 바로 바뀌고, 그 밖에는 30초마다 다시 계산한다(`formatListTime(ts, now)`).
- **최근 검색어**의 순서는 시각(`searchedAt`)이다. 시트로 저장하면 `setRecentSearches` 가 보이는 순서대로 시각을 다시 매긴다(같은 글자의 검색어는 id 를 이어 씀).
  빈 칸은 저장하지 않는다. 모두 빼면 최근 검색 카드가 없어진다 — "+"로 다시 넣는다.
- **광고를 빼거나 이모티콘 칸을 모두 빼면** 누를 카드가 남지 않는다. 그때는 "+" → 최근 검색어 시트의 "광고 카드 고치기"·"추천 이모티콘 스타일 고치기"로 다시 넣거나 "기본값으로" 되돌린다.
- **이모티콘 카드**에는 3개 반이 보이고 그 뒤 칸은 카드 밖이라 보이지 않는다(기준에서 가로로 밀리는지 미확인이라 밀지 않는다). 이름이 칸 폭 184 를 넘으면 다음 줄로 간다.
- **광고·이모티콘의 고른 사진**은 자리를 꽉 채워 자른다. 기준에서 잘라 온 그림은 잰 크기 그대로다(그래서 "기본값으로" 되돌리면 기준과 같다).
- **고정 결과**는 검색어가 같을 때만 보인다(예시: '남'). 다른 검색어에 카드를 만들려면 그 검색어를 입력하고 "+" → 시트에서 줄을 더한다.
  검색어 칸을 바꾸면 그 결과가 다른 검색어로 옮겨 간다(이미 결과가 있는 검색어로는 옮기지 못함 — 알림).
  카드 시트의 "모든 검색어의 고정 결과를 기본값으로"는 모든 검색어의 고정 결과를 `FIXED_RESULTS` 로 되돌린다.
- **결과가 하나도 없을 때**는 탭 줄("전체"만)과 빈 바탕이다(기준에 없는 안내 문구는 그리지 않는다). 빈 계정의 첫 화면은 "검색 내역이 없습니다." 카드(#06 의 모습) · 위 광고 · 이모티콘 · 아래 광고 · 맨 위로 단추.
- 평소 모드에서 칩·×·전체삭제·광고·이모티콘·"더보기"를 누르면 눌림 표시만이다(기준에 누른 뒤의 화면이 없다, 명세 7절).

### 쓴 함수

| 함수 | 어디서 |
|---|---|
| `setRecentSearches` (`@/data/edit`), `useRecentSearches` (`@/data/hooks`) | 최근 검색어 시트 저장, 첫 화면 칩 |
| `setContent` · `resetContent` (`@/data/edit`), `readContent` · `useContent` (`@/data/content`) | 광고·이모티콘·고정 결과 시트, 화면 |
| `useImageSrc` · `isImageRef` (`@/data/images`) | 광고·이모티콘 칸·예약/쇼핑 사진 그리기(`'img:<id>'` → 주소, 자산 경로는 그대로) |
| `useSearch` (`@/data/search`) | 채팅방·친구·메시지 결과 |
| `useNow` (`@/lib/clock`), `formatListTime` (`@/lib/time`) | 결과 날짜 표기의 '지금' |
| `openEditSheet` · `Editable` · `EditAddButton` (`@/components/edit/*`), `isAvatarSpec` (`@/components/edit/guards`) | 시트·누름·"+", 그림 값 확인 |
| `SquircleFill` (`@/components/ui/Avatar`) | 친구 카드의 "+ 나머지 수" 칸(아바타와 같은 모양) |
| `ROOM_BADGE_MAX` (`@/components/ui/Badge`) | 채팅방 줄 안 읽은 수의 상한(채팅 목록과 같은 값) |
| `useGoBack` (`@/app/navigation`) | ← |

시트의 값은 저장 꼴과 조금 다르다(시험 `searchContent.test.ts`):

```ts
// initialSheets.ts
openRecentSearchSheet(queries: readonly string[]): void      // 값 { queries: string[] } → cleanQueries(앞뒤 빈칸 떼고 빈 것 뺌) → setRecentSearches
openAdSheet(): void                                          // 값 { src?: string } → adFromView(view, current): 그림이 그대로면 width·height 유지, 바꾸면 버림, 없으면 null
openEmoticonSheet(): void                                    // 값 { styles: { key, label, image?, imageWidth? }[] } → stylesFromView: 그림을 바꾼 칸만 imageWidth 버림
// resultSheets.ts
openFixedResultsSheet(query: string, section?: 'profiles' | 'channels' | 'reserve' | 'shop'): void
toFixedView(entry) / fromFixedView(view)                     // 프로필 태그만 글자 ↔ 배열(splitTags: 쉼표 , ， 로 나눔)
replaceFixedEntry(list, originalQuery, next | undefined)     // 바꾸기·맨 뒤에 더하기·지우기, 다른 항목과 같은 검색어면 Error
```

### 확인하는 법

```sh
# 첫 화면 편집 표시(점선 3개 + "+")
node tools/shot.mjs search out.png --eval "window.__editMode.set(true)" --wait 300
# 최근 검색어 시트
node tools/shot.mjs search out.png --eval "window.__editMode.set(true)" --wait 300 --click "[data-testid=search-recent-chip-0]" --wait 900
# 결과의 프로필 카드 시트
node tools/shot.mjs search out.png --type "[data-testid=search-input]=>남" --wait 500 --eval "window.__editMode.set(true)" --wait 300 \
  --click "[data-testid=search-card-profiles]" --wait 900
# 빈 계정 첫 화면 → "+"
node tools/shot.mjs search out.png --empty --eval "window.__editMode.set(true)" --wait 300 --click "[data-testid=edit-add-search-recent]" --wait 900
```

- 겹침: `node tools/check.mjs search`(평소 모드 10장). 결과를 내려 찍는 다섯 장은 결과 카드 7개가 다 나온 뒤에 내린다(eval 단계, 5초 넘으면 실패) —
  한 번 profile 이 10.86% 로 나왔고(앱 캡처가 기준보다 아래, 프로필 2번 줄부터 보임) 다시 찍으면 3.05% 였다. 카드가 늦게 나온 탓으로 보이나 까닭은 미확인.
- 시험: `npm --prefix app run test -- src/screens/search`.
