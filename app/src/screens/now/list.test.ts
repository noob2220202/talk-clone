import { describe, expect, it } from 'vitest'
import { NOW_AD_SETS, sanitizeAds, sanitizeBanner, sanitizeRows, type NowAd, type OpenChatRow } from '@/screens/now/content'
import { buildItems } from '@/screens/now/list'
import { buildSampleRows } from '@/screens/now/sample'
import { formatListTime } from '@/lib/time'

function row(id: string, at: number): OpenChatRow {
  return {
    id,
    title: id,
    avatar: { kind: 'default', tone: 'blue' },
    host: false,
    memberCount: 0,
    muted: false,
    preview: '',
    sticker: '',
    at,
    unread: 0,
    fresh: false,
    dimmed: false,
    openId: '',
  }
}

function ad(afterRows: number, title = `ad${afterRows}`): NowAd {
  return { afterRows, logo: '', title, advertiser: '', action: '' }
}

const labels = (items: ReturnType<typeof buildItems>) => items.map((it) => (it.kind === 'row' ? it.row.id : it.ad.title))

describe('buildItems', () => {
  it('줄을 늦은 시각 순으로 놓고 광고를 afterRows 자리에 끼운다', () => {
    const rows = [row('b', 2), row('a', 3), row('c', 1)]
    expect(labels(buildItems(rows, [ad(2), ad(0)]))).toEqual(['ad0', 'a', 'b', 'ad2', 'c'])
  })

  it('줄이 모자라면 그 광고는 넣지 않는다(빈 계정이면 광고 줄 없음)', () => {
    expect(labels(buildItems([], [ad(2), ad(6)]))).toEqual([])
    expect(labels(buildItems([row('a', 1), row('b', 0)], [ad(2), ad(3)]))).toEqual(['a', 'b', 'ad2'])
  })

  it('같은 자리의 광고는 묶음 순서대로', () => {
    expect(labels(buildItems([row('a', 1)], [ad(1, 'x'), ad(1, 'y')]))).toEqual(['a', 'x', 'y'])
  })

  it('#22 의 순서: 방 2줄, 광고, 방 4줄, 광고', () => {
    const items = buildItems(buildSampleRows(new Date(2026, 11, 9, 19, 8).getTime()), NOW_AD_SETS.shot.ads)
    expect(items.slice(0, 8).map((it) => it.kind)).toEqual(['row', 'row', 'ad', 'row', 'row', 'row', 'row', 'ad'])
    // video1 t113: 9번째 방 다음(12번째 칸)에 1336 광고
    expect(items[11].kind).toBe('ad')
  })
})

describe('예시 줄', () => {
  it('캡처 시계(2026-12-09 19:08)에서 기준과 같은 날짜 표기', () => {
    const at = new Date(2026, 11, 9, 19, 8).getTime()
    const times = buildSampleRows(at).map((r) => formatListTime(r.at, at))
    expect(times.slice(0, 6)).toEqual(['어제', '11월 21일', '11월 21일', '11월 19일', '11월 19일', '11월 18일'])
    expect(times.slice(6, 12)).toEqual(['11월 11일', '11월 6일', '10월 22일', '8월 31일', '8월 18일', '8월 12일'])
    expect(times.slice(-6)).toEqual(['2025.12.15', '2025.12.01', '2025.11.18', '2025.07.10', '2025.06.19', '2025.02.05'])
  })
})

describe('sanitize', () => {
  it('꼴이 틀린 줄은 빼거나 빈 값으로', () => {
    const rows = sanitizeRows([null, 3, { id: 'x', title: 5, memberCount: -3, unread: 1e9, avatar: { kind: 'nope' } }])
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ id: 'x', title: '', memberCount: 0, unread: 99_999, avatar: { kind: 'default', tone: 'blue' } })
    expect(sanitizeRows('nope')).toEqual([])
  })

  it('배너 제목 크기: 범위(10~36) 안의 수만 받고, 없거나(이 칸이 생기기 전에 저장한 배너) 틀리면 기본값의 크기', () => {
    const base = NOW_AD_SETS.video3b.banner
    expect(base.titleSize).toBe(27)
    expect(sanitizeBanner({ ...base, titleSize: 30 }, base).titleSize).toBe(30)
    expect(sanitizeBanner({ ...base, titleSize: 99 }, base).titleSize).toBe(27)
    expect(sanitizeBanner({ ...base, titleSize: Number.NaN }, base).titleSize).toBe(27)
    expect(sanitizeBanner({ title: '제목' }, NOW_AD_SETS.shot.banner)).toMatchObject({ title: '제목', titleSize: 27.5 })
  })

  it('광고가 배열이 아니면 기본값', () => {
    expect(sanitizeAds({}, NOW_AD_SETS.shot.ads)).toEqual(NOW_AD_SETS.shot.ads)
    expect(sanitizeAds([{ afterRows: 2.7, title: 't' }], [])).toEqual([{ afterRows: 2, logo: '', title: 't', advertiser: '', action: '' }])
  })
})
