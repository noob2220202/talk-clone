/**
 * [담당: data] 여러 더미 파일이 함께 가리키는 id. 내용이 아니라 이름표라서 data 가 맡는다.
 * 방 id 는 주소(chat/<id>)와 채팅 목록 줄의 data-testid(chats-row-<id>)에 그대로 쓰인다. 바꾸면 검사 명세가 깨진다.
 */

/** 검수 도구가 chat/<id> 로 여는 방(ARCHITECTURE 8절) */
export const ROOM_ID = {
  /** video2 의 일반 채팅방(채팅 목록 5번 줄) */
  general: 'general',
  /** video1 t066~t070 연락처로 찾고 1:1채팅으로 들어간 빈 방 */
  empty: 'empty',
  /** 채팅 목록 맨 위 줄. 기준의 알림톡 방 자리를 같은 꼴의 일반 더미 방으로 채웠다(알림톡은 만들지 않는다) */
  top: 'library',
  /** 친구 프로필 길(video3 k090~k103)의 1:1 방. 상대 = 소식 쓴 사람, 채팅 목록 맨 아래(seed/profile.ts) */
  profile: 'direct-profile',
} as const

/** 친구 id */
export const FRIEND_ID = {
  /** 일반 채팅방(general)의 상대 */
  general: 'friend-general',
  /** 빈 방(empty)의 상대 = 연락처로 추가에서 01000000002 로 찾는 친구(파랑) */
  empty: 'friend-empty',
  /** 연락처로 추가에서 01000000001 로 찾는 친구(보라) */
  phonePurple: 'friend-phone-purple',
  directA: 'friend-direct-a',
  directB: 'friend-direct-b',
  directC: 'friend-direct-c',
  directD: 'friend-direct-d',
  teacherA: 'friend-teacher-a',
  teacherB: 'friend-teacher-b',
  /** 업데이트 프로필 1번 = 소식 게시물 1·2 의 쓴 사람 */
  updatedFirst: 'friend-updated-01',
  /** 소식 게시물 3·4·5 의 쓴 사람 */
  feedAuthor: 'friend-feed-author',
} as const
