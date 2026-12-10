// routeTransitions.ts: 어떤 주소 바뀜에 어떤 움직임을 주는지, 곡선·자리 값이 잰 값과 맞는지.
import { describe, expect, it } from 'vitest'
import { cubicBezierAt, exitKindOf, frameAt, PUSH_DOWN, ROOM_EXIT } from '@/app/routeTransitions'

describe('exitKindOf', () => {
  it('방에서 뒤로(POP·REPLACE)는 방 나가기, 새로 여는 것(PUSH)은 없음', () => {
    expect(exitKindOf('/chat/general', '/chats', 'POP')).toBe('room-exit')
    expect(exitKindOf('/chat/general', '/chats', 'REPLACE')).toBe('room-exit')
    expect(exitKindOf('/chat/general', '/search', 'PUSH')).toBeNull()
  })
  it('QR·연락처에서 나가면 아래로 밀기(세 길 모두)', () => {
    expect(exitKindOf('/add-friend/qr', '/friends', 'POP')).toBe('push-down')
    expect(exitKindOf('/add-friend/contact', '/friends', 'REPLACE')).toBe('push-down')
    expect(exitKindOf('/add-friend/contact', '/chats', 'REPLACE')).toBe('push-down')
  })
  it('검색에서 뒤로는 바로 바꾸기, 그 밖은 없음', () => {
    expect(exitKindOf('/search', '/chats', 'POP')).toBe('swap')
    expect(exitKindOf('/chats', '/search', 'PUSH')).toBeNull()
    expect(exitKindOf('/chats', '/chat/general', 'PUSH')).toBeNull()
    expect(exitKindOf('/friends', '/chats', 'PUSH')).toBeNull()
    expect(exitKindOf('/friends', '/add-friend/qr', 'REPLACE')).toBeNull()
    // 경로가 같으면(?·# 만 바뀜) 화면이 바뀌는 것이 아니다
    expect(exitKindOf('/chat/general', '/chat/general', 'POP')).toBeNull()
  })
})

describe('곡선과 자리', () => {
  it('cubicBezierAt 은 양 끝이 0·1 이고 ease-in-out 은 가운데가 0.5', () => {
    expect(cubicBezierAt([0.42, 0, 0.58, 1], 0)).toBe(0)
    expect(cubicBezierAt([0.42, 0, 0.58, 1], 1)).toBe(1)
    expect(cubicBezierAt([0.42, 0, 0.58, 1], 0.5)).toBeCloseTo(0.5, 3)
  })
  it('방 나가기: 앞의 두 잰 점(16ms 296 · 35ms 390.5)에 가깝다', () => {
    const edge = (ms: number) => frameAt('room-exit', cubicBezierAt(ROOM_EXIT.ease, ms / ROOM_EXIT.duration)).leavingX
    expect(Math.abs(edge(16) - 296)).toBeLessThan(15)
    expect(Math.abs(edge(35) - 390.5)).toBeLessThan(20)
  })
  it('방 나가기: 밑 화면 x = −0.25 × (720 − 방 가장자리), 검은 막 = 0.18 × 덮은 비율', () => {
    const f = frameAt('room-exit', 296 / 720)
    expect(f.enteringX).toBeCloseTo(-0.25 * (720 - 296), 6)
    expect(f.dim).toBeCloseTo(0.18 * (1 - 296 / 720), 6)
    expect(frameAt('room-exit', 1)).toMatchObject({ leavingX: 720, dim: 0 })
  })
  it('자리는 진행도에 대해 한 차 함수다(RouteStage 가 처음·끝 두 장면에 같은 곡선을 주는 근거)', () => {
    for (const kind of ['room-exit', 'push-down'] as const) {
      const a = frameAt(kind, 0)
      const b = frameAt(kind, 1)
      for (const p of [0.1, 0.37, 0.5, 0.82]) {
        const f = frameAt(kind, p)
        expect(f.leavingX).toBeCloseTo(a.leavingX + (b.leavingX - a.leavingX) * p, 9)
        expect(f.leavingY).toBeCloseTo(a.leavingY + (b.leavingY - a.leavingY) * p, 9)
        expect(f.enteringX).toBeCloseTo(a.enteringX + (b.enteringX - a.enteringX) * p, 9)
        expect(f.dim).toBeCloseTo(a.dim + (b.dim - a.dim) * p, 9)
      }
    }
  })
  it('아래로 밀기: 0.12초에 70, 1:1채팅 표에 2u 안으로 맞는다', () => {
    const y = (ms: number) => frameAt('push-down', cubicBezierAt(PUSH_DOWN.ease, ms / PUSH_DOWN.duration)).leavingY
    expect(y(120)).toBe(70)
    // 표: 68.142 를 0 으로 +1 @19 · +5 @38 · +15 @54 · +30 @71 · +47 @87 · +61 @104 · +70 @122
    const table: [number, number][] = [
      [19, 1],
      [38, 5],
      [54, 15],
      [71, 30],
      [87, 47],
      [104, 61],
    ]
    for (const [ms, dy] of table) expect(Math.abs(y(ms) - dy)).toBeLessThan(2)
  })
})
