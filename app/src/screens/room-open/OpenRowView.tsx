import { useRef } from 'react'
import { Editable } from '@/components/edit/Editable'
import { Avatar } from '@/components/ui/Avatar'
import { formatClock } from '@/lib/time'
import { u } from '@/lib/u'
import { BubbleShell, TextBubble } from '@/screens/room/Bubble'
import { BUBBLE, MINE_RIGHT, OTHER, TIME } from '@/screens/room/metrics'
import { DateDividerRow } from '@/screens/room/MessageRowView'
import { useTightWidth } from '@/screens/room/useTightWidth'
import { OPEN_TEXT, type OpenMessage } from '@/screens/room-open/content'
import { CommentArrowIcon, HostBadgeIcon } from '@/screens/room-open/icons'
import { COMMENT, COMMENT_PILL, HOST_BADGE, NOTICE, SYSTEM_PILL } from '@/screens/room-open/metrics'
import type { OpenMessageRow, OpenRow, OpenSide, OpenSystemRow } from '@/screens/room-open/rows'
import type { OpenRoomTheme } from '@/screens/room-open/theme'

/*
 * 오픈채팅방의 줄 하나. 그림·이름·말풍선·시각의 자리는 일반 방과 같다(screens/room/metrics OTHER·MINE_RIGHT·TIME — video1 t119 에서
 * 그림 19..85, 말풍선 왼쪽 98, 내 말풍선 오른쪽 702 로 ±2 안에서 같다). 말풍선 바탕·글 말풍선은 일반 방 부품을 그대로 쓴다.
 * 오픈채팅방에만 있는 것: 댓글 말풍선(머리줄 + 원래 글 + 구분선 + 본문), "댓글 N" 알약, 방장 표시, 가운데 안내 줄, 운영정책 상자.
 * 편집 모드에서 글·안내 줄을 누르면 onEdit(글 시트). 평소에는 누를 것이 없다(기준에 누른 장면이 없다).
 */

type Props = { row: OpenRow; theme: OpenRoomTheme; onEdit: (message: OpenMessage) => void }

export function OpenRowView({ row, theme, onEdit }: Props) {
  if (row.type === 'date') return <DateDividerRow row={row} theme={theme.room} />
  if (row.type === 'notice') return <NoticeBox gapTop={row.gapTop} theme={theme} />
  if (row.type === 'system') return <SystemPill row={row} theme={theme} onEdit={onEdit} />
  return <OpenMessageView row={row} theme={theme} onEdit={onEdit} />
}

function TimeLabel({ at, side, theme }: { at: number; side: OpenSide; theme: OpenRoomTheme }) {
  return (
    <span
      className="shrink-0 fs-19 leading-21 whitespace-nowrap"
      style={{ color: theme.timeInk, ...(side === 'me' ? { marginRight: u(TIME.gapMine) } : { marginLeft: u(TIME.gapOther) }) }}
    >
      {formatClock(at)}
    </span>
  )
}

function OpenMessageView({ row, theme, onEdit }: { row: OpenMessageRow; theme: OpenRoomTheme; onEdit: (message: OpenMessage) => void }) {
  const { message, side, first, last } = row
  const time = last ? <TimeLabel at={message.at} side={side} theme={theme} /> : null
  const bubble =
    message.commentTo !== '' ? (
      <CommentBubble message={message} side={side} tail={first} theme={theme} />
    ) : (
      <TextBubble text={message.text} side={side} tail={first} theme={theme.room} />
    )
  const pill = message.comments > 0 && <CommentPill count={message.comments} side={side} theme={theme} />
  return (
    <div data-row="message" data-side={side} data-open-message={message.id} style={{ paddingTop: u(row.gapTop) }}>
      {side === 'me' ? (
        <Editable onEdit={() => onEdit(message)}>
          <div style={{ paddingRight: u(MINE_RIGHT) }}>
            <div className="flex items-end justify-end">
              {time}
              {bubble}
            </div>
            {pill}
          </div>
        </Editable>
      ) : (
        <Editable onEdit={() => onEdit(message)}>
          <div className="relative" style={{ paddingLeft: u(OTHER.contentLeft), paddingTop: first ? u(OTHER.contentTop) : undefined }}>
            {first && (
              <>
                <span className="absolute top-0 left-19.5 size-66">
                  <Avatar spec={message.avatar} size={OTHER.avatarSize} className="block" />
                  {message.host && (
                    <span
                      className="absolute"
                      data-testid="room-open-host"
                      style={{ left: u(HOST_BADGE.centerX - HOST_BADGE.size / 2), top: u(HOST_BADGE.centerY - HOST_BADGE.size / 2) }}
                    >
                      <HostBadgeIcon />
                    </span>
                  )}
                </span>
                <div className="absolute top-0 truncate fs-22 leading-27" style={{ left: u(OTHER.nameLeft), right: u(MINE_RIGHT), color: theme.nameInk }}>
                  {message.sender}
                </div>
              </>
            )}
            <div className="flex items-end">
              {bubble}
              {time}
            </div>
            {pill}
          </div>
        </Editable>
      )}
    </div>
  )
}

/** 줄 상자 높이의 절반(줄중심 → 상자 위) */
const HALF = COMMENT.lineH / 2

/**
 * 댓글 말풍선(metrics COMMENT): 머리줄 "[이름]에게 댓글", 원래 글 한 줄(넘치면 "…" — 자르는 방식은 미확인), 구분선, 본문.
 * 폭은 일반 글 말풍선처럼 가장 긴 줄 + 안쪽 여백(최대 494).
 */
