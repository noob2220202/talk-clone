import { openEditSheet } from '@/components/edit/editSheets'
import { EDIT_COUNT_MAX } from '@/components/edit/editTheme'
import type { Field } from '@/components/edit/editTypes'
import { resetContentAction } from '@/components/edit/resetContentAction'
import { readContent } from '@/data/content'
import { setContent } from '@/data/edit'
import { AD_LAYOUTS, isAdLayoutKey, type AdLayout } from '@/screens/chats/adLayouts'
import {
  AD_CARDS,
  CHATS_AD_CARD_KEY,
  CHATS_EMOTICON_THUMBS_KEY,
  CHATS_LIST_AD_KEY,
  DEFAULT_AD_CARD,
  EMOTICON_THUMBS,
  LIST_AD,
  sanitizeAdCard,
  sanitizeEmoticonThumbs,
  sanitizeListAd,
  type AdCard,
  type ListAd,
} from '@/screens/chats/content'
import { EMOTICONS } from '@/screens/room/emoticons'

/*
 * 채팅 탭의 화면 내용 편집 시트(docs/EDITING.md 1절 "화면 내용", 4절 chats "광고 배너는 content.ts").
 *   openAdCardSheet()          맨 위 광고 카드를 누르면: 모양(광고마다 잰 짜임 여덟 / 그림 한 장)·글·그림, "기본값으로",
 *                              "목록 광고 줄 고치기", "이모티콘 작은 그림 고치기"
 *   openListAdSheet()          목록 사이 광고 줄을 누르면: 자리·그림·글, "기본값으로"
 *   openEmoticonThumbsSheet()  미리보기 줄의 이모티콘 작은 그림(이모티콘 이름마다), "기본값으로"
 * 기본값은 content.ts 이고 바꾼 값만 저장소 content 표에 둔다(setContent). "기본값으로"는 그 값을 지운다(resetContent).
 *
 * 광고 카드 시트에 나머지 둘로 가는 길을 둔 까닭: 목록 광고 줄은 방이 afterRooms 개 이상일 때만 보이고(빈 계정이면 안 보임),
 * 이모티콘 작은 그림은 채팅방 줄 안에 있어 누르면 방으로 들어간다(줄은 연필로만 편집 — EDITING 1절 "누름 규칙").
 * 광고 카드는 방이 없어도 늘 보이므로 거기서 연다(소식 배너 시트의 "광고 게시물 고치기"와 같은 꼴).
 */

/** 광고 카드 시트의 값. 모양에 쓰이지 않는 칸은 비워 둔다 */
export type AdCardView = {
  /** 짜임 이름(adLayouts.ts — 글 + 그림) 또는 'image'(그림 한 장) */
  kind: string
  eyebrow: string
  /** 머리줄 그림. "지우기" 하면 undefined */
  eyebrowIcon?: string
  title: string
  subtitle: string
  notes: string[]
  tags: string[]
  /** 글 + 그림의 그림. "지우기" 하면 undefined */
  art?: string
  /** 그림 한 장 카드의 그림 */
  src?: string
}

/** 목록 광고 줄 시트의 값(그림 칸은 "지우기" 하면 undefined) */
export type ListAdView = Omit<ListAd, 'logo'> & { logo?: string }

/** 이모티콘 작은 그림 시트의 값: 이모티콘 이름 → 그림(없으면 undefined) */
export type EmoticonThumbsView = { thumbs: Record<string, string | undefined> }

/** "모양" 칩: 기준에서 본 광고마다 잰 짜임(adLayouts.ts) + 그림 한 장 */
const KIND_OPTIONS = [
  ...Object.entries(AD_LAYOUTS).map(([value, layout]) => ({ value, label: layout.label })),
  { value: 'image', label: '그림 한 장' },
]

/** 짜임에 그 칸의 자리가 있는 모양들(도움말에 적는다) */
function layoutsWith(has: (layout: AdLayout) => boolean): string {
  const names = Object.values(AD_LAYOUTS)
    .filter(has)
    .map((layout) => layout.label.replace(/^.*\((.*)\)$/, '$1'))
  return names.join('·')
}

