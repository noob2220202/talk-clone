// navigation.ts: useGoBack · useNavigateOnce 가 history 를 바르게 쌓는지(docs/api/app.md).
// 점검(docs/audit/before-edit.json byPkg.chats·friends)의 "빠른 두 번 누름": 처음 여는 화면을 불러오는 동안(lazy) 같은 단추를 두 번 누르면
// 같은 주소가 두 칸 쌓였다. 여기서는 불러오기를 일부러 붙잡아 둔 채 두 번 불러 한 칸만 쌓이는지 본다.
import { act, createElement as h, useEffect } from 'react'
import { render } from '@testing-library/react'
import { createBrowserRouter, type NavigateOptions, RouterProvider, type To } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useGoBack, useNavigateOnce } from '@/app/navigation'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

/** 화면이 넘겨준 함수(테스트가 "누름" 대신 부른다) */
let go: (to: To, options?: NavigateOptions) => void = () => {}
let back: () => void = () => {}
/** /b 화면 파일 불러오기를 테스트가 끝낼 때까지 붙잡는다 */
let releaseB: () => void = () => {}

function Probe() {
  const navigateOnce = useNavigateOnce()
  const goBack = useGoBack('/home')
  useEffect(() => {
    go = navigateOnce
    back = goBack
  }, [navigateOnce, goBack])
  return h('p', null, 'probe')
}

/** open: /b 파일을 붙잡지 않고 바로 불러오게 한다 */
function makeRouter(open = false) {
  const gate = new Promise<void>((resolve) => {
    releaseB = resolve
  })
  if (open) releaseB()
  return createBrowserRouter([
    { path: '/', Component: Probe },
    { path: '/home', Component: Probe },
    { path: '/chat/:id', Component: Probe },
    {
      path: '/b',
      lazy: async () => {
        await gate
        return { Component: Probe }
      },
    },
  ])
}

const idx = () => (window.history.state as { idx?: number } | null)?.idx
const flush = () => act(async () => new Promise<void>((r) => setTimeout(r, 0)))

beforeEach(() => {
  window.history.replaceState(null, '', '/')
})
afterEach(() => {
  releaseB()
})

describe('useNavigateOnce', () => {
  it('화면 파일을 불러오는 동안(주소가 아직 안 바뀜) 같은 곳으로 두 번 가도 한 칸만 쌓는다', async () => {
    render(h(RouterProvider, { router: makeRouter() }))
    await flush()
    expect(idx()).toBe(0)
    act(() => {
      go('/b')
      go('/b')
    })
    await flush()
    // 아직 불러오는 중: 주소는 그대로
    expect(window.location.pathname).toBe('/')
    act(() => go('/b'))
    releaseB()
    await flush()
    await flush()
    expect(window.location.pathname).toBe('/b')
    expect(idx()).toBe(1)
  })

  it('주소가 이미 그곳이면 쌓지 않는다(다시 그리기 전의 두 번째 누름)', async () => {
    render(h(RouterProvider, { router: makeRouter(true) }))
    await flush()
    act(() => go('/home'))
    await flush()
    expect(idx()).toBe(1)
    act(() => go('/home'))
    act(() => go({ pathname: '/home' }))
    await flush()
    expect(idx()).toBe(1)
    // 같은 경로의 ?값만 바꾸는 것도 같다
    act(() => {
      go({ search: '?filter=unread' })
      go({ search: '?filter=unread' })
    })
    await flush()
    expect(window.location.search).toBe('?filter=unread')
    expect(idx()).toBe(2)
    // 다른 곳은 막지 않는다
    act(() => go({ search: '' }))
    await flush()
    expect(window.location.search).toBe('')
    expect(idx()).toBe(3)
  })

  it('한글 주소도 같은 곳이면 쌓지 않는다(브라우저 주소는 %꼴, 넘긴 주소는 글자 그대로)', async () => {
    render(h(RouterProvider, { router: makeRouter(true) }))
    await flush()
    act(() => go('/chat/가나 다'))
    await flush()
    expect(window.location.pathname).toBe('/chat/%EA%B0%80%EB%82%98%20%EB%8B%A4')
    expect(idx()).toBe(1)
    act(() => go('/chat/가나 다'))
    act(() => go('/chat/%EA%B0%80%EB%82%98%20%EB%8B%A4'))
    act(() => go('/chat/%ea%b0%80%eb%82%98%20%eb%8b%a4'))
    await flush()
    expect(idx()).toBe(1)
    // ?값의 한글도 같다
    act(() => go({ search: '?q=라마' }))
    await flush()
    expect(idx()).toBe(2)
    act(() => go({ search: '?q=라마' }))
    act(() => go({ search: '?q=%EB%9D%BC%EB%A7%88' }))
    await flush()
    expect(idx()).toBe(2)
    // 다른 한글 주소는 막지 않는다
    act(() => go('/chat/가나'))
    await flush()
    expect(idx()).toBe(3)
  })
})

describe('useGoBack', () => {
  it('앞 항목이 없으면(idx 0) fallback 으로 바꿔 연다(replace)', async () => {
    render(h(RouterProvider, { router: makeRouter(true) }))
    await flush()
    expect(idx()).toBe(0)
    act(() => back())
    await flush()
    expect(window.location.pathname).toBe('/home')
    expect(idx()).toBe(0)
  })

  it('앞 항목이 있으면 한 칸 뒤로, 곧바로 또 불러도 한 칸만', async () => {
    render(h(RouterProvider, { router: makeRouter(true) }))
    await flush()
    act(() => go('/home'))
    await flush()
    act(() => go('/b'))
    await flush()
    await flush()
    expect(idx()).toBe(2)
    // BACK_GUARD_MS 를 넘기려고 기다린 뒤 시작한다(앞 시험의 뒤로와 섞이지 않게)
    await act(async () => new Promise<void>((r) => setTimeout(r, 450)))
    act(() => {
      back()
      back()
    })
    // jsdom 의 history.back 은 다음 작업에서 popstate 를 낸다
    await act(async () => new Promise<void>((r) => setTimeout(r, 50)))
    expect(window.location.pathname).toBe('/home')
    expect(idx()).toBe(1)
  })
})
