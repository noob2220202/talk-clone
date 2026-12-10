import type { AvatarSpec } from '@/data/avatar'
import { stamp, when, type When } from '@/data/seed/when'

/*
 * 오픈채팅방 내용(사람이 만든 내용). 데이터 층에 오픈채팅이 없어 지금 탭 줄과 같이 content 표에 둔다
 * (키 'now.openRooms', docs/requests/video3-now.md 1). 바꾼 값이 없으면 예시 데이터일 때 아래 두 방, 빈 계정이면 방 없음.
 * 기준: 옛 영상 video1 t116~t119(open-1, 초록) · t121~t123.5(open-2, 보라). 새 자료(영상 3·스크린샷 3)에는 오픈채팅방이 없다.
 * 이름·대화는 모두 새로 지은 더미이고 글자 수만 기준 자리와 같다(COMMON 1.2). 시각·날짜·인원 수·"댓글 N" 숫자·앱 고정 문구는 기준 그대로.
 */

export const OPEN_ROOMS_KEY = 'now.openRooms'

/** 앱 고정 문구(기준 화면 그대로 — 개인정보가 아니다). 운영정책 안내는 줄바꿈도 기준(video1 @123.5) 그대로 */
export const OPEN_TEXT = {
  commentHead: (name: string) => `${name}에게 댓글`,
  comments: (n: number) => `댓글 ${n}`,
  share: '공유하기',
  blocked: '대화할 수 없는 상태입니다.',
  noticeLines: [
    '타인, 기관 등의 사칭에 유의해 주세요. 금전 또는',
    '개인정보를 요구 받을 경우 신고해 주시기 바랍니다.',
    '운영정책을 위반한 메시지로 신고 접수 시 카카오톡 이용에',
    '제한이 있을 수 있습니다.',
  ],
  noticeLink: '운영정책 보기',
  joinTitle: '채팅방 참여 허용',
  joinBody: '내보내기가 해제되었습니다. 해당 채팅방에\n다시 참여하시겠습니까?',
  cancel: '취소',
  join: '참여',
  goneBody: '채팅방이 없습니다.',
  ok: '확인',
  back: '뒤로',
  search: '검색',
  menu: '메뉴',
  commentsButton: '댓글',
} as const

/** 방 색 묶음(theme.ts). 기준에서 본 두 가지 */
export type OpenRoomThemeKey = 'green' | 'purple'

/**
 * 방에 들어가면 뜨는 대화상자(기준의 두 경우):
 *   kicked  = 관리자가 나를 내보낸 방 → "채팅방 참여 허용"(취소·참여)
 *   deleted = 없어진 방 → "채팅방이 없습니다."(확인)
 */
export type OpenRoomState = 'kicked' | 'deleted'

export type OpenMessage = {
  id: string
  /** text = 말풍선, system = 가운데 안내 줄(예 "채팅방 관리자가 회원님을 내보냈습니다.") */
  kind: 'text' | 'system'
  /** 보낸 사람 이름. 빈 글자면 나(오른쪽 노란 말풍선) */
  sender: string
  avatar: AvatarSpec
  /** 보낸 사람 그림 오른쪽 아래 파란 왕관(방장, open-2) */
  host: boolean
  text: string
  at: number
  /** 댓글이면 원래 글을 쓴 사람 이름 → 머리줄 "[이름]에게 댓글"(내 글이면 "나"). 빈 글자면 댓글이 아니다 */
  commentTo: string
  /** 댓글이 단 원래 글(머리줄 아래 한 줄) */
  quote: string
  /** 말풍선 아래 "댓글 N" 알약. 0 이면 없음 */
  comments: number
}

export type OpenRoom = {
  id: string
  title: string
  /** 제목 뒤 인원 수. 0 이면 없음 */
  memberCount: number
  /** 제목 아래 "공유하기 ∨" 줄(open-1). 있으면 제목이 위로 올라간다 */
  share: boolean
  theme: OpenRoomThemeKey
  state: OpenRoomState
  /** 오른쪽 위 떠 있는 ↳ 단추(open-1) */
  commentsButton: boolean
  /** 맨 위(첫 날짜 줄 아래) 운영정책 안내 상자(open-2) */
  notice: boolean
  messages: OpenMessage[]
}

type SampleMessage = Omit<OpenMessage, 'at' | 'host' | 'commentTo' | 'quote' | 'comments' | 'kind' | 'avatar'> &
  Partial<Pick<OpenMessage, 'host' | 'commentTo' | 'quote' | 'comments' | 'kind' | 'avatar'>> & { when: When }

/** 원본에서 개인 사진이던 자리(공용 Avatar 의 색 면). hue 는 자리마다 달라 보이게 하려는 값일 뿐 근거가 없다 */
function photo(hue: number): AvatarSpec {
  return { kind: 'placeholder', hue }
}

const ME = ''