function CommentBubble({ message, side, tail, theme }: { message: OpenMessage; side: OpenSide; tail: boolean; theme: OpenRoomTheme }) {
  const headRef = useRef<HTMLDivElement>(null)
  const quoteRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const head = OPEN_TEXT.commentHead(message.commentTo)
  const headW = useTightWidth(headRef, head)
  const quoteW = useTightWidth(quoteRef, message.quote)
  const bodyW = useTightWidth(bodyRef, message.text)
  const pad = side === 'me' ? BUBBLE.mine : BUBBLE.other
  const innerMax = BUBBLE.maxW - pad.padL - pad.padR
  const measured = headW !== undefined && quoteW !== undefined && bodyW !== undefined
  const innerW = measured ? Math.min(innerMax, Math.max(headW, quoteW, bodyW)) : undefined
  const quoteBottom = COMMENT.quoteCenter + HALF
  const dividerTop = COMMENT.dividerCenter - COMMENT.dividerH / 2
  return (
    <BubbleShell
      side={side}
      tail={tail}
      theme={theme.room}
      testId="room-open-comment"
      style={{
        width: innerW !== undefined ? u(innerW + pad.padL + pad.padR) : undefined,
        maxWidth: u(BUBBLE.maxW),
        paddingLeft: u(pad.padL),
        paddingRight: u(pad.padR),
        paddingBottom: u(COMMENT.bodyBottomFromLastCenter - BUBBLE.lineH / 2),
      }}
    >
      <div
        ref={headRef}
        className="truncate font-bold"
        style={{ fontSize: u(COMMENT.headFs), lineHeight: u(COMMENT.lineH), paddingTop: u(COMMENT.headCenter - HALF) }}
      >
        {head}
      </div>
      <div
        ref={quoteRef}
        className="truncate"
        style={{ fontSize: u(COMMENT.quoteFs), lineHeight: u(COMMENT.lineH), marginTop: u(COMMENT.quoteCenter - COMMENT.headCenter - COMMENT.lineH) }}
      >
        {message.quote}
      </div>
      <div style={{ height: u(COMMENT.dividerH), marginTop: u(dividerTop - quoteBottom), backgroundColor: COMMENT.dividerColor }} />
      <div
        ref={bodyRef}
        className="fs-27.5 leading-33 break-keep wrap-anywhere whitespace-pre-wrap"
        style={{ minHeight: u(BUBBLE.lineH), marginTop: u(COMMENT.bodyFirstCenter - BUBBLE.lineH / 2 - dividerTop - COMMENT.dividerH) }}
      >
        {message.text}
      </div>
    </BubbleShell>
  )
}

/** "댓글 N" 알약(metrics COMMENT_PILL). 상대 글은 왼쪽 98, 내 글은 오른쪽 702.5 에 붙는다 */
function CommentPill({ count, side, theme }: { count: number; side: OpenSide; theme: OpenRoomTheme }) {
  return (
    <div className={side === 'me' ? 'flex justify-end' : 'flex'} style={{ marginTop: u(COMMENT_PILL.gapTop) }}>
      <div
        className="relative rounded-full whitespace-nowrap"
        data-testid="room-open-comments"
        style={{
          height: u(COMMENT_PILL.h),
          paddingLeft: u(COMMENT_PILL.textLeft),
          paddingRight: u(COMMENT_PILL.padR),
          backgroundColor: theme.commentPill,
          color: theme.commentInk,
        }}
      >
        <CommentArrowIcon />
        <span
          className="block"
          style={{ fontSize: u(COMMENT_PILL.fs), lineHeight: u(COMMENT_PILL.lineH), paddingTop: u(COMMENT_PILL.lineCenter - COMMENT_PILL.lineH / 2) }}
        >
          {OPEN_TEXT.comments(count)}
        </span>
      </div>
    </div>
  )
}

/** 가운데 안내 줄(metrics SYSTEM_PILL). 편집 모드에서 누르면 글 시트 */
function SystemPill({ row, theme, onEdit }: { row: OpenSystemRow; theme: OpenRoomTheme; onEdit: (message: OpenMessage) => void }) {
  return (
    <div data-row="system" className="flex justify-center px-40" style={{ paddingTop: u(row.gapTop) }}>
      <Editable onEdit={() => onEdit(row.message)}>
        <div
          className="rounded-full text-center"
          data-testid="room-open-system"
          style={{
            padding: `${u(SYSTEM_PILL.padY)} ${u(SYSTEM_PILL.padX)}`,
            fontSize: u(SYSTEM_PILL.fs),
            lineHeight: u(SYSTEM_PILL.lineH),
            backgroundColor: theme.systemPill,
            color: theme.systemInk,
          }}
        >
          {row.message.text}
        </div>
      </Editable>
    </div>
  )
}

/** 운영정책 안내 상자(metrics NOTICE). 글은 앱 고정 문구, 마지막 줄 끝 "운영정책 보기"에 밑줄(누른 장면이 없다 — 아무 일 없음) */
function NoticeBox({ gapTop, theme }: { gapTop: number; theme: OpenRoomTheme }) {
  const lines = OPEN_TEXT.noticeLines
  return (
    <div style={{ paddingTop: u(gapTop), paddingLeft: u(NOTICE.left), paddingRight: u(NOTICE.right) }}>
      <div
        className="text-center"
        data-testid="room-open-notice"
        style={{
          borderRadius: u(NOTICE.radius),
          paddingTop: u(NOTICE.padTop),
          paddingBottom: u(NOTICE.padBottom),
          fontSize: u(NOTICE.fs),
          lineHeight: u(NOTICE.lineH),
          backgroundColor: theme.notice,
          color: theme.noticeInk,
        }}
      >
        {lines.map((line, i) => (
          <div key={line} className="whitespace-nowrap">
            {line}
            {i === lines.length - 1 && (
              <>
                {' '}
                <span className="underline">{OPEN_TEXT.noticeLink}</span>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
