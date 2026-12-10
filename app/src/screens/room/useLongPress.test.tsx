import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SWALLOW_CLICK_MS, swallowNextClick } from '@/screens/room/swallowNextClick'
import { useLongPress } from '@/screens/room/useLongPress'

/** 말풍선 하나 + 길게 누르면 그 위를 덮는 어둠막(누르면 닫힘) — 채팅방의 길게 누름 메뉴와 같은 짜임 */
function Harness({ onLong, onBubbleClick }: { onLong: () => void; onBubbleClick: () => void }) {
  const [open, setOpen] = useState(false)
  const press = useLongPress(() => {
    onLong()
    setOpen(true)
  }, true)
  return (
    <div>
      <div data-testid="bubble" {...press} onClick={onBubbleClick}>
        말풍선
      </div>
      {open && <button type="button" data-testid="dim" onClick={() => setOpen(false)} />}
    </div>
  )
}

const pointer = { pointerId: 7, button: 0, clientX: 100, clientY: 100 }

describe('useLongPress', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('길게 누른 뒤 손을 떼며 다른 요소(어둠막)에 떨어지는 click 은 먹는다 — 메뉴가 바로 닫히지 않음', () => {
    const onLong = vi.fn()
    render(<Harness onLong={onLong} onBubbleClick={vi.fn()} />)
    fireEvent.pointerDown(screen.getByTestId('bubble'), pointer)
    act(() => {
      vi.advanceTimersByTime(400)
    })
    expect(onLong).toHaveBeenCalledTimes(1)
    const dim = screen.getByTestId('dim')
    // 터치: 손을 뗀 소식은 누른 요소로 가고, click 은 손 밑(어둠막)에 떨어진다
    fireEvent.pointerUp(screen.getByTestId('bubble'), pointer)
    fireEvent.click(dim)
    expect(screen.queryByTestId('dim')).not.toBeNull()
    // 그 뒤 일부러 누른 것은 그대로 받는다
    fireEvent.click(dim)
    expect(screen.queryByTestId('dim')).toBeNull()
  })

  it('마우스처럼 손을 뗀 소식이 어둠막으로 가도 같다(창에서 듣는다)', () => {
    render(<Harness onLong={vi.fn()} onBubbleClick={vi.fn()} />)
    fireEvent.pointerDown(screen.getByTestId('bubble'), pointer)
    act(() => {
      vi.advanceTimersByTime(400)
    })
    const dim = screen.getByTestId('dim')
    fireEvent.pointerUp(dim, pointer)
    fireEvent.click(dim)
    expect(screen.queryByTestId('dim')).not.toBeNull()
  })

  it('click 이 오지 않으면 300ms 뒤에는 먹지 않는다', () => {
    render(<Harness onLong={vi.fn()} onBubbleClick={vi.fn()} />)
    fireEvent.pointerDown(screen.getByTestId('bubble'), pointer)
    act(() => {
      vi.advanceTimersByTime(400)
    })
    fireEvent.pointerUp(screen.getByTestId('bubble'), pointer)
    act(() => {
      vi.advanceTimersByTime(SWALLOW_CLICK_MS)
    })
    fireEvent.click(screen.getByTestId('dim'))
    expect(screen.queryByTestId('dim')).toBeNull()
  })

  it('다른 손가락이 떼어진 것으로는 먹기를 걸지 않는다', () => {
    render(<Harness onLong={vi.fn()} onBubbleClick={vi.fn()} />)
    fireEvent.pointerDown(screen.getByTestId('bubble'), pointer)
    act(() => {
      vi.advanceTimersByTime(400)
    })
    fireEvent.pointerUp(screen.getByTestId('dim'), { ...pointer, pointerId: 8 })
    fireEvent.click(screen.getByTestId('dim'))
    expect(screen.queryByTestId('dim')).toBeNull()
  })

  it('짧게 누르면 길게 누름이 아니고 click 도 그대로 간다', () => {
    const onLong = vi.fn()
    const onBubbleClick = vi.fn()
    render(<Harness onLong={onLong} onBubbleClick={onBubbleClick} />)
    const bubble = screen.getByTestId('bubble')
    fireEvent.pointerDown(bubble, pointer)
    act(() => {
      vi.advanceTimersByTime(200)
    })
    fireEvent.pointerUp(bubble, pointer)
    fireEvent.click(bubble)
    act(() => {
      vi.advanceTimersByTime(400)
    })
    expect(onLong).not.toHaveBeenCalled()
    expect(onBubbleClick).toHaveBeenCalledTimes(1)
  })

  it('누른 채 크게 움직이면(스크롤) 취소', () => {
    const onLong = vi.fn()
    render(<Harness onLong={onLong} onBubbleClick={vi.fn()} />)
    const bubble = screen.getByTestId('bubble')
    fireEvent.pointerDown(bubble, pointer)
    fireEvent.pointerMove(bubble, { ...pointer, clientY: 400 })
    act(() => {
      vi.advanceTimersByTime(600)
    })
    expect(onLong).not.toHaveBeenCalled()
  })
})

describe('swallowNextClick', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('다음 click 하나만 먹는다', () => {
    vi.useFakeTimers()
    const onClick = vi.fn()
    const el = document.createElement('button')
    el.addEventListener('click', onClick)
    document.body.append(el)
    swallowNextClick()
    el.click()
    el.click()
    expect(onClick).toHaveBeenCalledTimes(1)
    el.remove()
  })

  it('돌려준 함수로 일찍 거둘 수 있다', () => {
    const onClick = vi.fn()
    const el = document.createElement('button')
    el.addEventListener('click', onClick)
    document.body.append(el)
    const cancel = swallowNextClick()
    cancel()
    el.click()
    expect(onClick).toHaveBeenCalledTimes(1)
    el.remove()
  })
})
