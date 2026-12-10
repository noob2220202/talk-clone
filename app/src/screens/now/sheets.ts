import { openEditSheet } from '@/components/edit/editSheets'
import { EDIT_COUNT_MAX } from '@/components/edit/editTheme'
import type { Field } from '@/components/edit/editTypes'
import { resetContentAction } from '@/components/edit/resetContentAction'
import type { AvatarSpec } from '@/data/avatar'
import { setContent } from '@/data/edit'
import { newId } from '@/data/newId'
import { now } from '@/lib/clock'
import {
  NOW_ADS_KEY,
  NOW_BANNER_KEY,
  NOW_ROWS_KEY,
  TITLE_SIZE_MAX,
  TITLE_SIZE_MIN,
  type NowAd,
  type NowBanner,
  type OpenChatRow,
} from '@/screens/now/content'
import { readNowAds, readNowBanner } from '@/screens/now/useNowContent'
import { OPEN_ROOMS_KEY, type OpenRoom } from '@/screens/room-open/content'
import { newOpenRoom } from '@/screens/room-open/sheets'

/*
 * 지금 탭의 편집 시트(docs/EDITING.md 1절 — 화면 내용은 content 표, 사람이 만든 내용도 여기서는 content 표 'now.rows').
 *   openBannerSheet()            배너를 누르면: 머리줄 그림·글, 제목, 제목 글자 크기, 부제, 작은 글, 그림, 그림 자리(네 값), "기본값으로", "광고 줄 고치기"
 *   openAdsSheet()               광고 줄을 누르면: 광고 줄 목록(자리·그림·제목·광고주·단추 글자), "기본값으로"
 *   openRowSheet(row, {…})       오픈채팅 줄의 연필: 줄 하나 고치기·삭제, "새 오픈채팅방 만들어 잇기", "목록 기본값으로"
 *   openNewRowSheet({…})         편집 모드의 "+": 새 줄(맨 위 — 시각이 지금이라)
 * 그림 칸은 "지우기"하면 undefined 가 되므로 저장할 때 빈 글자로 바꾼다(빈 글자 = 회색 빈 자리 / 그림 없음).
 */

type BannerView = Omit<NowBanner, 'eyebrowIcon' | 'image'> & { eyebrowIcon?: string; image?: string }

const BANNER_FIELDS: Field[] = [
  { kind: 'image', key: 'eyebrowIcon', label: '머리줄 그림', shape: 'rounded', help: '27 × 27. 비우면 그림 없이 글만.' },
  { kind: 'text', key: 'eyebrow', label: '머리줄 글', help: '비우면 머리줄이 없어지고 나머지 줄이 가운데로 모입니다.' },
  { kind: 'text', key: 'title', label: '제목' },
  { kind: 'number', key: 'titleSize', label: '제목 글자 크기', min: TITLE_SIZE_MIN, max: TITLE_SIZE_MAX, help: '굵은 글자(u). 기준 광고는 27~27.5.' },
  { kind: 'text', key: 'subtitle', label: '부제', help: '비우면 줄이 빠집니다.' },
  { kind: 'text', key: 'note', label: '작은 글(법적 문구 등)', help: '비우면 줄이 빠집니다.' },
  { kind: 'image', key: 'image', label: '오른쪽 그림', shape: 'rounded', help: '아래 그림 자리에 꽉 채워 보입니다(비율이 다르면 잘림). 비우면 회색 빈 자리.' },
  { kind: 'number', key: 'imageBox.left', label: '그림 자리: 왼쪽', min: 0, max: 660, help: '배너 왼쪽 끝에서(u). 기본 405. 글은 그림 앞 15 에서 잘립니다.' },
  { kind: 'number', key: 'imageBox.top', label: '그림 자리: 위', min: 0, max: 187, help: '배너 위 끝에서(u). 기본 24.' },
  { kind: 'number', key: 'imageBox.width', label: '그림 자리: 폭', min: 0, max: 660, help: '기본 200.' },
  { kind: 'number', key: 'imageBox.height', label: '그림 자리: 높이', min: 0, max: 187, help: '기본 139. 배너 높이는 187.' },
]

export function openBannerSheet(): void {
  const current = readNowBanner()
  openEditSheet<BannerView>({
    title: '지금 광고 배너',
    value: { ...current, eyebrowIcon: current.eyebrowIcon || undefined, image: current.image || undefined },
    fields: BANNER_FIELDS,
    onSave: (v) => setContent(NOW_BANNER_KEY, { ...v, eyebrowIcon: v.eyebrowIcon ?? '', image: v.image ?? '' } satisfies NowBanner),
    actions: [resetContentAction(NOW_BANNER_KEY), { label: '광고 줄 고치기', onPress: () => openAdsSheet() }],
    testId: 'edit-sheet-now-banner',
  })
}

type AdView = Omit<NowAd, 'logo'> & { logo?: string }

const ADS_FIELDS: Field[] = [
  {
    kind: 'list',
    key: 'ads',
    label: '광고 줄',
    item: [
      { kind: 'number', key: 'afterRows', label: '자리(몇 번째 오픈채팅 줄 다음)', min: 0, max: EDIT_COUNT_MAX, help: '0 이면 맨 위. 줄이 그 수보다 적으면 보이지 않습니다.' },
      { kind: 'image', key: 'logo', label: '광고주 그림', shape: 'rounded', help: '90 × 90. 비우면 회색 빈 자리.' },
      { kind: 'text', key: 'title', label: '제목' },
      { kind: 'text', key: 'advertiser', label: '광고주 이름' },
      { kind: 'text', key: 'action', label: '오른쪽 단추 글자' },
    ],
    newItem: (): AdView => ({ afterRows: 0, title: '', advertiser: '', action: '알아보기' }),
  },
]

