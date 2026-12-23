import { Capacitor } from '@capacitor/core'
import { create } from 'zustand'
import { customNowMs, formatHHMM, parseHHMM } from '@/app/device/statusTime'

/*
 * 웹에서 보일 "기기 모양"(상태바·제스처 바를 앱이 직접 그리는 모드)의 설정. docs/DEVICE.md.
 *
 * 왜 있나: 안드로이드 앱(APK)에서는 상태바·제스처 바를 시스템이 그린다(docs/ARCHITECTURE.md 3절). 그런데 웹(Cloudflare)으로
 * 열면 그 자리가 비어 진짜 폰 화면처럼 보이지 않는다. 그래서 웹에서만 갤럭시·아이폰의 상태바와 제스처 바를 앱이 그리고,
 * 화면 틀을 그 폰의 비율로 맞춘다. 화면 녹화(recorder.ts)는 이 틀만 찍는다.
 *
 * - 저장은 이 브라우저의 localStorage(기기마다 따로). 대화·친구 같은 "내용"이 아니라 보는 방식이라 백업에 넣지 않는다.
 * - 안드로이드 앱, 캡처 도구(window.__DEVICE_INSETS__·?insets=·자동화 브라우저)에서는 꺼진다 → 기존 검사 결과가 바뀌지 않는다.
 * - 주소에 ?device=galaxy|iphone|off 를 붙이면 그 값으로 연다(저장하지 않는다. 검사·비교용).
 */

export type DeviceKind = 'galaxy' | 'iphone'
export type Network = 'wifi' | 'lte' | '5g'

export type DevicePrefs = {
  /** 그릴 기기. off = 그리지 않음(예전처럼 폭 480 틀) */
  device: DeviceKind | 'off'
  /** 배터리 % (1~100) */
  battery: number
  /** 충전 중 표시 */
  charging: boolean
  network: Network
  /** 신호 막대 수 (0~4) */
  signal: number
  /** 상태바 시각: app = 앱의 가상 시계(편집 메뉴 "시계")를 따름, custom = 아래에서 직접 정한 휴대폰 시각 */
  timeMode: 'app' | 'custom'
  /** 직접 정한 시각 "HH:MM"(24시간제). 상태바에는 12시간제로 보인다 */
  timeValue: string
  /** 직접 정한 시각이 실제처럼 흐름(아니면 멈춤) */
  timeRunning: boolean
  /** timeValue 를 정한 순간(실제 시각 ms). 흐를 때 여기서부터 지난 만큼 더한다 */
  timeSetAt: number
  /** 화면 옆 도구 상자(넓은 화면에서 틀 밖에 뜨는 것)를 접어 둠 */
  panelCollapsed: boolean
  /** 녹화를 시작하면 홈 화면에서 카톡을 여는 인트로부터 찍음(intro.ts) */
  intro: boolean
}

export const DEVICE_PREFS_DEFAULT: DevicePrefs = {
  device: 'galaxy',
  battery: 92,
  charging: false,
  network: 'lte',
  signal: 4,
  timeMode: 'app',
  timeValue: '09:41',
  timeRunning: true,
  timeSetAt: 0,
  panelCollapsed: false,
  intro: false,
}

const STORAGE_KEY = 'talk-clone.device'

function clampInt(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : fallback
  return Math.min(max, Math.max(min, n))
}

/** 저장된 값(모양이 틀릴 수 있음)을 기본값으로 메워 바른 모양으로 만든다 */
export function normalizePrefs(raw: unknown): DevicePrefs {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<Record<keyof DevicePrefs, unknown>>
  const d = DEVICE_PREFS_DEFAULT
  return {
    device: r.device === 'galaxy' || r.device === 'iphone' || r.device === 'off' ? r.device : d.device,
    battery: clampInt(r.battery, 1, 100, d.battery),
    charging: typeof r.charging === 'boolean' ? r.charging : d.charging,
    network: r.network === 'wifi' || r.network === 'lte' || r.network === '5g' ? r.network : d.network,
    signal: clampInt(r.signal, 0, 4, d.signal),
    timeMode: r.timeMode === 'custom' ? 'custom' : 'app',
    timeValue: typeof r.timeValue === 'string' && parseHHMM(r.timeValue) !== null ? formatHHMM(parseHHMM(r.timeValue) ?? 0) : d.timeValue,
    timeRunning: typeof r.timeRunning === 'boolean' ? r.timeRunning : d.timeRunning,
    timeSetAt: typeof r.timeSetAt === 'number' && Number.isFinite(r.timeSetAt) ? r.timeSetAt : d.timeSetAt,
    panelCollapsed: typeof r.panelCollapsed === 'boolean' ? r.panelCollapsed : d.panelCollapsed,
    intro: typeof r.intro === 'boolean' ? r.intro : d.intro,
  }
}

