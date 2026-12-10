import { useEffect, useRef } from 'react'
import { EditChip } from '@/components/edit/editParts'
import { openClockSheet, openPersonPicker } from '@/components/edit/editSheets'
import type { PersonRef } from '@/components/edit/editTypes'
import { PlusIcon } from '@/components/edit/icons'
import { Avatar } from '@/components/ui/Avatar'
import { ME_ID } from '@/data/types'
import { useClockState, useNow } from '@/lib/clock'
import { u } from '@/lib/u'
import { chipTimeText, EDIT_ROW } from '@/screens/room/edit/editRow'
import { openNewSystemSheet } from '@/screens/room/edit/messageSheet'
import { nextPerson } from '@/screens/room/edit/roomPeople'
import { PILL } from '@/screens/room/metrics'

/*
 * 편집 모드에서 입력줄 알약 바로 위에 생기는 줄(docs/EDITING.md 1절 "대화 꾸미기", 4절 room).
 *
 *   [보낼 사람 칩] [시각 칩] [+ 안내]
 *
 * - 보낼 사람 칩: 누를 때마다 나 → 이 방 사람1 → 사람2 … (roomPeople.ts 의 차례). 길게 누르면 사람 고르기 시트(새 사람도 만들 수 있다).
 * - 시각 칩: 시계의 지금("12월 9일 오후 9:12"). 누르면 시계 시트(흐르기·멈춤·+1분·+10분·+1시간·+1일).
 * - 안내: 가운데 작은 글(안내 문구)을 지금 시각에 더한다.
 * 이 줄은 입력줄 영역(InputBar 의 뿌리) 안, 알약 위에 놓인다 → 입력줄 판(방 배경 87%)이 이 줄 뒤까지 덮는다.
 * 평소 모드에서는 그리지 않는다(GeneralRoom 이 편집 모드일 때만 RoomEditInputBar 를 그린다). 보낼 사람은 RoomEditInputBar 가 정해 내려 준다.
 * 모든 단추는 편집 부품(EditChip — 높이 96, 회색 바탕)이다. 새 모양을 만들지 않는다(docs/EDITING.md 3절).
 */

type RoomEditRowProps = {
  roomId: string
  /** 칩을 누를 때 도는 차례 [나, …이 방 사람] (RoomEditInputBar 가 계산) */
  cycle: PersonRef[]
  /** 지금 보낼 사람(칩에 보이는 사람) */
  sender: PersonRef
  onSender: (person: PersonRef) => void
}

export function RoomEditRow({ roomId, cycle, sender, onSender }: RoomEditRowProps) {
  // 안내 문구의 처음 글: 보낼 사람(나면 이 방의 첫 사람)의 이름으로. 문구는 시트에서 고친다
  const named = sender.id === ME_ID ? cycle[1] : sender
  const suggestion = named?.name ? `${named.name}님이 들어왔습니다` : ''

  return (
    <div
      data-testid="room-edit-row"
      className="relative flex items-center overflow-x-auto"
      style={{ height: u(EDIT_ROW.height), gap: u(EDIT_ROW.gap), paddingLeft: u(PILL.left), paddingRight: u(PILL.left) }}
    >
      <SenderChip person={sender} cycle={cycle} roomId={roomId} onChange={onSender} />
      <TimeChip />
      <EditChip data-testid="room-edit-system" className="shrink-0 gap-8" onClick={() => openNewSystemSheet(roomId, suggestion)}>
        <PlusIcon size={30} />
        안내
      </EditChip>
    </div>
  )
}

/**
 * 길게 눌러 사람 고르기를 연 뒤 손을 떼면, 브라우저가 손을 뗀 자리에 click 을 만들 수 있다(터치).
 * 그 click 은 칩이 아니라 그새 열린 고르기 시트의 줄에 떨어져 손 밑의 사람이 골라지고 시트가 닫혀 버린다
 * (검증 2026-12-10: Edge 의 터치 흉내로 0.8초 눌렀다 떼자 손 밑의 친구가 골라짐).
 * 그래서 손을 뗀 바로 뒤의 click 하나는 어디에 떨어지든 먹는다.
 * 시간 제한(정한 값): click 을 만들지 않는 기기에서 사람이 다음에 일부러 누르는 것까지 먹지 않게.
 */
const SWALLOW_CLICK_MS = 300

function swallowNextClick(): void {
  let timer = 0
  const eat = (e: MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    done()
  }
  function done() {
    window.removeEventListener('click', eat, true)
    window.clearTimeout(timer)
  }
  window.addEventListener('click', eat, true)
  timer = window.setTimeout(done, SWALLOW_CLICK_MS)
}

/** 보낼 사람 칩. 누름 = 다음 사람, 길게 누름 = 사람 고르기 */
function SenderChip({
  person,
  cycle,
  roomId,
  onChange,
}: {
  person: PersonRef
  cycle: PersonRef[]
  roomId: string
  onChange: (p: PersonRef) => void
}) {
  const timer = useRef<number | undefined>(undefined)
  /** 길게 눌러 고르기를 열었는지. 그 뒤 칩에 떨어지는 click 은 "다음 사람"으로 치지 않는다(다른 곳에 떨어지는 것은 swallowNextClick) */
  const longPressed = useRef(false)
  const stop = () => {
    window.clearTimeout(timer.current)
    timer.current = undefined
  }
  // 화면을 떠날 때 걸려 있는 길게 누르기를 치운다
  useEffect(() => stop, [])

  const pick = () => {
    openPersonPicker({ includeMe: true, allowNew: true, roomId, title: '보낼 사람' }).then(
      (picked) => {
        if (picked?.[0]) onChange(picked[0])
      },
      () => undefined,
    )
  }

  return (
    <EditChip
      data-testid="room-edit-sender"
      aria-label={`보낼 사람 ${person.name}. 누르면 다음 사람, 길게 누르면 고르기`}
      className="shrink-0 gap-12"
      onPointerDown={() => {
        longPressed.current = false
        stop()
        timer.current = window.setTimeout(() => {
          timer.current = undefined
          longPressed.current = true
          pick()
        }, EDIT_ROW.longPressMs)
      }}
      onPointerUp={() => {
        stop()
        if (longPressed.current) swallowNextClick()
      }}
      onPointerLeave={stop}
      onPointerCancel={stop}
      // 휴대폰에서 길게 누르면 뜨는 메뉴(글 고르기 등)를 막는다
      onContextMenu={(e) => e.preventDefault()}
      onClick={() => {
        if (longPressed.current) {
          longPressed.current = false
          return
        }
        onChange(nextPerson(cycle, person))
      }}
    >
      <Avatar spec={person.avatar} size={EDIT_ROW.avatar} />
      <span className="truncate" style={{ maxWidth: u(EDIT_ROW.nameMax) }}>
        {person.name || '(이름 없음)'}
      </span>
    </EditChip>
  )
}

/** 시각 칩(시계의 지금). 멈춘 시계면 뒤에 "멈춤" */
function TimeChip() {
  const at = useNow()
  const clock = useClockState()
  return (
    <EditChip data-testid="room-edit-time" aria-label="보낼 시각. 누르면 시계" className="shrink-0" onClick={openClockSheet}>
      {chipTimeText(at)}
      {clock.mode === 'frozen' ? ' · 멈춤' : ''}
    </EditChip>
  )
}
