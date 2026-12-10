import { TAB_BADGE_CONTENT } from '@/components/chrome/content'
import { readUnreadTotal } from '@/components/chrome/tabBadges'
import { confirmEdit, openEditSheet } from '@/components/edit/editSheets'
import { EDIT_COUNT_MAX } from '@/components/edit/editTheme'
import { backupFileName } from '@/components/edit/formValue'
import { messageOf } from '@/components/edit/guards'
import { downloadBlob } from '@/components/edit/pickFile'
import { resetContentAction } from '@/components/edit/resetContentAction'
import { toast } from '@/components/overlay/toast'
import type { AvatarSpec } from '@/data/avatar'
import { readContent } from '@/data/content'
import { clearAllData, exportBackup, importBackup, loadSampleData, setContent, updateMe } from '@/data/edit'
import type { Me } from '@/data/types'
import { now } from '@/lib/clock'

/*
 * 편집 메뉴의 동작들(docs/EDITING.md 3절 EditHost). 메뉴 부품(EditMenu)은 메뉴를 닫은 뒤 이것들을 부른다.
 * 실패는 모두 알림(토스트)으로 보인다. 데이터를 통째로 바꾸는 것(예시 데이터·모두 지우기·백업 가져오기)은
 * 무엇이 사라지는지 적은 확인 대화상자를 먼저 띄운다(대화상자 단추 폭이 117 이라 단추 글은 3글자 이하).
 */

/** 탭 배지 화면 내용 키. 값 = { now, moreDot, chats }. chats 가 null 이면 채팅 배지는 안 읽은 수 합계(자동) */
export const TAB_BADGES_KEY = 'chrome.tabBadges'
export type TabBadgeContent = { now: number; moreDot: boolean; chats?: number | null }
export const TAB_BADGES_DEFAULT: TabBadgeContent = { ...TAB_BADGE_CONTENT, chats: null }


/** 백업 파일 고르기의 accept */
export const BACKUP_ACCEPT = 'application/json,.json'

/** 내 프로필 편집: 이름·프로필 사진·상태 메시지·카톡 아이디 → updateMe */
export function openMyProfileSheet(me: Me): void {
  type View = { name: string; avatar: AvatarSpec; statusMessage: string; talkId: string }
  openEditSheet<View>({
    title: '내 프로필',
    value: { name: me.name, avatar: me.avatar, statusMessage: me.statusMessage ?? '', talkId: me.talkId },
    fields: [
      { kind: 'text', key: 'name', label: '이름' },
      { kind: 'avatar', key: 'avatar', label: '프로필 사진' },
      { kind: 'text', key: 'statusMessage', label: '상태 메시지', placeholder: '없음' },
      { kind: 'text', key: 'talkId', label: '카카오톡 아이디' },
    ],
    onSave: async (v) => {
      const name = v.name.trim()
      if (name === '') throw new Error('이름을 적어 주세요')
      // 빈 상태 메시지는 "없음"(키를 지운다: updateMe 는 undefined 인 칸을 지운다)
      await updateMe({ name, avatar: v.avatar, statusMessage: v.statusMessage.trim() || undefined, talkId: v.talkId.trim() })
    },
    testId: 'edit-sheet-me',
  })
}

/**
 * 탭 배지: 채팅 배지(자동 = 안 읽은 수 합계, 또는 직접 정한 숫자) · 지금 탭 숫자 · 더보기 빨간 점.
 * 저장만 한다. 하단 탭·채팅 "안읽음" 칩은 components/chrome/tabBadgeValues.ts 에서 이 값을 읽는다(docs/api/chrome.md).
 */
