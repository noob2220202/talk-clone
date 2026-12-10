/**
 * [담당: search] 통합 검색 "남"(video1 t090~t099, docs/spec/search.md 4절)이 기준과 같은 꼴이 되게 하는 더미와 최근 검색어.
 *
 * "남"으로 찾으면(테스트가 확인한다):
 *  - 채팅방 1: 하나머니(마지막 메시지 셋째 줄에 "남". seed/chats.ts)
 *  - 친구 22(카드에 4명 + "+18"): 이름 순 첫 넷은 가을남쪽바다사진관(seed/friends.ts 의 목록 8번) · 박남희 · 이남규 · 정남문앞꽃집,
 *    나머지 18명은 모두 그 뒤에 온다. 이 넷과 아래 18명 말고는 이름에 "남"이 든 친구가 없다(이름 생성기에서도 "남"을 뺐다).
 *  - 메시지 4(카드에 3줄 + 더보기): 12월 7일 일반 방(상대 글) → 12월 7일 버거킹 → 12월 4일 일반 방(상대 글) → 12월 4일 하나머니
 * 명세가 처음 적은 친구 1 의 이름은 이름 순으로 둘째에 와서 첫째 자리(목록 8번과 같은 사람)에 둘 수 없어 쓰지 않았다(명세 4절도 지금은 이 값).
 * 메시지 0 은 일반 방 상대(하늘, 파랑 기본 그림)의 글이다. 결과 줄은 보낸 사람의 그림을 그리는데, 기준의 그 줄 그림은 파랑 기본 그림이다.
 *   기준에서 그 줄은 내가 보낸 글로 보였지만(이름이 나와 같음) 내 프로필은 민트라, 내 글로 두면 그림이 기준과 달랐다
 *   (기준 앱이 검색 결과에서 내 글에 다른 그림을 보이는 까닭은 미확인 — 동작을 짐작해 만들지 않고 예시 데이터를 골랐다. 2026-12-10 cleanup,
 *   docs/requests/search.md 2). 글·시각·방은 그대로다. 둘째 줄도 기준처럼 2자 이름 | 2자 방 이름이 된다.
 * 메시지 0·2 의 문장은 개인정보 점검(2026-12-10)에서 다시 지었다: 앞선 더미가 기준 문장의 낱말 짜임·검색어 낱말을 따르고 있었다.
 *   지금 문장은 기준과 낱말·짜임이 다르고, 꼴(0번은 넷째 글자가 "남"인 한 줄, 2번은 검색어가 뒤쪽이라 화면이 앞을 "…"로 자름)만 같다.
 *   2번은 data 가 지은 문장(…휴가때는 남쪽 바닷가에서…)의 앞만 늘려, 화면 규칙(검색어 앞을 11자까지 남기고 낱말 첫 글자에서 자름,
 *   screens/search/snippet.ts)으로 "…연말 휴가때는 남쪽 …"이 되게 했다.
 * 고치는 법: 이 파일만 고친다(docs/api/data.md "더미 파일 담당"). SEED_VERSION 은 data 가 올리므로 바꾼 것을 data 에 알린다.
 */
import { photo, tone } from '@/data/seed/avatars'
import { ROOM_ID } from '@/data/seed/ids'
import type { FriendSeed, MessageSeed, RecentSearchSeed } from '@/data/seed/shapes'
import { when } from '@/data/seed/when'

/** 이름에 "남"이 든 친구(목록 8번 말고 21명). 이름 순: 박남희 · 이남규 · 정남문앞꽃집 · (이 뒤로 18명)
 * 03·06·19번은 마지막 개인정보 점검(2026-12-10)에서 다시 지었다: 앞선 값이 기준 친구의 실제 2자 이름을 품고 있었다. */
