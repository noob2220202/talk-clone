import type { ReactNode } from 'react'
import { CHIP_ROW_H } from '@/components/chrome/metrics'
import { u } from '@/lib/u'

/*
 * 상단바 아래의 칩 줄. 다섯 탭 모두에 있다: 친구(친구·소식)·채팅(전체·안읽음·+)·지금(오픈채팅·숏폼)·쇼핑(홈 … 나에게 선물)·더보기(홈·지갑·게임).
 *
 * 잰 값(friends.jpg·chats.jpg. 지금·더보기 탭 스크린샷의 칩도 같은 값이었다):
 *   - 칩: y 161..231(높이 71), 양끝 완전히 둥근 알약(반지름 35.5), 테두리 없음.
 *   - 첫 칩 왼쪽 x 30. 칩 사이 11.
 *   - 선택: 바탕 #191919, 글자 #ffffff 굵게(700). 비선택: 바탕 #f2f2f2, 글자 #595959 중간(500). 둘 다 27.5u.
 *   - 칩 폭: 2글자 110(친구·소식·전체), 1글자 86(more-top-page1.jpg "홈") → 글자당 24 + 좌우 여백 31. 우리 글꼴의 한글은 글자당 25.5 라서
 *     자간 −0.045em 로 맞춘다(글자 모양은 그대로, 글자 사이만 1.2u 좁힘).
 *   - 칩 안 배지: 글자 뒤 9(chats.jpg "안읽음": "음" 잉크 끝 254 → 배지 왼쪽 263), 높이 29.
 *     채팅 탭 "안읽음" 에서 잰 값이라 기본으로 둔다. 지금 탭 "오픈채팅" 도 기본값을 쓰고, 쇼핑 "톡딜위크" 의 "쿠폰" 표는 badgeGap 9 를 직접 준다.
 * 친구·채팅·더보기·지금 탭의 칩은 화면 폭 안에 다 들어간다. 쇼핑 탭은 칩이 화면 밖까지 이어져 줄이 가로로 스크롤된다(scrollable).
 *
 * 되살린 탭(2026-12-10)이 쓰는 것: icon(칩 글자 앞 그림, 지금 탭 now.jpg 의 하트: 칩 왼쪽 31 뒤 잉크 278..310, 글자 320 → 사이 9),
 * rowHeight(쇼핑: 칩 71 + 아래 16 = 87, docs/spec/shop.md 1절), testId(줄), scrollable(쇼핑).
 */
export type ChipItem = {
  key: string
  label: string
  /** 글자 뒤에 붙는 것(숫자 배지 등) */
  badge?: ReactNode
  /** 글자와 badge 사이(u). 기본 9(chats.jpg "안읽음" 뒤) */
  badgeGap?: number
  /** 글자 앞에 붙는 그림(지금 탭 "취향저격 숏폼" 의 하트) */
  icon?: ReactNode
  /** icon 과 글자 사이(u). 기본 9(now.jpg) */
  iconGap?: number
  testId?: string
}

type ChipTabsProps = {
  items: ChipItem[]
  value: string
  onChange?: (key: string) => void
  /** 칩들 뒤에 같은 간격으로 붙는 것(채팅 탭의 "+" 둥근 칩) */
  trailing?: ReactNode
  /** 줄 높이(u). 기본 CHIP_ROW_H(90 = 칩 71 + 아래 20) */
  rowHeight?: number
  /** 줄 전체의 검수용 이름 */
  testId?: string
  /** 칩이 화면 밖까지 이어질 때 가로로 밀어 보게 한다(쇼핑). 기본 false */
  scrollable?: boolean
}

export function ChipTabs({ items, value, onChange, trailing, rowHeight = CHIP_ROW_H, testId, scrollable = false }: ChipTabsProps) {
  return (
    <div
      data-testid={testId}
      className={`flex items-start gap-11 px-30 ${scrollable ? 'overflow-x-auto overscroll-x-contain' : ''}`}
      style={{ height: u(rowHeight) }}
    >
      {items.map((item) => {
        const selected = item.key === value
        return (
          <button
            key={item.key}
            type="button"
            data-testid={item.testId}
            aria-pressed={selected}
            onClick={() => onChange?.(item.key)}
            className={`flex h-71 shrink-0 items-center r-35.5 px-31 fs-27.5 leading-40 tracking-[-0.045em] whitespace-nowrap ${
              selected ? 'bg-ink font-bold text-white' : 'bg-chip font-medium text-ink-sub'
            }`}
          >
            {item.icon && (
              <span className="flex shrink-0" style={{ marginRight: u(item.iconGap ?? 9) }}>
                {item.icon}
              </span>
            )}
            {item.label}
            {item.badge && (
              <span className="flex shrink-0 tracking-normal" style={{ marginLeft: u(item.badgeGap ?? 9) }}>
                {item.badge}
              </span>
            )}
          </button>
        )
      })}
      {trailing && <div className="flex shrink-0">{trailing}</div>}
      {/* 가로로 미는 줄의 끝 여백(왼쪽 30 과 같게: 칩 사이 11 + 19). 끝 칩 뒤 모습은 영상에 없어 왼쪽과 같게 둔다 */}
      {scrollable && <div aria-hidden="true" className="h-1 w-19 shrink-0" />}
    </div>
  )
}

/** 칩 줄 끝에 붙는 둥근 아이콘 칩(71x71, 바탕 #f2f2f2). 채팅 탭의 "+" (chats.jpg x 351..422) */
export function ChipIconButton({ label, children, onClick, testId }: { label: string; children: ReactNode; onClick?: () => void; testId?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      data-testid={testId}
      onClick={onClick}
      className="relative flex size-71 shrink-0 items-center justify-center rounded-full bg-chip text-ink-icon"
    >
      {children}
    </button>
  )
}
