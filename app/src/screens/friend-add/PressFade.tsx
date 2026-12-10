import { useState, type ButtonHTMLAttributes, type ReactNode } from 'react'

/*
 * 누르는 동안 내용 전체가 옅어지는 버튼.
 *
 * 근거: video1 @35.267~35.3, 친구 추가 시트의 "연락처" 버튼을 누른 순간.
 *   흰 바탕에서 아이콘 획이 41 → 196 으로 옅어졌다 → 불투명도 (255 − 196) ÷ (255 − 41) ≈ 0.28.
 *   옅어지는 데 한 프레임이 안 걸려서 움직임 없이 바로 바꾼다.
 * 시트의 방법 버튼 넷에 쓴다. 이 묶음의 다른 글자·아이콘 버튼(눌린 모습이 기준에 없는 것)도 같은 눌림을 쓴다(명세 7절 미확인).
 */
const PRESSED_OPACITY = 0.28

type PressFadeProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'onPointerDown' | 'onPointerUp' | 'onPointerLeave' | 'onPointerCancel'
> & { children: ReactNode }

export function PressFade({ children, style, ...rest }: PressFadeProps) {
  const [pressed, setPressed] = useState(false)
  const release = () => setPressed(false)
  return (
    <button
      type="button"
      {...rest}
      style={{ ...style, opacity: pressed ? PRESSED_OPACITY : undefined }}
      onPointerDown={() => setPressed(!rest.disabled)}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
    >
      {children}
    </button>
  )
}
