// 더보기의 빈 자리(검수 2026-12-11).
//   - 흰 글자·흰 그림이 위에 얹히는 빈 자리는 #767676(총괄 결정, docs/STATUS.md), 나머지는 #e9e9e9. 그림을 넣으면 그림이 보인다.
//   - 지갑 카드 머리의 서비스 그림(인증서 방패·정부 상징·예약하기 말풍선·채널 "Ch"·전자문서 봉투)은 영상을 따라 그린 그림을 쓰지 않고 같은 크기의 빈 자리다(COMMON 1.3).
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ImageSlot, SLOT_COLOR, SLOT_COLOR_UNDER_WHITE } from '@/screens/more/ImageSlot'
import { WalletCardIcon } from '@/screens/more/walletIcons'

afterEach(cleanup)

const rgb = (hex: string) => {
  const n = Number.parseInt(hex.slice(1), 16)
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`
}

describe('ImageSlot', () => {
  it('그림이 없으면 빈 자리: 기본 #e9e9e9, 흰 글자가 얹히면 #767676', () => {
    expect(SLOT_COLOR).toBe('#e9e9e9')
    expect(SLOT_COLOR_UNDER_WHITE).toBe('#767676')
    const plain = render(<ImageSlot className="size-10" testId="slot" />)
    expect(plain.getByTestId('slot').style.backgroundColor).toBe(rgb(SLOT_COLOR))
    cleanup()
    const dark = render(<ImageSlot className="size-10" testId="slot" underWhite />)
    expect(dark.getByTestId('slot').style.backgroundColor).toBe(rgb(SLOT_COLOR_UNDER_WHITE))
  })

  it('그림이 있으면 흰 글자 자리여도 그림을 그린다', () => {
    const { getByTestId } = render(<ImageSlot src="/assets/more/ad-never-change.png" className="size-10" testId="slot" underWhite />)
    expect(getByTestId('slot').tagName).toBe('IMG')
  })
})

describe('지갑 카드 머리 그림', () => {
  it.each(['cert', 'gov', 'bubble', 'channel', 'envelope'] as const)('%s 는 따라 그린 그림 없이 빈 자리', (kind) => {
    const { container } = render(<WalletCardIcon kind={kind} />)
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('svg')).toBeNull()
    const slot = container.querySelector('span')
    expect(slot?.style.backgroundColor).toBe(rgb(SLOT_COLOR))
  })
})
