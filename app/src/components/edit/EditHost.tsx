import { useCallback, useEffect } from 'react'
import { ClockSheet } from '@/components/edit/ClockSheet'
import { useEditFloat, useFloatLift, useScreenTyping } from '@/components/edit/editFloat'
import { EditMenu } from '@/components/edit/EditMenu'
import { onEditModeChange, useEditMode } from '@/components/edit/editMode'
import { EditSheet } from '@/components/edit/EditSheet'
import { openEditMenu, useEditSheets, type SheetEntry } from '@/components/edit/editSheets'
import { ADD_BUTTON_SIZE, EDIT_ACCENT, FLOAT_BOTTOM, PILL_H, TOUCH_MIN } from '@/components/edit/editTheme'
import { PencilIcon } from '@/components/edit/icons'
import { PersonPicker } from '@/components/edit/PersonPicker'
import { AlertDialog } from '@/components/overlay/AlertDialog'
import { useToastStore } from '@/components/overlay/toast'
import { u } from '@/lib/u'

/*
 * 편집 부품의 뿌리(docs/EDITING.md 3절). AppFrame 에 한 번만 둔다.
 *
 * - 편집 모드가 꺼져 있고 열린 시트도 없으면 아무것도 그리지 않는다(DOM 0개) → 평소 화면은 지금과 픽셀까지 같다.
 * - 편집 모드일 때: 화면 위에 떠 있는 층(z-50, editFloat.ts)을 두고 그 안에 "편집 중" 알약(아래 가운데)을 그린다.
 *   알약을 누르면 편집 메뉴. 화면의 "+"(EditAddButton)도 이 층에 들어온다.
 * - 열린 시트·대화상자(editSheets.ts 의 쌓임)를 차례로 그린다(나중에 연 것이 위). 모두 공용 오버레이 부품이라
 *   #overlay-root(z-100)에 그려지고, 떠 있는 층(z-50)을 덮는다.
 * - 편집 모드가 꺼지면(메뉴의 "편집 끝내기", 숨은 트리거) 열린 것을 모두 닫는다.
 */

export function EditHost() {
  const on = useEditMode()
  const entries = useEditSheets((s) => s.entries)

  useEffect(
    () =>
      onEditModeChange((nowOn) => {
        if (!nowOn) useEditSheets.getState().closeAll()
      }),
    [],
  )

  if (!on && entries.length === 0) return null
  return (
    <>
      {on && <FloatLayer />}
      {entries.map((entry) => (
        <EntryView key={entry.id} entry={entry} />
      ))}
    </>
  )
}

/**
 * 떠 있는 층. 누름은 통과시키고(pointer-events: none) 안의 단추만 받는다.
 * 화면의 글자 입력칸에 초점이 있는 동안(키보드가 올라온 동안)은 알약·"+" 를 함께 숨긴다(editFloat.ts 의 숨김).
 */
function FloatLayer() {
  const setRoot = useCallback((el: HTMLDivElement | null) => {
    useEditFloat.setState({ root: el })
  }, [])
  const typing = useScreenTyping()
  return (
    <div ref={setRoot} className="pointer-events-none absolute inset-0 z-50" style={typing ? { display: 'none' } : undefined} data-testid="edit-float">
      <EditPill />
    </div>
  )
}

/**
 * "편집 중" 알약: 아래 가운데, "+" 단추와 같은 높이 줄(세로 가운데가 맞게). 누르는 자리 96, 보이는 알약 64.
 * 토스트(제스처 바 위 135 부터, 가운데)와 자리가 겹쳐서, 토스트가 떠 있는 동안은 숨긴다(자리는 그대로 — 배치가 흔들리지 않게).
 */
function EditPill() {
  const lift = useFloatLift()
  const toastShown = useToastStore((s) => s.current !== null)
  // "+"(지름 104)의 세로 가운데에 누르는 자리(96)의 가운데를 맞춘다
  const bottom = FLOAT_BOTTOM + lift + (ADD_BUTTON_SIZE - TOUCH_MIN) / 2
  return (
    <button
      type="button"
      onClick={openEditMenu}
      aria-label="편집 메뉴 열기"
      data-testid="edit-pill"
      className="absolute left-1/2 flex -translate-x-1/2 items-center justify-center px-8"
      style={{
        bottom: `calc(var(--inset-bottom) + ${u(bottom)})`,
        height: u(TOUCH_MIN),
        visibility: toastShown ? 'hidden' : 'visible',
        pointerEvents: toastShown ? 'none' : 'auto',
      }}
    >
      <span
        className="flex items-center gap-10 rounded-full px-28 fs-26 font-semibold whitespace-nowrap text-white"
        style={{
          height: u(PILL_H),
          backgroundColor: EDIT_ACCENT,
          boxShadow: `0 ${u(4)} ${u(14)} rgba(0,0,0,0.25)`,
        }}
      >
        <PencilIcon size={30} />
        편집 중
      </span>
    </button>
  )
}

function EntryView({ entry }: { entry: SheetEntry }) {
  const { close, remove } = useEditSheets.getState()
  const onClose = () => close(entry.id)
  const onExited = () => remove(entry.id)
  const closeThen = (after: () => void) => close(entry.id, after)

  switch (entry.kind) {
    case 'edit':
      return <EditSheet open={entry.open} sheet={entry.sheet} onClose={onClose} onExited={onExited} onAction={closeThen} />
    case 'clock':
      return <ClockSheet open={entry.open} onClose={onClose} onExited={onExited} />
    case 'menu':
      return <EditMenu open={entry.open} halfHeight={entry.halfHeight} onClose={onClose} onExited={onExited} closeThen={closeThen} />
    case 'person':
      return (
        <PersonPicker
          open={entry.open}
          options={entry.options}
          onClose={onClose}
          onExited={onExited}
          onDone={(people) => closeThen(() => entry.resolve(people))}
        />
      )
    case 'confirm': {
      const o = entry.options
      return (
        <AlertDialog
          open={entry.open}
          onClose={onClose}
          onExited={onExited}
          title={o.title}
          actions={[
            {
              label: o.cancelLabel ?? '취소',
              onPress: onClose,
              testId: 'edit-confirm-cancel',
            },
            {
              label: o.confirmLabel ?? '확인',
              onPress: () => closeThen(() => entry.resolve(true)),
              testId: 'edit-confirm-ok',
            },
          ]}
          testId="edit-confirm"
        >
          {o.message}
        </AlertDialog>
      )
    }
  }
}
