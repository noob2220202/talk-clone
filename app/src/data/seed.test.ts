import { describe, expect, it } from 'vitest'
import { previewText } from '@/data/preview'
import { buildSeed } from '@/data/seed'
import { FRIEND_COUNT } from '@/data/seed/friends'
import { EMPTY_ROOM_FRIEND_PHONE, PURPLE_FRIEND_PHONE } from '@/data/seed/friend-add'
import { POSTS } from '@/data/seed/feed'
import { FRIEND_ID, ROOM_ID } from '@/data/seed/ids'
import { PROFILE_POSTS } from '@/data/seed/profile'
import type { ChatRoom, Friend } from '@/data/types'
import { indexKeyOf, matchesQuery, sortByName } from '@/lib/hangul'
import { formatClock, formatListTime, formatPostTime, monthDayKey } from '@/lib/time'

const NOW = Date.parse('2026-12-09T19:08:00+09:00')
const seed = buildSeed(NOW)

/** 채팅 탭 목록 순서(hooks.ts useRooms 와 같은 규칙) */
function listRooms(state: 'screenshot' | 'video' = 'screenshot') {
  return buildSeed(NOW, state)
    .rooms.filter((r) => r.lastMessageAt !== undefined)
    .sort((a, b) => (b.lastMessageAt ?? 0) - (a.lastMessageAt ?? 0))
}

/** 미리보기 줄 모양: '1' 한 줄 · '1+…' 둘째 줄이 비어 말줄임만 · '2' 두 줄 이상 */
function previewShape(text: string): string {
  const lines = text.split('\n')
  if (lines.length === 1) return '1'
  return lines[1] === '' ? '1+…' : '2'
}

/** 친구 줄의 그림: 사진 자리 'photo' 또는 기본 그림의 색 */
function face(f: Friend): string {
  return f.avatar.kind === 'default' ? f.avatar.tone : f.avatar.kind === 'placeholder' ? 'photo' : f.avatar.kind
}

const sortedFriends = sortByName(seed.friends, (f) => f.name)

describe('더미는 매번 같다', () => {
  it('같은 시각이면 결과가 똑같다', () => {
    expect(buildSeed(NOW)).toEqual(buildSeed(NOW))
  })
  it('다른 날 심어도 이름·방 구성은 같다(시각만 옮겨 간다)', () => {
    const b = buildSeed(NOW + 3 * 86_400_000)
    expect(b.friends.map((f) => f.name)).toEqual(seed.friends.map((f) => f.name))
    expect(b.rooms.map((r) => r.id)).toEqual(seed.rooms.map((r) => r.id))
  })
  it('두 상태(스크린샷·영상)는 안 읽은 수만 다르다', () => {
    const video = buildSeed(NOW, 'video')
    expect(video.messages).toEqual(seed.messages)
    expect(video.rooms.map(({ unreadCount: _u, ...r }) => r)).toEqual(seed.rooms.map(({ unreadCount: _u, ...r }) => r))
  })
})

describe('수량은 기준과 같다', () => {
  it('친구 1496 (video1 "친구 1496"), id 는 겹치지 않는다', () => {
    expect(FRIEND_COUNT).toBe(1496)
    expect(seed.friends).toHaveLength(1496)
    expect(new Set(seed.friends.map((f) => f.id)).size).toBe(1496)
  })
  it('업데이트 프로필 13, 오늘 생일 5 (friends.jpg)', () => {
    expect(seed.friends.filter((f) => f.profileUpdatedAt !== undefined)).toHaveLength(13)
    expect(seed.friends.filter((f) => f.birthday === monthDayKey(NOW))).toHaveLength(5)
  })
  it('채팅 탭 안 읽은 수 합 124, 영상 상태 128', () => {
    const sum = (state: 'screenshot' | 'video') => buildSeed(NOW, state).rooms.reduce((s, r) => s + r.unreadCount, 0)
    expect(sum('screenshot')).toBe(124)
    expect(sum('video')).toBe(128)
  })
  it('ARCHITECTURE 8절의 방 id 가 있다', () => {
    const ids = seed.rooms.map((r) => r.id)
    for (const id of Object.values(ROOM_ID)) expect(ids).toContain(id)
    expect(seed.messages.filter((m) => m.roomId === ROOM_ID.empty)).toHaveLength(0)
  })
  it('기준 인물·문장을 쓰지 않는다: 나는 홍길동, 설정 화면의 번호·이메일은 가짜 값(0 으로 채운 번호, example.com)', () => {
    expect(seed.me.name).toBe('홍길동')
    expect(seed.me.phone).toBe('+82 10-0000-0000')
    expect(seed.me.email).toBe('gildong.hong@example.com')
  })
})

