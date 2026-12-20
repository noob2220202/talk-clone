import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react'
import { useUnitPx } from '@/app/unit'
import type { ReplyQuote } from '@/data/types'
import { u } from '@/lib/u'
import { ROOM_TEXT } from '@/screens/room/content'
import { ChevronRightIcon } from '@/screens/room/icons'
import { BUBBLE, FOLD, REPLY, TAIL } from '@/screens/room/metrics'
import type { Side } from '@/screens/room/rows'
import type { RoomTheme } from '@/screens/room/theme'
import { useFontEpoch } from '@/screens/room/useFontEpoch'
import { useTightWidth } from '@/screens/room/useTightWidth'

/**
 * 꼬리 모서리 그림(TAIL 설명). 좌표: 말풍선 왼쪽 변 x=0 · 윗변 y=0, 상자 x −4..TAIL.w, y 0..TAIL.h.
 * 상대 쪽(왼쪽 위) 모양을 그리고, 내 쪽은 좌우로 뒤집는다.
 */
function TailCorner({ mine, color }: { mine: boolean; color: string }) {
  const pts = TAIL.points.map(([x, y]) => `${x},${y}`).join(' ')
  return (
    <svg
      aria-hidden="true"
      viewBox={`-4 0 ${TAIL.w + 4} ${TAIL.h}`}
      className="pointer-events-none absolute top-0"
      style={{
        width: u(TAIL.w + 4),
        height: u(TAIL.h),
        [mine ? 'right' : 'left']: u(-4),
        transform: mine ? 'scaleX(-1)' : undefined,
      }}
    >
      <polygon points={`${pts} ${TAIL.w},${TAIL.h} ${TAIL.w},0`} fill={color} />
    </svg>
  )
}

/** 꼬리 모서리 상자(TAIL.w x TAIL.h)만 비우고 나머지를 칠하는 바탕 두 장 */
function tailBackground(mine: boolean, color: string): CSSProperties {
  const fill = `linear-gradient(${color}, ${color})`
  return {
    backgroundImage: `${fill}, ${fill}`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: mine ? `0 ${u(TAIL.h)}, 0 0` : `0 ${u(TAIL.h)}, ${u(TAIL.w)} 0`,
    backgroundSize: `100% calc(100% - ${u(TAIL.h)}), calc(100% - ${u(TAIL.w)}) ${u(TAIL.h + 0.5)}`,
  }
}

type ShellProps = {
  side: Side
  /** 묶음의 첫 말풍선이면 꼬리 */
  tail: boolean
  theme: RoomTheme
  className?: string
  style?: CSSProperties
  testId?: string
  children: ReactNode
}

/** 말풍선 바탕: 색 · 반지름 22 · 꼬리(꼬리 쪽 위 모서리에 바깥으로 휜 뾰족한 끝 + 그 옆 윗변이 파임) */
export function BubbleShell({ side, tail, theme, className = '', style, testId, children }: ShellProps) {
  const mine = side === 'me'
  const color = mine ? theme.bubbleMine : theme.bubbleOther
  const tailCorner: CSSProperties = tail ? (mine ? { borderTopRightRadius: 0 } : { borderTopLeftRadius: 0 }) : {}
  return (
    <div
      data-testid={testId}
      data-bubble={side}
      data-tail={tail ? '' : undefined}
      className={`relative shrink-0 ${className}`}
      style={{
        ...(tail ? tailBackground(mine, color) : { backgroundColor: color }),
        color: theme.bubbleInk,
        borderRadius: u(BUBBLE.radius),
        ...tailCorner,
        ...style,
      }}
    >
      {tail && <TailCorner mine={mine} color={color} />}
      {children}
    </div>
  )
}

/** 답장 줄(머리줄·인용 줄) 높이의 절반: 줄중심(REPLY.headCenter 등)에서 줄 상자 위·아래 가장자리까지 */
const REPLY_HALF_LINE = REPLY.lineH / 2
/** 인용 줄 아래 가장자리(말풍선 위에서). 답장 본문은 여기부터 잰다 */
const QUOTE_BOTTOM = REPLY.quoteCenter + REPLY_HALF_LINE

/** 답장 머리줄 "[이름]에게 답장"(22 / 700) + 인용 1줄(23 / 400). 길면 한 줄에서 자른다(자르는 방식은 미확인) */
function QuoteLines({ quote, headRef, quoteRef }: { quote: ReplyQuote; headRef?: Ref<HTMLDivElement>; quoteRef?: Ref<HTMLDivElement> }) {
  return (
    <>
      <div
        ref={headRef}
        className="truncate fs-22 font-bold"
        style={{ lineHeight: u(REPLY.lineH), marginTop: u(REPLY.headCenter - REPLY_HALF_LINE) }}
      >
        {ROOM_TEXT.replyHead(quote.senderName)}
      </div>
      <div
        ref={quoteRef}
        className="truncate fs-23"
        style={{ lineHeight: u(REPLY.lineH), marginTop: u(REPLY.quoteCenter - REPLY_HALF_LINE - (REPLY.headCenter + REPLY_HALF_LINE)) }}
      >
        {quote.text}
      </div>
    </>
  )
}

