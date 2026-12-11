// For me 카드의 두 모습(검수 2026-12-11).
// 기본(준비됨): 그림이 비어도 사진 자리만 회색이고 꼬리표·제목·구매하기를 그린다(영상3 f2370 모습에서 사진만 빈 자리, COMMON 1.3).
// 불러오는 중(회색 카드 + 꼬리표만, f2366·f2368): shopPhase=skeleton 일 때만(COMMON 4.4). 전에는 그림이 비면 늘 이 모습이었다.
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SHOP_FORME } from '@/screens/shop/home/defaults'
import { ForMe } from '@/screens/shop/home/ForMe'

const card = (root: HTMLElement, n: number) => root.querySelector(`[data-testid=shop-forme-card-${n}]`)

describe('ForMe', () => {
  it('기본값은 그림이 비어 있어도 꼬리표·제목·구매하기를 그린다(사진 자리는 회색)', () => {
    expect(SHOP_FORME.image1).toBe('')
    expect(SHOP_FORME.image2).toBe('')
    const { container } = render(<ForMe forMe={SHOP_FORME} skeleton={false} />)
    for (const [n, title] of [
      [1, SHOP_FORME.title1],
      [2, SHOP_FORME.title2],
    ] as const) {
      const el = card(container, n)
      expect(el?.querySelector('[data-testid=shop-image-placeholder]')).not.toBeNull()
      expect(el?.textContent).toContain(SHOP_FORME.label)
      expect(el?.textContent).toContain(title)
      expect(el?.textContent).toContain('구매하기')
    }
  })

  it('skeleton 이면 불러오는 중 모습: 꼬리표만, 제목·구매하기 없음', () => {
    const { container } = render(<ForMe forMe={{ ...SHOP_FORME, image1: '/assets/shop/deal-outback.png' }} skeleton />)
    expect(card(container, 1)?.textContent).toBe(SHOP_FORME.label)
    expect(card(container, 2)?.textContent).toBe(SHOP_FORME.label)
  })

  it('흰 제목이 얹히는 빈 자리는 #767676(총괄 결정), 불러오는 중의 회색 카드는 영상 색 #f4f4f4', () => {
    const ready = render(<ForMe forMe={SHOP_FORME} skeleton={false} />)
    const slot = card(ready.container, 1)?.querySelector('[data-testid=shop-image-placeholder]')
    expect(slot?.className).toContain('bg-[#767676]')
    expect(slot?.className).not.toContain('bg-[#f4f4f4]')
    ready.unmount()
    const loading = render(<ForMe forMe={SHOP_FORME} skeleton />)
    const grey = card(loading.container, 1)?.querySelector('[data-testid=shop-image-placeholder]')
    expect(grey?.className).toContain('bg-[#f4f4f4]')
    expect(grey?.className).not.toContain('bg-[#767676]')
  })

  it('제목을 비우면 제목만 없어지고 구매하기는 남는다', () => {
    const { container } = render(<ForMe forMe={{ ...SHOP_FORME, title1: '' }} skeleton={false} />)
    expect(card(container, 1)?.textContent).toBe(`${SHOP_FORME.label}구매하기`)
  })
})
