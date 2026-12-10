/*
 * 채팅방 서랍의 고정 글자(앱이 정한 이름이라 사람마다 바뀌지 않는다 → 편집 대상이 아니다).
 * 근거: screenshots3 #17 · #18 의 글자 그대로. 사람 이름·사진·대화는 여기 두지 않는다(방·친구·메시지 데이터에서 읽는다).
 */
export const ROOM_MENU_TEXT = {
  photos: '사진/동영상',
  files: '파일',
  links: '링크',
  events: '일정',
  board: '톡보드',
  notice: '공지',
  vote: '투표',
  call: '통화',
  chatbot: '챗봇',
  members: '대화상대',
  invite: '초대하기',
  meBadge: '나',
  secret: '비밀채팅방 만들기',
  leave: '채팅방 나가기',
} as const

/** 글자가 없는 단추의 이름(읽어 주기용) */
export const ROOM_MENU_LABEL = {
  back: '뒤로',
  alarm: '알림',
  favorite: '즐겨찾기',
  settings: '설정',
} as const
