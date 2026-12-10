/*
 * 채팅방의 앱 고정 문구(기준 화면에 보이는 그대로). 사람이 만든 내용(방 이름·메시지)은 데이터 층에서 읽는다.
 */
export const ROOM_TEXT = {
  /** 입력칸 자리표시(1.1) */
  placeholder: '메시지 입력',
  /** 긴 메시지 아래(1.3) */
  more: '전체보기',
  /** 접힌 본문 끝 줄(1.3). 앱이 붙인 것인지 본문인지는 미확인 */
  foldEllipsis: '...',
  /** 답장 머리줄 "[이름]에게 답장"(1.5) */
  replyHead: (name: string) => `${name}에게 답장`,
  /** 빈 방 안내 카드(1.7) */
  emptyLines: ['추천 이모티콘을 눌러', '대화를 시작해 보세요'],
} as const

/** 아이콘 버튼의 접근성 이름 */
export const ROOM_LABEL = {
  back: '뒤로',
  search: '검색',
  call: '통화',
  menu: '메뉴',
  attach: '첨부',
  emoji: '이모티콘',
  hash: '샵검색',
  scrollDown: '맨 아래로',
  reactionAdd: '공감 더하기',
  reactionWho: '공감한 사람',
  share: '공유',
} as const