describe('알림톡·오픈채팅은 없다(사용자 결정)', () => {
  it('방 종류는 1:1·여럿·팀·채널뿐이고, 알림톡·오픈채팅 방 id 가 없다', () => {
    for (const r of seed.rooms) expect(['direct', 'group', 'team', 'channel']).toContain(r.kind)
    const ids = seed.rooms.map((r) => r.id)
    for (const id of ['alimtalk', 'open-1', 'open-2']) expect(ids).not.toContain(id)
    expect(seed.messages.some((m) => ['alimtalk', 'open-1', 'open-2'].includes(m.roomId))).toBe(false)
  })
  it('알림톡·오픈채팅에만 쓰던 값(인증 표시·닫힌 방·댓글 수)이 없다', () => {
    for (const r of seed.rooms) {
      expect(r).not.toHaveProperty('verified')
      expect(r).not.toHaveProperty('closed')
    }
    for (const m of seed.messages) expect(m).not.toHaveProperty('commentCount')
  })
})

describe('채팅 목록의 줄 구성(chats.jpg + video1 t074~t078)', () => {
  // [id, 시각 표기, 안 읽은 수, 미리보기 줄 모양]
  const expected: [string, string, number, string][] = [
    ['library', '오후 2:03', 0, '1+…'],
    ['direct-a', '오전 8:43', 2, '1'],
    ['gift', '오전 8:42', 6, '1'],
    ['kfc', '오전 8:00', 3, '2'],
    ['general', '어제', 0, '1'],
    ['wallet', '어제', 0, '1'],
    ['group-club', '어제', 4, '1+…'],
    ['direct-b', '12월 7일', 0, '1'],
    ['team-1', '12월 7일', 7, '1'],
    ['direct-c', '12월 7일', 0, '1'],
    ['direct-d', '12월 7일', 0, '1'],
    ['burgerking', '12월 7일', 6, '1'],
    ['baemin-gift', '12월 6일', 1, '2'],
    ['kakaopay', '12월 6일', 2, '2'],
    ['orzo', '12월 4일', 1, '1+…'],
    ['kakaobank', '12월 4일', 4, '1+…'],
    ['moneytree', '12월 4일', 1, '1+…'],
    ['hanamoney', '12월 4일', 3, '2'],
    ['teacher-a', '12월 4일', 0, '1'],
    ['store-sale', '12월 3일', 0, '2'],
    ['unipass', '12월 3일', 1, '1+…'],
    ['teacher-b', '12월 2일', 1, '1'],
    ['meritz', '12월 2일', 1, '2'],
    ['smokylab', '12월 2일', 1, '1+…'],
    ['team-2', '12월 2일', 4, '1'],
    ['iwinv', '12월 2일', 4, '2'],
  ]
  it('위에서부터 26줄', () => {
    const rows = listRooms().slice(0, expected.length)
    expect(
      rows.map((r) => [r.id, formatListTime(r.lastMessageAt ?? 0, NOW), r.unreadCount, previewShape(previewText(r.last ?? { kind: 'text' }))]),
    ).toEqual(expected)
  })
  it('맨 위 줄은 일반 더미 방: 영상 상태에서만 안 읽은 수 4', () => {
    expect(listRooms('video')[0]).toMatchObject({ id: ROOM_ID.top, kind: 'channel', unreadCount: 4 })
    expect(listRooms('video').slice(1).map((r) => r.unreadCount)).toEqual(listRooms().slice(1).map((r) => r.unreadCount))
  })
  it('명세 4절의 이름·미리보기', () => {
    const byId = new Map(listRooms().map((r) => [r.id, r]))
    const row = (id: string) => [byId.get(id)?.title, previewText(byId.get(id)?.last ?? { kind: 'text' }).split('\n').slice(0, 2)]
    expect(row('direct-a')).toEqual(['윤재민', ['내일 저녁 7시에 밥 먹을래?']])
    expect(byId.get('general')?.title).toBe('하늘')
    expect(row('group-club')).toEqual(['주말 보드게임 모임', ['모임 장소가 카페로 바뀌었어요.', '']])
    // direct-b·team-1·direct-c·store-sale·teacher-b·team-2 는 2차 검증의 개인정보 점검으로 새로 지었다(줄 수·말줄임 모양은 그대로)
    // direct-a·group-club·team-1·teacher-a·teacher-b 의 이름은 2차 개인정보 재점검(2026-12-10)에서 다시 지었다(기준 이름의 짜임을 따르지 않게)
    expect(row('direct-b')).toEqual(['박세아', ['오']])
    expect(row('team-1')).toEqual(['배드민턴 번개', ['굿']])
    expect(row('direct-c')).toEqual(['이수진', ['사진 잘 받았어!']])
    expect(row('direct-d')).toEqual(['최유나', ['고마워']])
    expect(row('baemin-gift')[1]).toEqual(['지수님께 보낼 선물을 구매 완료했어요.', '받는 분이 등록할 수 있도록 선물 링크를'])
    expect(row('hanamoney')[1]).toEqual(['김*수님의 소중한 하나머니가 잠자고', '있어요. (12월 03일 기준)'])
    expect(row('teacher-a')).toEqual(['민서 엄마', ['내일 준비물 다시 알려주세요']])
    expect(row('store-sale')).toEqual(['오늘의 추천 상품 한 번 보세요🛍️', ['이번 주 새 상품 안내드려요', '편하실 때 둘러보세요']])
    expect(row('teacher-b')).toEqual(['피아노 학원', ['고생 많으셨어요!']])
    expect(row('team-2')).toEqual(['주말 아침 풋살 축구 동호회 연락방', ['구장 예약했어요']])
    expect(row('iwinv')[1]).toEqual(['[홍길동님] 2026년 12월 서버 이용료', '3,300원이 결제되었습니다.'])
  })
  it('1:1 방의 이름·그림은 상대 친구의 것', () => {
    const friends = new Map(seed.friends.map((f) => [f.id, f]))
    const direct = seed.rooms.filter((r): r is ChatRoom & { friendId: string } => r.kind === 'direct' && !!r.friendId)
    expect(direct.length).toBeGreaterThan(0)
    for (const r of direct) {
      expect(r.title).toBe(friends.get(r.friendId)?.name)
      expect(r.avatar).toEqual(friends.get(r.friendId)?.avatar)
    }
  })
  it('일반 채팅방의 마지막은 이모티콘 → "이모티콘을 보냈습니다."', () => {
    const general = listRooms().find((r) => r.id === 'general')
    expect(general?.last?.kind).toBe('emoticon')
    expect(previewText(general?.last ?? { kind: 'text' })).toBe('이모티콘을 보냈습니다.')
  })
  it('단체방 인원 수·알림 끔', () => {
    const rows = listRooms()
    expect(rows.find((r) => r.id === 'group-club')?.memberCount).toBe(24)
    expect(rows.find((r) => r.id === 'team-1')).toMatchObject({ kind: 'team', memberCount: 15, muted: true })
    expect(rows.find((r) => r.id === 'team-2')?.memberCount).toBe(18)
  })
  it('빈 방은 목록에 없다', () => {
    expect(listRooms().map((r) => r.id)).not.toContain('empty')
  })
})

