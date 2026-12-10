/*
 * 더보기 탭의 칩 주소(?tab=). 값이 없거나 모르는 값이면 홈이다(ARCHITECTURE 7절: 주소만으로 같은 화면이 열린다).
 */
export type MoreTabKey = 'home' | 'wallet' | 'game'

export function parseMoreTab(value: string | null): MoreTabKey {
  return value === 'wallet' || value === 'game' ? value : 'home'
}