const AD_CARD_FIELDS: Field[] = [
  {
    kind: 'select',
    key: 'kind',
    label: '모양',
    options: KIND_OPTIONS,
    help: '기준에서 본 광고마다 글·그림 자리를 잰 모양입니다. 모양에 자리가 없는 칸은 보이지 않습니다. "그림 한 장"은 카드 전체를 그림 하나로 채웁니다.',
  },
  { kind: 'image', key: 'src', label: '카드 그림(그림 한 장)', shape: 'rect', help: '660 × 187 자리에 꽉 채워 보입니다(비율이 다르면 잘림).' },
  {
    kind: 'text',
    key: 'eyebrow',
    label: '머리줄 글',
    help: `제목 위 작은 그림 옆 회색 글과 꺾쇠(${layoutsWith((l) => l.eyebrow !== undefined)}). 비우면 머리줄이 없습니다.`,
  },
  { kind: 'image', key: 'eyebrowIcon', label: '머리줄 그림', shape: 'rounded', help: '27 × 27. 비우면 같은 크기의 빈 자리입니다.' },
  { kind: 'text', key: 'title', label: '제목', help: '굵은 줄. 길면 그림(또는 AD) 앞에서 "…" 로 자릅니다.' },
  {
    kind: 'text',
    key: 'subtitle',
    label: '회색 큰 줄',
    help: `제목 아래(광고 C 는 위)의 회색 글(${layoutsWith((l) => l.subtitle !== undefined)}). 비우면 없습니다.`,
  },
  {
    kind: 'list',
    key: 'notes',
    label: '작은 글 줄',
    item: [{ kind: 'text', key: '', label: '글' }],
    newItem: () => '',
    help: '작은 회색 글. 모양마다 잰 줄 수까지 보입니다(광고 A·C 두 줄, ②④⑤⑥ 한 줄, ①③ 없음).',
  },
  {
    kind: 'list',
    key: 'tags',
    label: '작은 칩',
    item: [{ kind: 'text', key: '', label: '칩 글자' }],
    newItem: () => '',
    help: `회색 작은 칩(${layoutsWith((l) => l.tags !== undefined)}). 들어가는 만큼만 보입니다.`,
  },
  { kind: 'image', key: 'art', label: '그림(글 + 그림)', shape: 'rounded', help: '모양마다 잰 자리(광고 A 218 × 161, ① 200 × 139 …)에 꽉 채워 보입니다(비율이 다르면 잘림).' },
]

const LIST_AD_FIELDS: Field[] = [
  {
    kind: 'number',
    key: 'afterRooms',
    label: '자리(몇 번째 방 다음)',
    min: 0,
    max: EDIT_COUNT_MAX,
    help: '방이 그 수보다 적으면 보이지 않습니다. 0 이면 넣지 않습니다. "안읽음" 보기에서는 빠집니다.',
  },
  { kind: 'image', key: 'logo', label: '광고주 그림', shape: 'rounded', help: '방 사진과 같은 자리(90 × 90)에 그립니다.' },
  { kind: 'text', key: 'title', label: '제목' },
  { kind: 'text', key: 'advertiser', label: '광고주 이름' },
  { kind: 'text', key: 'action', label: '오른쪽 단추 글자' },
]

/** 저장된 카드 → 시트 값 */
export function toAdCardView(card: AdCard): AdCardView {
  if (card.kind === 'image') return { kind: 'image', eyebrow: '', title: '', subtitle: '', notes: [], tags: [], src: card.src || undefined }
  return {
    kind: card.layout,
    eyebrow: card.eyebrow,
    eyebrowIcon: card.eyebrowIcon || undefined,
    title: card.title,
    subtitle: card.subtitle,
    notes: [...card.notes],
    tags: [...card.tags],
    art: card.art || undefined,
  }
}

/**
 * 시트 값 → 저장할 카드. 화면 읽기용 이름(label)은 보이지 않는 글자라 필드로 두지 않는다:
 * 글 + 그림이면 "광고: 제목", 그림 한 장이면 전의 이름을 그대로 쓴다(그림의 글자는 알 수 없다).
 * 모양을 바꿔도 다른 칸의 글은 지우지 않는다(그 모양에 자리가 없으면 보이지 않을 뿐 — 다시 바꾸면 돌아온다).
 */
