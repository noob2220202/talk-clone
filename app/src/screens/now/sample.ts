import { stamp, when, type When } from '@/data/seed/when'
import type { AvatarSpec } from '@/data/avatar'
import type { OpenChatRow } from '@/screens/now/content'

/*
 * 예시 데이터(홍길동 계정)의 오픈채팅 목록 25줄. 순서·모양은 기준 그대로, 글은 모두 새로 지은 더미다(COMMON 1.2 — 기준의 방 이름·미리보기는 옮기지 않는다).
 *   1~6번 방: 스크린샷 3 #22(맨 위 8줄 중 광고 2줄을 뺀 6줄)
 *   7~25번 방: 옛 영상 video1 t113·t115·t124(#22 아래로 이어지는 줄. 새 자료에는 이 아래가 없다 — docs/spec/now.md 2.3)
 * 글자 수는 기준 자리의 글자 수와 같게 지었다(배치가 같아지게). 시각·인원 수·배지 숫자는 기준 그대로다(개인정보가 아니다).
 * 시각은 "며칠 전 몇 시"로 적는다: 캡처 시계(2026-12-09 19:08)에서 기준과 같은 날짜 표기가 된다(18일 전 → "11월 21일").
 * 몇 시인지는 날짜 표기에 보이지 않아 정한 값이다(어제 줄만 같은 날짜 안의 순서가 필요 없다).
 */

/** 원본에서 개인 사진이던 자리(공용 Avatar 의 색 면). hue 는 자리마다 달라 보이게 하려는 값일 뿐 근거가 없다 */
function photo(hue: number): AvatarSpec {
  return { kind: 'placeholder', hue }
}

function picture(src: string): AvatarSpec {
  return { kind: 'image', src }
}

/** 오픈채팅 기본 그림: 초록은 #22 7번 줄에서 자른 그림, 파랑은 영상에만 있어 그린 그림(docs/spec/now.md 5절) */
const OPENCHAT_GREEN = picture('/assets/now/avatar-openchat-default-green.png')
const OPENCHAT_BLUE = picture('/assets/now/avatar-openchat-default-blue.svg')
/** 영상의 파란 면(그림 없음, video1 t124 24·28번 줄). 사진 자리로 본다 */
const BLUE_FACE = photo(212)

type SampleRow = Omit<OpenChatRow, 'at' | 'host' | 'memberCount' | 'muted' | 'sticker' | 'unread' | 'fresh' | 'dimmed' | 'openId'> &
  Partial<Pick<OpenChatRow, 'host' | 'memberCount' | 'muted' | 'sticker' | 'unread' | 'fresh' | 'dimmed' | 'openId'>> & { when: When }

