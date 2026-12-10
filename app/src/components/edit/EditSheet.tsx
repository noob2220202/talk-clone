import { useRef, useState, type FocusEvent } from 'react'
import { EditForm } from '@/components/edit/EditForm'
import { EditButton, SheetFooter, SheetHeader } from '@/components/edit/editParts'
import { confirmEdit, type ErasedSheet } from '@/components/edit/editSheets'
import { FULL_SHEET, KEYBOARD_SETTLE_MS } from '@/components/edit/editTheme'
import { normalizeDraft } from '@/components/edit/formValue'
import { messageOf } from '@/components/edit/guards'
import { BottomSheet } from '@/components/overlay/BottomSheet'
import { toast } from '@/components/overlay/toast'

/*
 * 편집 시트(openEditSheet 가 연다). 공용 BottomSheet 위에 머리줄 · 필드 · 그 밖의 동작 · 아래 단추 줄(삭제·저장)을 얹었다.
 *
 * - 값은 이 시트가 복사본(draft)으로 들고 있다. "저장" 때만 onSave 로 넘기므로, 닫기(× · 뒤로 가기)는 고친 것을 버린다.
 * - 저장: 숫자 칸을 범위로 맞춘 뒤(normalizeDraft) onSave. 기다리는 동안 단추가 잠기고(두 번 눌러도 한 번),
 *   실패하면(Error) 그 글을 알림으로 보이고 시트는 열어 둔다. 성공하면 닫고, afterSave 가 있으면 닫힘이 끝난 뒤 부른다.
 * - 삭제: 확인 대화상자를 거친다.
 * - 닫기 시작하면(저장·삭제 성공, ×, 뒤로 가기, 그 밖의 동작) 내려가는 동안 남아 있는 단추를 눌러도 아무 일도 없다.
 * - 머리줄(제목·×)은 BottomSheet 의 header(끌 수 있는 손잡이 부분)가 아니라 본문에 둔다: 손잡이 부분은 누르는 순간 포인터를
 *   붙잡으므로(setPointerCapture) 마우스로 누르면 click 이 손잡이로 가서 그 안의 단추가 눌리지 않는다(Edge 로 확인.
 *   터치 탭은 눌린다). 데스크톱 확인·캡처 도구(--click)에서도 되게 본문 맨 위에 붙여(sticky) 둔다.
 * - 키보드: 화면 틀이 키보드만큼 줄어들면(--inset-keyboard, 기기에서는 웹뷰가 줄어듦) 시트도 같이 줄어든다.
 *   그다음 고르던 입력칸이 머리줄·단추 줄에 가리지 않게 굴려 보인다(입력칸의 scroll-margin, editTheme INPUT_CLASS).
 * - 본문은 쌓임 맥락을 따로 만든다(isolate): 머리줄의 z-1 이 이 시트 안에서만 통하게. 없으면 #overlay-root 전체에서 z-1 이라
 *   이 시트 위에 뜬 사람 고르기 시트의 머리줄을 덮고(그 자리의 × 를 누르면 아래 편집 시트가 닫혀 고치던 것이 사라졌다),
 *   삭제 확인 창의 어둠막 위로도 머리줄만 밝게 남았다(verify-feed, 2026-12-10 playwright 로 확인).
 */

type EditSheetProps = {
  open: boolean
  sheet: ErasedSheet
  onClose: () => void
  onExited: () => void
  /** 그 밖의 동작: 시트를 닫고 닫힘이 끝난 뒤 run 을 부른다(EditHost) */
  onAction: (run: () => void) => void
}

/** 입력칸에 포커스가 가면 키보드가 다 올라온 뒤 그 칸을 보이게 굴린다 */
function keepFocusedVisible(e: FocusEvent<HTMLDivElement>) {
  const el = e.target
  if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return
  window.setTimeout(() => {
    if (document.activeElement === el) el.scrollIntoView({ block: 'nearest' })
  }, KEYBOARD_SETTLE_MS)
}