export const SEARCH_FRIENDS: FriendSeed[] = [
  { id: 'friend-search-01', name: '박남희', avatar: photo(210) },
  { id: 'friend-search-02', name: '이남규', avatar: photo(15) },
  { id: 'friend-search-03', name: '정남문앞꽃집', statusMessage: '꽃 배달·화분 주문 받습니다', avatar: photo(300) },
  { id: 'friend-search-04', name: '정남희', avatar: tone('purple') },
  { id: 'friend-search-05', name: '조남철', avatar: photo(75) },
  { id: 'friend-search-06', name: '주남윤', avatar: tone('mint') },
  { id: 'friend-search-07', name: '지남우', avatar: tone('blue') },
  { id: 'friend-search-08', name: '진남규', statusMessage: '오늘도 화이팅', avatar: photo(130) },
  { id: 'friend-search-09', name: '차남주', avatar: tone('purple') },
  { id: 'friend-search-10', name: '채남현', avatar: photo(285) },
  { id: 'friend-search-11', name: '최남수', avatar: tone('blue') },
  { id: 'friend-search-12', name: '추남영', avatar: tone('mint') },
  { id: 'friend-search-13', name: '하남준', statusMessage: '연락은 카톡으로', avatar: photo(40) },
  { id: 'friend-search-14', name: '한남경', avatar: tone('purple') },
  { id: 'friend-search-15', name: '허남훈', avatar: photo(170) },
  { id: 'friend-search-16', name: '현남오', avatar: tone('blue') },
  { id: 'friend-search-17', name: '홍남미', avatar: photo(330) },
  { id: 'friend-search-18', name: '황남길', avatar: tone('mint') },
  { id: 'friend-search-19', name: '★남쪽하늘', avatar: tone('purple') },
  { id: 'friend-search-20', name: '#남매', avatar: photo(95) },
  { id: 'friend-search-21', name: '@남주', avatar: tone('blue') },
]

/**
 * "남"이 든 메시지. 방의 다른 메시지 사이에 시각 순으로 들어간다.
 * 방의 마지막 메시지(채팅 목록 미리보기)보다 앞 시각이어야 한다(목록이 바뀌지 않게. 테스트가 확인).
 * 버거킹 글의 "크리스퍼™ 이들의 만남을 아직"은 기준에 보이는 광고 문구 그대로이고, 앞뒤는 지어 넣었다.
 */
export const SEARCH_MESSAGES: Record<string, MessageSeed[]> = {
  [ROOM_ID.general]: [
    { from: 'them', at: when(5, '20:15'), text: '다가오는 연말 휴가때는 남쪽 바닷가에서 며칠 쉬다 오는 거 어때요?' },
    { from: 'them', at: when(2, '21:30'), text: '오늘 남산 산책 사진 정리해서 보내 줄게요' },
  ],
  burgerking: [
    { from: 'them', at: when(2, '10:30'), text: '(광고)바삭한 버거와 크리스퍼™ 이들의 만남을 아직 못 보셨나요? 지금 매장에서 확인해 보세요!' },
  ],
}

/**
 * 최근 검색어, 최근 것부터(video1 t089 칩 4개. 꼴: 2자 / 4자 / 2자+공백+2자 / 3자).
 * 검색한 시각은 화면에 보이지 않고 순서만 정한다. 모두 어제 이전의 서로 다른 날로 둔다: 오늘 시각은 심는 때가 그 시각보다
 * 이르면 하루 앞으로 옮겨져(seed/when.ts stamp) 순서가 바뀐다(자정~18:40 에 심으면 '날씨'가 '맛집 추천' 뒤로 갔다).
 */
export const RECENT_SEARCHES: RecentSearchSeed[] = [
  { id: 'recent-1', query: '날씨', at: when(1, '18:40') },
  { id: 'recent-2', query: '주말여행', at: when(2, '12:15') },
  { id: 'recent-3', query: '맛집 추천', at: when(3, '20:05') },
  { id: 'recent-4', query: '영화관', at: when(4, '09:30') },
]
