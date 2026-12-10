import { useEffect, useId, useRef } from 'react'
import { useLocation, useNavigate, type Location } from 'react-router'

/*
 * 열려 있는 동안 "뒤로 가기"(안드로이드 뒤로 버튼 = 브라우저 history.back)를 닫기로 바꾼다.
 *
 * 방법: 열릴 때 같은 주소로 history 항목을 하나 더 쌓는다(React Router 의 navigate, state 에 표시를 붙임).
 *   - 뒤로 가기를 누르면 그 항목만 빠지고 주소는 그대로다 → 표시가 사라진 것을 보고 onClose 를 부른다.
 *   - 화면 안의 버튼으로 닫으면(open 이 false 가 되면) 쌓아 둔 항목을 navigate(-1) 로 걷어 낸다.
 *
 * 왜 history.pushState 를 직접 쓰지 않나: 데이터 라우터(createBrowserRouter)는 history.state 에
 * 자기 값(idx, key)을 넣어 두고 뒤로·앞으로를 그것으로 판단한다. 직접 쌓으면 그 값이 어긋난다.
 * navigate(같은 주소, { state }) 는 라우터가 아는 정상적인 PUSH 다(NavigateOptions.state: "Adds persistent
 * client side routing state to the next location", app/node_modules/react-router/dist/development/lib/context.d.ts).
 * 같은 주소로 가는 PUSH 는 폼 제출일 때만 REPLACE 로 바뀌므로(router.js navigate) 항목이 확실히 쌓이게 replace:false 를 준다.
 *
 * 왜 useBlocker 를 쓰지 않나: 막기는 "이미 있는 이전 항목으로 가는 것"만 가로챌 수 있다. 앱의 첫 화면에서
 * 뒤로를 누르면 이전 항목이 없어 앱이 꺼진다(웹뷰가 goBack 을 못 함). 항목을 쌓으면 첫 화면에서도 닫힌다.
 */

const KEY = '__overlays'

function overlaysOf(location: Location): string[] {
  const state: unknown = location.state
  if (state && typeof state === 'object' && KEY in state) {
    const list = (state as Record<string, unknown>)[KEY]
    if (Array.isArray(list)) return list.filter((v): v is string => typeof v === 'string')
  }
  return []
}

/** 우리가 쌓은 history 항목의 상태: 없음 → 쌓는 중(주소에 아직 안 보임) → 있음 */
type Phase = 'none' | 'pending' | 'active'

export function useBackDismiss(open: boolean, onClose: () => void) {
  const id = useId()
  const navigate = useNavigate()
  const location = useLocation()
  const phase = useRef<Phase>('none')
  // 효과 안에서 "지금의" 값을 읽기 위한 ref. 렌더가 끝날 때마다 새 값으로 바꾼다.
  const latest = useRef({ location, onClose, navigate })
  useEffect(() => {
    latest.current = { location, onClose, navigate }
  })

  // 열린 채로 사라질 때(예: {open && <AlertDialog/>} 처럼 부품째 빼 버림): 쌓아 둔 항목을 걷어 낸다.
  // StrictMode 의 가짜 언마운트 때는 아직 'pending' 이라 걷지 않는다.
  useEffect(
    () => () => {
      const { location: here, navigate: go } = latest.current
      if (phase.current === 'active') {
        phase.current = 'none'
        if (overlaysOf(here).at(-1) === id) go(-1)
      }
    },
    [id],
  )

  // 열림 ↔ 닫힘에 맞춰 항목을 쌓고 걷는다. (StrictMode 의 효과 두 번 실행에도 phase 로 한 번만 쌓인다)
  useEffect(() => {
    const here = latest.current.location
    if (open && phase.current === 'none') {
      phase.current = 'pending'
      const state: unknown = here.state
      const base = state && typeof state === 'object' ? state : {}
      navigate(
        { pathname: here.pathname, search: here.search, hash: here.hash },
        { replace: false, state: { ...base, [KEY]: [...overlaysOf(here), id] } },
      )
    } else if (!open && phase.current !== 'none') {
      phase.current = 'none'
      // 화면 안의 버튼으로 닫힘: 쌓아 둔 항목이 맨 위에 있으면 걷어 낸다
      if (overlaysOf(here).at(-1) === id) navigate(-1)
    }
  }, [open, id, navigate])

  // 주소가 바뀔 때: 우리 항목이 나타났는지 / 뒤로 가기로 빠졌는지 본다.
  useEffect(() => {
    const mine = overlaysOf(location).includes(id)
    if (phase.current === 'pending' && mine) phase.current = 'active'
    else if (phase.current === 'active' && !mine) {
      phase.current = 'none'
      latest.current.onClose()
    } else if (phase.current === 'none' && overlaysOf(location).at(-1) === id) {
      // 쌓는 중에 닫혀 버린 경우: 늦게 생긴 항목을 걷어 낸다
      navigate(-1)
    }
  }, [location, id, navigate])
}
