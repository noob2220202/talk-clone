import { useState } from 'react'
import { u } from '@/lib/u'
import { CODE_LENGTH } from '@/app/lock/lockState'

/*
 * 암호 입력 화면의 몸통(잠금 화면 · 암호 설정 화면이 같이 쓴다).
 * 근거: 사용자가 보낸 사진 1000006545.jpg(아이폰을 비스듬히 찍은 것)라 치수는 화면 비율로 어림한 값이다(미확인 — 정확한 화소 기준 없음).
 *   흰 바탕. 제목 "암호 입력"(굵게) 화면 높이의 약 29%, 설명(회색) 약 33.5%, 밑줄 4개 약 38%.
 *   숫자 3열(1 2 3 / 4 5 6 / 7 8 9 / _ 0 ⌫), 줄 가운데 약 67% · 75% · 83% · 90.5%, 열 가운데 약 1/6 · 1/2 · 5/6.
 * 숫자를 누르면 그 자리 밑줄 위에 점이 찍힌다(사진에는 빈 상태만 있다 → 점 모양은 미확인).
 * 4자리가 차면 onComplete. 틀리면 부모가 shake 를 올려 흔들고 지운다.
 */

type PasscodePadProps = {
  title: string
  description: string
  onComplete: (code: string) => void
  /** 값이 바뀔 때마다 입력을 지우고 밑줄을 흔든다(틀린 암호) */
  shake?: number
  testId?: string
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'] as const

export function PasscodePad({ title, description, onComplete, shake = 0, testId = 'passcode' }: PasscodePadProps) {
  const [code, setCode] = useState('')
  const [shakeSeen, setShakeSeen] = useState(shake)
  if (shake !== shakeSeen) {
    setShakeSeen(shake)
    setCode('')
  }
  const press = (k: string) => {
    if (k === 'del') return setCode((c) => c.slice(0, -1))
    if (code.length >= CODE_LENGTH) return
    const next = code + k
    setCode(next)
    if (next.length === CODE_LENGTH) window.setTimeout(() => onComplete(next), 120)
  }
  return (
    <div className="absolute inset-0 bg-[#ffffff] text-[#191919]" data-testid={testId}>
      <p className="absolute inset-x-0 text-center fs-38 leading-48 font-bold" style={{ top: '27.5%' }}>
        {title}
      </p>
      <p className="absolute inset-x-0 text-center fs-24 leading-32 text-[#767676]" style={{ top: '32.5%' }} data-testid={`${testId}-desc`}>
        {description}
      </p>
      <div key={shake} className={`absolute inset-x-0 flex justify-center gap-46 ${shake ? 'animate-[passcode-shake_0.35s]' : ''}`} style={{ top: '37.5%' }}>
        {Array.from({ length: CODE_LENGTH }, (_, i) => (
          <span key={i} className="relative block h-40 w-38" data-testid={`${testId}-slot`} data-filled={i < code.length ? '' : undefined}>
            {i < code.length && <span className="absolute top-8 left-1/2 size-18 -translate-x-1/2 rounded-full bg-[#191919]" />}
            <span className="absolute inset-x-0 bottom-0 h-3 bg-[#9a9a9a]" />
          </span>
        ))}
      </div>
      <div className="absolute inset-x-0 grid grid-cols-3" style={{ top: '63%', bottom: 'calc(5% + var(--inset-bottom))' }}>
        {KEYS.map((k, i) =>
          k === '' ? (
            <span key={i} />
          ) : (
            <button
              key={i}
              type="button"
              aria-label={k === 'del' ? '지우기' : k}
              data-testid={`${testId}-key-${k}`}
              onClick={() => press(k)}
              className="flex items-center justify-center fs-40 font-light active:bg-[#f2f2f2]"
            >
              {k === 'del' ? <BackspaceIcon /> : k}
            </button>
          ),
        )}
      </div>
    </div>
  )
}

function BackspaceIcon() {
  return (
    <svg viewBox="0 0 40 28" style={{ width: u(40), height: u(28) }} fill="none" aria-hidden="true">
      <path d="M12 2H36A2 2 0 0 1 38 4V24A2 2 0 0 1 36 26H12L2 14Z" stroke="#8a8a8a" strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M19 9L29 19M29 9L19 19" stroke="#8a8a8a" strokeWidth={2.2} strokeLinecap="round" />
    </svg>
  )
}
