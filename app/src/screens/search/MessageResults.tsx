import { Avatar } from '@/components/ui/Avatar'
import { Pressable } from '@/components/ui/Pressable'
import type { AvatarSpec } from '@/data/avatar'
import { useFriend, useMe } from '@/data/hooks'
import { ME_ID, type ChatRoom, type Message } from '@/data/types'
import { useNow } from '@/lib/clock'
import { formatListTime } from '@/lib/time'
import { u } from '@/lib/u'
import { SpinnerIcon } from '@/screens/search/icons'
import { LineWithDate } from '@/screens/search/LineWithDate'
import { AVATAR_SIZE, CARD_LEFT, COLOR, DATE_RIGHT, DEFAULT_FACE, LIST_TEXT_RIGHT, ROW_PRESS } from '@/screens/search/metrics'
import { ResultCard } from '@/screens/search/ResultCard'
import { messageSnippet } from '@/screens/search/snippet'

/*
 * 메시지 카드(명세 1.8절, t093 문서 y 786..1320). 최근 것부터 셋 + "더보기 >".
 *   줄 k: 위 866 + 116k(카드 위 + 80), 높이 116. 아바타 위 = 줄 위 + 17, x 55, 84 x 84
 *   첫 줄(글): 27u #111111, 줄중심 줄 위 + 40.5, 글자 칸 x 160..566(말줄임 잉크 끝 561·563), 검색어만 파랑.
 *     자간 0.01em: 기준 1번 줄의 글자가 뒤로 갈수록 우리 글꼴보다 조금씩 뒤에 놓인다("직" 494 · 우리 490, 낱자 17개에 4).
 *     자간을 주면 기준처럼 "아직" 뒤에서 말줄임이 된다(textfit: 자간 없이 맞추면 27.3u)
 *   날짜: 20u #717171, 줄중심 줄 위 + 39, 잉크 오른쪽 끝 663
 *   둘째 줄: [보낸 사람] [구분선 1x20 #eaeaea] [방 이름], 23.5u #4a4a4a, 줄중심 줄 위 + 80.
 *     구분선은 앞 글자 잉크 끝에서 16 뒤(t093 1번 줄: 222 → 238), 방 이름 잉크는 구분선 뒤 13(→ 251.5).
 *     글자 양옆 여백(약 3 · 2)을 빼면 구분선 앞 13, 뒤 10
 * 그림은 보낸 사람의 것이다: 기준에서 같은 방(방 이름이 같은 0·2번 줄)의 두 줄이 서로 다른 그림이었다(0번 기본 그림, 2번 사진).
 * 줄을 누르면 어디로 가는지는 자료가 없다 → 눌림 표시만.
 * 불러오는 중(t091, 플래그)에는 줄 대신 도는 원(가운데 360.5, 892.5 = 첫 줄 위 + 26.5).
 * 날짜는 앱 시계의 '지금'으로 계산한다: 카드가 useNow() 를 한 번 받아 줄에 넘긴다(docs/requests/edit-data.md 1).
 */

const SHOWN = 3
const ROW_H = 116
const TEXT_LEFT = 160 - CARD_LEFT
/** 글자 칸 오른쪽 끝(화면 566): 채팅방 줄과 같은 값(metrics LIST_TEXT_RIGHT) */
const TEXT_RIGHT = LIST_TEXT_RIGHT - CARD_LEFT

type MessageResultsProps = {
  messages: Message[]
  rooms: Record<string, ChatRoom>
  query: string
  loading: boolean
}

