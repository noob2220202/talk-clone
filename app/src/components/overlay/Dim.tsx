import type { Ref } from 'react'

type DimProps = {
  /** 검정의 불투명도. 종류별 잰 값은 motion.ts 의 DIM_ALPHA */
  alpha: number
  /** 어둠막을 눌렀을 때. 없으면 눌러도 아무 일 없다 */
  onClick?: () => void
  ref?: Ref<HTMLDivElement>
  testId?: string
}

/**
 * 화면 전체(상태바·제스처 바 자리 포함)를 덮는 검은 막.
 * 기준 화면에서 어두워진 색이 "원래 색 × (1 − alpha)" 로 정확히 맞는다(검정 막, 색이 섞이지 않음).
 * 나타나고 사라지는 움직임은 이 막을 쓰는 시트·대화상자가 opacity 로 정한다(처음에는 opacity 0).
 * 움직임을 거는 쪽은 data-part="dim" 으로 이 요소를 찾는다.
 */
export function Dim({ alpha, onClick, ref, testId }: DimProps) {
  return (
    <div
      ref={ref}
      data-testid={testId}
      data-part="dim"
      aria-hidden
      onClick={onClick}
      className="absolute inset-0 opacity-0"
      style={{ backgroundColor: `rgba(0, 0, 0, ${alpha})` }}
    />
  )
}
