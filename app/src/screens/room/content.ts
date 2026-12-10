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
  send: '전송',
  keyboard: '키보드',
  profile: '프로필',
  closeMenu: '닫기',
  reaction: '공감',
  reactionMore: '공감 더 보기',
} as const

/** 말풍선을 길게 눌렀을 때의 메뉴 항목(screenshots3 #16, 위에서부터) */
export const ROOM_LONG_PRESS = ['복사', '선택 복사', '답장', '공유', '나에게', 'ChatGPT', '공지', '책갈피 설정', '캡처', '삭제'] as const

/** 자리표시 그림을 바꿔 넣은 값의 내용 키(art.ts) */
export const ROOM_ART_KEY = 'room.art'
/**
 * 자리표시 그림 → 편집 모드에서 넣은 그림('img:<id>'). 자리 이름: 'empty'(빈 방 캐릭터), 이모티콘 이름(emoticons.ts EMOTICONS),
 * 공감 종류(REACTIONS). 기본은 비어 있다 = 모두 회색 자리표시(선명한 기준 그림이 영상에만 있어서 — 흐린 그림 금지).
 */
export const ROOM_ART: Readonly<Record<string, string>> = {}
