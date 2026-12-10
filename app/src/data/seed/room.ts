/**
 * [담당: room] 일반 채팅방(general, 상대 "하늘")의 어제 대화(video2, docs/spec/room.md 4절).
 *
 * 흐름·시각·줄 수는 기준과 같고, 문장은 기준과 다른 이야기(선물받은 화분 키우기)로 새로 지은 명세 4절의 더미 그대로다.
 * 명세는 글자 수가 아니라 앱 글꼴로 잰 글자 폭을 기준의 말풍선 폭에 맞췄다 — 글자를 바꾸면 말풍선 폭이 달라지니 room 에 알린다.
 * 줄은 모두 직접 나눴다(\n). 한 줄이 상대 말풍선 안(454.5)에 들어가야 화면에서 줄이 더 꺾이지 않는다.
 * 이모티콘 이름('sticker-1', 'big-emoji-1')과 그림의 연결은 채팅방 화면이 정한다(screens/room/emoticons.ts).
 * 이 방의 더 오래된 메시지 둘(12월 7일·12월 4일)은 통합 검색용이라 seed/search.ts 에 있다.
 * 고치는 법: 이 파일만 고친다(docs/api/data.md "더미 파일 담당"). SEED_VERSION 은 data 가 올리므로 바꾼 것을 data 에 알린다.
 */
import { ROOM_ID } from '@/data/seed/ids'
import type { MessageSeed } from '@/data/seed/shapes'
import { when } from '@/data/seed/when'

/** 어제(캡처 기준 2026-12-08 화) — 날짜 칩 "2026. 12. 08. 화", 목록 시각 "어제" */
const yesterday = (t: string) => when(1, t)

/**
 * 오후 9:50 상대의 긴 글(22줄). 화면에서는 20줄까지만 보이고 "…"와 "전체보기"가 붙는다(screens/room 의 FOLD.maxLines).
 * 영상에 보이는 것은 15~20줄째뿐이고 그 위·아래는 영상에 없어 지어 넣었다.
 */
const CARE_GUIDE = [
  '화분 잘 받으셨다니 다행이에요 🌿',
  '처음 키우실 때 알아 두면 좋은 것들',
  '몇 가지 적어 둘게요.',
  '',
  '· 물은 겉흙이 바싹 말랐을 때 듬뿍',
  '· 받침에 고인 물은 바로 버리기',
  '· 햇빛은 오전 볕이 드는 창가',
  '· 에어컨 바람은 직접 닿지 않게',
  '· 잎에 먼지가 쌓이면 젖은 천으로',
  '',
  '새 잎이 나기 시작하면 한 달에 한 번',
  '영양제를 조금 섞어 주셔도 돼요.',
  '처음 한 달은 자리를 자주 옮기지',
  '않는 게 좋아요.',
  '그리고 하나 더!',
  '',
  '물을 너무 자주 주면 뿌리가 숨을 못 쉬어',
  '시들어요.',
  '손가락으로 흙을 눌러 보세요.',
  '마르면 그때 주세요.',
  '',
  '궁금한 건 언제든 물어보세요 :)',
].join('\n')

/**
 * 오후 9:54 상대의 아주 긴 글(16줄, 접히지 않음). 기준에서 맞춘 것은 줄 수(16 → 높이 559)와
 * 가장 긴 줄의 폭(452.6 → 말풍선 492)뿐이고, 문장·꾸밈·줄의 짜임은 새로 지었다(개인정보 점검 2026-12-10).
 * 링크 줄은 넣지 않았다(링크를 만들지 않음, room 명세 7절).
 */