export function EditSheet({ open, sheet, onClose, onExited, onAction }: EditSheetProps) {
  const [draft, setDraft] = useState<unknown>(sheet.value)
  const [busy, setBusy] = useState(false)
  // 상태(busy)는 다음 그림에서야 바뀌므로, 같은 순간 두 번 누른 것은 ref 로 막는다
  const busyRef = useRef(false)
  // 닫기 시작한 뒤(저장·삭제 성공, ×, 뒤로 가기, 그 밖의 동작)에는 더 받지 않는다. 시트가 내려가는 동안(0.145초) 단추가 눌리는
  // 채로 남아 있어, 삭제를 확인한 직후 그 자리를 누르면 지운 것이 다시 저장되거나 한 번 더 지워졌다(verify-edit-core 에서 잼)
  const closingRef = useRef(false)
  const testId = sheet.testId ?? 'edit-sheet'

  const close = () => {
    closingRef.current = true
    onClose()
  }

  /** 기다리는 일 하나를 잠근 채 돌린다. 성공하면 true, 실패하면 알림을 띄우고 false */
  const guarded = async (work: () => Promise<void> | void, failText: string): Promise<boolean> => {
    if (busyRef.current || closingRef.current) return false
    busyRef.current = true
    setBusy(true)
    try {
      await work()
      return true
    } catch (e) {
      toast(messageOf(e, failText))
      return false
    } finally {
      busyRef.current = false
      setBusy(false)
    }
  }

  const save = async () => {
    const value = normalizeDraft(sheet.fields, draft)
    if (!(await guarded(() => sheet.save(value), '저장하지 못했습니다'))) return
    const after = sheet.afterSave
    if (!after) {
      close()
      return
    }
    // 저장한 뒤 할 일(afterSave)은 시트가 다 닫힌 뒤에 — 그 밖의 동작과 같은 길이라 뒤로 가기 기록이 엉키지 않는다
    closingRef.current = true
    onAction(() => after(value))
  }

  const remove = async () => {
    const work = sheet.remove
    if (!work || busyRef.current || closingRef.current) return
    const ok = await confirmEdit({
      title: '삭제할까요?',
      message: sheet.deleteMessage ?? '지우면 되돌릴 수 없습니다.',
      confirmLabel: '삭제',
    })
    if (ok && (await guarded(work, '삭제하지 못했습니다'))) close()
  }

  const runAction = (run: (value: unknown) => void) => {
    if (busyRef.current || closingRef.current) return
    closingRef.current = true
    const value = normalizeDraft(sheet.fields, draft)
    onAction(() => run(value))
  }

  return (
    <BottomSheet open={open} onClose={close} onExited={onExited} halfHeight={FULL_SHEET} testId={testId}>
      {/* 내용이 짧으면 단추 줄을 시트 아래 끝에, 길면 굴리는 동안 아래에 붙어 있게(sticky) */}
      <div onFocus={keepFocusedVisible} className="isolate flex min-h-full flex-col" data-testid={`${testId}-body`}>
        <div className="sticky top-0 z-1 bg-white">
          <SheetHeader title={sheet.title} onClose={close} closeTestId={`${testId}-close`} />
        </div>
        <EditForm fields={sheet.fields} value={draft} update={setDraft} />
        {sheet.actions.length > 0 && (
          <div className="flex flex-col gap-12 px-40 py-20">
            {sheet.actions.map((a, i) => (
              <EditButton key={a.label} disabled={busy} onClick={() => runAction(a.run)} data-testid={`${testId}-action-${i}`}>
                {a.label}
              </EditButton>
            ))}
          </div>
        )}
        <div className="min-h-20 flex-1" />
        <SheetFooter>
          {sheet.remove && (
            <EditButton variant="danger" disabled={busy} onClick={() => void remove()} className="flex-1" data-testid={`${testId}-delete`}>
              삭제
            </EditButton>
          )}
          <EditButton variant="primary" disabled={busy} onClick={() => void save()} className="flex-2" data-testid={`${testId}-save`}>
            {busy ? '저장 중…' : '저장'}
          </EditButton>
        </SheetFooter>
      </div>
    </BottomSheet>
  )
}
