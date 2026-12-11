// 추천 딜 목록 끝 "다음 묶음"(For me 뒤 카드)의 불러오는 모습(검수 2026-12-11, 영상3 f2384~f2467).
// 기본(플래그 없음)은 다 보이고, 플래그 shopNextDeals=blank · skeleton 일 때만 불러오는 모습이다(COMMON 4.4).
//   blank    카드 자리는 그대로 두고 그리지 않는다(f2384~f2387: 바닥글 위가 흰 빈칸)
//   skeleton 카드는 보이고 사진 자리만 회색, 톡딜위크 원 표 없음(f2388~f2426). For me 앞 카드는 그대로
import { cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RecommendedDeals } from '@/screens/shop/home/RecommendedDeals'

const flags = vi.hoisted(() => ({ values: {} as Record<string, string | number | boolean> }))
vi.mock('@/app/flags', () => ({
  getFlag: (name: string, fallback: string | number | boolean) => flags.values[name] ?? fallback,
}))

// 카드가 화면에 들어왔는지 보는 IntersectionObserver 는 jsdom 에 없다 → 아무것도 하지 않는 것으로(이 검사는 첫 그림만 본다)
class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}

const NEXT_IDS = ['ribs', 'chiikawa', 'haagen-dazs', 'bbq']
const placeholders = (root: ParentNode, id: string) =>
  root.querySelectorAll(`[data-testid=shop-deal-${id}] [data-testid=shop-image-placeholder]`).length

describe('RecommendedDeals 다음 묶음(shopNextDeals)', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', NoopObserver)
    flags.values = {}
  })
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('기본값은 다 보인다: 사진·원 표 자리가 있고 숨기지 않는다', () => {
    const { container } = render(<RecommendedDeals skeleton={false} />)
    const next = container.querySelector('[data-testid=shop-next-deals]')
    expect(next?.getAttribute('data-state')).toBe('ready')
    expect(next?.className).not.toContain('invisible')
    // 쪽갈비: 사진(기본은 빈 자리) + 톡딜위크 원 표(기본은 빈 자리)
    expect(placeholders(container, 'ribs')).toBe(2)
  })

  it('blank 면 For me 뒤 카드가 자리만 차지하고 그려지지 않는다', () => {
    flags.values.shopNextDeals = 'blank'
    const { container } = render(<RecommendedDeals skeleton={false} />)
    const next = container.querySelector('[data-testid=shop-next-deals]')
    expect(next?.className).toContain('invisible')
    for (const id of NEXT_IDS) expect(next?.querySelector(`[data-testid=shop-deal-${id}]`)).not.toBeNull()
    // For me 앞 카드는 그대로 보인다
    expect(container.querySelector('[data-testid=shop-deal-cheesecake] img')).not.toBeNull()
  })

  it('skeleton 이면 For me 뒤 카드만 사진 자리가 회색이고 원 표가 없다', () => {
    flags.values.shopNextDeals = 'skeleton'
    const { container } = render(<RecommendedDeals skeleton={false} />)
    const next = container.querySelector('[data-testid=shop-next-deals]')
    expect(next?.className).not.toContain('invisible')
    expect(placeholders(container, 'ribs')).toBe(1)
    expect(container.querySelector('[data-testid=shop-deal-cheesecake] img')).not.toBeNull()
  })
})
