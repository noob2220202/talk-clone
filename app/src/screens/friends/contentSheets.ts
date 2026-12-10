import { openEditSheet } from '@/components/edit/editSheets'
import { messageOf } from '@/components/edit/guards'
import { EDIT_COUNT_MAX } from '@/components/edit/editTheme'
import type { Field } from '@/components/edit/editTypes'
import { resetContentAction } from '@/components/edit/resetContentAction'
import { toast } from '@/components/overlay/toast'
import { readContent } from '@/data/content'
import { setContent } from '@/data/edit'
import { newId } from '@/data/newId'
import {
  BANNER,
  BIRTHDAY_CHECK,
  type BirthdayCheckContent,
  FRIENDS_CONTENT_KEY as KEY,
  LIST_SHORTCUTS,
  type ListShortcut,
  SHORTCUT_AVATAR_H,
  TOPBAR_COUPON_SRC,
  TOPBAR_GIFT,
  UPDATE_AD,
  type UpdateAdContent,
  sanitizeBirthdayCheck,
  sanitizeImage,
  sanitizeShortcuts,
  sanitizeUpdateAd,
} from '@/screens/friends/content'

/*
 * 친구 탭 "화면 내용"의 편집 시트(docs/EDITING.md 1절 "화면 내용", 4절 friends. 키·값의 꼴은 docs/api/friends.md 2절).
 *   openBannerSheet()         맨 위 광고 배너
 *   openUpdateAdSheet()       업데이트 프로필 줄 사이의 광고 칸
 *   (화면에서 없어질 수 있는 칸 — 광고 칸·생일 확인 줄·고정 줄 — 은 늘 보이는 배너의 시트에서도 연다)
 *   openTopbarGiftSheet()     상단바 셋째 그림(선물 상자 · 쿠폰 · 고른 사진)
 *   openBirthdayCheckSheet()  "친구의 생일을 확인해 보세요." 줄
 *   openShortcutsSheet()      추천친구·채널 줄(목록: 더하기·빼기·순서)
 * 기본값은 content.ts 이고 바꾼 값만 저장소 content 표에 둔다(setContent). "기본값으로"는 바꾼 값을 지운다(resetContent).
 * 사진 칸은 "지우기" 하면 undefined → 빈 글자로 저장한다(그림 자리만 남는다).
 */

type ImageView = { src?: string; label: string }

export function openBannerSheet(): void {
  const current = sanitizeImage(readContent<unknown>(KEY.banner, BANNER), BANNER)
  openEditSheet<ImageView>({
    title: '친구 탭 배너',
    value: { src: current.src || undefined, label: current.label },
    fields: [{ kind: 'image', key: 'src', label: '배너 그림', shape: 'rect', help: '660 × 187 자리에 꽉 채워 보입니다(비율이 다르면 잘림). 지우면 회색 자리만.' }],
    // label(화면 읽기용 이름)은 보이지 않는 글자라 필드로 두지 않고 그대로 넘긴다
    onSave: (v) => setContent(KEY.banner, { src: v.src ?? '', label: v.label || BANNER.label }),
    // 배너는 늘 보인다 → 화면에서 없어질 수 있는 칸(광고 칸을 숨김, 생일인 친구가 없음, 고정 줄을 모두 뺌)도 여기서 다시 연다
    actions: [
      resetContentAction(KEY.banner),
      { label: '업데이트 광고 칸', onPress: () => openUpdateAdSheet() },
      { label: '생일 확인 줄', onPress: () => openBirthdayCheckSheet() },
      { label: '추천친구·채널 줄', onPress: () => openShortcutsSheet() },
    ],
    testId: 'edit-sheet-friends-banner',
  })
}

/** 업데이트 광고 칸 시트 값. visible 을 끄면 null 을 저장한다(광고 칸 없음) */
export type UpdateAdView = { visible: boolean; name: string; src?: string; position: number }

export function toUpdateAdView(ad: UpdateAdContent | null): UpdateAdView {
  const base = ad ?? UPDATE_AD ?? { name: '', src: '', position: 0 }
  return { visible: ad !== null, name: base.name, src: base.src || undefined, position: base.position }
}

export function fromUpdateAdView(v: UpdateAdView): UpdateAdContent | null {
  if (!v.visible) return null
  return sanitizeUpdateAd({ name: v.name.trim(), src: v.src ?? '', position: v.position })
}

export function openUpdateAdSheet(): void {
  const current = sanitizeUpdateAd(readContent<unknown>(KEY.updateAd, UPDATE_AD))
  openEditSheet<UpdateAdView>({
    title: '업데이트 광고 칸',
    value: toUpdateAdView(current),
    fields: [
      { kind: 'toggle', key: 'visible', label: '광고 칸 보이기', help: '끄면 광고 칸이 없어집니다. 다시 켜려면 배너를 눌러 "업데이트 광고 칸".' },
      { kind: 'text', key: 'name', label: '이름', help: '칸 아래 글자. 길면 말줄임합니다.' },
      // 고른 사진은 자산 그림(97 × 97, 원래 자리)과 달리 친구 칸과 같은 90 아바타 모양으로 그린다(UpdatedProfiles 의 AdItem)
      { kind: 'image', key: 'src', label: '그림', shape: 'rounded', help: '친구 칸과 같은 90 × 90 프로필 모양으로 보입니다. 지우면 회색 칸.' },
      { kind: 'number', key: 'position', label: '자리(친구 몇 명 뒤)', min: 0, max: 999, help: '친구가 그보다 적으면 맨 끝. 업데이트한 친구가 없으면 줄 전체가 없습니다.' },
    ],
    onSave: (v) => setContent(KEY.updateAd, fromUpdateAdView(v)),
    actions: [resetContentAction(KEY.updateAd)],
    testId: 'edit-sheet-friends-update-ad',
  })
}

