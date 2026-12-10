import { describe, expect, it } from 'vitest'
import { maskName } from '@/screens/pay/maskName'

describe('maskName', () => {
  it('3글자 이상은 첫·끝 글자만 남긴다', () => {
    expect(maskName('홍길동')).toBe('홍*동')
    expect(maskName('남궁가나')).toBe('남**나')
  })
  it('2글자는 첫 글자 + *', () => {
    expect(maskName('가나')).toBe('가*')
  })
  it('1글자·빈 이름은 그대로, 앞뒤 띄어쓰기는 뺀다', () => {
    expect(maskName('가')).toBe('가')
    expect(maskName('')).toBe('')
    expect(maskName(' 홍길동 ')).toBe('홍*동')
  })
  it('그림 글자(이모지)도 한 글자로 센다', () => {
    expect(maskName('가😀나')).toBe('가*나')
  })
})
