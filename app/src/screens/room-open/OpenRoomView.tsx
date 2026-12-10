import { useCallback, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { getFlag } from '@/app/flags'
import { useGoBack } from '@/app/navigation'
import { EditAddButton } from '@/components/edit/EditAddButton'
import { AlertDialog } from '@/components/overlay/AlertDialog'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { APPBAR_H, INPUT_AREA_H, LIST_BOTTOM_GAP, PILL, PILL_BOTTOM_GAP } from '@/screens/room/metrics'
import { OPEN_TEXT, type OpenMessage, type OpenRoom } from '@/screens/room-open/content'
import { BlockedIcon, FloatingArrowIcon } from '@/screens/room-open/icons'
import { BLOCKED, FLOATING, FLOATING_SHADOW } from '@/screens/room-open/metrics'
import { OpenRoomAppBar } from '@/screens/room-open/OpenRoomAppBar'
import { OpenRowView } from '@/screens/room-open/OpenRowView'
import { buildOpenRows } from '@/screens/room-open/rows'
import { openNewOpenMessageSheet, openOpenMessageSheet, openOpenRoomSheet } from '@/screens/room-open/sheets'
import { OPEN_THEMES, type OpenRoomTheme } from '@/screens/room-open/theme'

/** 목록 위를 덮는 높이: 상태바 + 상단바(일반 방과 같다) */
const COVER_TOP = `calc(var(--inset-top) + ${u(APPBAR_H)})`
/** 목록 끝 빈자리: 아래 줄(입력줄 자리 108) + 마지막 줄 아래 틈(일반 방 24.5 — t119 는 22.5, ±2) + 시스템 아래 여백 */
const END_SPACE = `calc(${u(INPUT_AREA_H + LIST_BOTTOM_GAP)} + var(--inset-bottom))`
/** 맨 아래에 붙어 있다고 볼 거리(px). 글꼴이 늦게 와 높이가 바뀌어도 맨 아래에 남게 하려는 판정 */
const STICK_PX = 4

/**
 * 오픈채팅방 화면(/open/:openId, 기준 video1 t116~t123.5 — docs/spec/room-open.md).
 * 층: 방 배경 → 글 목록(화면 전체를 스크롤, 위·아래는 상단바·아래 줄 밑으로 지나감) → 상단바 → ↳ 단추 → 대화할 수 없는 줄 → 대화상자.
 * 들어가면 맨 아래(최신)부터 보인다(두 방 모두 마지막 글이 아래 줄 바로 위 — open-2 는 글이 화면보다 적어 위에서부터 차 있다).
 * 들어가자마자 방의 상태에 따른 대화상자가 뜬다:
 *   kicked  → "채팅방 참여 허용" — "취소" 닫기, "참여" 는 결과 화면이 기준에 없어 아무 일 없음(창도 닫지 않음)
 *   deleted → "채팅방이 없습니다." — "확인" 닫기
 * 기준에서는 방이 먼저 그려지고 0.25초 뒤 창이 흐려졌다 진해지며 뜨고(0.2초), 글은 0.7~0.85초 뒤에 한꺼번에 나타난다.
 * 그 기다림은 서버를 기다리는 모습이라 재현하지 않는다(COMMON 의 "불러오는 중 화면" 규칙) — 창은 곧바로 뜨고(창의 흐려졌다 진해짐은
 * AlertDialog 가 그린다) 글도 곧바로 보인다. 플래그 openRoomLoading=true 면 글이 아직 없는 순간(t116)으로 멈춘다.
 * 상단 검색·메뉴, "공유하기 ∨", ↳ 단추, "댓글 N", "운영정책 보기", 날짜 줄을 누른 결과는 기준에 없다 → 눌림 표시만이거나 아무 일 없음.
 *
 * 편집 모드: 상단바 연필 = 방 시트, 글·안내 줄을 누르면 글 시트, "+" = 새 글(sheets.ts). 제목 3번 누름 = 편집 모드 켜고 끄기.
 */
export function OpenRoomView({ room, rooms }: { room: OpenRoom; rooms: readonly OpenRoom[] }) {
  const theme = OPEN_THEMES[room.theme]
  const onBack = useGoBack('/now')
  const loading = getFlag('openRoomLoading', false)
  const [dialogOpen, setDialogOpen] = useState(true)
  const rows = useMemo(() => buildOpenRows(room.messages, room.notice), [room.messages, room.notice])
  const onEditMessage = useCallback((m: OpenMessage) => openOpenMessageSheet(room, m, rooms), [room, rooms])
  const closeDialog = useCallback(() => setDialogOpen(false), [])
  const kicked = room.state === 'kicked'

  return (
    <div data-testid="room-open" data-open-id={room.id} className="relative h-full overflow-hidden" style={{ backgroundColor: theme.room.bg }}>
      <OpenMessageList count={loading ? 0 : room.messages.length}>
        {!loading && rows.map((row) => <OpenRowView key={row.key} row={row} theme={theme} onEdit={onEditMessage} />)}
      </OpenMessageList>
      <OpenRoomAppBar room={room} theme={theme} onBack={onBack} onEditRoom={() => openOpenRoomSheet(room, rooms)} />
      {room.commentsButton && <FloatingButton />}
      <BlockedBar theme={theme} />
      <AlertDialog
        open={dialogOpen}
        onClose={closeDialog}
        title={kicked ? OPEN_TEXT.joinTitle : undefined}
        actions={
          kicked
            ? [
                { label: OPEN_TEXT.cancel, onPress: closeDialog, testId: 'room-open-dialog-cancel' },
                { label: OPEN_TEXT.join, onPress: () => undefined, testId: 'room-open-dialog-join' },
              ]
            : [{ label: OPEN_TEXT.ok, onPress: closeDialog, testId: 'room-open-dialog-ok' }]
        }
        testId="room-open-dialog"
      >
        {kicked ? OPEN_TEXT.joinBody : OPEN_TEXT.goneBody}
      </AlertDialog>
      <EditAddButton label="오픈채팅 글 추가" onPress={() => openNewOpenMessageSheet(room, rooms)} testId="room-open-edit-add" />
    </div>
  )
}

/**
 * 글 목록(스크롤 요소에 data-scroll-root). 글이 적어(기준의 방은 열 줄 남짓) 가상 목록 없이 모두 그린다.
 * 처음 열 때와 글 수(count)가 늘 때(편집 모드 "+" 로 글을 더함 — 새 글 시트의 시각 기본값이 지금이라 보통 맨 아래에 붙는다) 맨 아래로 간다.
 * 줄 수(날짜 줄 포함)가 아니라 글 수를 보는 것은, 옛 글의 시각만 고쳐 날짜 줄이 하나 생길 때는 보던 자리에 두려는 것이다.
 * 위로 올려 옛 글을 고친 뒤 "+" 를 눌러도 새 글이 화면 밖에 생기지 않게 하려는 것이다(검수 2026-12-11).
 * 그 밖에는 맨 아래에 있는 동안만 맨 아래에 남는다(글꼴이 늦게 와 높이가 바뀌어도). 위로 올려 보던 중에 글을 고쳐 높이가 바뀌면 그 자리에 둔다.
 */
function OpenMessageList({ count, children }: { count: number; children: ReactNode }) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const stick = useRef(true)
  const lastCount = useRef(count)

  useLayoutEffect(() => {
    const scroller = scrollRef.current
    const content = contentRef.current
    if (!scroller || !content) return
    const toBottom = () => {
      if (stick.current) scroller.scrollTop = scroller.scrollHeight
    }
    toBottom()
    const observer = new ResizeObserver(toBottom)
    observer.observe(content)
    observer.observe(scroller)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const grew = count > lastCount.current
    lastCount.current = count
    const scroller = scrollRef.current
    if (!grew || !scroller) return
    stick.current = true
    scroller.scrollTop = scroller.scrollHeight
  }, [count])

  return (
    <div
      ref={scrollRef}
      data-scroll-root=""
      className="absolute inset-0 overflow-y-auto overscroll-contain"
      onScroll={(e) => {
        const el = e.currentTarget
        stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < STICK_PX
      }}
    >
      <div ref={contentRef}>
        <div style={{ height: COVER_TOP }} />
        {children}
        <div style={{ height: END_SPACE }} />
      </div>
    </div>
  )
}

