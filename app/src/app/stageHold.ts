import { createContext, useContext, useLayoutEffect } from 'react'

/*
 * 화면 전환(RouteStage.tsx)이 새 화면을 보이는 때를 잠깐 미루게 하는 통로.
 *
 * 들어오는 화면이 첫 그림을 다 그리기 전(예: 탭 화면이 떠날 때의 스크롤 위치를 아직 되살리지 못함)에 보이면
 * 빈 목록이나 맨 위 목록이 잠깐 드러난다. 그런 화면은 준비될 때까지 붙잡아 둘 수 있다.
 * 붙잡혀도 빠지는 화면의 움직임은 곧바로 시작한다(손을 뗀 뒤 기다림이 보이지 않게 — RouteStage 머리 주석).
 * 새 화면을 숨겨 두는 움직임(아래로 밀기 — routeTransitions.ts 의 hidesEntering)만 끝난 자리에서 놓을 때까지 기다렸다가 새 화면을 보인다.
 * 밑 화면이 처음부터 보이는 움직임(방 나가기·서랍 닫기·송금에서 뒤로 등)은 기다리지 않는다. 붙잡는 시간은 길어야 RouteStage 의 MAX_HOLD_MS.
 * 전환 중이 아니면 붙잡아도 아무 일이 없다.
 */

/** 붙잡기를 시작하고, 놓는 함수를 돌려준다 */
export type StageHold = () => () => void

export const RouteStageHoldContext = createContext<StageHold | null>(null)

/**
 * active 인 동안 이 화면이 들어오는 전환에서 이 화면을 보이는 때를 미룬다(위 주석). 화면이 사라지거나 active 가 false 가 되면 놓는다.
 *   const [restoring, setRestoring] = useState(true)
 *   useRouteStageHold(restoring)   // 되살린 뒤 setRestoring(false)
 */
export function useRouteStageHold(active: boolean): void {
  const hold = useContext(RouteStageHoldContext)
  useLayoutEffect(() => {
    if (!active || !hold) return
    return hold()
  }, [active, hold])
}
