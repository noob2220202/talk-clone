import { openEditSheet } from '@/components/edit/editSheets'
import type { Field } from '@/components/edit/editTypes'
import { resetContentAction } from '@/components/edit/resetContentAction'
import { setContent } from '@/data/content'
import {
  ATTACH_CONTENT_KEY,
  EMOJI_CONTENT_KEY,
  PICKER_CONTENT_KEY,
  type AttachContent,
  type EmojiContent,
  type PickerContent,
} from '@/screens/room-extras/content'

/*
 * 편집 모드에서 이 영역의 "화면 내용"을 고치는 시트(docs/api/edit.md, docs/EDITING.md 1절).
 * 사진·이모티콘을 방에 "보내는" 편집(사진 메시지·이모티콘 메시지 만들기)은 room 담당이다(docs/EDITING.md 4절) — 여기서는 화면에 보이는 것만.
 */

/** 사진 칸 목록 필드(그림 하나씩, 추가·삭제·순서) */
function photoList(key: string, label: string): Field {
  return { kind: 'list', key, label, item: [{ kind: 'image', key: 'image', label: '사진', shape: 'rounded' }], newItem: () => ({}) }
}

export function editAttachContent(value: AttachContent) {
  openEditSheet({
    title: '첨부 시트',
    value,
    fields: [
      photoList('recentPhotos', '최근 사진(카메라 칸 뒤)'),
      { kind: 'text', key: 'toolbarTitle', label: '툴바 카드 첫 줄' },
      { kind: 'text', key: 'toolbarLink', label: '툴바 카드 둘째 줄' },
    ],
    onSave: (v) => setContent(ATTACH_CONTENT_KEY, v),
    actions: [resetContentAction(ATTACH_CONTENT_KEY)],
    testId: 'room-extras-edit-attach',
  })
}

export function editPickerContent(value: PickerContent) {
  openEditSheet({
    title: '사진 고르기',
    value,
    fields: [
      { kind: 'text', key: 'album', label: '앨범 이름' },
      { kind: 'text', key: 'count', label: '사진 수(굵은 숫자)' },
      photoList('photos', '사진(카메라 칸 뒤)'),
    ],
    onSave: (v) => setContent(PICKER_CONTENT_KEY, v),
    actions: [resetContentAction(PICKER_CONTENT_KEY)],
    testId: 'room-extras-edit-picker',
  })
}

/** 탭마다 고칠 칸만 보여 준다(한 시트에 다 넣으면 너무 길다). 저장은 이모티콘 패널 값 전체로 */
export function editEmojiContent(value: EmojiContent, tab: 'search' | 'emoticon' | 'mini' | 'discover') {
  const common: Field[] = [{ kind: 'toggle', key: 'discoverDot', label: '발견 탭 빨간 점' }]
  const byTab: Record<typeof tab, Field[]> = {
    emoticon: [
      photoList('packs', '묶음 줄 그림'),
      { kind: 'number', key: 'selectedPack', label: '선택된 묶음(0부터)', min: 0, max: Math.max(0, value.packs.length - 1) },
      { kind: 'text', key: 'packTitle', label: '묶음 이름' },
      { kind: 'text', key: 'packMaker', label: '만든 곳' },
      photoList('emoticons', '이모티콘 그림'),
    ],
    search: [
      { kind: 'text', key: 'searchPromo', label: '맨 위 띠 글자' },
      { kind: 'list', key: 'keywords', label: '자주 사용하는 키워드', item: [{ kind: 'text', key: '', label: '키워드' }], newItem: () => '' },
      photoList('previews', '키워드 미리보기 그림'),
    ],
    mini: [photoList('miniCombos', '추천 미니 조합 칸 그림')],
    discover: [
      { kind: 'list', key: 'discoverChips', label: '위 칩', item: [{ kind: 'text', key: '', label: '칩' }], newItem: () => '' },
      { kind: 'image', key: 'discoverImage', label: '광고 그림', shape: 'rounded' },
      { kind: 'text', key: 'discoverLine1', label: '광고 첫 줄' },
      { kind: 'text', key: 'discoverLine2', label: '광고 둘째 줄' },
      { kind: 'text', key: 'discoverButton', label: '노란 단추 글자' },
    ],
  }
  openEditSheet({
    title: '이모티콘 패널',
    value,
    fields: [...byTab[tab], ...common],
    onSave: (v) => setContent(EMOJI_CONTENT_KEY, v),
    actions: [resetContentAction(EMOJI_CONTENT_KEY)],
    testId: 'room-extras-edit-emoji',
  })
}
