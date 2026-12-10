// Editable·EditTrigger: 편집 모드가 꺼져 있으면 자식을 그대로 돌려주고(같은 요소, 감싸는 요소 없음),
// 켜져 있으면 tap 은 누름을 가로채고 badge 는 원래 동작을 둔 채 연필을 더한다(docs/EDITING.md 3절, 5절 1).
import { act, createElement as h, type ReactElement } from 'react'
import { cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Editable } from '@/components/edit/Editable'
import { getEditMode, setEditMode } from '@/components/edit/editMode'
import { EditTrigger } from '@/components/edit/EditTrigger'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

afterEach(() => {
  cleanup()
  act(() => setEditMode(false))
})

/** Editable 이 돌려준 요소를 잡아 두는 부품(Editable 을 함수로 불러 그 결과를 그대로 그린다) */
function captureEditable(props: Parameters<typeof Editable>[0]) {
  const seen: { element: ReactElement | null } = { element: null }
  function Probe() {
    const out = Editable(props)
    seen.element = out
    return out
  }
  return { Probe, seen }
}

describe('Editable (편집 모드 꺼짐)', () => {
  it('자식 요소를 그대로(같은 객체) 돌려주고 DOM 도 자식만 그린 것과 같다', () => {
    const onClick = vi.fn()
    const child = h('div', { className: 'relative h-90', onClick, 'data-testid': 'row' }, '줄')
    const { Probe, seen } = captureEditable({ onEdit: vi.fn(), mode: 'badge', children: child })
    const view = render(h(Probe))
    expect(seen.element).toBe(child)
    const plain = render(child)
    expect(view.container.innerHTML).toBe(plain.container.innerHTML)
    fireEvent.click(view.getAllByTestId('row')[0])
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('tap 도 마찬가지(점선 테두리·가로채기 없음)', () => {
    const onEdit = vi.fn()
    const onClick = vi.fn()
    const child = h('p', { onClick, className: 'fs-30', 'data-testid': 'text' }, '글')
    const { Probe, seen } = captureEditable({ onEdit, children: child })
    const view = render(h(Probe))
    expect(seen.element).toBe(child)
    const el = view.getByTestId('text')
    expect(el.getAttribute('style')).toBeNull()
    fireEvent.click(el)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onEdit).not.toHaveBeenCalled()
  })
})

describe('Editable (편집 모드 켜짐)', () => {
  it('tap: 누르면 onEdit 만 불리고 원래 onClick(안쪽 단추 포함)은 불리지 않는다. 점선은 data-editable(editable.css), style 은 그대로', () => {
    act(() => setEditMode(true))
    const onEdit = vi.fn()
    const outer = vi.fn()
    const inner = vi.fn()
    const view = render(
      h(Editable, {
        onEdit,
        children: h('div', { onClick: outer, className: 'p-10', 'data-testid': 'box' }, h('button', { type: 'button', onClick: inner, 'data-testid': 'inner' }, '들어가기')),
      }),
    )
    fireEvent.click(view.getByTestId('inner'))
    expect(onEdit).toHaveBeenCalledTimes(1)
    expect(inner).not.toHaveBeenCalled()
    expect(outer).not.toHaveBeenCalled()
    const box = view.getByTestId('box')
    expect(box.getAttribute('data-editable')).toBe('tap')
    // 모양은 속성에 걸린 CSS(::after 의 점선)로만 준다: 자식의 style 을 건드리지 않는다
    expect(box.getAttribute('style')).toBeNull()
  })

  it('badge: 원래 누름은 그대로, 연필을 누르면 onEdit 만. 자리 기준(relative)은 CSS 가 주고 style 은 그대로', () => {
    act(() => setEditMode(true))
    const onEdit = vi.fn()
    const onClick = vi.fn()
    const view = render(
      h(Editable, { onEdit, mode: 'badge', label: '채팅방', children: h('div', { onClick, className: 'flex', 'data-testid': 'row' }, h('span', null, '방 이름')) }),
    )
    fireEvent.click(view.getByText('방 이름'))
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onEdit).not.toHaveBeenCalled()
    fireEvent.click(view.getByLabelText('채팅방 편집'))
    expect(onEdit).toHaveBeenCalledTimes(1)
    expect(onClick).toHaveBeenCalledTimes(1)
    const row = view.getByTestId('row')
    expect(row.getAttribute('data-editable')).toBe('badge')
    expect(row.getAttribute('style')).toBeNull()
  })

  it('켰다 끈 뒤의 DOM 이 켜기 전과 같다(빈 style="" 이나 속성이 남지 않는다, 자식의 style 도 그대로)', () => {
    const view = render(
      h(
        'div',
        null,
        h(Editable, { onEdit: vi.fn(), children: h('p', { className: 'fs-30', 'data-testid': 'plain' }, '글') }),
        h(Editable, { onEdit: vi.fn(), children: h('div', { style: { paddingTop: '4px' }, 'data-testid': 'styled' }, '칸') }),
        h(Editable, { onEdit: vi.fn(), mode: 'badge', children: h('div', { className: 'flex', 'data-testid': 'row' }, h('span', null, '줄')) }),
      ),
    )
    const before = view.container.innerHTML
    act(() => setEditMode(true))
    expect(view.getByTestId('plain').getAttribute('data-editable')).toBe('tap')
    expect(view.getByTestId('styled').getAttribute('style')).toBe('padding-top: 4px;')
    expect(view.getByTestId('row').getAttribute('data-editable')).toBe('badge')
    act(() => setEditMode(false))
    expect(view.container.innerHTML).toBe(before)
  })

  it('켜고 꺼도 자식 DOM 이 새로 만들어지지 않는다(안쪽 상태 유지, 가상화 목록 줄에서도 그대로)', () => {
    const view = render(
      h(Editable, {
        onEdit: vi.fn(),
        mode: 'badge',
        children: h('div', { className: 'relative' }, h('input', { 'data-testid': 'field', defaultValue: '' }), h('span', null, '줄')),
      }),
    )
    const before = view.getByTestId('field') as HTMLInputElement
    fireEvent.change(before, { target: { value: '치던 글' } })
    act(() => setEditMode(true))
    expect(view.getByTestId('field')).toBe(before)
    expect(view.getByTestId('edit-pencil')).not.toBeNull()
    act(() => setEditMode(false))
    expect(view.getByTestId('field')).toBe(before)
    expect(before.value).toBe('치던 글')
    expect(view.queryByTestId('edit-pencil')).toBeNull()
  })
})

