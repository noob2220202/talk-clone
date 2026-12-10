import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CountBadge } from '@/components/chrome/CountBadge'

describe('CountBadge', () => {
  it('999 까지는 그대로, 넘으면 "999+"(카카오 고객센터: 채팅 목록 배지는 999+)', () => {
    expect(render(<CountBadge count={124} />).container.textContent).toBe('124')
    expect(render(<CountBadge count={999} />).container.textContent).toBe('999')
    expect(render(<CountBadge count={1000} />).container.textContent).toBe('999+')
    expect(render(<CountBadge count={99_999} />).container.textContent).toBe('999+')
  })
  it('max 로 위 끝을 바꿀 수 있다', () => {
    expect(render(<CountBadge count={301} max={300} />).container.textContent).toBe('300+')
    expect(render(<CountBadge count={300} max={300} />).container.textContent).toBe('300')
  })
})
