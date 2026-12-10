// 편집 시트(openEditSheet → EditHost): 저장 중 두 번 눌러도 한 번, 실패하면 알림 + 시트 그대로, 삭제는 확인 대화상자를 거친다.
import { act, createElement as h, Fragment } from 'react'
import { cleanup, fireEvent, render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { EditHost } from '@/components/edit/EditHost'
import { setEditMode } from '@/components/edit/editMode'
import { openEditSheet, useEditSheets } from '@/components/edit/editSheets'
import { useToastStore } from '@/components/overlay/toast'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

/** AppFrame 과 같은 꼴: 화면 틀 안에 #overlay-root 와 EditHost */
function setup() {
  const router = createMemoryRouter(
    [{ path: '/', element: h('div', { className: 'app-frame' }, h('div', { id: 'overlay-root' }), h(EditHost)) }],
    { initialEntries: ['/'] },
  )
  const view = render(h(Fragment, null, h(RouterProvider, { router })))
  return { view, router }
}

/** 움직임(motion)·포털 찾기(requestAnimationFrame)가 끝나도록 잠깐 기다린다 */
const settle = (ms = 80) => act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)))

afterEach(async () => {
  act(() => {
    useEditSheets.getState().closeAll()
    setEditMode(false)
  })
  await settle(400)
  act(() => useEditSheets.setState({ entries: [] }))
  cleanup()
  useToastStore.setState({ current: null })
})

