/**
 * [담당: friends] 친구 탭에 보이는 친구 더미(docs/spec/friends.md 4절).
 * 이름·상태 메시지는 새로 지은 것이고 글자 수·줄 수·그림 종류만 기준(friends.jpg, video1 t012·t016)에 맞췄다.
 * 명세의 더미 중 몇 개는 개인정보 점검·정렬 때문에 같은 꼴의 다른 값으로 바꿨다(docs/api/data.md "정한 것").
 * 나머지 친구(1496명까지)는 seed/index.ts 가 이름 생성기로 채운다. 생성기의 이름은 아래 줄들 사이에 끼어들지 않는다(테스트가 확인).
 * 고치는 법: 이 파일만 고친다(docs/api/data.md "더미 파일 담당"). SEED_VERSION 은 data 가 올리므로 바꾼 것을 data 에 알린다.
 */
import { photo, tone } from '@/data/seed/avatars'
import { FRIEND_ID } from '@/data/seed/ids'
import type { FriendSeed } from '@/data/seed/shapes'
import { when } from '@/data/seed/when'

/** 친구 수(video1 t010~t012 "친구 1496") */
export const FRIEND_COUNT = 1496

/**
 * 업데이트 프로필 13명, 바꾼 때가 최근인 순서(friends.jpg "업데이트 프로필 13").
 * 화면의 3번째 칸 광고는 친구 화면의 고정 내용이다(screens/friends/content.ts). 13 에 광고가 들어가는지는 미확인 → 친구 13명.
 * 1번(민지)은 소식 게시물 1·2(3일 전 프로필 업데이트)의 쓴 사람과 같은 사람이라 바꾼 때도 그 게시물과 같다.
 */
export const UPDATED_FRIENDS: FriendSeed[] = [
  { id: FRIEND_ID.updatedFirst, name: '민지', avatar: photo(340), profileUpdated: when(3, '21:40') },
  { id: 'friend-updated-02', name: '김서연', avatar: photo(30), profileUpdated: when(3, '19:20') },
  { id: 'friend-updated-03', name: '이하은', avatar: photo(200), profileUpdated: when(3, '16:05') },
  // 칸 폭보다 긴 이름: 화면이 스스로 말줄임으로 자른다(UpdatedProfiles 의 truncate). 기호·말줄임을 이름에 넣지 않는다.
  { id: 'friend-updated-04', name: '정원가꾸는사람', avatar: photo(60), profileUpdated: when(3, '11:30') },
  { id: 'friend-updated-05', name: '윤아', avatar: photo(150), profileUpdated: when(4, '22:10') },
  // 6번째부터는 화면 밖(가로로 밀어야 보임)
  { id: 'friend-updated-06', name: '서예린', avatar: photo(100), profileUpdated: when(4, '18:00') },
  { id: 'friend-updated-07', name: '최하람', avatar: tone('purple'), profileUpdated: when(4, '09:40') },
  { id: 'friend-updated-08', name: '한도경', avatar: photo(270), profileUpdated: when(5, '21:15') },
  { id: 'friend-updated-09', name: '박채윤', avatar: photo(20), profileUpdated: when(5, '13:30') },
  { id: 'friend-updated-10', name: '오세린', avatar: tone('mint'), profileUpdated: when(6, '20:50') },
  { id: 'friend-updated-11', name: '문태오', avatar: photo(180), profileUpdated: when(6, '08:20') },
  { id: 'friend-updated-12', name: '장유솔', avatar: photo(250), profileUpdated: when(7, '17:45') },
  { id: 'friend-updated-13', name: '하지안', avatar: tone('blue'), profileUpdated: when(8, '12:00') },
]

/**
 * 오늘 생일인 친구 5명(friends.jpg "생일인 친구 5"). 이름 순으로 놓이므로 그 순서에서 그림이 사진·사진·파랑·사진·파랑이 되게 지었다.
 * 명세 4.1 의 3번 "박도윤"은 이름 순으로 1번 다음에 와서 그림 순서가 어긋나므로 "임도윤"으로 바꿨다.
 * 5번은 마지막 개인정보 점검(2026-12-10)에서 기준과 같은 영문 이름 꼴을 버리고 한글 이름(이름 순 맨 끝)으로 다시 지었다.
 */
export const BIRTHDAY_FRIENDS: FriendSeed[] = [
  { id: 'friend-birthday-1', name: '김민준', avatar: photo(30), birthdayToday: true },
  { id: 'friend-birthday-2', name: '이서연', avatar: photo(340), birthdayToday: true },
  { id: 'friend-birthday-3', name: '임도윤', avatar: tone('blue'), birthdayToday: true },
  { id: 'friend-birthday-4', name: '최지우', avatar: photo(200), birthdayToday: true },
  { id: 'friend-birthday-5', name: '한소율', avatar: tone('blue'), birthdayToday: true },
]

