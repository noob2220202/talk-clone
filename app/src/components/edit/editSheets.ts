import { create } from 'zustand'
import type { ConfirmOptions, EditSheetSpec, Field, PersonPickerOptions, PersonRef } from '@/components/edit/editTypes'
import { menuHalfHeight } from '@/components/edit/menuLayout'

/*
 * 편집 부품이 띄우는 시트·대화상자의 쌓임(stack). 어디서든(부품 밖의 함수에서도) 부를 수 있게 상태 저장소에 넣고,
 * 앱 뿌리의 EditHost 가 이 목록을 그린다(나중에 연 것이 위).
 *
 *   openEditSheet({ title, value, fields, onSave })     편집 시트(docs/EDITING.md 3절)
 *   openClockSheet()                                     시계 시트
 *   openPersonPicker({ includeMe: true })                사람 고르기 → Promise<PersonRef[] | null>(취소면 null)
 *   confirmEdit({ title, message, confirmLabel })        확인 대화상자 → Promise<boolean>
 *   openEditMenu()                                       편집 메뉴(편집 중 알약이 부른다)
 *
 * 닫기는 두 단계다: close(open=false → 닫힘 움직임) → 움직임이 끝나면 remove(목록에서 뺌).
 * 사람 고르기·확인의 결과는 remove 때 돌려준다. 그래서 결과를 받아 다음 시트를 열거나 화면을 옮길 때는 앞 시트가
 * 뒤로 가기 기록(useBackDismiss 가 쌓은 history 항목)까지 걷힌 뒤다 — 두 시트의 기록이 엉키지 않는다.
 */

/** 형을 지운 편집 시트. 시트 부품은 값을 key 로만 다루므로 T 를 몰라도 된다 */
export type ErasedSheet = {
  title: string
  value: unknown
  fields: Field[]
  save: (value: unknown) => Promise<void> | void
  remove?: () => Promise<void> | void
  actions: { label: string; run: (value: unknown) => void }[]
  /** 저장이 끝나 시트가 다 닫힌 뒤 부를 것(EditSheetSpec.afterSave, 더한 것) */
  afterSave?: (value: unknown) => void
  deleteMessage?: string
  testId?: string
}

type EntryBody =
  | { kind: 'edit'; sheet: ErasedSheet }
  | { kind: 'clock' }
  /** halfHeight: 메뉴를 내용 높이만큼만 펼칠 반쯤 높이(u, menuLayout.ts). 열 때 잰다 */
  | { kind: 'menu'; halfHeight: number }
  | { kind: 'person'; options: PersonPickerOptions; resolve: (r: PersonRef[] | null) => void }
  | { kind: 'confirm'; options: ConfirmOptions; resolve: (ok: boolean) => void }

export type SheetEntry = EntryBody & {
  id: number
  /** false 가 되면 닫힘 움직임을 시작한다 */
  open: boolean
  /** 닫힘 움직임이 끝나 목록에서 빠질 때 부를 것 */
  after?: () => void
}

type SheetsState = {
  entries: SheetEntry[]
  push: (body: EntryBody) => number
  /** 닫기 시작. 이미 닫히는 중이면 아무것도 하지 않는다(뒤로 가기와 단추가 겹쳐도 결과는 처음 것) */
  close: (id: number, after?: () => void) => void
  /** 닫힘 움직임이 끝났다: 목록에서 빼고 after 를 부른다 */
  remove: (id: number) => void
  /** 모두 닫기(편집 모드를 끌 때) */
  closeAll: () => void
}

let seq = 0

export const useEditSheets = create<SheetsState>((set, get) => ({
  entries: [],
  push: (body) => {
    const id = ++seq
    set((s) => ({ entries: [...s.entries, { ...body, id, open: true }] }))
    return id
  },
  close: (id, after) =>
    set((s) => ({ entries: s.entries.map((e) => (e.id === id && e.open ? { ...e, open: false, after } : e)) })),
  remove: (id) => {
    const entry = get().entries.find((e) => e.id === id)
    set((s) => ({ entries: s.entries.filter((e) => e.id !== id) }))
    if (!entry) return
    entry.after?.()
    // 결과 없이 닫혔으면(뒤로 가기·모두 닫기) 기다리는 쪽에 "취소" 를 알린다. 이미 결과를 줬으면 Promise 라 무시된다
    if (entry.kind === 'person') entry.resolve(null)
    if (entry.kind === 'confirm') entry.resolve(false)
  },
  closeAll: () => set((s) => ({ entries: s.entries.map((e) => (e.open ? { ...e, open: false } : e)) })),
}))

/** 편집 시트를 연다. 화면 담당은 필드 목록만 정한다(docs/api/edit.md) */
export function openEditSheet<T>(spec: EditSheetSpec<T>): void {
  // 시트 안에서는 값을 key 로 읽고 쓰므로 T 를 지운다. 저장할 때 다시 T 로 돌려준다(필드가 값의 꼴을 지킨다)
  const { afterSave } = spec
  const sheet: ErasedSheet = {
    afterSave: afterSave && ((v) => afterSave(v as T)),
    title: spec.title,
    value: spec.value,
    fields: spec.fields,
    save: (v) => spec.onSave(v as T),
    remove: spec.onDelete,
    actions: (spec.actions ?? []).map((a) => ({ label: a.label, run: (v) => a.onPress(v as T) })),
    deleteMessage: spec.deleteMessage,
    testId: spec.testId,
  }
  useEditSheets.getState().push({ kind: 'edit', sheet })
}

/** 시계 시트(날짜·시각 맞추기, 흐름/멈춤, 건너뛰기, 실제 시각으로) */
export function openClockSheet(): void {
  useEditSheets.getState().push({ kind: 'clock' })
}

/** 편집 메뉴. 편집 중 알약을 누르면 열린다 */
export function openEditMenu(): void {
  useEditSheets.getState().push({ kind: 'menu', halfHeight: menuHalfHeight() })
}

/** 사람 고르기. 고르면 PersonRef 배열(하나만 고르는 때도 배열 하나짜리), 취소하면 null */
export function openPersonPicker(options: PersonPickerOptions = {}): Promise<PersonRef[] | null> {
  return new Promise((resolve) => {
    useEditSheets.getState().push({ kind: 'person', options, resolve })
  })
}

/** 확인 대화상자. "확인" 이면 true, 취소·뒤로 가기면 false. 닫힘 움직임이 끝난 뒤에 알려 준다 */
export function confirmEdit(options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    useEditSheets.getState().push({ kind: 'confirm', options, resolve })
  })
}
