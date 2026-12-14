// 편집 메뉴의 높이는 공용 BottomSheet 의 손잡이 줄 높이를 그대로 써야 한다(docs/requests/edit-core.md 4).
// 예전에는 같은 값(38)을 여기에 다시 적어 두어, BottomSheet 쪽 값이 바뀌면 메뉴 아래가 잘리거나 빈칸이 생길 수 있었다.
import { describe, expect, it } from 'vitest'
import { TOUCH_MIN } from '@/components/edit/editTheme'
import { MENU_PAD_BOTTOM, MENU_ROW_H, menuHalfHeight, menuItems } from '@/components/edit/menuLayout'
import { BOTTOM_SHEET_GRIP_H } from '@/components/overlay/BottomSheet'

describe('menuHalfHeight', () => {
  it('손잡이 줄 + 머리줄 + 줄 수 × 줄 높이 + 아래 여백(화면 틀이 없으면 제스처 바 0)', () => {
    expect(BOTTOM_SHEET_GRIP_H).toBe(38)
    expect(menuHalfHeight()).toBe(BOTTOM_SHEET_GRIP_H + TOUCH_MIN + menuItems().length * MENU_ROW_H + MENU_PAD_BOTTOM)
  })
})