export function openTopbarGiftSheet(): void {
  const current = sanitizeImage(readContent<unknown>(KEY.topbarGift, TOPBAR_GIFT), TOPBAR_GIFT)
  openEditSheet<ImageView>({
    title: '상단바 선물 그림',
    value: { src: current.src || undefined, label: current.label },
    fields: [{ kind: 'image', key: 'src', label: '그림', shape: 'rounded', help: '48 × 48 칸 안에 다 들어가게 보입니다. 지우면 빈 칸(누를 수는 있음).' }],
    onSave: (v) => setContent(KEY.topbarGift, { src: v.src ?? '', label: v.label || TOPBAR_GIFT.label }),
    // 기준에 나온 두 그림: 선물 상자(friends.jpg·#02) = "기본값으로", 쿠폰(#01) = 아래 단추
    actions: [
      resetContentAction(KEY.topbarGift, '기본값으로(선물 상자)'),
      // 시트가 닫힌 뒤에 불리므로 결과를 알림으로 알린다(resetContentAction 과 같게)
      {
        label: '쿠폰 그림으로',
        onPress: () => {
          setContent(KEY.topbarGift, { src: TOPBAR_COUPON_SRC, label: current.label || TOPBAR_GIFT.label }).then(
            () => toast('쿠폰 그림으로 바꿨습니다'),
            (e: unknown) => toast(messageOf(e, '그림을 바꾸지 못했습니다')),
          )
        },
      },
    ],
    testId: 'edit-sheet-friends-topbar-gift',
  })
}

export type BirthdayCheckView = { text: string; label: string; avatarSrc?: string }

/**
 * 생일 확인 줄 시트 값 → 저장할 값. 화면 읽기용 이름(label)은 글자를 바꿨을 때만 새 글자를 따른다 —
 * 그림만 바꾸고 저장했는데 기본 이름("친구의 생일 확인하기")이 보이는 글자와 같은 말로 바뀌지 않게. 글자를 비우면 이름은 그대로.
 */
export function fromBirthdayCheckView(v: BirthdayCheckView, beforeText: string): BirthdayCheckContent {
  const text = v.text.trim()
  return { text: v.text, label: text && v.text !== beforeText ? text : v.label, avatarSrc: v.avatarSrc ?? '' }
}

export function openBirthdayCheckSheet(): void {
  const current = sanitizeBirthdayCheck(readContent<unknown>(KEY.birthdayCheck, BIRTHDAY_CHECK))
  openEditSheet<BirthdayCheckView>({
    title: '생일 확인 줄',
    value: { text: current.text, label: current.label, avatarSrc: current.avatarSrc || undefined },
    fields: [
      { kind: 'text', key: 'text', label: '글자' },
      { kind: 'image', key: 'avatarSrc', label: '그림', shape: 'rounded', help: '90 × 90 프로필 자리. 지우면 회색 칸.' },
    ],
    onSave: (v) => setContent(KEY.birthdayCheck, fromBirthdayCheckView(v, current.text)),
    actions: [resetContentAction(KEY.birthdayCheck)],
    testId: 'edit-sheet-friends-birthday-check',
  })
}

/** 고정 줄 한 개(시트 안). 그림 칸은 "지우기" 하면 undefined */
export type ShortcutView = Omit<ListShortcut, 'avatarSrc'> & { avatarSrc?: string }

export function newShortcutView(): ShortcutView {
  return { key: newId('shortcut'), title: '', count: 0, avatarSrc: undefined, avatarHeight: SHORTCUT_AVATAR_H }
}

const SHORTCUT_FIELDS: Field[] = [
  { kind: 'text', key: 'title', label: '제목' },
  { kind: 'number', key: 'count', label: '제목 뒤 숫자', min: 0, max: EDIT_COUNT_MAX },
  { kind: 'image', key: 'avatarSrc', label: '그림', shape: 'rounded', help: '90 × 90 프로필 자리. 지우면 회색 칸.' },
]

export function openShortcutsSheet(): void {
  const current = sanitizeShortcuts(readContent<readonly unknown[]>(KEY.listShortcuts, LIST_SHORTCUTS))
  openEditSheet<{ items: ShortcutView[] }>({
    title: '친구 머리줄 아래 고정 줄',
    value: { items: current.map((s) => ({ ...s, avatarSrc: s.avatarSrc || undefined })) },
    fields: [{ kind: 'list', key: 'items', label: '줄', item: SHORTCUT_FIELDS, newItem: newShortcutView, help: '모두 빼면 고정 줄이 없어집니다(배너 시트에서 다시 엽니다).' }],
    onSave: (v) => setContent(KEY.listShortcuts, sanitizeShortcuts(v.items.map((s) => ({ ...s, avatarSrc: s.avatarSrc ?? '' })))),
    actions: [resetContentAction(KEY.listShortcuts)],
    testId: 'edit-sheet-friends-shortcuts',
  })
}