describe('친구 탭(명세 4.1~4.3)', () => {
  it('목록 맨 위 9줄: 이름·상태 메시지·그림, 생성 이름이 끼어들지 않는다', () => {
    expect(sortedFriends.slice(0, 9).map((f) => [f.name, f.statusMessage, face(f)])).toEqual([
      ['ㄱ', '오늘도 좋은 하루 보내세요', 'photo'],
      ['ㄱ나들이', '주말엔 가까운 공원으로 산책 가요', 'photo'],
      ['ㄱ사과농장', '새 화분을 들였어요', 'photo'],
      ['ㄱ우체국옆세탁소', '매일 아침 웃으면서 하루를 시작해요', 'photo'],
      ['ㄱㅈ', undefined, 'photo'],
      ['가람', undefined, 'purple'],
      ['가빈', undefined, 'blue'],
      ['가을남쪽바다사진관', '요즘은 퇴근하고 강을 따라 천천히 걷는 게 제일 좋아요', 'photo'],
      ['갈대', undefined, 'photo'],
    ])
  })
  it("'ㅇ' 칸 맨 위 12줄: 이름·상태 메시지·그림 색(같은 이름은 정한 순서)", () => {
    const start = sortedFriends.findIndex((f) => indexKeyOf(f.name) === 'ㅇ')
    expect(sortedFriends.slice(start, start + 12).map((f) => [f.name, f.statusMessage, face(f)])).toEqual([
      ['ㅇ', undefined, 'purple'],
      ['ㅇ', '날씨 맑음!', 'purple'],
      ['ㅇㄱ', undefined, 'mint'],
      ['ㅇㄹㅁ', undefined, 'purple'],
      ['ㅇㅂ', undefined, 'purple'],
      ['ㅇㅅ', undefined, 'purple'],
      ['ㅇㅈ', undefined, 'mint'],
      ['ㅇㅎ', undefined, 'mint'],
      ['아델리', undefined, 'purple'],
      ['아름', '휴가 중', 'blue'],
      ['아주 작은 서점', '커피 한 잔으로 시작하는 아침을 좋아해요', 'blue'],
      ['아침이슬', '오늘은 일찍 잘게요', 'blue'],
    ])
  })
  it('생일인 친구: 이름 순으로 사진·사진·파랑·사진·파랑', () => {
    const birthdays = sortByName(
      seed.friends.filter((f) => f.birthday === monthDayKey(NOW)),
      (f) => f.name,
    )
    expect(birthdays.map((f) => [f.name, face(f)])).toEqual([
      ['김민준', 'photo'],
      ['이서연', 'photo'],
      ['임도윤', 'blue'],
      ['최지우', 'photo'],
      ['한소율', 'blue'],
    ])
  })
  it('업데이트 프로필: 바꾼 때가 최근인 순서의 앞 다섯', () => {
    const updated = seed.friends
      .filter((f) => f.profileUpdatedAt !== undefined)
      .sort((a, b) => (b.profileUpdatedAt ?? 0) - (a.profileUpdatedAt ?? 0))
    expect(updated.slice(0, 5).map((f) => f.name)).toEqual(['민지', '김서연', '이하은', '정원가꾸는사람', '윤아'])
    expect(updated[0].id).toBe(FRIEND_ID.updatedFirst)
  })
})