describe('편집 시트', () => {
  it('저장: 기다리는 동안 두 번 눌러도 onSave 는 한 번, 끝나면 닫힌다. 값은 숫자 범위로 맞춰 넘긴다', async () => {
    const { view } = setup()
    let finish: () => void = () => undefined
    const onSave = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)))
    act(() =>
      openEditSheet({
        title: '시험',
        value: { name: '홍길동', unread: 5 },
        fields: [
          { kind: 'text', key: 'name', label: '이름' },
          { kind: 'number', key: 'unread', label: '안 읽은 수', min: 0, max: 9 },
        ],
        onSave,
      }),
    )
    await settle()
    const input = view.getByTestId('edit-number-unread')
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '50' } })
    const save = view.getByTestId('edit-sheet-save')
    fireEvent.click(save)
    fireEvent.click(save)
    expect(onSave).toHaveBeenCalledTimes(1)
    expect(onSave).toHaveBeenCalledWith({ name: '홍길동', unread: 9 })
    expect((view.getByTestId('edit-sheet-save') as HTMLButtonElement).disabled).toBe(true)
    await act(async () => finish())
    await settle()
    expect(useEditSheets.getState().entries.every((e) => !e.open)).toBe(true)
  })

  it('저장 실패: Error 의 글을 알림으로 보이고 시트는 열어 둔다', async () => {
    const { view } = setup()
    act(() =>
      openEditSheet({
        title: '시험',
        value: { name: '' },
        fields: [{ kind: 'text', key: 'name', label: '이름' }],
        onSave: () => {
          throw new Error('이름을 적어 주세요')
        },
      }),
    )
    await settle()
    fireEvent.click(view.getByTestId('edit-sheet-save'))
    await settle()
    expect(useToastStore.getState().current?.text).toBe('이름을 적어 주세요')
    expect(useEditSheets.getState().entries.filter((e) => e.open)).toHaveLength(1)
    expect((view.getByTestId('edit-sheet-save') as HTMLButtonElement).disabled).toBe(false)
  })

  it('삭제: 확인 대화상자에서 "삭제" 를 눌러야 onDelete 가 불린다(취소하면 안 불림)', async () => {
    const { view } = setup()
    const onDelete = vi.fn()
    act(() =>
      openEditSheet({ title: '시험', value: {}, fields: [], onSave: vi.fn(), onDelete, deleteMessage: '이 친구를 지웁니다.' }),
    )
    await settle()
    fireEvent.click(view.getByTestId('edit-sheet-delete'))
    await settle()
    expect(view.getByTestId('edit-confirm').textContent).toContain('이 친구를 지웁니다.')
    fireEvent.click(view.getByTestId('edit-confirm-cancel'))
    await settle(500)
    expect(onDelete).not.toHaveBeenCalled()
    fireEvent.click(view.getByTestId('edit-sheet-delete'))
    await settle()
    fireEvent.click(view.getByTestId('edit-confirm-ok'))
    await settle(500)
    expect(onDelete).toHaveBeenCalledTimes(1)
  })

  it('삭제를 확인한 뒤 시트가 내려가는 동안 남은 단추(저장·삭제)를 눌러도 다시 불리지 않는다', async () => {
    const { view } = setup()
    const onSave = vi.fn()
    const onDelete = vi.fn()
    act(() => openEditSheet({ title: '시험', value: { name: '가' }, fields: [{ kind: 'text', key: 'name', label: '이름' }], onSave, onDelete }))
    await settle()
    fireEvent.click(view.getByTestId('edit-sheet-delete'))
    await settle()
    fireEvent.click(view.getByTestId('edit-confirm-ok'))
    // 확인창이 닫히고 삭제가 끝나 시트가 내려가기 시작한 때(open=false, 아직 화면에 있음)를 기다린다
    const closing = () => useEditSheets.getState().entries.some((e) => e.kind === 'edit' && !e.open)
    for (let i = 0; i < 100 && !closing(); i++) await settle(10)
    expect(closing()).toBe(true)
    expect(onDelete).toHaveBeenCalledTimes(1)
    fireEvent.click(view.getByTestId('edit-sheet-save'))
    fireEvent.click(view.getByTestId('edit-sheet-delete'))
    await settle(600)
    expect(onSave).not.toHaveBeenCalled()
    expect(onDelete).toHaveBeenCalledTimes(1)
    expect(useEditSheets.getState().entries).toHaveLength(0)
  })

  it('그 밖의 동작: 시트를 닫고 닫힘이 끝난 뒤 고치던 값으로 부른다', async () => {
    const { view } = setup()
    const onPress = vi.fn()
    act(() =>
      openEditSheet({
        title: '시험',
        value: { title: '방' },
        fields: [{ kind: 'text', key: 'title', label: '이름' }],
        onSave: vi.fn(),
        actions: [{ label: '들어가기', onPress }],
      }),
    )
    await settle()
    fireEvent.change(view.getByTestId('edit-text-title'), { target: { value: '새 방' } })
    fireEvent.click(view.getByTestId('edit-sheet-action-0'))
    expect(onPress).not.toHaveBeenCalled()
    await settle(500)
    expect(onPress).toHaveBeenCalledWith({ title: '새 방' })
  })

  // chats(2026-12-10): 새 방을 만들고 그 방으로 들어갈 때 쓴다(방 시트 openNewRoomSheet)
  it('afterSave: 저장이 끝나 시트가 다 닫힌 뒤 저장한 값으로 부른다. 저장에 실패하면 부르지 않는다', async () => {
    const { view } = setup()
    const order: string[] = []
    const afterSave = vi.fn(() => {
      order.push(`after:${useEditSheets.getState().entries.length}`)
    })
    let fail = true
    act(() =>
      openEditSheet({
        title: '시험',
        value: { title: '방' },
        fields: [{ kind: 'text', key: 'title', label: '이름' }],
        onSave: () => {
          order.push('save')
          if (fail) throw new Error('안 됨')
        },
        afterSave,
      }),
    )
    await settle()
    fireEvent.change(view.getByTestId('edit-text-title'), { target: { value: '새 방' } })
    fireEvent.click(view.getByTestId('edit-sheet-save'))
    await settle(500)
    expect(afterSave).not.toHaveBeenCalled()
    expect(useEditSheets.getState().entries.filter((e) => e.open)).toHaveLength(1)
    fail = false
    fireEvent.click(view.getByTestId('edit-sheet-save'))
    await settle()
    expect(afterSave).not.toHaveBeenCalled() // 아직 내려가는 중
    await settle(500)
    expect(afterSave).toHaveBeenCalledTimes(1)
    expect(afterSave).toHaveBeenCalledWith({ title: '새 방' })
    // 부를 때는 시트가 목록에서 빠진 뒤다(뒤로 가기 기록까지 걷힘)
    expect(order).toEqual(['save', 'save', 'after:0'])
  })

  it('편집 모드를 끄면 열린 시트를 모두 닫는다', async () => {
    setup()
    act(() => setEditMode(true))
    act(() => openEditSheet({ title: '시험', value: {}, fields: [], onSave: vi.fn() }))
    await settle()
    act(() => setEditMode(false))
    await settle(500)
    expect(useEditSheets.getState().entries).toHaveLength(0)
  })

  // verify-feed(2026-12-10): 머리줄의 z-1 이 #overlay-root 전체로 새면 위에 뜬 사람 고르기·확인 창의 머리를 덮는다(그 자리 × 가 아래 시트를 닫음).
  // jsdom 은 쌓임을 계산하지 않으므로, 머리줄과 #overlay-root 사이에 쌓임 맥락을 만드는 본문(isolate)이 있는지 본다.
  it('머리줄(sticky z-1)은 시트 본문의 쌓임 맥락(isolate) 안에 있다', async () => {
    const { view } = setup()
    act(() => openEditSheet({ title: '시험', value: {}, fields: [], onSave: vi.fn() }))
    await settle()
    const body = view.getByTestId('edit-sheet-body')
    expect(body.classList.contains('isolate')).toBe(true)
    const header = view.getByTestId('edit-sheet-close').closest('.sticky')
    expect(header).not.toBeNull()
    expect(body.contains(header)).toBe(true)
  })
})
