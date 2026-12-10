// routeTransitions.ts: 어떤 주소 바뀜에 어떤 움직임을 주는지, 시간표가 잰 값과 맞는지.
import { describe, expect, it } from 'vitest'
import {
  DRAWER,
  FADE,
  FADE_BACK,
  FRAME_MS,
  motionDuration,
  motionOf,
  PUSH_DOWN,
  RISE,
  ROOM_EXIT,
  type Track,
  trackAt,
  trackDuration,
} from '@/app/routeTransitions'

const kind = (from: string, to: string, action: 'PUSH' | 'POP' | 'REPLACE') => motionOf(from, to, action)?.kind ?? null

describe('motionOf — 어느 길에 어떤 움직임', () => {
  it('방·오픈채팅방에서 뒤로(POP·REPLACE)는 방 나가기, 방에서 새로 여는 것은 길마다 다름', () => {
    expect(kind('/chat/general', '/chats', 'POP')).toBe('room-exit')
    expect(kind('/chat/general', '/chats', 'REPLACE')).toBe('room-exit')
    expect(kind('/open/open-1', '/now', 'POP')).toBe('room-exit')
    expect(kind('/chat/general', '/search', 'PUSH')).toBeNull()
    expect(kind('/chat/general', '/chat/general/menu', 'PUSH')).toBe('drawer-in')
    expect(kind('/chat/general/menu', '/chat/general', 'POP')).toBe('drawer-out')
    expect(kind('/chat/general', '/profile/friend-general', 'PUSH')).toBe('rise')
  })
  it('QR·연락처·카카오톡 ID 에서 나가면 아래로 밀기(세 길 모두)', () => {
    expect(kind('/add-friend/qr', '/friends', 'POP')).toBe('push-down')
    expect(kind('/add-friend/contact', '/friends', 'REPLACE')).toBe('push-down')
    expect(kind('/add-friend/contact', '/chats', 'PUSH')).toBe('push-down')
    expect(kind('/add-friend/id', '/friends', 'POP')).toBe('push-down')
  })
  it('검색·설정·프로필 묶음에서 뒤로는 아래로 밀기, 새로 여는 것은 아님', () => {
    expect(kind('/search', '/friends', 'POP')).toBe('push-down')
    expect(kind('/search', '/chat/general', 'PUSH')).toBeNull()
    expect(kind('/settings', '/more', 'POP')).toBe('push-down')
    expect(kind('/profile/me', '/friends', 'POP')).toBe('push-down')
    expect(kind('/profile/me/edit', '/profile/me', 'POP')).toBe('push-down')
    expect(kind('/profile/friend-general', '/chat/general', 'POP')).toBe('push-down')
    expect(kind('/profile/friend-general/photo', '/profile/friend-general', 'POP')).toBe('push-down')
    expect(kind('/profile/friend-general/posts', '/profile/friend-general', 'REPLACE')).toBe('push-down')
  })
  it('올라오기·옅어지기·송금에서 뒤로', () => {
    expect(kind('/more', '/settings', 'PUSH')).toBe('rise')
    expect(kind('/profile/me', '/profile/me/edit', 'PUSH')).toBe('rise')
    expect(kind('/profile/friend-general', '/profile/friend-general/photo', 'PUSH')).toBe('rise')
    expect(kind('/friends', '/search', 'PUSH')).toBe('fade')
    expect(kind('/friends', '/profile/me', 'PUSH')).toBe('fade')
    expect(kind('/pay/send/friend-general', '/profile/friend-general', 'POP')).toBe('fade-back')
  })
  it('기준에서 한 프레임에 바뀌는 길·자료가 없는 길은 움직임 없음', () => {
    expect(kind('/chats', '/search', 'PUSH')).toBeNull()
    expect(kind('/chats', '/chat/general', 'PUSH')).toBeNull()
    expect(kind('/now', '/open/open-1', 'PUSH')).toBeNull()
    expect(kind('/friends', '/add-friend/qr', 'PUSH')).toBeNull()
    expect(kind('/friends/add', '/add-friend/id', 'REPLACE')).toBeNull()
    expect(kind('/profile/friend-general', '/pay/send/friend-general', 'PUSH')).toBeNull()
    expect(kind('/friends', '/profile/friend-general', 'PUSH')).toBeNull()
    expect(kind('/friends', '/chats', 'PUSH')).toBeNull()
    expect(kind('/more', '/friends', 'POP')).toBeNull()
    // 경로가 같으면(?·# 만 바뀜) 화면이 바뀌는 것이 아니다
    expect(kind('/chat/general', '/chat/general', 'POP')).toBeNull()
    expect(kind('/more', '/more', 'PUSH')).toBeNull()
  })
  it('쌓는 차례와 숨김: 새 화면이 위인 것은 올라오기·옅어지기·서랍 열기, 숨겨 두는 것은 아래로 밀기뿐', () => {
    expect(motionOf('/more', '/settings', 'PUSH')).toMatchObject({ enteringOnTop: true, hidesEntering: false })
    expect(motionOf('/friends', '/search', 'PUSH')).toMatchObject({ enteringOnTop: true, hidesEntering: false })
    expect(motionOf('/chat/general', '/chat/general/menu', 'PUSH')).toMatchObject({ enteringOnTop: true, hidesEntering: false })
    expect(motionOf('/chat/general/menu', '/chat/general', 'POP')).toMatchObject({ enteringOnTop: false, hidesEntering: false })
    expect(motionOf('/chat/general', '/chats', 'POP')).toMatchObject({ enteringOnTop: false, hidesEntering: false })
    expect(motionOf('/settings', '/more', 'POP')).toMatchObject({ enteringOnTop: false, hidesEntering: true, settle: PUSH_DOWN.settle })
  })
})