/**
 * 친구 목록 맨 위 9줄(video1 t012, 명세 4.2). 이름 순으로 놓으면 이 순서가 된다.
 * 8번 이름에는 "남"이 들어 있어야 한다: 통합 검색 "남"의 친구 결과 첫 사람이다(seed/search.ts, 테스트가 확인).
 * 이름은 정렬 자리만 지키게 새로 지었다(기준의 기호 배열·머리 글자는 따르지 않는다. 글자는 검사에서 가려져 있다):
 *   1번 'ㄱ'(낱자 하나라 가장 앞) < 2번 'ㄱ나…' < 3번 'ㄱ사…' < 4번 'ㄱ우…'(둘째 글자의 초성 ㄴ < ㅅ < ㅇ < ㅈ) < 5번 'ㄱㅈ'
 *   < 6번 가람 < 7번 가빈 < 8번 가을남…(둘째 글자 을 > 빈) < 9번 갈대 < 생성 이름(감…).
 * 1·4번은 2차 개인정보 재점검(2026-12-10)에서 다시 지었다: 앞선 값이 기준 이름의 기호 배열·둘째 글자 초성을 따랐다.
 * 2·3·8번은 마지막 개인정보 점검(2026-12-10)에서 다시 지었다: 앞선 값이 기준의 자모 머리 수·낱말 배열·상태 글 꼴을 따랐다.
 */
export const LIST_TOP_FRIENDS: FriendSeed[] = [
  { id: 'friend-list-01', name: 'ㄱ', statusMessage: '오늘도 좋은 하루 보내세요', avatar: photo(215) },
  { id: 'friend-list-02', name: 'ㄱ나들이', statusMessage: '주말엔 가까운 공원으로 산책 가요', avatar: photo(120) },
  { id: 'friend-list-03', name: 'ㄱ사과농장', statusMessage: '새 화분을 들였어요', avatar: photo(190) },
  { id: 'friend-list-04', name: 'ㄱ우체국옆세탁소', statusMessage: '매일 아침 웃으면서 하루를 시작해요', avatar: photo(35) },
  { id: 'friend-list-05', name: 'ㄱㅈ', avatar: photo(5) },
  { id: 'friend-list-06', name: '가람', avatar: tone('purple') },
  { id: 'friend-list-07', name: '가빈', avatar: tone('blue') },
  {
    id: 'friend-list-08',
    name: '가을남쪽바다사진관',
    statusMessage: '요즘은 퇴근하고 강을 따라 천천히 걷는 게 제일 좋아요',
    avatar: photo(45),
  },
  { id: 'friend-list-09', name: '갈대', avatar: photo(25) },
]

/**
 * 색인 'ㅇ'을 눌렀을 때 맨 위 12줄(video1 t016, 명세 4.3). 모두 기본 그림.
 * 이름은 정렬 자리와 그림 색 순서만 지키게 지었다(글자는 검사에서 가려져 있다):
 *   ㅇ = ㅇ(낱자 하나) < ㅇㄱ < ㅇㄹㅁ < ㅇㅂ < ㅇㅅ < ㅇㅈ < ㅇㅎ(둘째 낱자 순) < 아델리 < 아름 < 아주…(둘째 글자 초성 ㄹ < ㅈ < ㅊ) < 아침이슬.
 * 1·2번은 이름이 같아 id 순서로 놓인다(저장소가 id 순으로 돌려주고 정렬은 순서를 지킨다): 상태 메시지 없는 'ㅇ' → 있는 'ㅇ'.
 * 낱자 하나('ㅇ')는 정렬상 다른 값이 없어 그대로 두었다. 3·5~8·11번은 2차 개인정보 재점검(2026-12-10)에서 다시 지었다:
 * 앞선 값이 기준의 같은 줄과 글자까지 같거나(자모 이름) 기준 이름의 기호 배열을 따랐다. 새 자모 조합은 기준에 없는 것이다.
 * 10~12번 상태와 12번 이름은 마지막 개인정보 점검(2026-12-10)에서 다시 지었다: 앞선 값이 기준의 이모지·기호 꼬리·영어 문장 꼴을 따랐다.
 */
export const O_SECTION_FRIENDS: FriendSeed[] = [
  { id: 'friend-o-01', name: 'ㅇ', avatar: tone('purple') },
  { id: 'friend-o-02', name: 'ㅇ', statusMessage: '날씨 맑음!', avatar: tone('purple') },
  { id: 'friend-o-03', name: 'ㅇㄱ', avatar: tone('mint') },
  { id: 'friend-o-04', name: 'ㅇㄹㅁ', avatar: tone('purple') },
  { id: 'friend-o-05', name: 'ㅇㅂ', avatar: tone('purple') },
  { id: 'friend-o-06', name: 'ㅇㅅ', avatar: tone('purple') },
  { id: 'friend-o-07', name: 'ㅇㅈ', avatar: tone('mint') },
  { id: 'friend-o-08', name: 'ㅇㅎ', avatar: tone('mint') },
  { id: 'friend-o-09', name: '아델리', avatar: tone('purple') },
  { id: 'friend-o-10', name: '아름', statusMessage: '휴가 중', avatar: tone('blue') },
  { id: 'friend-o-11', name: '아주 작은 서점', statusMessage: '커피 한 잔으로 시작하는 아침을 좋아해요', avatar: tone('blue') },
  { id: 'friend-o-12', name: '아침이슬', statusMessage: '오늘은 일찍 잘게요', avatar: tone('blue') },
]
