import { Children, cloneElement, type MouseEvent, type MouseEventHandler, type ReactElement } from 'react'
import { getEditMode, toggleEditMode } from '@/components/edit/editMode'
import { registerTap } from '@/components/edit/tripleTap'
import { toast } from '@/components/overlay/toast'

/*
 * 숨은 트리거(docs/EDITING.md 1절): 화면 맨 위 제목 글자를 빠르게 3번 누르면 편집 모드가 켜지고 꺼진다.
 *
 *   <EditTrigger><h1 className="…">채팅</h1></EditTrigger>
 *
 * - 감싸는 요소를 만들지 않는다. 자식 하나를 cloneElement 로 복사하면서 누름 처리(onClick)만 더한다.
 *   그래서 평소 화면의 배치·모양이 그대로다(5절 1).
 * - 자식에게 원래 onClick 이 있으면 먼저 그대로 부른다(원래 동작을 지킨다). 제목 글자는 기준 자료에서 누른 장면이 없어
 *   평소에는 눌러도 아무 일이 없는 자리라 이 자리를 골랐다.
 * - 판정(0.8초 안에 3번, 사이 0.4초 미만)은 tripleTap.ts 의 순수 함수가 한다.
 * - 켜고 끌 때 공용 토스트로 짧게 알린다(켜진 줄 모르고 화면을 쓰지 않게).
 *
 * 자식은 onClick 을 DOM 까지 넘기는 요소여야 한다(h1·span·div 같은 DOM 요소면 된다).
 */

type TriggerChildProps = {
  onClick?: MouseEventHandler<Element>
  onMouseDown?: MouseEventHandler<Element>
}

/**
 * 누른 시각 기록. 그림과 상관없는 값이라 부품 상태가 아니라 모듈에 하나 둔다(앱 전체에 하나: 한 번에 한 제목만 누른다.
 * 다른 화면의 제목으로 넘어가며 누른 것이 섞여도 0.4초 안의 누름만 이어지므로 문제가 없다).
 */
let taps: number[] = []

export function EditTrigger({ children }: { children: ReactElement<TriggerChildProps> }) {
  const child = Children.only(children)
  const { onClick, onMouseDown } = child.props

  // 누름 처리(이벤트 때만 불린다)
  const handleClick = (e: MouseEvent<Element>) => {
    onClick?.(e)
    const r = registerTap(taps, e.timeStamp)
    taps = r.taps
    if (!r.triggered) return
    toggleEditMode()
    toast(getEditMode() ? '편집 모드를 켰습니다' : '편집 모드를 껐습니다')
  }
  const handleMouseDown = (e: MouseEvent<Element>) => {
    onMouseDown?.(e)
    // 데스크톱 브라우저에서 두세 번 연달아 누르면 글자가 선택되어 파랗게 칠해진다 → 두 번째 누름부터는 선택을 막는다.
    // (휴대폰의 누름에는 이런 선택이 없다. 첫 누름은 막지 않으므로 평소 동작은 그대로다)
    if (e.detail > 1) e.preventDefault()
  }

  return cloneElement(child, { onClick: handleClick, onMouseDown: handleMouseDown })
}