const REPOT_GUIDE = [
  '분갈이 준비물 챙기기',
  '',
  '✔️ 지금보다 한 치수 큰 화분',
  '✔️ 배양토와 마사토를 반반씩 섞은 흙',
  '✔️ 바닥 망과 굵은 돌 한 줌',
  '',
  '옮겨 심는 순서는 이렇게 하시면 돼요.',
  '1. 하루 전에 물을 듬뿍 주고',
  '2. 뿌리를 다치지 않게 살살 꺼낸 뒤',
  '3. 엉킨 뿌리는 손으로 살짝 풀어 주고',
  '4. 새 흙을 채운 뒤 가볍게 눌러 주면 끝!',
  '',
  '옮겨 심은 뒤에는 그늘에서 사흘쯤',
  '쉬게 해 주시고 물은 그 뒤에 주시면 돼요',
  '',
  '(사진은 나중에 보내 드릴게요)',
].join('\n')

/** 오후 9:55 내 답장이 인용하는 상대 글(바로 앞의 9:54 글) */
const QUOTED = '겨울에는 물을 한 번 덜 주세요.'

/** 답장 머리줄 "[이름]에게 답장"의 이름 = 상대 친구 이름(seed/chats.ts 의 FRIEND_ID.general). 테스트가 같은지 확인한다 */
const PARTNER_NAME = '하늘'

const GENERAL: MessageSeed[] = [
  { from: 'them', at: yesterday('21:50'), text: CARE_GUIDE },
  { from: 'me', at: yesterday('21:51'), text: '메모장에 적어 둘게요' },
  { from: 'me', at: yesterday('21:51'), text: '든든하네요ㅎ', reactions: [{ kind: 'heart', count: 1 }] },
  { from: 'me', at: yesterday('21:54'), text: '분갈이도 할게요' },
  { from: 'me', at: yesterday('21:54'), text: '3개' },
  { from: 'me', at: yesterday('21:54'), text: '베란다 창가에 나란히 둘게요.' },
  { from: 'them', at: yesterday('21:54'), text: REPOT_GUIDE },
  { from: 'them', at: yesterday('21:54'), text: '잘 안 되면 또 물어 보세요.' },
  { from: 'me', at: yesterday('21:54'), text: '네 주말에 해볼게요' },
  { from: 'them', at: yesterday('21:54'), text: QUOTED },
  // 답장 + 큰 이모지(인용 말풍선 → 이모지, 답장 표시 동그라미) → 사진(휴대폰 화면 캡처 비율 720x1600, 회색 자리)
  {
    from: 'me',
    at: yesterday('21:55'),
    kind: 'emoticon',
    emoticon: 'big-emoji-1',
    replyTo: { senderName: PARTNER_NAME, text: QUOTED },
  },
  { from: 'me', at: yesterday('21:55'), kind: 'image', image: { width: 720, height: 1600 } },
  { from: 'them', at: yesterday('21:56'), text: '사진 보니까 새잎이 벌써 올라오네요\n이대로면 봄에는 꽃도 보겠어요.' },
  { from: 'me', at: yesterday('21:56'), text: '꽃까지 핀다니요' },
  { from: 'me', at: yesterday('21:56'), text: '꽃 색깔이 궁금하네요' },
  { from: 'me', at: yesterday('21:56'), text: '잎도 더 커질까요..' },
  { from: 'me', at: yesterday('21:57'), text: '열심히 키울게요!' },
  { from: 'me', at: yesterday('21:57'), text: '고마워요!!!' },
  {
    from: 'them',
    at: yesterday('21:57'),
    text: '보통은 봄에 연분홍 꽃이 피어요.\n날이 풀리면 해가 드는 창가로 옮겨 두면,\n꽃이 더 오래 간대요.',
  },
  { from: 'me', at: yesterday('21:57'), text: '와' },
  { from: 'them', at: yesterday('21:57'), kind: 'emoticon', emoticon: 'sticker-1', reactions: [{ kind: 'laugh', count: 1 }] },
]

/** 대화 전체가 있는 방의 메시지(오래된 것부터) */
export const ROOM_MESSAGES: Record<string, MessageSeed[]> = {
  [ROOM_ID.general]: GENERAL,
}
