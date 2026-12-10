import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, usePresence } from 'motion/react'
import { useLocation, useOutlet } from 'react-router'
import { OutletClosedContext } from '@/components/overlay/outletVisit'

/*
 * 주소로 여는 오버레이(예: friends/add, chats/new 의 위 시트)를 위한 <Outlet/> 대신 쓰는 부품.
 *
 * 왜 필요한가: 뒤로 가기(시스템)로 주소가 바뀌면 <Outlet/> 은 자식 화면을 그 순간 지워 버려서
 * 시트가 닫히는 움직임을 볼 수 없다. 여기서는 빠지는 자식을 그 모습 그대로 잠시 붙잡아 두고(AnimatePresence),
 * 안쪽 오버레이(TopSheet 등, AnimatePresence propagate)가 닫히는 움직임을 끝낸 뒤에 지운다.
 *
 * 부모 경로의 화면(예: 친구 탭)이 <Outlet/> 자리에 이것을 놓는다. 사용법은 docs/api/ui.md "주소로 여는 시트".
 * 닫는 길은 둘이고, 둘 다 여기서 끝난다.
 *   - 시스템 뒤로 가기: 주소가 먼저 바뀐다 → 자식을 붙잡은 채 안쪽 오버레이가 닫힘 움직임 → 끝나면 지운다.
 *   - 화면 안 ←: 오버레이가 먼저 닫힌다(open=false → 움직임 → onExited 에서 navigate(-1)) → 주소가 바뀐다 → 이미 닫힌 자식을 바로 지운다.
 *
 * 주의: 빠지는 동안 안쪽 오버레이가 다시 그려지면(새 children) motion 15.0.2 의 propagate 처리에서 같은 key 가 둘 생겨
 * 닫힘 움직임 없이 사라진다. 그래서 오버레이는 주소를 구독하는 훅을 BackDismiss 부품으로 가두고(BackDismiss.tsx),
 * 시트 화면도 주소가 바뀔 때 다시 그려지는 훅(useLocation 등)을 쓰지 않는다. 이 부품이 자식에게 주는 값(닫힘 알림)도 방문 동안 바뀌지 않는다.
 */
export function OverlayOutlet() {
  const location = useLocation()
  const outlet = useOutlet()
  // 스스로 닫혔다고 알려 온 방문의 key(outletVisit.ts). 같은 주소에 머문 채 history 항목이 바뀔 때 새로 열지 가른다
  const [closedVisit, setClosedVisit] = useState<string | null>(null)
  const visitKey = useVisitKey(outlet ? location.pathname : null, location.key, closedVisit)
  return (
    <AnimatePresence>
      {outlet && (
        <Frozen key={visitKey} onClosed={() => setClosedVisit(visitKey)}>
          {outlet}
        </Frozen>
      )}
    </AnimatePresence>
  )
}

/*
 * 방문마다 새로 정하는 key("방문 차례:주소"). 방문이 바뀌면 새 화면(열린 시트)으로 시작하고, 빠지는 중인 앞 화면은 되살리지 않는다.
 * 새 방문이 되는 때:
 *   - 주소(pathname)가 바뀜: 자식 주소에 들어오거나 다시 들어옴.
 *   - 같은 주소에서 history 항목(location.key)이 바뀌었는데 이 방문의 오버레이가 이미 스스로 닫혔음(outletVisit.ts):
 *     같은 주소가 두 칸 쌓인 뒤 ← 로 닫으면 한 칸 돌아가도 주소가 그대로다. 그대로 두면 닫힌 시트를 붙잡은 채 멈춘다(주소는 열림, 화면은 닫힘)
 *     → 새로 열어 주소와 화면을 맞춘다. 같은 주소로 다시 쌓아도(push) 마찬가지다.
 * 그대로인 때: 오버레이가 열려 있는 동안 같은 주소의 항목만 바뀜(그 화면 안의 대화상자가 BackDismiss 로 같은 주소를 쌓고 걷음,
 *   같은 주소가 두 칸일 때 시스템 뒤로 가기로 앞 칸에 감). 매번 새로 열면 그때마다 시트가 닫혔다 다시 열린다.
 * 렌더 중에 상태를 고치는 것은 "앞 렌더의 값을 기억해 두는" React 의 정식 방법이다(react.dev 의 useState 문서,
 * "Storing information from previous renders"). React 는 그 렌더를 버리고 곧바로 다시 그린다.
 */
