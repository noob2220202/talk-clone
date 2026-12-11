import { Editable } from '@/components/edit/Editable'
import { Avatar } from '@/components/ui/Avatar'
import type { AvatarSpec } from '@/data/avatar'
import type { Message } from '@/data/types'
import { formatClock, formatDateDivider } from '@/lib/time'
import { u } from '@/lib/u'
import { ROOM_LABEL } from '@/screens/room/content'
import { DividerChevronIcon } from '@/screens/room/icons'
import { MessageContent } from '@/screens/room/MessageContent'
import { DIVIDER, MINE_RIGHT, OTHER, TIME } from '@/screens/room/metrics'
import { ReactionRow } from '@/screens/room/ReactionRow'
import type { DateRow, MessageRow, Row, SystemRow } from '@/screens/room/rows'
import type { RoomTheme } from '@/screens/room/theme'
import { useLongPress } from '@/screens/room/useLongPress'

/** 내가 아닌 사람의 이름·그림. 메시지에 없으면 방(1:1 상대)의 것을 쓴다 */
export interface SenderFallback {
  name: string
  avatar: AvatarSpec
}

/** 시각(1.2): 19 / 400, 줄중심 = 내용 아래 − 10.5 (줄 높이 21 의 가운데). 내 사진 옆은 말풍선 옆보다 가깝다(metrics.ts TIME.gapMinePhoto) */
function TimeLabel({ at, side, photo, theme }: { at: number; side: 'me' | 'other'; photo: boolean; theme: RoomTheme }) {
  const gapMine = photo ? TIME.gapMinePhoto : TIME.gapMine
  return (
    <span
      className="shrink-0 fs-19 leading-21 whitespace-nowrap"
      style={{ color: theme.timeInk, ...(side === 'me' ? { marginRight: u(gapMine) } : { marginLeft: u(TIME.gapOther) }) }}
    >
      {formatClock(at)}
    </span>
  )
}

/** 편집 모드에서 메시지(말풍선·안내 문구)를 누르면 부를 것(메시지 시트). 평소 모드에서는 불리지 않는다(Editable) */
export type OnEditMessage = (message: Message) => void

/**
 * 평소 모드에서만 주는 것(편집 모드에서는 undefined — 누름은 Editable 의 메시지 시트가 맡는다).
 * onLongPress: 내용(말풍선·이모티콘·사진)을 길게 누르면(screenshots3 #16 메뉴). onAvatar: 상대 프로필 사진을 누르면(video3 k027 → k028)
 */
export type MessageActions = {
  onLongPress?: (message: Message) => void
  onAvatar?: (message: Message) => void
}

type MessageRowProps = {
  row: MessageRow
  theme: RoomTheme
  sender: SenderFallback
  onEdit: OnEditMessage
} & MessageActions

/**
 * 메시지 한 줄.
 * - 상대: 묶음 첫 메시지에 프로필(19.5, 66)과 이름(줄중심 +13.5), 내용은 97.5 · 위 +36.5 (1.2)
 * - 나: 오른쪽 끝 702.5 에 붙임
 * - 시각은 묶음 마지막 메시지의 내용 옆 아래, 공감 줄은 내용 아래 10
 * data-message-id 는 저장소의 메시지 id(편집 단계에서 누른 메시지를 찾을 때 쓴다)
 * 편집 모드: 줄의 안쪽(프로필·이름·내용·시각, 위 틈과 공감 줄은 빼고)이 점선으로 표시되고 누르면 onEdit(메시지 시트).
 *   Editable 은 평소에는 자식을 그대로 돌려주고 켜져도 감싸는 요소를 만들지 않는다 → 평소 화면이 같다.
 */
