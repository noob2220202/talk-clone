import { Pressable } from '@/components/ui/Pressable'
import type { Reaction } from '@/data/types'
import { u } from '@/lib/u'
import { useRoomArt } from '@/screens/room/art'
import { ROOM_LABEL } from '@/screens/room/content'
import { REACTIONS } from '@/screens/room/emoticons'
import { HeartIcon, PersonIcon, ReactionPlusIcon } from '@/screens/room/icons'
import { GAP, MINE_RIGHT, OTHER, REACTION } from '@/screens/room/metrics'
import type { Side } from '@/screens/room/rows'
import type { RoomTheme } from '@/screens/room/theme'

/** 공감 알약 하나: 그림 + 수. 모르는 종류는 그림 대신 이름 글자를 둔다(데이터를 고쳐도 깨지지 않게) */
function ReactionPill({ reaction, background }: { reaction: Reaction; background: string }) {
  const art = REACTIONS[reaction.kind]
  // 자리표시 공감(웃는 얼굴)에 편집 모드에서 넣은 그림(art.ts). SVG 로 그리는 하트는 바꾸지 않는다
  const custom = useRoomArt(art?.draw === 'placeholder' ? reaction.kind : undefined)
  return (
    <div
      className="relative flex h-50 min-w-0 max-w-full items-center rounded-full"
      style={{ backgroundColor: background, paddingLeft: u(REACTION.pillPadL), paddingRight: u(REACTION.pillPadR) }}
    >
      <span className="relative h-50 shrink-0" style={{ width: u(REACTION.artW) }}>
        {art ? (
          <span
            role="img"
            aria-label={reaction.kind}
            className={`absolute ${art.draw === 'placeholder' ? 'overflow-hidden rounded-full bg-[#d8dcdf]' : ''}`}
            style={{ left: u(art.x - REACTION.pillPadL), top: u(art.y), width: u(art.w), height: u(art.h) }}
          >
            {art.draw === 'heart' && <HeartIcon />}
            {custom && <img src={custom} alt="" draggable={false} className="size-full object-cover select-none" />}
          </span>
        ) : (
          <span className="absolute inset-0 truncate text-center fs-23 leading-50">{reaction.kind}</span>
        )}
      </span>
      <span className="min-w-0 truncate fs-23 leading-50" style={{ marginLeft: u(REACTION.countGap) }}>
        {reaction.count}
      </span>
    </div>
  )
}

type ReactionRowProps = {
  reactions: Reaction[]
  side: Side
  theme: RoomTheme
}

/**
 * 메시지 아래 공감 줄(2.4): 공감 알약 → "+"(공감 더하기) → 사람(공감한 사람). 높이 모두 50.
 * 상대 메시지면 말풍선 왼쪽(98)부터, 내 메시지면 오른쪽(700.5)에 맞춘다.
 * 공감 종류가 많아 한 줄(19.5..700.5)을 넘으면 다음 줄로 넘긴다(줄 사이도 알약 사이와 같은 8). 기준은 한 줄뿐이라 정한 것 —
 * 넘기지 않으면 목록이 옆으로 밀려 가로로 스크롤되었다(공감 8개, 검증 2026-12-10).
 * 알약 진하기: 상대 메시지 아래는 진하게(흰색 48%), 내 메시지 아래는 옅게(12%) — 조건은 미확인이라 메시지 쪽으로 정한다.
 * "+"·사람을 눌렀을 때의 결과는 자료 없음 → 눌림 표시만.
 */
export function ReactionRow({ reactions, side, theme }: ReactionRowProps) {
  const mine = side === 'me'
  const pillBg = mine ? theme.reactionLight : theme.reactionStrong
  return (
    <div
      className={`flex flex-wrap items-center ${mine ? 'justify-end' : ''}`}
      style={{
        marginTop: u(GAP.aboveReactions),
        paddingLeft: u(mine ? MINE_RIGHT + REACTION.mineInset : OTHER.contentLeft + 0.5),
        paddingRight: u(MINE_RIGHT + REACTION.mineInset),
        gap: u(REACTION.gapAfterPill),
        color: theme.bubbleInk,
      }}
    >
      {/* 같은 종류가 두 번 들어와도(편집) key 가 겹치지 않게 순서를 붙인다 */}
      {reactions.map((r, i) => (
        <ReactionPill key={`${i}:${r.kind}`} reaction={r} background={pillBg} />
      ))}
      <div className="flex shrink-0" style={{ gap: u(REACTION.gapBetweenButtons), color: theme.appBarInk }}>
        <Pressable
          shape="circle"
          circleSize={REACTION.h}
          aria-label={ROOM_LABEL.reactionAdd}
          data-testid="room-reaction-add"
          className="size-50 shrink-0 rounded-full"
          style={{ backgroundColor: theme.reactionButton }}
        >
          <ReactionPlusIcon />
        </Pressable>
        <Pressable
          shape="circle"
          circleSize={REACTION.h}
          aria-label={ROOM_LABEL.reactionWho}
          data-testid="room-reaction-who"
          className="size-50 shrink-0 rounded-full"
          style={{ backgroundColor: theme.reactionButton }}
        >
          <PersonIcon />
        </Pressable>
      </div>
    </div>
  )
}