export function MessageResults({ messages, rooms, query, loading }: MessageResultsProps) {
  const now = useNow()
  if (loading) {
    return (
      <ResultCard title="메시지" infoTestId="search-messages-info" bodyTop={80} testId="search-card-messages">
        {/* 원 가운데 = 카드 가운데(360.5), 몸통 위 + 26.5(892.5). t091 선 가운데로 재면 (360.4, 892.7) */}
        <div className="flex h-53 items-center justify-center">
          <SpinnerIcon />
        </div>
      </ResultCard>
    )
  }
  return (
    <ResultCard
      title="메시지"
      infoTestId="search-messages-info"
      bodyTop={80}
      moreTestId={messages.length > SHOWN ? 'search-more-messages' : undefined}
      testId="search-card-messages"
    >
      {messages.slice(0, SHOWN).map((m, i) => (
        <MessageRow key={m.id ?? i} message={m} room={rooms[m.roomId]} query={query} index={i} now={now} />
      ))}
    </ResultCard>
  )
}

/** 보낸 사람의 지금 이름·그림. 나는 내 프로필, 친구는 친구 목록의 값(이름을 고치면 따라간다), 그 밖은 메시지에 적힌 값 */
function useSender(message: Message): { name: string; avatar: AvatarSpec } {
  const me = useMe()
  const friend = useFriend(message.senderId === ME_ID ? undefined : message.senderId)
  if (message.senderId === ME_ID) return { name: me?.name ?? '', avatar: me?.avatar ?? DEFAULT_FACE }
  return {
    name: friend?.name ?? message.senderName ?? '',
    avatar: friend?.avatar ?? message.senderAvatar ?? DEFAULT_FACE,
  }
}

type MessageRowProps = { message: Message; room: ChatRoom | undefined; query: string; index: number; now: number }

function MessageRow({ message, room, query, index, now }: MessageRowProps) {
  const sender = useSender(message)
  const { text, match } = messageSnippet(message.text ?? '', query)
  return (
    <div className="relative" style={{ height: u(ROW_H) }} data-testid={`search-message-${index}`}>
      <Pressable shape="rect" pressColor={ROW_PRESS} className="absolute inset-0">
        <span className="sr-only">{text}</span>
      </Pressable>
      <span className="pointer-events-none absolute top-17" style={{ left: u(55 - CARD_LEFT) }}>
        <Avatar spec={sender.avatar} size={AVATAR_SIZE} className="block" />
      </span>
      <div className="pointer-events-none absolute top-0" style={{ left: u(TEXT_LEFT), right: u(DATE_RIGHT) }}>
        <LineWithDate
          textWidth={TEXT_RIGHT - TEXT_LEFT}
          textTop={40.5 - 20}
          lineHeight={40}
          dateTop={39 - 15}
          date={formatListTime(message.createdAt, now)}
          textClassName="fs-27 tracking-[0.01em]"
          textStyle={{ color: COLOR.primary }}
        >
          {match ? (
            <>
              {text.slice(0, match.start)}
              <span style={{ color: COLOR.accent }}>{text.slice(match.start, match.end)}</span>
              {text.slice(match.end)}
            </>
          ) : (
            text
          )}
        </LineWithDate>
        <SenderLine name={sender.name} roomTitle={room?.title ?? ''} />
      </div>
    </div>
  )
}

/*
 * 둘째 줄 [보낸 사람] | [방 이름]. 둘 중 하나가 비면(이름 없는 사람, 지워진 방) 구분선도 그리지 않는다.
 * 둘 다 길면 방 이름은 줄의 절반까지만 차지하고, 보낸 사람 이름이 먼저 줄어든다(기준에 없는 경우라 정한 것).
 */
function SenderLine({ name, roomTitle }: { name: string; roomTitle: string }) {
  return (
    <p className="flex items-center fs-23.5 leading-34 whitespace-nowrap text-[#4a4a4a]" style={{ marginTop: u(80 - 17 - 60.5), width: u(TEXT_RIGHT - TEXT_LEFT) }}>
      {name && <span className="min-w-0 truncate">{name}</span>}
      {name && roomTitle && <span aria-hidden className="h-20 w-1 shrink-0 bg-[#eaeaea]" style={{ marginLeft: u(13), marginRight: u(10) }} />}
      {roomTitle && <span className="max-w-1/2 shrink-0 truncate">{roomTitle}</span>}
    </p>
  )
}
