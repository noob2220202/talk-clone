import { create } from 'zustand'

/**
 * 하단 탭 위 안내 말풍선("겨울맞이 더블 할인!")을 닫았는지.
 * video1 에서 말풍선은 t001 부터 모든 탭 화면에 떠 있다가, 쇼핑 탭을 연 순간(t127) 사라지고 다시 나오지 않는다.
 * 앱을 다시 켰을 때 다시 뜨는지는 자료가 없어 알 수 없다 → 저장하지 않고 메모리에만 둔다.
 */
type PromoTooltipState = {
  dismissed: boolean
  dismiss: () => void
}

export const usePromoTooltip = create<PromoTooltipState>((set) => ({
  dismissed: false,
  dismiss: () => set({ dismissed: true }),
}))
