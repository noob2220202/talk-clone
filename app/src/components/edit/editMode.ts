import { create } from 'zustand'

/*
 * 편집 모드가 켜져 있는지(docs/EDITING.md 1절·3절).
 *
 * - 저장하지 않는다: 앱을 다시 켜면 늘 꺼진 채로 시작한다. 평소에는 진짜 카톡과 똑같은 화면이어야 하므로
 *   켜 둔 채 앱을 닫았다가 다음에 열었을 때 편집 표시가 남아 있으면 안 된다.
 * - 화면은 useEditMode() 로 읽고, 켜고 끄는 것은 setEditMode / toggleEditMode 로 한다.
 *   (숨은 트리거 EditTrigger 와 편집 메뉴의 "편집 끝내기" 가 부른다)
 * - 개발 모드에서는 검증용으로 window.__editMode = { set, toggle } 을 연다(docs/EDITING.md 6절).
 *     node tools/shot.mjs friends out.png --eval "window.__editMode.set(true)" --wait 300
 */

type EditModeState = { on: boolean }

const useEditModeStore = create<EditModeState>(() => ({ on: false }))

/** 편집 모드가 켜져 있으면 true. 바뀌면 이 훅을 쓴 부품만 다시 그려진다 */
export function useEditMode(): boolean {
  return useEditModeStore((s) => s.on)
}

/** 지금 값(부품 밖에서 읽을 때) */
export function getEditMode(): boolean {
  return useEditModeStore.getState().on
}

export function setEditMode(on: boolean): void {
  useEditModeStore.setState({ on })
}

export function toggleEditMode(): void {
  setEditMode(!getEditMode())
}

/** 편집 모드가 바뀔 때마다 부른다(부품 밖에서 쓰는 것: EditHost 가 꺼질 때 열린 시트를 닫는 데 쓴다). 돌려준 함수로 그만 듣는다 */
export function onEditModeChange(listener: (on: boolean) => void): () => void {
  return useEditModeStore.subscribe((s, prev) => {
    if (s.on !== prev.on) listener(s.on)
  })
}

declare global {
  interface Window {
    /** 개발 모드(import.meta.env.DEV)에서만 있는 편집 모드 손잡이. 검증할 때 캡처 도구의 --eval 로 쓴다 */
    __editMode?: { set: (on: boolean) => void; toggle: () => void }
  }
}

// 배포판에는 넣지 않는다(빌드할 때 import.meta.env.DEV 가 false 로 바뀌어 이 줄이 빠진다)
if (import.meta.env.DEV) window.__editMode = { set: setEditMode, toggle: toggleEditMode }
