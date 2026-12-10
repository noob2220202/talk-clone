// OverlayOutlet: 주소로 연 시트를 닫은 뒤 같은 주소를 다시 열면 시트가 다시 나와야 한다(docs/requests/chats.md 6, docs/spec/ui.md 4절).
// 고치기 전에는 화면 안에서 닫으면(안쪽이 먼저 비고 주소가 바뀜) motion 15.0.2 의 알림 순서 때문에 빠지는 자식이 남아, 다시 열 때 닫힌 시트가 되살아났다.
// 같은 주소가 두 칸 쌓인 경우(빠른 두 번 누름, docs/audit/before-edit.json chats)도 지킨다: ← 로 닫고 한 칸 돌아가도 주소가 그대로면 시트가 다시 나와야 하고,
// 열려 있는 동안 같은 주소의 항목만 바뀌면(시스템 뒤로 가기·대화상자의 같은 주소 항목) 시트를 새로 만들지 않는다.
import { act, createElement as h, useEffect, useState } from 'react'
import { fireEvent, render } from '@testing-library/react'
import { AnimatePresence } from 'motion/react'
import { createMemoryRouter, RouterProvider, useNavigate } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { OverlayOutlet } from '@/components/overlay/OverlayOutlet'
import { useReportOutletClosed } from '@/components/overlay/outletVisit'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

/** 시트 화면이 새로 만들어진 횟수(새로 열림 = 새 방문) */
let mounts = 0
afterEach(() => {
  mounts = 0
})

/**
 * 위 시트와 같은 꼴: 안쪽 AnimatePresence propagate. 화면 안에서 닫으면 다 빠진 뒤 "닫혔음"을 알리고 주소를 되돌린다
 * (TopSheet 가 open=false 로 닫혔을 때 reportClosed → onExited(navigate(-1)) 하는 것과 같다)
 */
function Sheet() {
  const navigate = useNavigate()
  const reportClosed = useReportOutletClosed()
  const [open, setOpen] = useState(true)
  useEffect(() => {
    mounts += 1
  }, [])
  return h(
    AnimatePresence,
    {
      propagate: true,
      onExitComplete: open
        ? undefined
        : () => {
            reportClosed()
            void navigate(-1)
          },
    },
    open ? h('button', { key: 'sheet', 'data-testid': 'sheet', onClick: () => setOpen(false) }) : null,
  )
}

function setup(initialEntries = ['/', '/sheet']) {
  const router = createMemoryRouter([{ path: '/', element: h(OverlayOutlet), children: [{ path: 'sheet', element: h(Sheet) }] }], {
    initialEntries,
    initialIndex: initialEntries.length - 1,
  })
  const view = render(h(RouterProvider, { router }))
  return { router, view }
}

const settle = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 50)))

describe('OverlayOutlet', () => {
  it('화면 안에서 닫은 뒤(닫힘 → 주소 되돌림) 다시 열면 시트가 나온다', async () => {
    const { router, view } = setup()
    expect(view.queryByTestId('sheet')).not.toBeNull()
    await act(async () => fireEvent.click(view.getByTestId('sheet')))
    await settle()
    expect(router.state.location.pathname).toBe('/')
    expect(view.queryByTestId('sheet')).toBeNull()
    await act(() => router.navigate('/sheet'))
    await settle()
    expect(view.queryByTestId('sheet')).not.toBeNull()
    view.unmount()
  })

  it('뒤로 가기로 닫은 뒤 다시 열어도 나온다', async () => {
    const { router, view } = setup()
    await act(() => router.navigate(-1))
    await settle()
    expect(router.state.location.pathname).toBe('/')
    expect(view.queryByTestId('sheet')).toBeNull()
    await act(() => router.navigate('/sheet'))
    await settle()
    expect(view.queryByTestId('sheet')).not.toBeNull()
    view.unmount()
  })

  it('같은 주소가 두 칸일 때 ← 로 닫고 한 칸 돌아가면(주소 그대로) 시트가 다시 나오고, 한 번 더 닫으면 빠진다', async () => {
    const { router, view } = setup(['/', '/sheet', '/sheet'])
    expect(mounts).toBe(1)
    await act(async () => fireEvent.click(view.getByTestId('sheet')))
    await settle()
    // 한 칸 돌아갔지만 주소는 /sheet — 주소대로 시트가 다시(새로) 열려야 한다. 예전에는 닫힌 시트를 붙잡은 채 멈췄다
    expect(router.state.location.pathname).toBe('/sheet')
    expect(view.queryByTestId('sheet')).not.toBeNull()
    expect(mounts).toBe(2)
    await act(async () => fireEvent.click(view.getByTestId('sheet')))
    await settle()
    expect(router.state.location.pathname).toBe('/')
    expect(view.queryByTestId('sheet')).toBeNull()
    view.unmount()
  })

  it('열려 있는 동안 같은 주소의 항목만 바뀌면(시스템 뒤로 가기로 앞 칸 · 대화상자가 쌓은 같은 주소 항목) 시트를 새로 만들지 않는다', async () => {
    const { router, view } = setup(['/', '/sheet', '/sheet'])
    await act(() => router.navigate(-1))
    await settle()
    expect(router.state.location.pathname).toBe('/sheet')
    expect(view.queryByTestId('sheet')).not.toBeNull()
    // BackDismiss(useBackDismiss)가 쌓는 것과 같은 꼴: 같은 주소 + state.__overlays
    await act(() => router.navigate('/sheet', { state: { __overlays: ['dialog'] } }))
    await settle()
    await act(() => router.navigate(-1))
    await settle()
    expect(view.queryByTestId('sheet')).not.toBeNull()
    expect(mounts).toBe(1)
    view.unmount()
  })

  it('닫힌 뒤 같은 주소로 다시 쌓으면(push) 새로 열린다', async () => {
    const { router, view } = setup(['/', '/sheet', '/sheet'])
    await act(async () => fireEvent.click(view.getByTestId('sheet')))
    await settle()
    await act(async () => fireEvent.click(view.getByTestId('sheet')))
    await settle()
    expect(router.state.location.pathname).toBe('/')
    await act(() => router.navigate('/sheet'))
    await settle()
    await act(() => router.navigate('/sheet'))
    await settle()
    // 열려 있는 동안 한 번 더 쌓음: 그대로(새로 만들지 않음)
    expect(view.getAllByTestId('sheet')).toHaveLength(1)
    expect(mounts).toBe(3)
    view.unmount()
  })
})
