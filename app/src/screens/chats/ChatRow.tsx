import { Editable } from '@/components/edit/Editable'
import { openRoomSheet } from '@/components/edit/sheets/roomSheet'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Pressable } from '@/components/ui/Pressable'
import type { ChatRoom } from '@/data/types'
import { formatListTime } from '@/lib/time'
import { u } from '@/lib/u'
import { isCroppedLogo } from '@/screens/chats/content'
import { MuteIcon, TeamBadgeIcon } from '@/screens/chats/icons'
import {
  AVATAR_LEFT,
  AVATAR_SIZE,
  AVATAR_TOP,
  ROW_MIN_H,
  ROW_PAD_BOTTOM,
  ROW_PAD_TOP,
  SUB_TEXT_COLOR,
  TEXT_LEFT,
  TEXT_RIGHT,
  TITLE_LINE_H,
  TITLE_LINE_H_WITH_COUNT,
} from '@/screens/chats/metrics'
import { RoomPreview } from '@/screens/chats/RoomPreview'

/*
 * 채팅방 줄 하나(명세 1.1.4~1.1.6, 2.2). 왼쪽 아바타 + 가운데 글자 묶음(제목, 미리보기) + 오른쪽 시각·안 읽은 수.
 *
 * 줄 높이는 글자 묶음이 정한다(metrics.ts): 미리보기가 1줄이면 124, 2줄이면 144.5, 멤버 수가 붙은 방의 2줄이면 150.
 * 아바타·시각·배지는 줄 윗변에 붙어 있어 줄이 길어져도 움직이지 않는다(chats.jpg 의 줄 8개가 모두 그렇다).
 *
 * 누르면: 줄 전체 바탕이 #f4f4f4(video2 @2.2~3.4) → 손을 떼면 그 방으로(video2 t002→t003, t005→t006).
 * 줄 전체를 덮는 버튼을 맨 아래에 깔고 내용은 그 위에 "누름이 통과되게"(pointer-events-none) 올린다.
 * 버튼 안에 글자 묶음 같은 블록 요소를 넣지 않으려는 것이다. 눌림 회색은 아바타·글자 밑에 깔린다(기준도 그렇다).
 *
 * 편집 모드: 줄은 평소처럼 누르면 들어가고, 오른쪽에 뜨는 연필(Editable badge)로 방 시트를 연다(EDITING 1절 "누름 규칙").
 *   방 시트의 "들어가기"도 같은 onEnter 로 들어간다. 편집 모드가 꺼져 있으면 Editable 은 이 줄을 그대로 돌려준다(평소 화면 그대로).
 * 시각은 앱 시계의 now 로 계산한다(ChatList 가 useNow 로 넘김 — 시계를 하루 뒤로 돌리면 "오후 2:03" → "어제").
 */

/**
 * 시각: 22u 보통, 줄 상자 30, 오른쪽 정렬.
 *   - 줄중심 아바타 위 + 21.3~22.3(chats.jpg textfit 501.3·1037.3·1435.6) → 줄 상자 윗변 아바타 위 + 6.75
 *   - 잉크 오른쪽 끝 688(8줄 모두). 글자 상자 오른쪽 끝을 690.5 에 두면 숫자 끝 688 · 한글 끝 687 이 된다(글꼴 여백 차이)
 */
const TIME_TOP = AVATAR_TOP + 6.75
/** 안 읽은 수: 지름 35, x 655..690, 아바타 위 + 43(chats.jpg 2·3·4·7번 줄) */
const BADGE_TOP = AVATAR_TOP + 43

export function ChatRow({ room, now, onEnter }: { room: ChatRoom; now: number; onEnter: (roomId: string) => void }) {
  return (
    <Editable mode="badge" label="채팅방" testId={`chats-row-edit-${room.id}`} onEdit={() => openRoomSheet(room.id, { onEnter })}>
      <div className="relative" data-testid={`chats-row-${room.id}`}>
        <Pressable shape="rect" pressColor="#f4f4f4" className="absolute inset-0" onClick={() => onEnter(room.id)}>
          <span className="sr-only">{room.title}</span>
        </Pressable>
        <div
          className="pointer-events-none relative flex flex-col justify-center"
          style={{
            minHeight: u(ROW_MIN_H),
            paddingTop: u(ROW_PAD_TOP),
            paddingBottom: u(ROW_PAD_BOTTOM),
            paddingLeft: u(TEXT_LEFT),
            paddingRight: u(720 - TEXT_RIGHT),
          }}
        >
          <TitleLine room={room} />
          {room.last && <RoomPreview last={room.last} />}
        </div>
        <span className="pointer-events-none absolute" style={{ left: u(AVATAR_LEFT), top: u(AVATAR_TOP) }}>
          <Avatar spec={room.avatar} size={AVATAR_SIZE} rim={!(room.avatar.kind === 'image' && isCroppedLogo(room.avatar.src))} className="block" />
        </span>
        {room.lastMessageAt !== undefined && (
          <span
            className="pointer-events-none absolute right-29.5 fs-22 leading-30 whitespace-nowrap"
            style={{ top: u(TIME_TOP), color: SUB_TEXT_COLOR }}
          >
            {formatListTime(room.lastMessageAt, now)}
          </span>
        )}
        {room.unreadCount > 0 && (
          <span className="pointer-events-none absolute right-30 flex" style={{ top: u(BADGE_TOP) }}>
            {/* 숫자 잉크 10 x 15, 획이 굵다(chats.jpg 2번 줄 "2" 확대) → 굵게 */}
            <Badge kind="count" count={room.unreadCount} className="font-bold" />
          </span>
        )}
      </div>
    </Editable>
  )
}

/**
 * 제목 줄: [팀채팅 표시] 제목 [멤버 수] [알림 끔]. 높이는 metrics.ts(40, 멤버 수가 있으면 45.5).
 *   - 제목 29.5u 중간(500) #191919. 넘치면 끝을 "…" 로 자르고, 멤버 수·알림 끔은 그 뒤에 그대로 남는다(영상 t078).
 *   - 멤버 수: 같은 크기·굵기의 회색. 제목 잉크 끝 → 숫자 잉크 시작 11~12(chats.jpg 7번 줄, t085).
 *   - 팀채팅 표시: 지름 31 원, x 143..174, 제목 잉크는 183 부터(t085).
 *   - 알림 끔: 멤버 수 잉크 끝 → 종 잉크 시작 11, 23 x 23(t085).
 */
function TitleLine({ room }: { room: ChatRoom }) {
  const hasCount = room.memberCount !== undefined
  return (
    <div className="flex min-w-0 items-center" style={{ height: u(hasCount ? TITLE_LINE_H_WITH_COUNT : TITLE_LINE_H) }}>
      {room.kind === 'team' && <TeamBadgeIcon className="mr-8.5 shrink-0" />}
      <span className="min-w-0 truncate fs-29.5 leading-39 font-medium text-ink">{room.title}</span>
      {hasCount && (
        <span className="ml-9 shrink-0 fs-29.5 leading-39 font-medium" style={{ color: SUB_TEXT_COLOR }}>
          {room.memberCount}
        </span>
      )}
      {room.muted && <MuteIcon className="ml-10 shrink-0 text-[#939395]" />}
    </div>
  )
}