const ROWS: SampleRow[] = [
  // ── #22 ──
  { id: 'open-row-1', title: '봄학기 독서모임, 발제문 모음방', avatar: photo(150), preview: '네 고마워', when: when(1, '21:40') },
  { id: 'open-row-2', title: '주말 베이킹 클럽', avatar: photo(285), preview: '레시피 올렸어요', when: when(18, '20:15') },
  {
    id: 'open-row-3',
    title: '한강 러닝크루 아침반 모임',
    avatar: photo(30),
    preview: '이번 주 토요일 아침 일곱 시에 공원 입구에서 모입니다 준비물은 물과 수건이고 비가 오면 일정을 다음 주로 미룹니다',
    when: when(18, '09:30'),
  },
  { id: 'open-row-4', title: '박지우', avatar: photo(330), preview: '고마워', sticker: '/assets/now/sticker-fighting.png', when: when(20, '22:05') },
  {
    id: 'open-row-5',
    title: '영어 단어 암기방',
    avatar: photo(60),
    memberCount: 39,
    preview: '이모티콘을 보냈습니다.',
    sticker: '/assets/now/sticker-dino.png',
    unread: 11,
    when: when(20, '18:20'),
  },
  { id: 'open-row-6', title: '혼자 쓰는 메모장', avatar: OPENCHAT_GREEN, host: true, memberCount: 1, preview: '장보기', when: when(21, '13:00') },
  // ── video1 ──
  { id: 'open-row-7', title: '댓글 모아보기', avatar: picture('/assets/now/avatar-comments.svg'), preview: '그 영화 정말 재밌게 봤어요!', fresh: true, when: when(28, '16:10') },
  {
    id: 'open-row-8',
    title: '사진 동호회 출사반',
    avatar: photo(200),
    memberCount: 14,
    preview: '다음 출사는 공원 장미정원입니다 오후 두 시에 정문 앞에서 만나요 삼각대는 각자 챙겨 오세요',
    when: when(33, '11:45'),
  },
  { id: 'open-row-9', title: '수학 오답 노트', avatar: photo(95), memberCount: 23, preview: '사진을 보냈습니다.', unread: 12, when: when(48, '19:30') },
  {
    id: 'open-row-10',
    title: '중고 자전거 직거래 장터방',
    avatar: photo(20),
    preview: '접이식 자전거 팝니다 상태 아주 좋고 바퀴 바람만 넣으시면 바로 타실 수 있어요 가격은 쪽지 주세요',
    unread: 1,
    when: when(100, '15:00'),
  },
  { id: 'open-row-11', title: '그림방', avatar: photo(345), preview: '응', when: when(113, '10:20') },
  { id: 'open-row-12', title: '우리 동네 요리교실 일요일 오전', avatar: photo(110), memberCount: 36, preview: '메시지가 삭제되었습니다.', when: when(119, '21:10') },
  {
    id: 'open-row-13',
    title: '🎲 보드게임 같이 할 사람 모여라 평일 저녁반 주말 오후반',
    avatar: photo(5),
    memberCount: 1,
    muted: true,
    preview: '같이 게임하실 분 구해요 쪽지 주세요!!',
    dimmed: true,
    openId: 'open-1',
    when: when(125, '17:38'),
  },
  { id: 'open-row-14', title: '중고 책 나눔 장터', avatar: { kind: 'default', tone: 'blue' }, preview: '감사해요', when: when(125, '09:05') },
  { id: 'open-row-15', title: '♣.', avatar: OPENCHAT_BLUE, memberCount: 2, preview: '다들 좋은 아침', when: when(139, '08:40') },
  { id: 'open-row-16', title: 'Blue Moon', avatar: photo(260), preview: '이모티콘을 보냈습니다.', when: when(140, '23:15') },
  { id: 'open-row-17', title: '고양이의 낮잠방', avatar: { kind: 'default', tone: 'purple' }, preview: '굿굿', openId: 'open-2', when: when(147, '11:23') },
  { id: 'open-row-18', title: '나만의 공부 기록장', avatar: photo(45), host: true, memberCount: 1, preview: '할 일', when: when(174, '20:00') },
  { id: 'open-row-19', title: '아침 운동 일지방', avatar: photo(175), preview: '좋아', when: when(271, '07:30') },
  {
    id: 'open-row-20',
    title: '25년 겨울방학 영어 특강반',
    avatar: photo(320),
    memberCount: 14,
    preview: '파일: 겨울방학 영어 특강 단어장 1주차 복습 자료(최종).pdf',
    when: when(359, '16:40'),
  },
  { id: 'open-row-21', title: '과학 실험 질문 모음방!', avatar: BLUE_FACE, memberCount: 14, preview: '고마워요!', when: when(373, '18:00') },
  {
    id: 'open-row-22',
    title: '독서토론',
    avatar: photo(15),
    memberCount: 19,
    preview: '다음 모임 책은 투표로 정할게요 후보는 세 권이고 금요일까지 댓글로 의견 남겨 주시면 반영하겠습니다',
    when: when(386, '22:30'),
  },
  { id: 'open-row-23', title: '올여름 바다 캠핑 준비방', avatar: photo(55), memberCount: 20, preview: '사진을 보냈습니다.', when: when(517, '12:10') },
  { id: 'open-row-24', title: '가족 여행 일정 같이 짜는 방', avatar: photo(130), memberCount: 5, preview: '', when: when(538, '19:50') },
  { id: 'open-row-25', title: '손뜨개 소모임 단톡방', avatar: BLUE_FACE, memberCount: 5, preview: '다음에 봐요', when: when(672, '14:25') },
]

/** anchor(앱 시계의 지금) 기준으로 예시 줄을 만든다 */
export function buildSampleRows(anchor: number): OpenChatRow[] {
  return ROWS.map(({ when: w, ...row }) => ({
    host: false,
    memberCount: 0,
    muted: false,
    sticker: '',
    unread: 0,
    fresh: false,
    dimmed: false,
    openId: '',
    ...row,
    at: stamp(anchor, w),
  }))
}
