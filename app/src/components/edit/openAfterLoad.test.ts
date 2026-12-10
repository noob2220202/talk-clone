// 읽은 뒤 여는 시트의 겹침 막기(openAfterLoad). 방·말풍선 시트가 이것을 쓴다.
import { describe, expect, it, vi } from 'vitest'
import { openAfterLoad } from '@/components/edit/openAfterLoad'

const MESSAGES = { missing: '없음', fail: '실패' }

describe('openAfterLoad', () => {
  it('읽는 동안 들어온 요청은 버리고(종류가 달라도), 다 읽은 뒤에는 다시 연다', async () => {
    const opened: string[] = []
    let finish: (v: string) => void = () => undefined
    const first = openAfterLoad(
      () => new Promise<string>((resolve) => (finish = resolve)),
      (v) => opened.push(v),
      MESSAGES,
    )
    const load2 = vi.fn(() => Promise.resolve('둘째'))
    await openAfterLoad(load2, (v) => opened.push(v), MESSAGES)
    // 버린 요청은 읽지도 않는다
    expect(load2).not.toHaveBeenCalled()
    finish('첫째')
    await first
    expect(opened).toEqual(['첫째'])
    await openAfterLoad(
      () => Promise.resolve('셋째'),
      (v) => opened.push(v),
      MESSAGES,
    )
    expect(opened).toEqual(['첫째', '셋째'])
  })

  it('없거나 읽기에 실패해도 막음이 풀린다(열지 않는다)', async () => {
    const open = vi.fn()
    await openAfterLoad(() => Promise.resolve(undefined), open, MESSAGES)
    await openAfterLoad(() => Promise.reject(new Error('x')), open, MESSAGES)
    expect(open).not.toHaveBeenCalled()
    await openAfterLoad(() => Promise.resolve(1), open, MESSAGES)
    expect(open).toHaveBeenCalledWith(1)
  })
})