/** 기록 하나: [프레임 번호 k, 잰 값] — 녹화에서 빠진 프레임은 건너뛴 k */
function expectRecording(track: Track, rec: [number, number][], tol: number) {
  for (const [k, v] of rec) expect(Math.abs(trackAt(track, k * FRAME_MS) - v)).toBeLessThanOrEqual(tol)
}

describe('시간표 — 잰 값', () => {
  it('trackAt 은 점 사이를 직선으로 잇고 끝난 뒤에는 끝 값', () => {
    const t: Track = [
      [0, 10],
      [100, 20],
    ]
    expect(trackAt(t, -5)).toBe(10)
    expect(trackAt(t, 50)).toBe(15)
    expect(trackAt(t, 500)).toBe(20)
  })
  it('방 나가기: video3 ← · 밀어서 뒤로, video1 ← 가 한 표에 맞고 약 0.17초', () => {
    expectRecording(ROOM_EXIT.edge, [[1, 296], [3, 475], [4, 541], [5, 598], [6, 640], [7, 673], [8, 697], [9, 713]], 0.5) // video3 f4366~f4373
    expectRecording(ROOM_EXIT.edge, [[1, 296], [2, 391], [4, 541]], 0.5) // video3 k103 f4101 · f4102 · f4104
    expectRecording(ROOM_EXIT.edge, [[1, 296], [2, 390.5], [3, 471]], 4.5) // video1 71.886 · 71.905 · 72.019
    expect(trackDuration(ROOM_EXIT.edge)).toBeCloseTo(10 * FRAME_MS, 6)
  })
  it('방 나가기: 밑 화면 x = −0.25 × (720 − 방 가장자리), 검은 막 = 0.18 × 덮은 비율', () => {
    const m = motionOf('/chat/general', '/chats', 'POP')
    expect(m?.kind).toBe('room-exit')
    const t = 2 * FRAME_MS
    const edge = trackAt(ROOM_EXIT.edge, t)
    expect(trackAt(m!.entering!.x!, t)).toBeCloseTo(-0.25 * (720 - edge), 6)
    expect(trackAt(m!.dim!, t)).toBeCloseTo(0.18 * (1 - edge / 720), 6)
    expect(trackAt(m!.entering!.x!, 1000)).toBeCloseTo(0, 9)
    expect(trackAt(m!.dim!, 1000)).toBe(0)
  })
  it('아래로 밀기: 7프레임에 70, 다음 화면은 −11.25 에서 8프레임에 0(여러 기록과 1.5u 안)', () => {
    expect(trackAt(PUSH_DOWN.y, trackDuration(PUSH_DOWN.y))).toBe(70)
    expect(trackDuration(PUSH_DOWN.y)).toBeCloseTo(7 * FRAME_MS, 6)
    expectRecording(PUSH_DOWN.y, [[1, 1], [2, 5], [3, 15], [4, 31], [5, 47], [6, 61], [7, 70]], 1) // video3 설정 ← f3283~f3288
    expectRecording(PUSH_DOWN.y, [[1, 1], [2, 5.25], [4, 30.25], [5, 47.25], [7, 70]], 0.5) // video3 카카오톡 ID f0552~f0556
    expectRecording(PUSH_DOWN.settle, [[0, -11.25], [1, -8.25], [3, -4.25], [4, -3], [5, -2], [7, -0.75], [8, 0]], 0.01) // video3 내 프로필 ← f0868~
    expectRecording(PUSH_DOWN.settle, [[0, -11], [1, -8], [3, -4.25], [4, -3], [5, -2], [6, -1], [7, -0.75], [8, 0]], 0.5) // video3 카카오톡 ID f0557~
    expectRecording(PUSH_DOWN.settle, [[0, -10.75], [1, -7.5], [2, -6], [3, -4.5], [4, -3], [5, -1.75], [6, -1.25], [8, 0]], 0.75) // video1 연락처 → 1:1채팅
    expect(trackDuration(PUSH_DOWN.settle)).toBeCloseTo(8 * FRAME_MS, 6)
  })
  it('올라오기: 설정·방 → 프로필·사진 크게의 기록이 한 표에 1u 안, 약 0.37초. 불투명도는 4프레임에 1', () => {
    expectRecording(RISE.y, [[3, 125], [4, 95.5], [5, 74.25], [6, 59.5], [7, 48], [8, 38.75], [9, 31.25], [10, 25.5], [11, 20.5], [13, 13], [14, 10], [15, 7.5], [16, 5.75], [17, 4], [18, 2.75], [19, 1.75], [20, 1], [21, 0.25], [22, 0]], 0.01) // 설정 f3098~f3116
    expectRecording(RISE.y, [[0, 268.5], [1, 225.25], [2, 171], [3, 125], [4, 95.25], [5, 74.25], [6, 59.75], [8, 38.75], [9, 31.25], [10, 25.75], [11, 20.25], [12, 16.25], [14, 10], [15, 7.75], [16, 5.75], [17, 4], [19, 1.75], [21, 0.25], [22, 0]], 0.5) // 방 → 친구 프로필 f1021~f1039
    expectRecording(RISE.y, [[1, 222], [3, 124.75], [4, 94], [6, 60], [7, 47], [9, 31], [10, 25], [11, 19.75], [13, 12.75], [14, 9.75], [15, 7.5], [17, 3.75], [18, 2.75], [20, 0.75], [22, 0]], 3.5) // 사진 크게 f3933~f3947
    expect(trackDuration(RISE.y)).toBeCloseTo(22 * FRAME_MS, 6)
    expectRecording(RISE.opacity, [[0, 0.43], [1, 0.69], [2, 0.86], [3, 0.94], [4, 1]], 0.011) // 방 → 친구 프로필
    expect(trackAt(RISE.leavingY, 1000)).toBe(-34)
  })
  it('옅어지기·송금에서 뒤로·서랍: 끝 값과 길이', () => {
    expectRecording(FADE.opacity, [[0, 0.41], [1, 0.71], [2, 0.87], [3, 0.96], [4, 1]], 0.011) // 친구 탭 → 검색
    expectRecording(FADE.opacity, [[0, 0.4], [1, 0.73], [2, 0.88], [3, 0.955], [4, 0.985], [5, 1]], 0.011) // 친구 탭 → 내 프로필
    expect(trackAt(FADE_BACK.opacity, 0)).toBe(0.01)
    expect(trackAt(FADE_BACK.opacity, 1000)).toBe(1)
    expect(trackDuration(FADE_BACK.opacity)).toBeCloseTo(11 * FRAME_MS, 6)
    expect(DRAWER.duration).toBeCloseTo(300, 6)
    const drawerIn = motionOf('/chat/general', '/chat/general/menu', 'PUSH')!.entering!.x!
    expect(trackAt(drawerIn, 0)).toBe(720)
    expect(trackAt(drawerIn, FRAME_MS)).toBeCloseTo(680, 6) // 프레임마다 40(f4218~f4223)
    expect(trackAt(drawerIn, DRAWER.duration)).toBe(0)
    const drawerOut = motionOf('/chat/general/menu', '/chat/general', 'POP')!.leaving!.x!
    expect(trackAt(drawerOut, 17 * FRAME_MS)).toBeCloseTo(680, 6) // f4341 683
  })
  it('motionDuration 은 가장 긴 층(자리 잡기 제외)', () => {
    expect(motionDuration(motionOf('/more', '/settings', 'PUSH')!)).toBeCloseTo(22 * FRAME_MS, 6)
    expect(motionDuration(motionOf('/settings', '/more', 'POP')!)).toBeCloseTo(7 * FRAME_MS, 6)
    expect(motionDuration(motionOf('/chat/general', '/chats', 'POP')!)).toBeCloseTo(10 * FRAME_MS, 6)
  })
})
