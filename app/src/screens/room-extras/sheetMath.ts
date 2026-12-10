/*
 * 첨부 시트의 높이 단계 계산(순수 함수, sheetMath.test.ts).
 *
 * 높이 단계(screenshots3 #11·#13·#14, video2 S1~S5 — docs/spec/room-extras.md 1절):
 *   - 반: 시트 윗변 y 807 = 화면 아래에서 793 위. 이 높이에서 내용이 따로 스크롤된다(#13 543, #14 끝 1096).
 *   - 전체: 시트 윗변 = 상태바 아래 + 4(video2 @17.4·@18.1: 윗변 밝기 반값 52.3, 손잡이 가운데 71.1~71.2 − 19 = 52.1~52.2).
 *   - 닫힘: 시트 전체가 화면 아래로.
 * 시트 상자는 상태바 바로 아래(정수 자리)에서 화면 아래까지이고 translateY 로 움직인다: 전체 = 4u, 반 = sheetH − 반높이, 닫힘 = sheetH(모두 px).
 *   상자 윗변을 52.5 처럼 소수 자리에 두면 윗변·손잡이 한 줄이 반쯤 섞여 그려진다(반 높이 807 에서 캡처 807 = #bfc3c6, #11 은 흰색).
 *   그래서 상자 윗변·멈춤 자리를 모두 정수로 둔다(전체 52, 반 807).
 * 어둠막(#11 반 높이에서 0.5, #12 윗변 1083 에서 0.33): 반 높이보다 내려가면 보이는 높이에 비례해 옅어지고,
 * 반보다 위로는 그대로 0.5 다(video2 @17.4 전체 높이에서도 0.5).
 */

export type SheetStop = 'full' | 'half' | 'closed'
export type SheetStops = Record<SheetStop, number>

/** 반 높이에서 보이는 시트 높이(u): 1600 − 807 */
export const HALF_VISIBLE_U = 793

/** 전체 높이일 때 상태바 아래 틈(u): video2 @17.4·@18.1 윗변 52.1~52.3 − 상태바 48 */
export const FULL_GAP_U = 4

/** 손을 뗄 때 이 빠르기(px/ms, 1u 기준으로 바꿔 씀)보다 빠르면 가던 쪽 다음 단계로 간다. 값은 미확인(video2 의 놓음 2번으로 하한만 확인) */
export const FLING_U_PER_MS = 0.6

/** 단계별 translateY(px). sheetH = 시트 상자 높이, halfVisible = 반 높이에서 보이는 높이, fullGap = 전체 높이일 때 위 틈 */
export function sheetStops(sheetH: number, halfVisible: number, fullGap = 0): SheetStops {
  return { full: fullGap, half: Math.max(fullGap, sheetH - halfVisible), closed: sheetH }
}

/**
 * 시트의 높이(px, 소수 그대로). offsetHeight 는 정수로 반올림해서 반 높이 자리가 0.5u 어긋날 수 있다.
 * transform(translateY)은 높이를 바꾸지 않으므로 getBoundingClientRect 로 잰다.
 */
export function sheetHeightOf(el: HTMLElement | null): number {
  return el ? el.getBoundingClientRect().height : 0
}

/** 끄는 동안 시트가 갈 수 있는 범위: 전체보다 위로는 못 가고, 닫힘보다 아래로도 못 간다 */
export function clampOffset(y: number, stops: SheetStops): number {
  return Math.min(stops.closed, Math.max(stops.full, y))
}

/**
 * 손을 뗐을 때 갈 단계. velocity = px/ms(아래로 +), fling = 같은 단위의 문턱.
 * - 빠르게 놓으면 가던 쪽으로 지금 자리 바로 다음 단계(video2 @18.4: 전체에서 아래로 끌어 반(807)에 멈춤. 손을 뗀 자리는 영상에 안 보인다).
 * - 천천히 놓으면 가장 가까운 단계.
 */
export function settleStop(y: number, velocity: number, stops: SheetStops, fling: number): SheetStop {
  const order: SheetStop[] = ['full', 'half', 'closed']
  if (Math.abs(velocity) >= fling) {
    if (velocity > 0) return order.find((s) => stops[s] > y + 0.5) ?? 'closed'
    return [...order].reverse().find((s) => stops[s] < y - 0.5) ?? 'full'
  }
  return order.reduce((a, b) => (Math.abs(stops[b] - y) < Math.abs(stops[a] - y) ? b : a))
}

/** 어둠막 세기 비율(0..1): 반보다 내려간 만큼 보이는 높이에 비례 */
export function dimRatio(y: number, stops: SheetStops, halfVisible: number): number {
  if (halfVisible <= 0) return 0
  const visible = stops.closed - y
  return Math.min(1, Math.max(0, visible / halfVisible))
}
