import type { ReactNode } from 'react'

/**
 * 칩 글자 뒤에 붙는 노란 알약 표(쇼핑 "톡딜위크" 칩의 "쿠폰").
 * 영상(video1 t131·t134·t137) 잰 값(docs/spec/shop.md 1.0절, `crops/shop/chip-coupon-badge-x6.png`):
 *   x 554.3..605.8 × y 183.5..212.9(51.5 x 29.4), 완전히 둥근 알약, 바탕 #fde401.
 *   글자 fs 17 / 600~700 / 줄 가운데 197.7(표 가운데 198.2 와 같다고 본다), 시작 x 566(왼쪽 안쪽 11.7), 색 #281707 근처.
 * 글자 뒤 간격은 칩 쪽(ChipItem.badgeGap = 9)에서 준다.
 */
export function ChipTag({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-29.5 shrink-0 items-center rounded-full bg-[#fde401] px-11.75 fs-17 leading-none font-bold tracking-normal whitespace-nowrap text-[#281707]">
      {children}
    </span>
  )
}
