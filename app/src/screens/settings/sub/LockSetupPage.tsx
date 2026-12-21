import { useState } from 'react'
import { useGoBack } from '@/app/navigation'
import { PasscodePad } from '@/app/lock/PasscodePad'
import { setLockCode } from '@/app/lock/lockState'
import { toast } from '@/components/overlay/toast'
import { SubAppBar } from '@/components/ui/SubAppBar'

/*
 * 화면 잠금 암호 정하기(/settings/privacy/lock). 4자리를 두 번 넣어 같으면 저장하고 개인/보안으로 돌아간다.
 * 실제 앱의 이 화면은 기준에 없다(미확인) — 잠금 화면과 같은 몸통(PasscodePad)에 설명 글만 바꿨다. 글·토스트 문구도 정한 것.
 */
export function LockSetupPage() {
  const goBack = useGoBack('/settings/privacy')
  const [first, setFirst] = useState<string | null>(null)
  const [shake, setShake] = useState(0)
  return (
    <div data-testid="settings-lock-page" className="flex h-full flex-col overflow-hidden bg-[#ffffff]">
      <div className="shrink-0" style={{ paddingTop: 'var(--inset-top)' }}>
        <SubAppBar title="화면 잠금" onBack={goBack} testId="settings-lock-appbar" backTestId="settings-lock-back" />
      </div>
      <div className="relative min-h-0 flex-1">
        <PasscodePad
          key={first === null ? 'first' : 'confirm'}
          title="암호 입력"
          description={first === null ? '사용할 암호 4자리를 입력해 주세요.' : '확인을 위해 한 번 더 입력해 주세요.'}
          shake={shake}
          testId="lock-setup"
          onComplete={async (code) => {
            if (first === null) return setFirst(code)
            if (code !== first) {
              toast('암호가 일치하지 않습니다.')
              setFirst(null)
              setShake((n) => n + 1)
              return
            }
            await setLockCode(code)
            toast('화면 잠금을 설정했습니다.')
            goBack()
          }}
        />
      </div>
    </div>
  )
}