function readStored(): DevicePrefs {
  try {
    const text = window.localStorage.getItem(STORAGE_KEY)
    return normalizePrefs(text ? JSON.parse(text) : undefined)
  } catch {
    return DEVICE_PREFS_DEFAULT
  }
}

/** 주소의 ?device= 값(검사·비교용). 없으면 undefined */
function deviceFromQuery(): DevicePrefs['device'] | undefined {
  if (typeof window === 'undefined') return undefined
  const v = new URLSearchParams(window.location.search).get('device')
  return v === 'galaxy' || v === 'iphone' || v === 'off' ? v : undefined
}

/**
 * 이 실행 환경에서 기기 모양을 그려도 되는지.
 * 안드로이드 앱(시스템이 그린다)과 캡처 도구(기준 화면과 겹쳐 보는 검사 — 상태바 자리는 비워 둔다)에서는 그리지 않는다.
 * 단, 주소에 ?device= 가 있으면 캡처 도구에서도 그린다(상태바 모양을 기준과 겹쳐 볼 때).
 */
function computeAvailable(): boolean {
  if (typeof window === 'undefined') return false
  if (Capacitor.isNativePlatform()) return false
  if (deviceFromQuery()) return true
  if (window.__DEVICE_INSETS__) return false
  if (new URLSearchParams(window.location.search).has('insets')) return false
  if (navigator.webdriver) return false
  return true
}

export const deviceChromeAvailable = computeAvailable()

const queryDevice = deviceFromQuery()

export const useDevicePrefs = create<DevicePrefs>(() => {
  const stored = readStored()
  return queryDevice ? { ...stored, device: queryDevice } : stored
})

/** 설정을 바꾸고 저장한다(주소의 ?device= 로 연 동안에는 기기 종류만 저장하지 않는다) */
export function setDevicePrefs(patch: Partial<DevicePrefs>): void {
  const next = normalizePrefs({ ...useDevicePrefs.getState(), ...timePatch(useDevicePrefs.getState(), patch, Date.now()) })
  useDevicePrefs.setState(next)
  try {
    const toStore = queryDevice && patch.device === undefined ? { ...next, device: readStored().device } : next
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore))
  } catch {
    // 저장이 막힌 브라우저(사생활 보호 모드 등): 이번에 연 동안만 유지된다
  }
}

/**
 * 시각 설정을 바꿀 때 흐름의 기준점을 맞춘다.
 *  - 시각을 새로 정하거나, 직접 시각으로 바꾸거나, 흐르게 켜면 → 그 순간부터 흐른다(timeSetAt = 지금)
 *  - 흐르던 것을 멈추면 → 그때 보이던 시각에서 멈춘다(timeValue = 지금 보이는 시각)
 */
export function timePatch(prev: DevicePrefs, patch: Partial<DevicePrefs>, realNow: number): Partial<DevicePrefs> {
  const out = { ...patch }
  const valueChanged = patch.timeValue !== undefined && patch.timeValue !== prev.timeValue
  const startsCustom = patch.timeMode === 'custom' && prev.timeMode !== 'custom'
  const nextRunning = patch.timeRunning ?? prev.timeRunning
  if (prev.timeRunning && !nextRunning && !valueChanged) {
    const shown = new Date(customNowMs(prev, realNow))
    out.timeValue = formatHHMM(shown.getHours() * 60 + shown.getMinutes())
  }
  if (valueChanged || startsCustom || (!prev.timeRunning && nextRunning)) out.timeSetAt = realNow
  return out
}

/** 지금 그릴 기기. 그리지 않으면 null */
export function useActiveDevice(): DeviceKind | null {
  const device = useDevicePrefs((s) => s.device)
  return deviceChromeAvailable && device !== 'off' ? device : null
}

export function getActiveDevice(): DeviceKind | null {
  const { device } = useDevicePrefs.getState()
  return deviceChromeAvailable && device !== 'off' ? device : null
}

export const DEVICE_LABEL: Record<DevicePrefs['device'], string> = { galaxy: '갤럭시', iphone: '아이폰', off: '끄기' }
export const NETWORK_LABEL: Record<Network, string> = { wifi: '와이파이', lte: 'LTE', '5g': '5G' }

/** 편집 메뉴에 보일 한 줄 요약. 예) "갤럭시 · 배터리 92% · LTE" */
export function describeDevicePrefs(p: DevicePrefs): string {
  if (p.device === 'off') return '끔 (상태바를 그리지 않음)'
  const time = p.timeMode === 'custom' ? ` · 시각 ${p.timeValue}${p.timeRunning ? '' : '(멈춤)'}` : ''
  return `${DEVICE_LABEL[p.device]} · 배터리 ${p.battery}%${p.charging ? '(충전)' : ''} · ${NETWORK_LABEL[p.network]}${time}`
}