export function MessageRowView({ row, theme, sender, onEdit, onLongPress, onAvatar }: MessageRowProps) {
  const { message, side, first, last } = row
  const press = useLongPress(() => onLongPress?.(message), onLongPress !== undefined)
  const time = last ? <TimeLabel at={message.createdAt} side={side} photo={message.kind === 'image'} theme={theme} /> : null
  // 길게 누름은 내용에만 건다. 감싸는 요소는 상자를 만들지 않는다(contents) → 배치가 그대로다
  const content = (
    <div className={onLongPress ? 'contents select-none' : 'contents'} {...press}>
      <MessageContent message={message} side={side} tail={first} theme={theme} />
    </div>
  )
  const avatar = <Avatar spec={message.senderAvatar ?? sender.avatar} size={OTHER.avatarSize} className={onAvatar ? undefined : 'absolute top-0 left-19.5'} />
  return (
    <div data-row="message" data-side={side} data-message-id={message.id} style={{ paddingTop: u(row.gapTop) }}>
      {side === 'me' ? (
        <Editable onEdit={() => onEdit(message)}>
          <div className="flex items-end justify-end" style={{ paddingRight: u(MINE_RIGHT) }}>
            {time}
            {content}
          </div>
        </Editable>
      ) : (
        <Editable onEdit={() => onEdit(message)}>
          <div className="relative" style={{ paddingLeft: u(OTHER.contentLeft), paddingTop: first ? u(OTHER.contentTop) : undefined }}>
            {first && (
              <>
                {onAvatar ? (
                  <button
                    type="button"
                    aria-label={ROOM_LABEL.profile}
                    data-testid="room-avatar"
                    onClick={() => onAvatar(message)}
                    className="absolute top-0 left-19.5 size-66"
                  >
                    {avatar}
                  </button>
                ) : (
                  avatar
                )}
                <div
                  className="absolute top-0 truncate fs-22 leading-27"
                  style={{ left: u(OTHER.nameLeft), right: u(MINE_RIGHT), color: theme.nameInk }}
                >
                  {message.senderName ?? sender.name}
                </div>
              </>
            )}
            <div className="flex items-end">
              {content}
              {time}
            </div>
          </div>
        </Editable>
      )}
      {message.reactions && message.reactions.length > 0 && <ReactionRow reactions={message.reactions} side={side} theme={theme} />}
    </div>
  )
}

/**
 * 날짜가 바뀌는 곳의 구분 줄(첫 메시지 앞에도 하나): 화면 가운데 알약 안에 "2026년 12월 10일 목요일" + 꺾쇠 ">".
 * 알약은 글자를 따라 늘어난다(고정 폭 아님 — 두 기준의 글자 폭 차 13 = 알약 폭 차 13.4). 잰 값과 근거는 metrics.ts DIVIDER,
 * 색은 theme.ts(video3 k027 f1015, 어둠막 없는 1:1 방).
 */
export function DateDividerRow({ row, theme }: { row: DateRow; theme: RoomTheme }) {
  return (
    <div data-row="date" className="flex justify-center" style={{ paddingTop: u(row.gapTop) }}>
      <div
        className="flex items-center rounded-full font-normal whitespace-nowrap"
        style={{
          height: u(DIVIDER.height),
          paddingLeft: u(DIVIDER.padLeft),
          paddingRight: u(DIVIDER.padRight),
          fontSize: u(DIVIDER.fs),
          lineHeight: u(DIVIDER.height),
          backgroundColor: theme.dividerBg,
          color: theme.dividerInk,
        }}
      >
        <span className="relative flex items-center" style={{ top: u(DIVIDER.inkDrop) }}>
          {formatDateDivider(row.at)}
          <span className="shrink-0" style={{ marginLeft: u(DIVIDER.chevronGap) }}>
            <DividerChevronIcon />
          </span>
        </span>
      </div>
    </div>
  )
}

/** 앱 안내 문구(system). 일반 방 영상에 없어 날짜 구분 줄과 같은 꼴로 가운데에 둔다(미확인). 편집 모드에서 누르면 onEdit */
export function SystemRowView({ row, theme, onEdit }: { row: SystemRow; theme: RoomTheme; onEdit: OnEditMessage }) {
  return (
    <div data-row="system" data-message-id={row.message.id} className="flex justify-center px-40" style={{ paddingTop: u(row.gapTop) }}>
      <Editable onEdit={() => onEdit(row.message)}>
        <div
          className="rounded-full px-20 py-9 text-center fs-22 leading-27"
          style={{ backgroundColor: theme.dividerBg, color: theme.dividerInk }}
        >
          {row.message.text}
        </div>
      </Editable>
    </div>
  )
}

/** 줄 종류에 따라 그린다. 날짜 구분 줄은 메시지의 시각에서 저절로 생기므로 편집하지 않는다 */
export function RowView({ row, theme, sender, onEdit, ...actions }: { row: Row; theme: RoomTheme; sender: SenderFallback; onEdit: OnEditMessage } & MessageActions) {
  if (row.type === 'date') return <DateDividerRow row={row} theme={theme} />
  if (row.type === 'system') return <SystemRowView row={row} theme={theme} onEdit={onEdit} />
  return <MessageRowView row={row} theme={theme} sender={sender} onEdit={onEdit} {...actions} />
}
