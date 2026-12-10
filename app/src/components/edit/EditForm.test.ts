// 편집 시트 본문(EditForm)의 값 다루기: 숫자 범위, 목록 더하기·지우기·옮기기(항목 안 칸 고치기 포함).
// 순수 함수는 formValue.test.ts 에서, 여기서는 부품을 실제로 눌러 값이 그렇게 바뀌는지 본다.
import { act, createElement as h, useState } from 'react'
import { cleanup, fireEvent, render, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { EditForm } from '@/components/edit/EditForm'
import type { Field } from '@/components/edit/editTypes'
import { normalizeDraft } from '@/components/edit/formValue'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

afterEach(cleanup)

/** 값을 들고 있는 시험 틀. 지금 값은 latest.value 로 본다 */
function setup(fields: Field[], initial: unknown) {
  const latest: { value: unknown } = { value: initial }
  function Harness() {
    const [value, setValue] = useState<unknown>(initial)
    latest.value = value
    return h(EditForm, { fields, value, update: setValue })
  }
  const view = render(h(Harness))
  return { view, latest }
}

describe('EditForm 숫자', () => {
  const fields: Field[] = [{ kind: 'number', key: 'unread', label: '안 읽은 수', min: 0, max: 999 }]

  it('치는 동안은 그대로, 칸을 벗어나면 범위로 맞춘다', () => {
    const { view, latest } = setup(fields, { unread: 3 })
    const input = view.getByTestId('edit-number-unread') as HTMLInputElement
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '5000' } })
    expect(latest.value).toEqual({ unread: 5000 })
    fireEvent.blur(input)
    expect(latest.value).toEqual({ unread: 999 })
    expect(input.value).toBe('999')
  })

  it('− / + 단추는 범위 안에서만 움직인다(0 에서 − 는 잠김)', () => {
    const { view, latest } = setup(fields, { unread: 1 })
    fireEvent.click(view.getByLabelText('안 읽은 수 1 줄이기'))
    expect(latest.value).toEqual({ unread: 0 })
    expect((view.getByLabelText('안 읽은 수 1 줄이기') as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(view.getByLabelText('안 읽은 수 1 늘리기'))
    expect(latest.value).toEqual({ unread: 1 })
  })

  it('숫자로 읽을 수 없는 글은 값을 바꾸지 않고, 저장 전 정리(normalizeDraft)는 범위로 맞춘다', () => {
    const { view, latest } = setup(fields, { unread: 7 })
    const input = view.getByTestId('edit-number-unread')
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '-' } })
    expect(latest.value).toEqual({ unread: 7 })
    fireEvent.change(input, { target: { value: '-12' } })
    expect(latest.value).toEqual({ unread: -12 })
    expect(normalizeDraft(fields, latest.value)).toEqual({ unread: 0 })
  })
})

