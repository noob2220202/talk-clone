import { Avatar } from '@/components/ui/Avatar'
import { ROOM_BADGE_MAX } from '@/components/ui/Badge'
import { Pressable } from '@/components/ui/Pressable'
import { previewText } from '@/data/preview'
import type { ChatRoom } from '@/data/types'
import { useNow } from '@/lib/clock'
import { formatListTime } from '@/lib/time'
import { u } from '@/lib/u'
import { LineWithDate } from '@/screens/search/LineWithDate'
import { ResultCard } from '@/screens/search/ResultCard'
import { AVATAR_SIZE, CARD_LEFT, DATE_RIGHT, DEFAULT_FACE, LIST_TEXT_RIGHT, ROW_PRESS } from '@/screens/search/metrics'
import { oneLine } from '@/screens/search/snippet'

/*
 * 채팅방 카드(명세 1.6절, t093 문서 y 265..481). 기준에는 방 하나("하나머니")만 있었다.
 *   줄: 위 340(카드 위 + 75), 높이 116 — 로고 위 357(줄 위 + 17), 84 x 84, x 54
 *   방 이름: 잉크 시작 164(글자 상자 163), 27u, 줄중심 375(줄 위 + 35), #0b0b0b 근처
 *   미리보기: 잉크 시작 163, 23.5u, 줄중심 417(줄 위 + 77), #6c6b6c, 한 줄 말줄임(잉크 끝 556, 글자 칸 끝 566 으로 둠)
 *   날짜: 20u, 줄중심 379.5(줄 위 + 39.5), 잉크 오른쪽 끝 663, #717171
 *   안 읽은 수: 지름 37 원 630..667 x 401..438(줄 위 + 61), 흰 숫자 굵게
 *   카드 아래 끝 481 = 줄 아래 456 + 25
 * 줄을 누르면 어디로 가는지는 자료가 없다(명세 7절) → 눌림 표시만.
 * 몇 개까지 보이고 언제 "더보기"가 붙는지는 기준에 방이 하나라 미확인 → 메시지 카드와 같이 3개로 정했다.
 * 날짜("12월 4일", "어제", "오후 2:03")는 앱 시계의 '지금'으로 계산한다: 카드가 useNow() 를 한 번 받아 줄에 넘긴다
 * (편집 메뉴에서 시계를 옮기면 검색을 다시 하지 않아도 바로 바뀐다 — docs/requests/edit-data.md 1).
 */

const ROOMS_SHOWN = 3

const ROW_H = 116
const TEXT_LEFT = 163 - CARD_LEFT
/** 글자 칸 오른쪽 끝(화면 566): 메시지 줄과 같은 값(metrics LIST_TEXT_RIGHT) */
const TEXT_RIGHT = LIST_TEXT_RIGHT - CARD_LEFT
/** 배지 오른쪽 끝 667 → 카드 오른쪽 끝에서 29.5 */
const BADGE_RIGHT = 29.5

export function RoomResults({ rooms, loading }: { rooms: ChatRoom[]; loading: boolean }) {
  const now = useNow()
  const shown = rooms.slice(0, ROOMS_SHOWN)
  return (
    <ResultCard title="채팅방" bodyTop={75} bottomPad={25} moreTestId={rooms.length > ROOMS_SHOWN ? 'search-more-rooms' : undefined} testId="search-card-rooms">
      {shown.map((room, i) => (
        <RoomRow key={room.id} room={room} index={i} loading={loading} now={now} />
      ))}
    </ResultCard>
  )
}

function RoomRow({ room, index, loading, now }: { room: ChatRoom; index: number; loading: boolean; now: number }) {
  // 미리보기는 한 줄: 줄바꿈은 빈칸으로(기준 t093: 첫 줄 뒤에 둘째 줄이 이어서 보인다)
  const preview = room.last ? oneLine(previewText(room.last)) : ''
  return (
    <div className="relative" style={{ height: u(ROW_H) }} data-testid={`search-room-${index}`}>
      <Pressable shape="rect" pressColor={ROW_PRESS} className="absolute inset-0">
        {/* 이름 없는 방(편집)은 미리보기로 읽어 준다 */}
        <span className="sr-only">{room.title || preview}</span>
      </Pressable>
      <span className="pointer-events-none absolute top-17" style={{ left: u(54 - CARD_LEFT) }}>
        {/* 불러오는 중(t091)에는 로고 대신 기본 그림 */}
        <Avatar spec={loading ? DEFAULT_FACE : room.avatar} size={AVATAR_SIZE} className="block" />
      </span>
      <div className="pointer-events-none absolute top-0" style={{ left: u(TEXT_LEFT), right: u(DATE_RIGHT) }}>
        <LineWithDate
          textWidth={TEXT_RIGHT - TEXT_LEFT}
          textTop={35 - 20}
          lineHeight={40}
          dateTop={39.5 - 15}
          date={room.lastMessageAt !== undefined ? formatListTime(room.lastMessageAt, now) : undefined}
          textClassName="fs-27"
          textStyle={{ color: '#0b0b0b' }}
        >
          {room.title}
        </LineWithDate>
        <p className="truncate fs-23.5 leading-34" style={{ marginTop: u(77 - 17 - 55), width: u(TEXT_RIGHT - TEXT_LEFT), color: '#6c6b6c' }}>
          {preview}
        </p>
      </div>
      {room.unreadCount > 0 && <UnreadBadge count={room.unreadCount} />}
    </div>
  )
}

/**
 * 안 읽은 수(t093): 지름 37 원(채팅 목록 배지 35 보다 2 크다, 영상 ±2), 바탕 #fc4826 근처 = 공용 배지색, 흰 숫자 굵게.
 * 두 자리부터는 좌우로 늘어난다(채팅 목록 배지와 같은 규칙, 기준에는 한 자리만 있다).
 * 상한도 채팅 목록의 방 줄과 같다: 300 을 넘으면 "300+"(ROOM_BADGE_MAX — 카카오 고객센터 도움말의 채팅방 하나의 상한,
 * docs/research/edit-research.md). 같은 방이 채팅 목록에서는 "300+", 여기서는 "500" 으로 보이지 않게(verify-search).
 */
function UnreadBadge({ count }: { count: number }) {
  return (
    <span
      className="pointer-events-none absolute flex h-37 min-w-37 items-center justify-center rounded-full bg-badge px-11.5 fs-21 leading-none font-bold text-white"
      style={{ top: u(61), right: u(BADGE_RIGHT) }}
    >
      {count > ROOM_BADGE_MAX ? `${ROOM_BADGE_MAX}+` : count}
    </span>
  )
}