/** 본문 없는 답장 말풍선(답장으로 이모티콘·사진을 보냈을 때, video2@9.62): 375,284,327.5,103 */
export function QuoteBubble({ quote, side, tail, theme }: { quote: ReplyQuote; side: Side; tail: boolean; theme: RoomTheme }) {
  return (
    <BubbleShell
      side={side}
      tail={tail}
      theme={theme}
      testId="room-reply-quote"
      className="w-fit"
      style={{ height: u(REPLY.h), maxWidth: u(BUBBLE.maxW), paddingLeft: u(REPLY.padL), paddingRight: u(REPLY.padR) }}
    >
      <QuoteLines quote={quote} />
    </BubbleShell>
  )
}

type TextBubbleProps = {
  text: string
  side: Side
  tail: boolean
  theme: RoomTheme
  /** 답장 글이면 인용(본문 위에 머리줄·인용 줄) */
  quote?: ReplyQuote
  /** "전체보기"를 눌렀을 때. 기준 영상에서 누른 장면이 없어 지금은 아무것도 하지 않는다 */
  onMore?: () => void
}

/** "전체보기" 줄의 최소 폭: 글자 잉크 77 + 꺾쇠 12 + 사이 여유 */
const MORE_ROW_MIN_W = 120

/**
 * 글 말풍선. 폭은 가장 긴 줄 + 안쪽 여백(최대 494), 높이는 31 + 33 × 줄 수.
 * FOLD.maxLines 줄을 넘으면 그 줄까지만 보이고 "..." 줄과 "전체보기 >" 줄을 붙인다(1.3).
 */
export function TextBubble({ text, side, tail, theme, quote, onMore }: TextBubbleProps) {
  const unit = useUnitPx()
  const fonts = useFontEpoch()
  const bodyRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLDivElement>(null)
  const quoteRef = useRef<HTMLDivElement>(null)
  const bodyW = useTightWidth(bodyRef, text)
  const headW = useTightWidth(headRef, quote ? ROOM_TEXT.replyHead(quote.senderName) : undefined)
  const quoteW = useTightWidth(quoteRef, quote?.text)
  const [folded, setFolded] = useState(false)

  // 최대 줄 수를 넘는지: 줄 수만큼 높이를 막아 둔 본문이 넘치는지로 본다(글꼴이 바뀌면 줄 수도 바뀔 수 있어 다시 본다)
  useLayoutEffect(() => {
    const el = bodyRef.current
    if (el) setFolded(el.scrollHeight > el.clientHeight + 1)
  }, [text, unit, fonts])

  const pad = side === 'me' ? BUBBLE.mine : BUBBLE.other
  const measured = bodyW !== undefined && (!quote || (headW !== undefined && quoteW !== undefined))
  const innerMax = BUBBLE.maxW - pad.padL - pad.padR
  const innerW = measured ? Math.min(innerMax, Math.max(bodyW ?? 0, headW ?? 0, quoteW ?? 0, folded ? MORE_ROW_MIN_W : 0)) : undefined

  return (
    <BubbleShell
      side={side}
      tail={tail}
      theme={theme}
      testId="room-bubble"
      style={{
        width: innerW !== undefined ? u(innerW + pad.padL + pad.padR) : undefined,
        maxWidth: u(BUBBLE.maxW),
        paddingLeft: u(pad.padL),
        paddingRight: u(pad.padR),
        paddingTop: quote ? 0 : u(BUBBLE.padY),
        paddingBottom: quote ? u(REPLY.bodyBottomFromLastCenter - BUBBLE.lineH / 2) : u(BUBBLE.padY),
      }}
    >
      {quote && <QuoteLines quote={quote} headRef={headRef} quoteRef={quoteRef} />}
      <div
        ref={bodyRef}
        className="overflow-hidden fs-27.5 leading-33 break-keep wrap-anywhere whitespace-pre-wrap"
        style={{
          // 빈 글(편집으로 지운 경우 등)도 한 줄 말풍선 높이(64)를 지킨다
          minHeight: u(BUBBLE.lineH),
          maxHeight: u(FOLD.maxLines * BUBBLE.lineH),
          // 답장 본문의 첫 줄중심 = 위 + 139 (metrics 의 REPLY.bodyFirstCenter 설명)
          marginTop: quote ? u(REPLY.bodyFirstCenter - BUBBLE.lineH / 2 - QUOTE_BOTTOM) : undefined,
        }}
      >
        {text}
      </div>
      {folded && (
        <>
          <div className="fs-27.5 leading-33">{ROOM_TEXT.foldEllipsis}</div>
          <button
            type="button"
            data-testid="room-more"
            onClick={onMore}
            className="relative block w-full text-left fs-22 leading-27"
            style={{ marginTop: u(FOLD.moreGapTop), marginBottom: u(FOLD.moreExtraBottom) }}
          >
            {ROOM_TEXT.more}
            <span className="absolute top-4 h-21 w-12" style={{ right: u(FOLD.chevronRight - pad.padR) }}>
              <ChevronRightIcon />
            </span>
          </button>
        </>
      )}
    </BubbleShell>
  )
}