describe('EditTrigger', () => {
  it('감싸는 요소 없이 자식에 누름만 더한다. 원래 onClick 은 그대로 불린다. 빠른 3번 → 켜짐, 다시 3번 → 꺼짐', () => {
    const onClick = vi.fn()
    const view = render(h(EditTrigger, null, h('h1', { onClick, className: 'title', 'data-testid': 'title' }, '채팅')))
    const title = view.getByTestId('title')
    // 감싸는 요소가 없다: h1 이 바로 그려진다
    expect(view.container.firstElementChild).toBe(title)
    expect(getEditMode()).toBe(false)
    act(() => {
      for (let i = 0; i < 3; i++) fireEvent.click(title)
    })
    expect(onClick).toHaveBeenCalledTimes(3)
    expect(getEditMode()).toBe(true)
    act(() => {
      for (let i = 0; i < 3; i++) fireEvent.click(title)
    })
    expect(getEditMode()).toBe(false)
  })

  it('두 번만 누르면 그대로', () => {
    const view = render(h(EditTrigger, null, h('h1', { 'data-testid': 'title' }, '친구')))
    act(() => {
      fireEvent.click(view.getByTestId('title'))
      fireEvent.click(view.getByTestId('title'))
    })
    expect(getEditMode()).toBe(false)
  })
})
