import type { ReactNode } from 'react'
import {
  EditAllScene,
  EditAvatarScene,
  EditClockScene,
  EditColorScene,
  EditConfirmScene,
  EditDateTimeScene,
  EditEditableScene,
  EditImageScene,
  EditListScene,
  EditMenuScene,
  EditNumberScene,
  EditPersonFieldScene,
  EditPersonMultiScene,
  EditPersonScene,
  EditPillScene,
  EditSelectScene,
  EditTextScene,
  EditToggleScene,
} from '@/dev/galleryEditScenes'

/**
 * 갤러리(dev/gallery?item=<이름>)에 더하는 편집 부품 장면. 장면 부품은 galleryEditScenes.tsx
 * (목록을 따로 둔 까닭: 부품 파일이 부품만 내보내야 개발 서버의 빠른 새로고침이 그 파일을 다시 그린다)
 */
export const EDIT_SCENES: Record<string, () => ReactNode> = {
  'edit-pill': EditPillScene,
  'edit-menu': EditMenuScene,
  'edit-field-text': EditTextScene,
  'edit-field-number': EditNumberScene,
  'edit-field-toggle': EditToggleScene,
  'edit-field-select': EditSelectScene,
  'edit-field-datetime': EditDateTimeScene,
  'edit-field-image': EditImageScene,
  'edit-field-avatar': EditAvatarScene,
  'edit-field-person': EditPersonFieldScene,
  'edit-field-color': EditColorScene,
  'edit-field-list': EditListScene,
  'edit-sheet-all': EditAllScene,
  'edit-clock': EditClockScene,
  'edit-person': EditPersonScene,
  'edit-person-multi': EditPersonMultiScene,
  'edit-confirm': EditConfirmScene,
  'edit-editable': EditEditableScene,
}