describe('EditForm 목록', () => {
  const fields: Field[] = [
    {
      kind: 'list',
      key: 'cards',
      label: '카드',
      item: [
        { kind: 'text', key: 'title', label: '문구' },
        { kind: 'number', key: 'n', label: '수', min: 1, max: 9 },
      ],
      newItem: () => ({ title: '새 카드', n: 1 }),
    },
  ]
  const items = (view: ReturnType<typeof render>) => view.getAllByTestId('edit-list-item')

  it('더하기 · 항목 안 칸 고치기 · 위로 옮기기 · 지우기', () => {
    const { view, latest } = setup(fields, {
      cards: [
        { title: 'A', n: 1 },
        { title: 'B', n: 2 },
      ],
    })
    fireEvent.click(view.getByTestId('edit-list-add'))
    expect(latest.value).toEqual({
      cards: [
        { title: 'A', n: 1 },
        { title: 'B', n: 2 },
        { title: '새 카드', n: 1 },
      ],
    })

    fireEvent.change(within(items(view)[2]).getByTestId('edit-text-title'), {
      target: { value: 'C' },
    })
    expect(latest.value).toEqual({
      cards: [
        { title: 'A', n: 1 },
        { title: 'B', n: 2 },
        { title: 'C', n: 1 },
      ],
    })

    fireEvent.click(within(items(view)[2]).getByTestId('edit-list-up'))
    expect(latest.value).toEqual({
      cards: [
        { title: 'A', n: 1 },
        { title: 'C', n: 1 },
        { title: 'B', n: 2 },
      ],
    })
    // 옮긴 뒤에도 칸이 제 항목을 보인다(항목 key 도 같이 옮겼으므로)
    expect((within(items(view)[1]).getByTestId('edit-text-title') as HTMLInputElement).value).toBe('C')

    fireEvent.click(within(items(view)[0]).getByTestId('edit-list-remove'))
    expect(latest.value).toEqual({
      cards: [
        { title: 'C', n: 1 },
        { title: 'B', n: 2 },
      ],
    })
    expect(items(view)).toHaveLength(2)
    expect((within(items(view)[0]).getByTestId('edit-text-title') as HTMLInputElement).value).toBe('C')
  })

  it('맨 위 항목의 위로·맨 아래 항목의 아래로는 잠겨 있다', () => {
    const { view } = setup(fields, {
      cards: [
        { title: 'A', n: 1 },
        { title: 'B', n: 2 },
      ],
    })
    expect((within(items(view)[0]).getByTestId('edit-list-up') as HTMLButtonElement).disabled).toBe(true)
    expect((within(items(view)[1]).getByTestId('edit-list-down') as HTMLButtonElement).disabled).toBe(true)
  })

  it('항목 안 숫자도 저장 전 정리에서 범위로 맞춘다', () => {
    const { view, latest } = setup(fields, { cards: [{ title: 'A', n: 1 }] })
    const n = within(items(view)[0]).getByTestId('edit-number-n')
    fireEvent.focus(n)
    fireEvent.change(n, { target: { value: '50' } })
    expect(latest.value).toEqual({ cards: [{ title: 'A', n: 50 }] })
    expect(normalizeDraft(fields, latest.value)).toEqual({
      cards: [{ title: 'A', n: 9 }],
    })
  })

  it('max 가 있으면 남은 칸 수를 보이고, 다 차면 "추가" 가 꺼진다(지우면 다시 켜짐)', () => {
    const capped: Field[] = [
      { kind: 'list', key: 'q', label: '검색어', item: [{ kind: 'text', key: '', label: '검색어' }], newItem: () => '', max: 2 },
    ]
    const { view, latest } = setup(capped, { q: ['가'] })
    const addButton = view.getByTestId('edit-list-add') as HTMLButtonElement
    expect(view.getByTestId('edit-list-room').textContent).toBe('(1칸 남음)')
    act(() => {
      fireEvent.click(addButton)
    })
    expect(latest.value).toEqual({ q: ['가', ''] })
    expect(addButton.disabled).toBe(true)
    expect(view.getByTestId('edit-list-room').textContent).toBe('(2칸 다 참)')
    act(() => {
      fireEvent.click(view.getAllByTestId('edit-list-remove')[1])
    })
    expect(addButton.disabled).toBe(false)
  })

  it('글자 하나짜리 항목(key 가 빈 글자)', () => {
    const strings: Field[] = [
      {
        kind: 'list',
        key: 'q',
        label: '검색어',
        item: [{ kind: 'text', key: '', label: '검색어' }],
        newItem: () => '',
      },
    ]
    const { view, latest } = setup(strings, { q: ['날씨'] })
    act(() => {
      fireEvent.click(view.getByTestId('edit-list-add'))
    })
    const inputs = view.getAllByTestId('edit-text-')
    fireEvent.change(inputs[1], { target: { value: '맛집' } })
    expect(latest.value).toEqual({ q: ['날씨', '맛집'] })
  })
})

describe('EditForm 고르기(select)', () => {
  const fields: Field[] = [
    {
      kind: 'select',
      key: 'kind',
      label: '종류',
      options: [
        { value: 'a', label: '가' },
        { value: 'b', label: '나' },
      ],
    },
  ]

  it('선택지는 radiogroup 안의 radio 이고 고른 것만 aria-checked=true, 누르면 값과 표시가 바뀐다', () => {
    const { view, latest } = setup(fields, { kind: 'a' })
    const group = view.getByRole('radiogroup', { name: '종류' })
    const radios = within(group).getAllByRole('radio')
    expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual(['true', 'false'])
    expect(radios.every((r) => !r.hasAttribute('aria-pressed'))).toBe(true)
    act(() => {
      fireEvent.click(view.getByTestId('edit-select-kind-b'))
    })
    expect(latest.value).toEqual({ kind: 'b' })
    expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual(['false', 'true'])
  })

  it('그림이 있는 선택지는 작은 그림 + 이름 칸(radio)으로 보이고, 그림 없는 선택지는 빈 칸', () => {
    const imageFields: Field[] = [
      {
        kind: 'select',
        key: 'emo',
        label: '이모티콘',
        options: [
          { value: 'a', label: '가', image: '/assets/x.png' },
          { value: 'b', label: '나' },
        ],
      },
    ]
    const { view, latest } = setup(imageFields, { emo: 'a' })
    const radios = within(view.getByRole('radiogroup', { name: '이모티콘' })).getAllByRole('radio')
    expect(radios.map((r) => r.getAttribute('aria-label'))).toEqual(['가', '나'])
    expect(radios[0].querySelector('img')?.getAttribute('src')).toBe('/assets/x.png')
    expect(radios[1].querySelector('img')).toBeNull()
    act(() => {
      fireEvent.click(radios[1])
    })
    expect(latest.value).toEqual({ emo: 'b' })
    expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual(['false', 'true'])
  })
})
