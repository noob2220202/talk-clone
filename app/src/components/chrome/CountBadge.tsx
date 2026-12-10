import type { CSSProperties } from 'react'
import { LIST_BADGE_MAX } from '@/components/ui/Badge'

/**
 * 탭·칩용 빨간 숫자 배지(높이 29). 목록 줄의 배지(높이 35)는 ui 의 Badge 다(docs/api/ui.md).
 *
 * 잰 값(friends.jpg / chats.jpg):
 *   높이 29(하단 탭 y 1489..1518) · 칩 안 28.5(y 182.5..210.5) → 29 로 통일, 양끝 완전히 둥근 알약
 *   "124" 폭 46.5~47.5, "25" 폭 37.6 → 숫자 폭 + 좌우 7.5 로 두었다가, 스크린샷 3(#01·#22·#27)과 friends.jpg 의 하단 배지 가운데 줄(y 1503)을
 *   화소 덮임으로 다시 재니 "126"·"124" 228.0..275.1(47.1), "24"·"25" 368.0..406.0(38) 로 우리(좌우 7.5)보다 1 넓었다 → 좌우 8(2026-12-11)
 *   숫자 잉크 높이 13.5(하단 채팅 배지 y 1496..1509.5, docs/spec/chrome.md 2절) → 글자 크기 19u:
 *     앱 글꼴 Roboto 의 숫자 높이는 0.711em(대문자 높이 1456/2048) 이라 19 × 0.711 = 13.5. 굵게. 색 #ffffff, 바탕 --color-badge
 * 큰 숫자: max(기본 999 = ui 의 LIST_BADGE_MAX)를 넘으면 "999+". 카카오 고객센터 "배지 카운트가 300개까지만 표시돼요."
 *   (https://cs.kakao.com/helps_html/1073209649): 앱 아이콘·채팅 목록 배지는 999+ 까지, 채팅방 하나는 300+ 까지.
 *   하단 채팅 탭 배지·"안읽음" 칩은 채팅 목록의 합계라 999+ 로 본다(탭 배지를 콕 집어 말하지는 않는다 — docs/spec/chrome.md 1절·10절).
 */
type CountBadgeProps = {
  count: number
  /** 이 수를 넘으면 "<max>+" 로 줄인다. 기본 999(LIST_BADGE_MAX — 채팅 목록 전체의 상한) */
  max?: number
  className?: string
  style?: CSSProperties
}

export function CountBadge({ count, max = LIST_BADGE_MAX, className = '', style }: CountBadgeProps) {
  return (
    <span
      style={style}
      className={`inline-flex h-29 min-w-29 shrink-0 items-center justify-center r-14.5 bg-badge px-8 fs-19 leading-none font-bold text-white proportional-nums ${className}`}
    >
      {count > max ? `${max}+` : count}
    </span>
  )
}
