import { describe, expect, it } from 'vitest'
import { compareNames, findMatch, getChosung, indexKeyOf, INDEX_BAR_LABELS, initialOf, matchesQuery, sortByName } from '@/lib/hangul'

describe('초성', () => {
  it('음절·자음 낱자·그 밖', () => {
    expect(initialOf('홍')).toBe('ㅎ')
    expect(initialOf('까')).toBe('ㄲ')
    expect(initialOf('ㄱ')).toBe('ㄱ')
    expect(initialOf('A')).toBeNull()
    expect(getChosung('홍길동 A1')).toBe('ㅎㄱㄷ A1')
  })
})

describe('색인 칸', () => {
  it('한글은 14개 자음, 된소리는 예사소리 칸', () => {
    expect(indexKeyOf('김민준')).toBe('ㄱ')
    expect(indexKeyOf('꽃님')).toBe('ㄱ')
    expect(indexKeyOf('ㅎㅎ')).toBe('ㅎ')
    expect(indexKeyOf('ㄱ.공부')).toBe('ㄱ')
    expect(indexKeyOf('짱구')).toBe('ㅈ')
  })
  it('영문은 대문자, 나머지는 #', () => {
    expect(indexKeyOf('ian')).toBe('I')
    expect(indexKeyOf('Zoe')).toBe('Z')
    expect(indexKeyOf('1004')).toBe('#')
    expect(indexKeyOf('★반장')).toBe('#')
    expect(indexKeyOf('')).toBe('#')
  })
  it('막대 글자는 영상에서 읽은 19개', () => {
    expect(INDEX_BAR_LABELS.join('')).toBe('ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎAFOZ#')
  })
})

describe('이름 정렬', () => {
  // 영상(video1 t012~t016)의 ㄱ·ㅇ 칸에서 본 순서 규칙을 더미 이름으로 확인한다(실제 이름은 옮기지 않는다).
  it('ㄱ 칸: 자음 낱자 이름이 같은 초성 음절들 앞·사이에 온다', () => {
    const names = ['가빈', 'ㄱㅈ', '가람', 'ㄱ서', 'ㄱ박', 'ㄱㄴ', 'ㄱ.나']
    expect(sortByName(names, (n) => n)).toEqual(['ㄱ.나', 'ㄱㄴ', 'ㄱ박', 'ㄱ서', 'ㄱㅈ', '가람', '가빈'])
  })
  it('ㅇ 칸: 낱자 하나 → 공백 → 낱자 여럿 → 음절', () => {
    expect(sortByName(['오리온', 'ㅇㄷㄹ', 'ㅇ ㄱ', 'ㅇ'], (n) => n)).toEqual(['ㅇ', 'ㅇ ㄱ', 'ㅇㄷㄹ', '오리온'])
  })
  it('한글 → 영문 → 기호(색인 막대 순서)', () => {
    expect(sortByName(['Zoe', '#동기', '홍길동', 'Ian', '1004', '김민준'], (n) => n)).toEqual([
      '김민준',
      '홍길동',
      'Ian',
      'Zoe',
      '#동기',
      '1004',
    ])
    expect(compareNames('하', 'A')).toBeLessThan(0)
  })
})

describe('검색', () => {
  it('부분 일치', () => {
    expect(findMatch('가을남쪽바다사진관', '남')).toEqual({ start: 2, end: 3 })
    expect(matchesQuery('박남희', '남희')).toBe(true)
    expect(matchesQuery('박남희', '김')).toBe(false)
  })
  it('초성 검색과 섞인 검색어', () => {
    expect(findMatch('박남희', 'ㄴㅎ')).toEqual({ start: 1, end: 3 })
    expect(matchesQuery('홍길동', 'ㅎㄱㄷ')).toBe(true)
    expect(matchesQuery('홍길동', '홍ㄱ')).toBe(true)
    expect(matchesQuery('홍길동', 'ㄱㅎ')).toBe(false)
  })
  it('영문은 대소문자 무시, 빈 검색어는 맞지 않음', () => {
    expect(matchesQuery('Ian', 'ia')).toBe(true)
    expect(matchesQuery('Ian', '  ')).toBe(false)
  })
  it('이모지(두 칸짜리 글자)가 앞에 있어도 위치가 맞다', () => {
    const target = '🎉행사 안내'
    const m = findMatch(target, '안내')
    expect(m && target.slice(m.start, m.end)).toBe('안내')
  })
})
