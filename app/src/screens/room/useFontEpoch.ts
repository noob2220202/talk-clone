import { useSyncExternalStore } from 'react'

/*
 * 글꼴 파일을 받을 때마다 1씩 느는 수. 글자 폭을 재서 쓰는 곳(말풍선 폭·접기)이 다시 재는 신호로 쓴다.
 *
 * 왜: 한글 글꼴(Noto Sans KR)은 글자 범위마다 파일이 나뉘어 있어, 화면에 처음 나온 글자는 그 파일을 받는 동안
 * 다른 글꼴로 먼저 그려진다. 그때 잰 폭으로 말풍선을 좁혀 두면, 진짜 글꼴로 바뀐 뒤 줄이 넘쳐 한 줄이 두 줄이 된다.
 */
let epoch = 0
const listeners = new Set<() => void>()

function bump() {
  epoch += 1
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) document.fonts.addEventListener('loadingdone', bump)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) document.fonts.removeEventListener('loadingdone', bump)
  }
}

const getEpoch = () => epoch

export function useFontEpoch(): number {
  return useSyncExternalStore(subscribe, getEpoch, getEpoch)
}