describe('연락처로 추가·빈 방(friend-add)', () => {
  const byPhone = (phone: string) => seed.friends.filter((f) => f.phone === phone)
  it('01000000001 은 보라 기본 그림, 01000000002 는 파랑 기본 그림 = 빈 방의 상대', () => {
    expect(PURPLE_FRIEND_PHONE).toBe('01000000001')
    expect(EMPTY_ROOM_FRIEND_PHONE).toBe('01000000002')
    expect(byPhone('01000000001').map((f) => [f.id, f.name, face(f)])).toEqual([[FRIEND_ID.phonePurple, '차은비', 'purple']])
    expect(byPhone('01000000002').map((f) => [f.id, f.name, face(f)])).toEqual([[FRIEND_ID.empty, '한유진', 'blue']])
  })
  it('번호가 있는 친구는 이 둘뿐(다른 번호는 "추가할 수 없습니다")', () => {
    expect(seed.friends.filter((f) => f.phone !== undefined)).toHaveLength(2)
    expect(byPhone('01012345678')).toHaveLength(0)
    expect(byPhone('01000000009')).toHaveLength(0)
  })
  it('빈 방의 이름은 상대 이름(room 검사가 이 이름 자리를 가린다)', () => {
    const empty = seed.rooms.find((r) => r.id === ROOM_ID.empty)
    expect(empty).toMatchObject({ kind: 'direct', friendId: FRIEND_ID.empty, title: '한유진', unreadCount: 0 })
    expect(empty?.lastMessageAt).toBeUndefined()
  })
})

