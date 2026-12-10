import { openEditSheet } from '@/components/edit/editSheets'
import { resetContentAction } from '@/components/edit/resetContentAction'
import { setContent } from '@/data/edit'
import { SETTINGS_KEY, normalizeSettings, type SettingsContent } from './content'

/**
 * 편집 모드: 설정 화면 내용(전화번호·이메일·판 번호·N 표) 시트. 내 이름·사진은 내 프로필 시트(openMyProfileSheet)가 맡는다.
 * N 표를 끄면 화면에서 사라지므로, 다시 켜는 길은 이 시트 하나다(전화번호·이메일·판 번호 글자를 누르면 열린다).
 */
export function openSettingsSheet(current: SettingsContent): void {
  openEditSheet<SettingsContent>({
    title: '설정 화면',
    value: current,
    fields: [
      { kind: 'text', key: 'phone', label: '전화번호(내 이름 아래)' },
      { kind: 'text', key: 'email', label: '카카오계정 아래 글자' },
      { kind: 'text', key: 'version', label: '앱 관리 아래 판 번호' },
      { kind: 'toggle', key: 'badges.backup', label: '백업 N' },
      { kind: 'toggle', key: 'badges.call', label: '통화 N' },
      { kind: 'toggle', key: 'badges.kanana', label: '카나나 N' },
      { kind: 'toggle', key: 'badges.etc', label: '기타 N' },
      { kind: 'toggle', key: 'badges.notice', label: '공지사항 N' },
    ],
    onSave: (value) => setContent(SETTINGS_KEY, normalizeSettings(value)),
    actions: [resetContentAction(SETTINGS_KEY)],
    testId: 'settings-edit-sheet',
  })
}
