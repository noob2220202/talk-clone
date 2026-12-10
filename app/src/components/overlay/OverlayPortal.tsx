import { useSyncExternalStore, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/*
 * 오버레이를 #overlay-root(AppFrame 안, 화면 틀 맨 위 층)로 옮겨 그린다.
 * .app-frame 안에 있어야 데스크톱에서도 화면 틀 밖으로 나가지 않고, 틀의 1u 를 그대로 쓴다.
 * 포털이어도 React 트리는 그대로라서 라우터·상태 문맥은 쓸 수 있다.
 */

function findRoot() {
  return document.getElementById('overlay-root')
}

// #overlay-root 는 AppFrame 이 그린다. 첫 렌더 순간에 아직 없으면 한 번 더 찾도록 구독 형태로 읽는다.
function subscribe(onChange: () => void) {
  const id = requestAnimationFrame(onChange)
  return () => cancelAnimationFrame(id)
}

export function OverlayPortal({ children }: { children: ReactNode }) {
  const root = useSyncExternalStore(subscribe, findRoot, () => null)
  return root ? createPortal(children, root) : null
}
