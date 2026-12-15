import { create } from 'zustand'

/*
 * 화면 아래쪽에 잠깐 뜨는 안내 글(토스트). OverlayHost 가 그린다.
 *   toast('복사했습니다')            기본 시간(TOAST_DURATION) 뒤 사라짐
 *   toast('복사했습니다', 3500)      3.5초
 *   toast('복사했습니다', Infinity)  계속 떠 있음(검사·겹쳐 보기용). 걷을 때는 돌려받은 id 로 hide(id)
 * 기준 영상(video1)에서 143.69초에 나타나기 시작해 145.31초까지 보였고, 145.36초 프레임에서 사라졌다.
 * 그런데 그 프레임에 화면도 더보기 탭으로 바뀌었다 → 저절로 사라지는 시간은 못 봤다(1.62초보다 길다).
 * 그래서 보이는 시간 2초는 임시값이다(미확인).
 */

/** 보이는 시간(ms). 임시값 — 기준 영상에서 저절로 사라지는 때를 못 봄(1.62초보다 김) */
export const TOAST_DURATION = 2000

/** setTimeout 이 받을 수 있는 가장 긴 시간. 이보다 길면 브라우저가 바로 실행해 버린다 */
const MAX_TIMEOUT_MS = 2 ** 31 - 1

/** 글 앞에 붙는 작은 그림. 'talk' = 노란 원 안 말풍선(영상 4 "친구가 숨김 처리되었어요." · "친구가 차단되었어요.") */
export type ToastIcon = 'talk'

type ToastState = {
  /** 지금 보이는 글. 새 글이 오면 바로 바꾼다(겹쳐 쌓지 않음 — 쌓이는 장면은 기준에 없다) */
  current: { id: number; text: string; icon?: ToastIcon } | null
  /** 띄우고 id 를 돌려준다 */
  show: (text: string, duration?: number, icon?: ToastIcon) => number
  hide: (id: number) => void
}

let seq = 0
let timer: ReturnType<typeof setTimeout> | undefined

export const useToastStore = create<ToastState>((set, get) => ({
  current: null,
  show: (text, duration = TOAST_DURATION, icon) => {
    const id = ++seq
    set({ current: { id, text, icon } })
    clearTimeout(timer)
    // Infinity 나 아주 긴 값은 setTimeout 이 0 처럼 다뤄 바로 사라지므로, 타이머를 걸지 않고 계속 띄운다
    if (Number.isFinite(duration) && duration <= MAX_TIMEOUT_MS) timer = setTimeout(() => get().hide(id), duration)
    return id
  },
  hide: (id) => {
    if (get().current?.id === id) set({ current: null })
  },
}))

/** 토스트를 띄우고 id 를 돌려준다. duration(ms)을 주지 않으면 TOAST_DURATION, Infinity 면 hide(id) 할 때까지 떠 있다 */
export function toast(text: string, duration?: number): number {
  return useToastStore.getState().show(text, duration)
}

/** 앞에 그림이 붙은 토스트(영상 4: 친구 숨김·차단 뒤 한 줄 토스트, 왼쪽에 노란 원 그림) */
export function toastWithIcon(text: string, icon: ToastIcon, duration?: number): number {
  return useToastStore.getState().show(text, duration, icon)
}