describe('일반 채팅방의 어제 대화(명세 room 4절)', () => {
  const messages = seed.messages.filter((m) => m.roomId === ROOM_ID.general && formatListTime(m.createdAt, NOW) === '어제')
  const general = seed.rooms.find((r) => r.id === ROOM_ID.general)
  it('흐름: 보낸 사람·종류·시각', () => {
    const who = (id: string) => (id === 'me' ? 'me' : 'them')
    expect(messages.map((m) => `${formatClock(m.createdAt)} ${who(m.senderId)} ${m.kind}`)).toEqual([
      '오후 9:50 them text',
      '오후 9:51 me text',
      '오후 9:51 me text',
      '오후 9:54 me text',
      '오후 9:54 me text',
      '오후 9:54 me text',
      '오후 9:54 them text',
      '오후 9:54 them text',
      '오후 9:54 me text',
      '오후 9:54 them text',
      '오후 9:55 me emoticon',
      '오후 9:55 me image',
      '오후 9:56 them text',
      '오후 9:56 me text',
      '오후 9:56 me text',
      '오후 9:56 me text',
      '오후 9:57 me text',
      '오후 9:57 me text',
      '오후 9:57 them text',
      '오후 9:57 me text',
      '오후 9:57 them emoticon',
    ])
  })
  it('글자 수·줄 수(명세의 더미: 앱 글꼴의 글자 폭을 기준 말풍선 폭에 맞춘 것)', () => {
    const lengths = messages.map((m) => (m.text ?? '').split('\n').map((line) => [...line].length))
    // 9:50 긴 글: 22줄(화면은 20줄까지), 그중 15~20줄째가 영상에 보이는 자리
    expect(lengths[0]).toHaveLength(22)
    expect(lengths[0].slice(14, 20)).toEqual([9, 0, 23, 5, 16, 11])
    expect(lengths.slice(1, 6)).toEqual([[11], [6], [8], [2], [16]])
    expect(lengths[6]).toHaveLength(16)
    expect(lengths.slice(7, 10)).toEqual([[16], [10], [18]])
    expect(lengths[12]).toEqual([19, 17])
    expect(lengths.slice(13, 18)).toEqual([[8], [11], [11], [9], [7]])
    expect(lengths[18]).toEqual([18, 23, 12])
    expect(lengths[19]).toEqual([1])
  })
  it('공감·답장·사진·이모티콘', () => {
    expect(messages[2].reactions).toEqual([{ kind: 'heart', count: 1 }])
    expect(messages[10]).toMatchObject({ emoticon: 'big-emoji-1', replyTo: { senderName: general?.title, text: messages[9].text } })
    expect(messages[11].image).toEqual({ width: 720, height: 1600 })
    expect(messages[20]).toMatchObject({ emoticon: 'sticker-1', reactions: [{ kind: 'laugh', count: 1 }] })
  })
})

describe('통합 검색 "남"(명세 search 4절)', () => {
  it('친구 22명, 이름 순 첫 넷', () => {
    const found = sortedFriends.filter((f) => matchesQuery(f.name, '남'))
    expect(found).toHaveLength(22)
    expect(found.slice(0, 4).map((f) => f.name)).toEqual(['가을남쪽바다사진관', '박남희', '이남규', '정남문앞꽃집'])
  })
  it('채팅방: 제목이나 마지막 메시지에 "남"이 든 방은 하나머니뿐', () => {
    const found = seed.rooms.filter(
      (r) => matchesQuery(r.title, '남') || (r.last?.kind === 'text' && matchesQuery(r.last.text ?? '', '남')),
    )
    expect(found.map((r) => r.id)).toEqual(['hanamoney'])
  })
  it('메시지 4개: 12월 7일 일반(상대) → 12월 7일 버거킹 → 12월 4일 일반(상대) → 12월 4일 하나머니', () => {
    const found = seed.messages
      .filter((m) => m.kind === 'text' && matchesQuery(m.text ?? '', '남'))
      .sort((a, b) => b.createdAt - a.createdAt)
    expect(found.map((m) => [m.roomId, formatListTime(m.createdAt, NOW), m.senderId === 'me' ? 'me' : 'them'])).toEqual([
      // 0번 줄은 상대(파랑 기본 그림) 글: 결과 줄 그림이 기준처럼 파랑 기본 그림이 되게(seed/search.ts)
      ['general', '12월 7일', 'them'],
      ['burgerking', '12월 7일', 'them'],
      ['general', '12월 4일', 'them'],
      ['hanamoney', '12월 4일', 'them'],
    ])
    expect(found[1].text).toContain('크리스퍼™ 이들의 만남을 아직')
  })
})

