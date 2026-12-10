import { useEffect, useId, useState } from 'react'
import { create } from 'zustand'

/*
 * 화면 위에 떠 있는 편집 단추(편집 중 알약, "+")의 층.
 *
 * 층의 자리: EditHost 가 편집 모드일 때만 .app-frame 안에 z-50 인 투명한 층을 하나 둔다.
 *   화면 내용(가장 높은 것이 하단 탭 z-30) 위, 시트·대화상자·토스트(#overlay-root, z-100) 아래다.
 *   그래서 편집 시트나 화면의 위 시트가 열리면 그 아래로 가려진다.
 *   (#overlay-root 에 넣지 않은 까닭: 그 안에서는 붙은 순서로 겹치므로, 나중에 다시 붙은 단추가 열려 있는 시트를 덮을 수 있다)
 * 올림(lift): 화면이 아래쪽에 편집용 줄(채팅방의 시각 칩 등)을 더 그리면 useEditFloatLift(높이 u) 로 알약과 "+" 를 그만큼 올린다.
 * 숨김: 화면 자체의 글자 입력칸에 초점이 있는 동안은 층을 통째로 숨긴다(useScreenTyping). 키보드가 올라오면 화면 틀이 줄어
 *   층도 같이 올라와 입력칸 바로 아래의 내용(친구 추가 "연락처로 추가"의 오류 문구 등)을 덮었다 — docs/requests/edit-core.md 10.
 */

type FloatState = {
  /** 떠 있는 층 요소(편집 모드가 꺼져 있으면 null) */
  root: HTMLElement | null
  /** 화면들이 부탁한 올림(u). 가장 큰 값을 쓴다 */
  lifts: Record<string, number>
}

export const useEditFloat = create<FloatState>(() => ({
  root: null,
  lifts: {},
}))

/** 지금 올림(u) */
export function useFloatLift(): number {
  return useEditFloat((s) => Math.max(0, ...Object.values(s.lifts)))
}

/**
 * 이 화면이 떠 있는 동안 알약과 "+" 를 lift(u)만큼 올린다. 화면이 사라지면 저절로 되돌린다.
 * 예: 채팅방이 편집 모드에서 입력줄 위에 시각 칩(높이 60)을 그리면 useEditFloatLift(editMode ? 60 + 간격 : 0)
 */
export function useEditFloatLift(lift: number): void {
  const id = useId()
  useEffect(() => {
    useEditFloat.setState((s) => ({ lifts: { ...s.lifts, [id]: lift } }))
    return () =>
      useEditFloat.setState((s) => {
        const rest = { ...s.lifts }
        delete rest[id]
        return { lifts: rest }
      })
  }, [id, lift])
}

/** 키보드를 띄우는 글자 입력칸인가(체크 상자·단추 같은 input 은 아니다) */
const NOT_TEXT_INPUT = new Set(['button', 'checkbox', 'color', 'file', 'hidden', 'image', 'radio', 'range', 'reset', 'submit'])
function isTextEntry(el: EventTarget | null): boolean {
  if (el instanceof HTMLTextAreaElement) return true
  if (el instanceof HTMLInputElement) return !NOT_TEXT_INPUT.has(el.type)
  return el instanceof HTMLElement && el.isContentEditable
}

/**
 * 화면 자체의 글자 입력칸에 초점이 있는가. 시트·대화상자(#overlay-root) 안의 입력칸은 빼는데, 그때는 시트가 층 위에 있어 덮일 것이 없다.
 * 초점이 옮겨 가는 곳(focusout 의 relatedTarget)으로 바로 정해 깜빡이지 않게 한다.
 * 기기에서 키보드만 내리고(뒤로 단추) 초점은 남는 경우가 있는지는 미확인 — 그때는 화면의 빈 곳을 누르면 초점이 빠져 다시 보인다.
 */
export function useScreenTyping(): boolean {
  const [typing, setTyping] = useState(() => isScreenEntry(document.activeElement))
  useEffect(() => {
    const onIn = (e: FocusEvent) => setTyping(isScreenEntry(e.target))
    const onOut = (e: FocusEvent) => setTyping(isScreenEntry(e.relatedTarget))
    document.addEventListener('focusin', onIn)
    document.addEventListener('focusout', onOut)
    return () => {
      document.removeEventListener('focusin', onIn)
      document.removeEventListener('focusout', onOut)
    }
  }, [])
  return typing
}

function isScreenEntry(el: EventTarget | null): boolean {
  return isTextEntry(el) && el instanceof Element && el.closest('#overlay-root') === null
}
