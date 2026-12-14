import { describe, expect, it } from 'vitest'
import { chooseCrop, containRect, detectContent } from '@/app/device/cropVideo'
import { DEVICE_PREFS_DEFAULT, normalizePrefs, timePatch } from '@/app/device/devicePrefs'
import { captureFileName, recordingFileName } from '@/app/device/recorder'
import { customNowMs, formatHHMM, parseHHMM, statusTime } from '@/app/device/statusTime'

describe('statusTime', () => {
  it('12시간제, 오전·오후 없이', () => {
    expect(statusTime(new Date(2026, 11, 14, 16, 41).getTime())).toBe('4:41')
    expect(statusTime(new Date(2026, 11, 14, 0, 5).getTime())).toBe('12:05')
    expect(statusTime(new Date(2026, 11, 14, 12, 0).getTime())).toBe('12:00')
    expect(statusTime(new Date(2026, 11, 14, 7, 8).getTime())).toBe('7:08')
  })
})

describe('직접 정한 휴대폰 시각', () => {
  const at = (h: number, m: number, s = 0) => new Date(2026, 11, 14, h, m, s).getTime()

  it('parseHHMM·formatHHMM', () => {
    expect(parseHHMM('16:41')).toBe(16 * 60 + 41)
    expect(parseHHMM(' 4:05 ')).toBe(4 * 60 + 5)
    expect(parseHHMM('24:00')).toBeNull()
    expect(parseHHMM('4시')).toBeNull()
    expect(formatHHMM(4 * 60 + 5)).toBe('04:05')
  })

  it('멈춤이면 그 시각 그대로, 흐르면 정한 뒤 지난 만큼', () => {
    const t = { timeValue: '16:41', timeRunning: false, timeSetAt: at(9, 0) }
    expect(statusTime(customNowMs(t, at(10, 30)))).toBe('4:41')
    expect(statusTime(customNowMs({ ...t, timeRunning: true }, at(9, 3, 30)))).toBe('4:44')
  })

  it('timePatch: 새로 정하면 그때부터 흐르고, 멈추면 보이던 시각에서 멈춘다', () => {
    const prev = { ...DEVICE_PREFS_DEFAULT, timeMode: 'custom' as const, timeValue: '16:41', timeRunning: true, timeSetAt: at(9, 0) }
    expect(timePatch(prev, { timeValue: '08:00' }, at(9, 10))).toMatchObject({ timeValue: '08:00', timeSetAt: at(9, 10) })
    expect(timePatch(prev, { timeRunning: false }, at(9, 10))).toMatchObject({ timeRunning: false, timeValue: '16:51' })
    const paused = { ...prev, timeRunning: false, timeValue: '16:51' }
    expect(timePatch(paused, { timeRunning: true }, at(11, 0))).toMatchObject({ timeSetAt: at(11, 0) })
    expect(timePatch({ ...prev, timeMode: 'app' }, { timeMode: 'custom' }, at(12, 0))).toMatchObject({ timeSetAt: at(12, 0) })
  })
})

describe('normalizePrefs', () => {
  it('모양이 틀린 값은 기본값으로, 범위 밖 숫자는 끝으로', () => {
    expect(normalizePrefs(undefined)).toEqual(DEVICE_PREFS_DEFAULT)
    expect(normalizePrefs({ device: 'nokia', battery: 300, signal: -2, network: '3g' })).toMatchObject({ device: 'galaxy', battery: 100, signal: 0, network: 'lte' })
    expect(normalizePrefs({ device: 'iphone', battery: 19.6, charging: true })).toMatchObject({ device: 'iphone', battery: 20, charging: true })
    expect(normalizePrefs({ timeMode: 'custom', timeValue: '4:41' })).toMatchObject({ timeMode: 'custom', timeValue: '04:41' })
    expect(normalizePrefs({ timeMode: 'x', timeValue: 'abc' })).toMatchObject({ timeMode: 'app', timeValue: '09:41' })
  })
})

describe('recordingFileName', () => {
  it('형식에 맞는 확장자', () => {
    const d = new Date(2026, 11, 14, 9, 5, 7)
    expect(recordingFileName('video/mp4;codecs=avc1', d)).toBe('talk-clone_20261214_090507.mp4')
    expect(recordingFileName('video/webm', d)).toBe('talk-clone_20261214_090507.webm')
    expect(captureFileName(d)).toBe('talk-clone_20261214_090507.png')
  })
})

describe('녹화 파일 자르기', () => {
  it('containRect: 가로로 긴 영상 가운데에 기기 비율', () => {
    expect(containRect(2560, 1600, 720 / 1600)).toEqual({ x: (2560 - 720) / 2, y: 0, w: 720, h: 1600 })
    expect(containRect(1080, 2400, 720 / 1600)).toEqual({ x: 0, y: 0, w: 1080, h: 2400 })
  })

  it('detectContent: 모든 장에서 검정인 바깥 줄·칸만 띠로 본다', () => {
    const w = 10
    const h = 4
    const make = (fill: (x: number, y: number) => number) => {
      const a = new Uint8ClampedArray(w * h * 4)
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const v = fill(x, y)
          a.set([v, v, v, 255], (y * w + x) * 4)
        }
      return a
    }
    // 가운데 x 3..6 에 밝은 내용. 둘째 장은 x 3 이 어둡지만 첫 장이 밝아 띠가 아니다
    const f1 = make((x) => (x >= 3 && x <= 6 ? 200 : 5))
    const f2 = make((x) => (x >= 4 && x <= 6 ? 200 : 5))
    expect(detectContent([f1, f2], w, h)).toEqual({ x: 3, y: 0, w: 4, h: 4 })
    expect(detectContent([make(() => 0)], w, h)).toBeNull()
  })

  it('chooseCrop: 찾은 사각형이 기기 비율과 맞으면 그것, 아니면 가운데', () => {
    const aspect = 720 / 1600
    expect(chooseCrop(2560, 1600, aspect, { x: 920, y: 0, w: 720, h: 1600 })).toEqual({ x: 920, y: 0, w: 720, h: 1600 })
    // 다른 기기 비율이어도 4% 안이면 찾은 화면 그대로(위아래를 깎지 않는다)
    expect(chooseCrop(2560, 1600, 390 / 844, { x: 920, y: 0, w: 720, h: 1600 })).toEqual({ x: 920, y: 0, w: 720, h: 1600 })
    // 1% 안의 어긋남(찾기 배율 때문)은 가운데를 지킨 채 기기 비율로
    expect(chooseCrop(2560, 1600, aspect, { x: 921, y: 0, w: 718, h: 1600 })).toEqual({ x: 920, y: 0, w: 720, h: 1600 })
    // 비율이 크게 다르면(전체 화면이 아니었던 녹화) 가운데를 기기 비율로
    expect(chooseCrop(2560, 1600, aspect, { x: 0, y: 0, w: 2560, h: 1600 })).toEqual({ x: 920, y: 0, w: 720, h: 1600 })
    // 자른 폭·높이는 짝수(영상 인코더가 받는 크기)
    const r = chooseCrop(1001, 2001, aspect, null)
    expect(r.w % 2).toBe(0)
    expect(r.h % 2).toBe(0)
  })
})