/** open-1(초록, 내보내진 방): video1 t119 의 다섯 메시지 + 안내 줄. 시각 오후 5:37·5:38, 지금 탭 줄은 8월 6일 */
const OPEN_1: SampleMessage[] = [
  { id: 'o1-a', sender: '딸기우유좋아', avatar: photo(340), text: '레벨 업 같이 하실 분 구해요', comments: 1, when: when(125, '17:37') },
  {
    id: 'o1-b',
    sender: '익명의 고양이들',
    avatar: photo(25),
    text: '저요! 저도 할래요',
    commentTo: '딸기우유좋아',
    quote: '레벨 업 같이 하실 분 구해요',
    comments: 1,
    when: when(125, '17:37'),
  },
  { id: 'o1-c', sender: '구름', avatar: photo(200), text: '몇 시에 접속하면 되나요? 알려줘요', comments: 1, when: when(125, '17:37') },
  { id: 'o1-d', sender: ME, text: '늦어도 열 시까지요!', commentTo: '나', quote: '이번 주말 밤 아홉 시에 모여서 해요!', comments: 2, when: when(125, '17:38') },
  {
    id: 'o1-e',
    sender: 'Qw7별빛',
    avatar: photo(80),
    text: '아홉 시 반쯤 들어갈 수 있을 것 같아요',
    commentTo: '구름',
    quote: '몇 시에 접속하면 되나요? 알려줘요',
    comments: 1,
    when: when(125, '17:38'),
  },
  { id: 'o1-f', kind: 'system', sender: ME, text: '채팅방 관리자가 회원님을 내보냈습니다.', when: when(125, '17:38') },
]

/** open-2(보라, 없어진 방): video1@123.5. 보낸 사람은 한 명(기본 그림 보라 + 방장 표시). 지금 탭 줄은 7월 15일 */
const HOST = { sender: '모모', avatar: { kind: 'default', tone: 'purple' } as AvatarSpec, host: true }
const OPEN_2: SampleMessage[] = [
  { id: 'o2-1', sender: ME, text: '왔어', when: when(147, '11:22') },
  { id: 'o2-2', ...HOST, text: '어서', when: when(147, '11:22') },
  { id: 'o2-3', ...HOST, text: '어서와요', when: when(147, '11:22') },
  { id: 'o2-4', ...HOST, text: '여기 처음이죠?', when: when(147, '11:22') },
  { id: 'o2-5', ...HOST, text: '네넹', when: when(147, '11:22') },
  { id: 'o2-6', ...HOST, text: '좋다', when: when(147, '11:22') },
  { id: 'o2-7', ...HOST, text: '오늘 날씨 좋다~~', when: when(147, '11:23') },
  { id: 'o2-8', ...HOST, text: '산책 가요~ ♡♡', when: when(147, '11:23') },
  { id: 'o2-9', ...HOST, text: '재밌겠다 ㅎ', when: when(147, '11:23') },
  { id: 'o2-10', sender: ME, text: '좋아요!!', when: when(147, '11:23') },
  { id: 'o2-11', ...HOST, text: '굿굿', when: when(147, '11:23') },
]

function messagesAt(anchor: number, list: SampleMessage[]): OpenMessage[] {
  return list.map(({ when: w, ...m }) => ({
    kind: 'text',
    avatar: { kind: 'default', tone: 'blue' },
    host: false,
    commentTo: '',
    quote: '',
    comments: 0,
    ...m,
    at: stamp(anchor, w),
  }))
}

/** anchor(앱 시계의 지금) 기준으로 예시 방을 만든다. id 는 지금 탭 예시 줄의 openId 와 같다 */
export function buildSampleOpenRooms(anchor: number): OpenRoom[] {
  return [
    {
      id: 'open-1',
      title: '🎲 보드게임 같이 할 사람 모여라 평일 저녁반 주말 오후반',
      memberCount: 1,
      share: true,
      theme: 'green',
      state: 'kicked',
      commentsButton: true,
      notice: false,
      messages: messagesAt(anchor, OPEN_1),
    },
    {
      id: 'open-2',
      title: '고양이의 낮잠방',
      memberCount: 0,
      share: false,
      theme: 'purple',
      state: 'deleted',
      commentsButton: false,
      notice: true,
      messages: messagesAt(anchor, OPEN_2),
    },
  ]
}

const COUNT_MAX = 99_999

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback
}

function count(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(COUNT_MAX, Math.max(0, Math.floor(value))) : 0
}

function avatarOf(value: unknown): AvatarSpec {
  if (isRecord(value)) {
    if (value.kind === 'image' && typeof value.src === 'string') return { kind: 'image', src: value.src }
    if (value.kind === 'placeholder' && typeof value.hue === 'number') return { kind: 'placeholder', hue: value.hue }
    if (value.kind === 'default' && (value.tone === 'mint' || value.tone === 'blue' || value.tone === 'purple')) return { kind: 'default', tone: value.tone }
  }
  return { kind: 'default', tone: 'blue' }
}

function sanitizeMessage(m: Record<string, unknown>, i: number): OpenMessage {
  return {
    id: text(m.id, `m-${i}`),
    kind: m.kind === 'system' ? 'system' : 'text',
    sender: text(m.sender, ''),
    avatar: avatarOf(m.avatar),
    host: m.host === true,
    text: text(m.text, ''),
    at: typeof m.at === 'number' && Number.isFinite(m.at) ? m.at : 0,
    commentTo: text(m.commentTo, ''),
    quote: text(m.quote, ''),
    comments: count(m.comments),
  }
}

/** 저장된 방들 → 그릴 값. 객체가 아닌 칸은 빼고, 틀린 칸은 빈 값(테마·상태는 기준의 첫 방 값) */
export function sanitizeOpenRooms(value: unknown): OpenRoom[] {
  if (!Array.isArray(value)) return []
  return value.filter(isRecord).map((room, i) => ({
    id: text(room.id, `open-${i + 1}`),
    title: text(room.title, ''),
    memberCount: count(room.memberCount),
    share: room.share === true,
    theme: room.theme === 'purple' ? 'purple' : 'green',
    state: room.state === 'deleted' ? 'deleted' : 'kicked',
    commentsButton: room.commentsButton === true,
    notice: room.notice === true,
    messages: Array.isArray(room.messages) ? room.messages.filter(isRecord).map(sanitizeMessage) : [],
  }))
}
