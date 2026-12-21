import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { checkLockCode, isLockEnabled, useLockSettings, useLockStore } from '@/app/lock/lockState'
import { PasscodePad } from '@/app/lock/PasscodePad'

/*
 * 화면 잠금 문지기(AppFrame 이 한 번 그림). 잠금이 켜져 있으면
 *   - 앱을 켤 때: 시작 화면(/)이 끝난 뒤 잠금 화면(실제 앱 영상 0a5f623c: 시작 화면 → 잠금 → 화면)
 *   - 다른 앱에 갔다가 돌아올 때(화면이 숨었다가 보이면) 다시 잠근다. 몇 초 뒤부터 잠그는지 같은 조건은 미확인 → 돌아오면 늘.
 * 맞는 암호를 넣으면 풀린다. 틀리면 밑줄이 흔들리고 지워진다(틀렸을 때의 글은 미확인 → 글은 바꾸지 않음).
 */
export function LockGate() {
  const { pathname } = useLocation()
  const { hash } = useLockSettings()
  const locked = useLockStore((s) => s.locked)
  const setLocked = useLockStore((s) => s.setLocked)
  const [shake, setShake] = useState(0)

  // 켤 때 한 번
  useEffect(() => {
    if (isLockEnabled()) setLocked(true)
  }, [setLocked])

  // 돌아올 때
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'hidden' && isLockEnabled()) setLocked(true)
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [setLocked])

  if (!locked || !hash || pathname === '/') return null
  return (
    <div className="absolute inset-0 z-50" data-testid="lock-screen">
      <PasscodePad
        title="암호 입력"
        description="카카오톡 암호를 입력해 주세요."
        shake={shake}
        testId="lock"
        onComplete={async (code) => {
          if (await checkLockCode(code)) setLocked(false)
          else setShake((n) => n + 1)
        }}
      />
    </div>
  )
}