export function fromAdCardView(v: AdCardView, before: AdCard): AdCard {
  if (v.kind === 'image') return { kind: 'image', label: before.label, src: v.src ?? '' }
  if (!isAdLayoutKey(v.kind)) throw new Error('모양을 고르세요')
  return {
    kind: 'composed',
    layout: v.kind,
    label: v.title.trim() === '' ? '광고' : `광고: ${v.title}`,
    eyebrow: v.eyebrow,
    eyebrowIcon: v.eyebrowIcon ?? '',
    title: v.title,
    subtitle: v.subtitle,
    notes: v.notes,
    tags: v.tags,
    art: v.art ?? '',
  }
}

/** 이모티콘 이름들: 채팅방이 그리는 이름(screens/room/emoticons.ts) + 지금 표에 있는 이름. 점이 든 이름은 필드 key 로 쓸 수 없어 뺀다 */
export function emoticonNames(table: Record<string, string>): string[] {
  return [...new Set([...Object.keys(EMOTICONS), ...Object.keys(table)])].filter((name) => !name.includes('.'))
}

/** 시트 값 → 저장할 표(그림이 빈 이름은 뺀다 — 미리보기에 그림 없이 자리만 남는다) */
export function fromEmoticonThumbsView(v: EmoticonThumbsView): Record<string, string> {
  return Object.fromEntries(Object.entries(v.thumbs).filter((entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1] !== ''))
}

/** 편집 모드에서 맨 위 광고 카드를 누르면 */
export function openAdCardSheet(): void {
  const current = sanitizeAdCard(readContent<unknown>(CHATS_AD_CARD_KEY, AD_CARDS[DEFAULT_AD_CARD]))
  openEditSheet<AdCardView>({
    title: '채팅 광고 카드',
    value: toAdCardView(current),
    fields: AD_CARD_FIELDS,
    onSave: (v) => setContent(CHATS_AD_CARD_KEY, fromAdCardView(v, current)),
    actions: [
      resetContentAction(CHATS_AD_CARD_KEY),
      { label: '목록 광고 줄 고치기', onPress: () => openListAdSheet() },
      { label: '이모티콘 작은 그림 고치기', onPress: () => openEmoticonThumbsSheet() },
    ],
    testId: 'edit-sheet-chats-ad',
  })
}

/** 편집 모드에서 목록 사이 광고 줄을 누르면(또는 광고 카드 시트의 "목록 광고 줄 고치기") */
export function openListAdSheet(): void {
  const current = sanitizeListAd(readContent<unknown>(CHATS_LIST_AD_KEY, LIST_AD))
  openEditSheet<ListAdView>({
    title: '목록 광고 줄',
    value: { ...current, logo: current.logo || undefined },
    fields: LIST_AD_FIELDS,
    onSave: (v) => setContent(CHATS_LIST_AD_KEY, { ...v, logo: v.logo ?? '' }),
    actions: [resetContentAction(CHATS_LIST_AD_KEY)],
    testId: 'edit-sheet-chats-list-ad',
  })
}

/** 광고 카드 시트의 "이모티콘 작은 그림 고치기" */
export function openEmoticonThumbsSheet(): void {
  const table = sanitizeEmoticonThumbs(readContent<unknown>(CHATS_EMOTICON_THUMBS_KEY, EMOTICON_THUMBS))
  const names = emoticonNames(table)
  openEditSheet<EmoticonThumbsView>({
    title: '이모티콘 작은 그림',
    value: { thumbs: Object.fromEntries(names.map((name) => [name, table[name] || undefined])) },
    fields: names.map((name, i): Field => ({
      kind: 'image',
      key: `thumbs.${name}`,
      label: `이모티콘 ${name}`,
      shape: 'rect',
      help: i === 0 ? '채팅 목록 미리보기 줄에 40 × 40 으로 보입니다. 비우면 그림 없이 자리만 남습니다.' : undefined,
    })),
    onSave: (v) => setContent(CHATS_EMOTICON_THUMBS_KEY, fromEmoticonThumbsView(v)),
    actions: [resetContentAction(CHATS_EMOTICON_THUMBS_KEY)],
    testId: 'edit-sheet-chats-emoticons',
  })
}
