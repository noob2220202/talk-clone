import { openEditSheet } from '@/components/edit/editSheets'
import { messageOf } from '@/components/edit/guards'
import { resetContentAction } from '@/components/edit/resetContentAction'
import { toast } from '@/components/overlay/toast'
import { readContent } from '@/data/content'
import { db } from '@/data/db'
import { setContent, updateMe } from '@/data/edit'
import { ME_ID } from '@/data/types'
import { legacyAccountToMove, type SettingsAccount } from './account'
import { SETTINGS_DEFAULT, SETTINGS_KEY, normalizeSettings, type SettingsContent } from './content'

/**
 * 설정 화면 내용을 다시 쓰거나 지우기 전에, 옛 화면 내용에만 있는 전화번호·이메일을 나로 옮긴다(account.ts legacyAccountToMove).
 * 저장 때의 저장소 값을 읽는다(화면이 그린 값이 아니라) — 나를 읽는 중에 시트를 열었어도 옛 값을 놓치지 않게.
 */
async function moveLegacyAccount(): Promise<void> {
  const move = legacyAccountToMove(await db.me.get(ME_ID), readContent<unknown>(SETTINGS_KEY, SETTINGS_DEFAULT))
  if (move.phone !== undefined || move.email !== undefined) await updateMe(move)
}

/**
 * 편집 모드: 설정 화면 내용(판 번호·N 표) 시트. 화면 내용이라 content 표에 쓴다(한 번의 setContent — 옛 저장소면 그 앞에 updateMe 한 번).
 * N 표를 끄면 화면에서 사라지므로, 다시 켜는 길은 이 시트 하나다(앱 관리 아래 판 번호 글자를 누르면 열린다).
 * 저장 값은 normalizeSettings 를 거쳐 판 번호·N 표만 남는다. 옛 저장소의 phone · email 칸은 여기서 빠지므로
 * 저장·"기본값으로" 앞에 나로 옮긴다(moveLegacyAccount — 옛 값을 버리지 않는다).
 */
export function openSettingsSheet(current: SettingsContent): void {
  const reset = resetContentAction(SETTINGS_KEY)
  openEditSheet<SettingsContent>({
    title: '설정 화면',
    value: current,
    fields: [
      { kind: 'text', key: 'version', label: '앱 관리 아래 판 번호' },
      { kind: 'toggle', key: 'badges.backup', label: '백업 N' },
      { kind: 'toggle', key: 'badges.call', label: '통화 N' },
      { kind: 'toggle', key: 'badges.kanana', label: '카나나 N' },
      { kind: 'toggle', key: 'badges.etc', label: '기타 N' },
      { kind: 'toggle', key: 'badges.notice', label: '공지사항 N' },
    ],
    onSave: async (value) => {
      await moveLegacyAccount()
      await setContent(SETTINGS_KEY, normalizeSettings(value))
    },
    actions: [
      {
        label: reset.label,
        // 옮기기에 실패하면 되돌리지 않는다(옛 값이 화면 내용에 남는다)
        onPress: () => {
          void moveLegacyAccount().then(reset.onPress, (e: unknown) => toast(messageOf(e, '기본값으로 되돌리지 못했습니다')))
        },
      },
    ],
    testId: 'settings-edit-sheet',
  })
}

/**
 * 편집 모드: 내 계정(전화번호·이메일) 시트. 사람이 만든 내용이라 데이터의 나에 쓴다(updateMe — 내 이름·사진은 내 프로필 시트).
 * 비우면 빈 글('')로 저장한다: 칸이 없으면 옛 화면 내용 값이 다시 보이므로(account.ts) "비움"도 칸으로 적는다.
 */
export function openAccountSheet(current: SettingsAccount): void {
  openEditSheet<SettingsAccount>({
    title: '내 계정',
    value: current,
    fields: [
      { kind: 'text', key: 'phone', label: '전화번호(내 이름 아래)', placeholder: '없음' },
      { kind: 'text', key: 'email', label: '이메일(카카오계정 아래)', placeholder: '없음' },
    ],
    onSave: (value) => updateMe({ phone: value.phone.trim(), email: value.email.trim() }),
    testId: 'settings-account-sheet',
  })
}