describe('소식 게시물(명세 feed 4절)', () => {
  // 소식 묶음의 5개(seed/feed.ts). 프로필 길 게시물(seed/profile.ts)은 그보다 오래되어 뒤에 붙는다(아래 '친구 프로필 길')
  const feedPosts = seed.posts.slice(0, POSTS.length)
  it('소식 묶음의 것이 맨 앞 5개', () => {
    expect(feedPosts.map((p) => p.id)).toEqual(POSTS.map((p) => p.id))
  })
  it('5개, 최근 것부터, 시각 표기·종류·사진 비율·숫자', () => {
    expect(
      feedPosts.map((p) => [
        formatPostTime(p.createdAt, NOW),
        p.kind,
        p.photos.map((ph) => (ph.height / ph.width).toFixed(2)),
        p.likeCount,
        p.commentCount,
      ]),
    ).toEqual([
      ['3일 전', 'profileUpdate', ['1.00'], 2, 0],
      ['3일 전', 'profileUpdate', ['1.00'], 1, 0],
      ['11월 27일', 'post', ['1.25'], 18, 0],
      ['11월 24일', 'post', ['1.25'], 12, 1],
      ['11월 24일', 'post', ['1.25', '1.25', '1.25'], 7, 0],
    ])
    const times = seed.posts.map((p) => p.createdAt)
    expect([...times].sort((a, b) => b - a)).toEqual(times)
  })
  it('쓴 사람은 친구: 1·2 는 업데이트 프로필 1번(민지), 3~5 는 햇살가득한오후', () => {
    const friends = new Map(seed.friends.map((f) => [f.id, f]))
    expect(feedPosts.map((p) => friends.get(p.authorId)?.name)).toEqual([
      '민지',
      '민지',
      '햇살가득한오후',
      '햇살가득한오후',
      '햇살가득한오후',
    ])
    expect(friends.get(FRIEND_ID.updatedFirst)?.profileUpdatedAt).toBe(seed.posts[0].createdAt)
  })
  it('본문(줄 수)', () => {
    expect(feedPosts.map((p) => p.text?.split('\n').length ?? 0)).toEqual([0, 0, 2, 1, 0])
  })
})

describe('친구 프로필 길(video3 k090~k103, seed/profile.ts)', () => {
  const author = seed.friends.find((f) => f.id === FRIEND_ID.feedAuthor)
  it('1:1 방의 상대는 소식 쓴 사람: 자리 표시 사진 그림(사진 크게가 열림)과 #767676 한 색 배경 자리', () => {
    const room = seed.rooms.find((r) => r.id === ROOM_ID.profile)
    expect(room).toMatchObject({ kind: 'direct', friendId: FRIEND_ID.feedAuthor, title: '햇살가득한오후', unreadCount: 0 })
    expect(author?.avatar.kind).toBe('placeholder')
    expect(author?.background).toContain('%23767676')
    expect(author?.background?.startsWith('data:image/svg+xml,')).toBe(true)
  })
  it('게시물 16개 = 6줄(손으로 밀어 머리줄이 접히는 가장 적은 수), 더한 13개는 소식 글보다 오래되어 소식 맨 끝', () => {
    const mine = seed.posts.filter((p) => p.authorId === FRIEND_ID.feedAuthor)
    expect(mine).toHaveLength(16)
    expect(seed.posts.slice(POSTS.length).map((p) => p.id)).toEqual(PROFILE_POSTS.map((p) => p.id))
    const oldestFeed = Math.min(...seed.posts.slice(0, POSTS.length).map((p) => p.createdAt))
    for (const p of seed.posts.slice(POSTS.length)) expect(p.createdAt).toBeLessThan(oldestFeed)
  })
  it('그 방은 가장 오래된 대화라 채팅 목록 맨 아래(두 상태 모두), 대화에 검색어 "남"이 없다', () => {
    for (const state of ['screenshot', 'video'] as const) expect(listRooms(state).at(-1)?.id).toBe(ROOM_ID.profile)
    const texts = seed.messages.filter((m) => m.roomId === ROOM_ID.profile).map((m) => m.text ?? '')
    expect(texts.length).toBeGreaterThan(0)
    for (const t of texts) expect(t).not.toContain('남')
  })
})

describe('최근 검색어(명세 search 4절)', () => {
  it('최근 것부터 4개', () => {
    const sorted = [...seed.recentSearches].sort((a, b) => b.searchedAt - a.searchedAt)
    expect(sorted.map((s) => s.query)).toEqual(['날씨', '주말여행', '맛집 추천', '영화관'])
  })
})
