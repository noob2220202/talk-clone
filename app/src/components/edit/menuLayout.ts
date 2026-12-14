import { canFullscreen } from '@/app/device/cropVideo'
import { deviceChromeAvailable } from '@/app/device/devicePrefs'
import { canRecordFrame } from '@/app/device/recorder'
import { getUnitPx } from '@/app/unit'
import { TOUCH_MIN } from '@/components/edit/editTheme'
import { BOTTOM_SHEET_GRIP_H } from '@/components/overlay/BottomSheet'

/*
 * 편집 메뉴의 줄과 높이. 메뉴는 공용 BottomSheet 를 내용 높이만큼만 펼쳐 연다(끝까지 펼치면 아래가 텅 빈다).
 * BottomSheet 는 "반쯤 높이"(u, 화면 아래 끝부터)를 숫자로 받으므로 내용 높이를 계산해 넘긴다:
 *   손잡이 줄 + 머리줄 + 줄 수 × 줄 높이 + 아래 여백 + 제스처 바(--inset-bottom, 기기마다 다름 → 열 때 잰다)
 * 화면이 이보다 낮으면 BottomSheet 가 끝까지 펼치고 본문이 스크롤된다.
 */

/** 메뉴 줄(이 순서로 그린다). EditMenu 가 id 마다 글과 동작을 붙인다. 실제로 보이는 줄은 menuItems() */
export const MENU_ITEMS = ['exit', 'me', 'clock', 'device', 'badges', 'record', 'capture', 'fullscreen', 'cropVideo', 'sample', 'clear', 'export', 'import'] as const
export type MenuItemId = (typeof MENU_ITEMS)[number]

/**
 * 이 실행 환경에서 보일 줄. 기기 모양·녹화 줄은 웹에서만(docs/DEVICE.md — 안드로이드 앱은 폰이 상태바를 그리고 녹화도 폰 기능으로 한다).
 *  - record·capture: 카톡 화면만 녹화·캡처할 수 있는 브라우저(PC 크롬·엣지)
 *  - fullscreen: 그렇지 않은 브라우저(폰·태블릿) — 기기의 화면 녹화·스크린샷 전에 주소창·상태바를 숨긴다
 */
export function menuItems(): MenuItemId[] {
  const recordable = canRecordFrame()
  return MENU_ITEMS.filter((id) => {
    switch (id) {
      case 'device':
      case 'cropVideo':
        return deviceChromeAvailable
      case 'record':
      case 'capture':
        return deviceChromeAvailable && recordable
      case 'fullscreen':
        return deviceChromeAvailable && !recordable && canFullscreen()
      default:
        return true
    }
  })
}

/** 메뉴 한 줄 높이(u). 이름(40) + 설명(30) 두 줄이 들어가고 누르는 자리 96 보다 크다 */
export const MENU_ROW_H = 100
/** 마지막 줄 아래 여백(u) */
export const MENU_PAD_BOTTOM = 20
/** BottomSheet 의 손잡이 줄 높이(u). 공용 BottomSheet 가 내보내는 값을 그대로 쓴다(값이 바뀌어도 메뉴 아래가 잘리지 않게) */
const SHEET_GRIP_H = BOTTOM_SHEET_GRIP_H

/** 지금 제스처 바 높이(u). CSS 변수 --inset-bottom 은 env() 일 수도 있어 화면 틀 안에 잠깐 재는 요소를 넣어 잰다 */
function insetBottomU(): number {
  const frame = document.querySelector<HTMLElement>('.app-frame')
  if (!frame) return 0
  const probe = document.createElement('div')
  probe.style.position = 'absolute'
  probe.style.visibility = 'hidden'
  probe.style.height = 'var(--inset-bottom)'
  frame.append(probe)
  const px = probe.getBoundingClientRect().height
  probe.remove()
  return px / getUnitPx()
}

/** 메뉴를 열 때 넘길 반쯤 높이(u) */
export function menuHalfHeight(): number {
  return SHEET_GRIP_H + TOUCH_MIN + menuItems().length * MENU_ROW_H + MENU_PAD_BOTTOM + insetBottomU()
}