export function openAdsSheet(): void {
  const current = readNowAds()
  openEditSheet<{ ads: AdView[] }>({
    title: '지금 광고 줄',
    value: { ads: current.map((ad) => ({ ...ad, logo: ad.logo || undefined })) },
    fields: ADS_FIELDS,
    onSave: (v) => setContent(NOW_ADS_KEY, v.ads.map((ad): NowAd => ({ ...ad, logo: ad.logo ?? '' }))),
    actions: [resetContentAction(NOW_ADS_KEY)],
    testId: 'edit-sheet-now-ads',
  })
}

/** 줄 시트의 값. 그림 칸은 지우면 undefined */
type RowView = Omit<OpenChatRow, 'id' | 'sticker'> & { sticker?: string }

/** 들어갈 방 고르기: '' = 없음(누르면 아무 일 없음) + 지금 있는 오픈채팅방 */
export type OpenRoomChoice = { id: string; title: string }

function rowFields(rooms: readonly OpenRoomChoice[]): Field[] {
  return [
    { kind: 'text', key: 'title', label: '방 이름' },
    { kind: 'avatar', key: 'avatar', label: '방 그림' },
    { kind: 'toggle', key: 'host', label: '방장 표시(이름 앞 왕관)' },
    { kind: 'number', key: 'memberCount', label: '인원 수', min: 0, max: EDIT_COUNT_MAX, help: '0 이면 이름 옆 숫자가 없습니다.' },
    { kind: 'toggle', key: 'muted', label: '알림 끔 표시' },
    { kind: 'text', key: 'preview', label: '미리보기', multiline: true, help: '두 줄까지 보이고 넘치면 "…".' },
    { kind: 'image', key: 'sticker', label: '미리보기 앞 이모티콘 그림', shape: 'rect', help: '있으면 미리보기가 그림 + 한 줄이 됩니다.' },
    { kind: 'datetime', key: 'at', label: '마지막 메시지 시각', help: '목록은 이 시각의 늦은 순입니다.' },
    { kind: 'number', key: 'unread', label: '안 읽은 수', min: 0, max: EDIT_COUNT_MAX, help: '300 이 넘으면 "300+".' },
    { kind: 'toggle', key: 'fresh', label: '빨간 "N" 표시', help: '켜면 안 읽은 수 대신 보입니다.' },
    { kind: 'toggle', key: 'dimmed', label: '흐리게(내보내진 방)' },
    {
      kind: 'select',
      key: 'openId',
      label: '누르면 들어갈 방',
      options: [{ value: '', label: '없음' }, ...rooms.map((room) => ({ value: room.id, label: room.title || room.id }))],
    },
  ]
}

function toView(row: OpenChatRow): RowView {
  const { id: _id, sticker, ...rest } = row
  return { ...rest, sticker: sticker || undefined }
}

function fromView(v: RowView, id: string): OpenChatRow {
  return { ...v, id, title: v.title, sticker: v.sticker ?? '' }
}

type RowSheetOptions = {
  /** 지금 보이는 줄 전체(저장은 목록 전체를 한 번에 — 'now.rows') */
  rows: readonly OpenChatRow[]
  rooms: readonly OpenRoomChoice[]
  /** 오픈채팅방 전체('now.openRooms'). "새 오픈채팅방 만들어 잇기"가 방을 더해 저장한다 */
  openRooms: readonly OpenRoom[]
}

/**
 * 줄 시트. 동작 "새 오픈채팅방 만들어 잇기": 이 줄의 이름·인원 수로 빈 방(room-open/sheets newOpenRoom)을 만들어 방 목록에 더하고,
 * 줄을 고치던 값 그대로 그 방에 이어 저장한다. 방 안의 글·색 등은 줄을 눌러 들어가 그 방의 편집 모드에서 고친다.
 */
export function openRowSheet(row: OpenChatRow, { rows, rooms, openRooms }: RowSheetOptions): void {
  openEditSheet<RowView>({
    title: '오픈채팅 줄',
    value: toView(row),
    fields: rowFields(rooms),
    onSave: (v) => setContent(NOW_ROWS_KEY, rows.map((r) => (r.id === row.id ? fromView(v, row.id) : r))),
    onDelete: () => setContent(NOW_ROWS_KEY, rows.filter((r) => r.id !== row.id)),
    actions: [
      {
        label: '새 오픈채팅방 만들어 잇기',
        onPress: (v) => {
          const room = newOpenRoom(v.title, v.memberCount)
          void setContent(OPEN_ROOMS_KEY, [...openRooms, room])
          void setContent(NOW_ROWS_KEY, rows.map((r) => (r.id === row.id ? fromView({ ...v, openId: room.id }, row.id) : r)))
        },
      },
      resetContentAction(NOW_ROWS_KEY, '목록 기본값으로'),
    ],
    testId: 'edit-sheet-now-row',
  })
}

const NEW_ROW_AVATAR: AvatarSpec = { kind: 'default', tone: 'blue' }

export function openNewRowSheet({ rows, rooms }: RowSheetOptions): void {
  openEditSheet<RowView>({
    title: '새 오픈채팅 줄',
    value: {
      title: '',
      avatar: NEW_ROW_AVATAR,
      host: false,
      memberCount: 0,
      muted: false,
      preview: '',
      at: now(),
      unread: 0,
      fresh: false,
      dimmed: false,
      openId: '',
    },
    fields: rowFields(rooms),
    onSave: (v) => {
      if (v.title.trim() === '') throw new Error('방 이름을 적으세요')
      return setContent(NOW_ROWS_KEY, [fromView(v, newId('open-row')), ...rows])
    },
    testId: 'edit-sheet-now-new-row',
  })
}
