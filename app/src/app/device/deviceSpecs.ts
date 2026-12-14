import type { DeviceKind } from '@/app/device/devicePrefs'

/*
 * 기기별 화면 비율과 시스템 영역 높이(u, 1u = 화면 폭 ÷ 720). docs/DEVICE.md 에 잰 곳과 계산을 적었다.
 *
 * 갤럭시: 기준 스크린샷(720x1600)이 그 폰이다. 상태바 48u·아래 28u 는 tools/config.json 의 insets 와 같다(docs/PLATFORM.md 질문 1).
 * 아이폰: 사용자가 준 아이폰 상태바·홈 막대 조각(2026-12-14, 폭 497·495px)을 화면 폭 전체로 보고 쟀다.
 *   시계 가운데 높이가 위에서 23pt 라 노치 아이폰(390x844pt, 상태바 47pt, 홈 막대 영역 34pt)으로 본다.
 *   1pt = 720/390 u.
 */

export type DeviceSpec = {
  /** 화면 비율(폭:높이) — 틀을 이 비율로 맞춘다 */
  aspectW: number
  aspectH: number
  /** 상태바 높이(u) = --inset-top */
  insetTop: number
  /** 아래 시스템 영역 높이(u) = --inset-bottom */
  insetBottom: number
}

const PT = 720 / 390

export const DEVICE_SPECS: Record<DeviceKind, DeviceSpec> = {
  galaxy: { aspectW: 720, aspectH: 1600, insetTop: 48, insetBottom: 28 },
  iphone: { aspectW: 390, aspectH: 844, insetTop: 47 * PT, insetBottom: 34 * PT },
}

/** 폭 720u 일 때 화면 높이(u) */
export function screenHeightU(device: DeviceKind): number {
  const s = DEVICE_SPECS[device]
  return (720 * s.aspectH) / s.aspectW
}