/**
 * 오른쪽 위 떠 있는 ↳ 단추와 빨간 "N"(metrics FLOATING). 누른 결과가 기준에 없다 → 눌림 표시만.
 * 흰 원 상자 안에 누름 단추(원 전체)를 깔고 그 위에 화살표·"N" 을 겹친다(Pressable 은 자식을 글줄 안 상자로 감싸 절대 위치의 기준이 되지 못한다).
 */
function FloatingButton() {
  return (
    <div
      className="absolute z-10 rounded-full bg-white"
      style={{
        left: u(FLOATING.left),
        top: `calc(var(--inset-top) + ${u(FLOATING.top - 48)})`,
        width: u(FLOATING.size),
        height: u(FLOATING.size),
        boxShadow: `0 ${u(FLOATING_SHADOW.y)} ${u(FLOATING_SHADOW.blur)} ${FLOATING_SHADOW.color}`,
      }}
    >
      <Pressable
        shape="circle"
        circleSize={FLOATING.size}
        aria-label={OPEN_TEXT.commentsButton}
        data-testid="room-open-floating"
        className="absolute inset-0 rounded-full"
      >
        {null}
      </Pressable>
      <FloatingArrowIcon />
      <span
        className="pointer-events-none absolute flex items-center justify-center rounded-full bg-badge leading-none font-bold text-white"
        style={{
          left: u(FLOATING.badgeLeft),
          top: u(FLOATING.badgeTop),
          width: u(FLOATING.badge),
          height: u(FLOATING.badge),
          fontSize: u(FLOATING.badgeFs),
        }}
      >
        N
      </span>
    </div>
  )
}

/** 아래 "대화할 수 없는 상태입니다." 줄(metrics BLOCKED). 일반 방 입력줄 알약 자리이고 누를 것이 없다 */
function BlockedBar({ theme }: { theme: OpenRoomTheme }) {
  return (
    <div
      data-testid="room-open-blocked"
      className="absolute z-10 rounded-full"
      style={{
        left: u(PILL.left),
        width: u(PILL.width),
        height: u(PILL.height),
        bottom: `calc(var(--inset-bottom) + ${u(PILL_BOTTOM_GAP)})`,
        backgroundColor: theme.blockedBar,
        color: theme.blockedInk,
      }}
    >
      <div className="flex justify-center">
        <span style={{ marginTop: u(BLOCKED.iconCenter - BLOCKED.iconSize / 2) }}>
          <BlockedIcon color={theme.blockedInk} />
        </span>
        <span
          className="whitespace-nowrap"
          style={{
            marginLeft: u(BLOCKED.gap),
            marginTop: u(BLOCKED.textCenter - BLOCKED.lineH / 2),
            fontSize: u(BLOCKED.fs),
            lineHeight: u(BLOCKED.lineH),
          }}
        >
          {OPEN_TEXT.blocked}
        </span>
      </div>
    </div>
  )
}