function useVisitKey(path: string | null, entryKey: string, closedVisit: string | null): string {
  const [visit, setVisit] = useState({ path, entryKey, count: 0 })
  const key = `${visit.count}:${visit.path}`
  if (visit.path !== path) {
    setVisit({ path, entryKey, count: visit.count + 1 })
  } else if (visit.entryKey !== entryKey) {
    setVisit({ path, entryKey, count: closedVisit === key ? visit.count + 1 : visit.count })
  }
  return key
}

/*
 * 처음 받은 자식을 계속 그린다(빠지는 동안 다음 주소의 outlet 으로 바뀌지 않게).
 *
 * 빠질 때 "나는 끝났다"를 바깥 AnimatePresence 에 직접 알린다(usePresence). 이것이 없으면 화면 안 ← 로 닫은 시트가 지워지지 않았다
 * (docs/requests/chats.md 6 — 주소는 /friends 인데 닫힌 시트 화면이 보이지 않는 채 붙어 남고, 같은 주소로 다시 열면 그것이 되살아나 그려지지 않음).
 * 까닭(motion 15.0.2, node_modules/framer-motion/dist/es/components/AnimatePresence/index.mjs):
 *   - 안쪽 AnimatePresence(propagate)는 바깥이 빼기 시작한 그 커밋의 layout effect 에서, 자기 자식이 이미 없으면 곧바로 "끝났다"고 알린다.
 *   - React 는 자식의 effect 를 부모보다 먼저 부른다. 그 순간 바깥 AnimatePresence 는 아직 이 자식을 '빠지는 중' 목록(exitComplete)에
 *     올리지 않았으므로(자기 layout effect 에서 올린다) 그 알림을 버린다. 그 뒤로는 아무도 다시 알리지 않는다.
 *   - 시스템 뒤로 가기 때는 안쪽이 0.35초 움직인 뒤에 알리므로 늦게 도착해 문제가 없었다.
 *   확인: 두 겹 AnimatePresence 만으로 같은 일이 난다(안쪽을 먼저 비우고 바깥 자식을 빼면 바깥 자식이 남음, 이 부품처럼 등록하면 지워짐).
 *   OverlayOutlet.test.ts 가 이 흐름(화면 안에서 닫기 → 다시 열기)을 지킨다. 고치기 전 방식으로 돌리면 그 시험이 실패한다.
 * 여기서는 자기 몫의 알림을 passive effect(useEffect)에서 보낸다. passive effect 는 모든 layout effect 뒤에 돌므로 바깥이 목록에 올린 뒤에 닿는다.
 * 바깥은 등록된 것이 모두 끝나야 지우므로, 안쪽 오버레이가 아직 닫히는 중(시스템 뒤로 가기)이면 그 움직임이 끝날 때까지 그대로 기다린다.
 */
function Frozen({ children, onClosed }: { children: ReactNode; onClosed: () => void }) {
  const [kept] = useState(children)
  // 닫힘 알림 함수도 처음 받은 것을 방문 내내 준다. 값이 바뀌면 그것을 읽는 시트가 다시 그려지는데, 빠지는 중에 다시 그려지면 위 "주의"의 일이 난다
  const [report] = useState(() => onClosed)
  const [isPresent, safeToRemove] = usePresence()
  useEffect(() => {
    if (!isPresent) safeToRemove?.()
  }, [isPresent, safeToRemove])
  return <OutletClosedContext value={report}>{kept}</OutletClosedContext>
}