export function openTabBadgeSheet(): void {
  const stored = readContent<TabBadgeContent>(TAB_BADGES_KEY, TAB_BADGES_DEFAULT)
  type View = { chatsAuto: boolean; chats: number; now: number; moreDot: boolean }
  const chats = stored.chats
  openEditSheet<View>({
    title: '탭 배지',
    value: {
      chatsAuto: chats === null || chats === undefined,
      // 자동일 때는 지금 보이는 숫자(안 읽은 수 합계)를 처음 값으로 둔다: 자동을 끄면 그 숫자에서 고치기 시작한다
      // (readUnreadTotal: 탭 화면을 아직 안 거쳤어도 앱을 열 때 읽어 둔 합계 — chrome 고침, docs/requests/edit-core.md 12)
      chats: chats ?? readUnreadTotal(),
      now: stored.now,
      moreDot: stored.moreDot,
    },
    fields: [
      { kind: 'toggle', key: 'chatsAuto', label: '채팅 배지를 안 읽은 수 합계로(자동)' },
      { kind: 'number', key: 'chats', label: '채팅 배지 숫자', min: 0, max: EDIT_COUNT_MAX, help: '자동을 끈 때 이 숫자를 보입니다. 0 이면 숨깁니다.' },
      { kind: 'number', key: 'now', label: '지금 탭 배지 숫자', min: 0, max: EDIT_COUNT_MAX, help: '0 이면 숨깁니다.' },
      { kind: 'toggle', key: 'moreDot', label: '더보기 탭 빨간 점' },
    ],
    onSave: (v) => setContent(TAB_BADGES_KEY, { now: v.now, moreDot: v.moreDot, chats: v.chatsAuto ? null : v.chats } satisfies TabBadgeContent),
    actions: [resetContentAction(TAB_BADGES_KEY)],
    testId: 'edit-sheet-badges',
  })
}

/** 예시 데이터 불러오기(확인 → loadSampleData) */
export async function runLoadSample(): Promise<void> {
  const ok = await confirmEdit({
    title: '예시 데이터 불러오기',
    message:
      '지금 데이터(나·친구·채팅방·메시지·소식·최근 검색어·사진·바꾼 화면 내용)가 모두 사라지고 예시 데이터로 바뀝니다. 되돌릴 수 없습니다.\n필요하면 먼저 백업을 내보내세요.',
  })
  if (!ok) return
  try {
    await loadSampleData()
    toast('예시 데이터를 불러왔습니다')
  } catch (e) {
    toast(messageOf(e, '예시 데이터를 불러오지 못했습니다'))
  }
}

/** 모두 지우기(확인 → clearAllData = 빈 계정) */
export async function runClearAll(): Promise<void> {
  const ok = await confirmEdit({
    title: '모두 지우기',
    message:
      '나·친구·채팅방·메시지·소식·최근 검색어·사진·바꾼 화면 내용이 모두 지워지고 빈 계정이 됩니다. 시계도 실제 시각으로 돌아갑니다. 되돌릴 수 없습니다.',
    confirmLabel: '지우기',
  })
  if (!ok) return
  try {
    await clearAllData()
    toast('모두 지웠습니다')
  } catch (e) {
    toast(messageOf(e, '지우지 못했습니다'))
  }
}

/** 백업 내보내기: exportBackup 의 JSON 을 파일로 내려받는다. 파일 이름에 만든 날짜·시각(앱 시계) */
export async function runExportBackup(): Promise<void> {
  try {
    const blob = await exportBackup()
    downloadBlob(blob, backupFileName(now()))
    toast('백업 파일을 내려받았습니다')
  } catch (e) {
    toast(messageOf(e, '백업을 만들지 못했습니다'))
  }
}

/** 백업 가져오기: 고른 파일로 확인 → importBackup. 실패(모양이 틀린 파일 등)는 알림 */
export async function runImportBackup(file: Blob): Promise<void> {
  const ok = await confirmEdit({
    title: '백업 가져오기',
    message: '지금 데이터가 모두 사라지고 고른 백업 파일의 내용으로 바뀝니다. 되돌릴 수 없습니다.',
  })
  if (!ok) return
  try {
    await importBackup(file)
    toast('백업을 가져왔습니다')
  } catch (e) {
    toast(messageOf(e, '백업 파일을 가져오지 못했습니다'))
  }
}
