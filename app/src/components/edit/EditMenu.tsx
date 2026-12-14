import { toggleFullscreen } from '@/app/device/cropVideo'
import { CROP_ACCEPT, openDeviceSheet, runCropFile } from '@/app/device/deviceActions'
import { describeDevicePrefs, useDevicePrefs } from '@/app/device/devicePrefs'
import { captureFrame, startRecording } from '@/app/device/recorder'
import { setEditMode } from '@/components/edit/editMode'
import {
  BACKUP_ACCEPT,
  openMyProfileSheet,
  openTabBadgeSheet,
  runClearAll,
  runExportBackup,
  runImportBackup,
  runLoadSample,
} from '@/components/edit/editMenuActions'
import { SheetHeader } from '@/components/edit/editParts'
import { openClockSheet } from '@/components/edit/editSheets'
import { EDIT_DANGER, EDIT_INK, EDIT_LINE, EDIT_SUB } from '@/components/edit/editTheme'
import { MENU_PAD_BOTTOM, MENU_ROW_H, menuItems, type MenuItemId } from '@/components/edit/menuLayout'
import { pickFile } from '@/components/edit/pickFile'
import { describeClock } from '@/components/edit/timeText'
import { BottomSheet } from '@/components/overlay/BottomSheet'
import { toast } from '@/components/overlay/toast'
import { useMe } from '@/data/hooks'
import { useDataset, type Dataset } from '@/data/settings'
import { useClockState } from '@/lib/clock'
import { u } from '@/lib/u'

/*
 * 편집 메뉴(편집 중 알약을 누르면 열린다). docs/EDITING.md 3절 EditHost.
 *   편집 끝내기 / 내 프로필 편집 / 시계 / 탭 배지 / 예시 데이터 불러오기 / 모두 지우기 / 백업 내보내기 / 백업 가져오기
 * 다른 시트·대화상자를 여는 줄은 메뉴를 닫고 닫힘이 끝난 뒤 연다(뒤로 가기 기록이 엉키지 않게, editSheets.ts).
 * "백업 가져오기" 만은 누르는 순간 파일 고르기를 연다: 파일 고르는 창은 누름(사용자 동작) 바로 안에서 열어야 브라우저가 막지 않는다.
 */

const DATASET_LABEL: Record<Dataset, string> = { empty: '빈 계정', sample: '예시 데이터', user: '내가 고친 데이터' }

type MenuItem = { label: string; sub?: string; danger?: boolean; onPress: () => void }

type EditMenuProps = {
  open: boolean
  halfHeight: number
  onClose: () => void
  onExited: () => void
  /** 메뉴를 닫고 닫힘이 끝난 뒤 after 를 부른다 */
  closeThen: (after: () => void) => void
}

export function EditMenu({ open, halfHeight, onClose, onExited, closeThen }: EditMenuProps) {
  const me = useMe()
  const clock = useClockState()
  const dataset = useDataset()
  const devicePrefs = useDevicePrefs()

  const items: Record<MenuItemId, MenuItem> = {
    exit: {
      label: '편집 끝내기',
      sub: '평소 화면으로 돌아갑니다',
      onPress: () => {
        // 편집 모드를 끄면 EditHost 가 열린 시트(이 메뉴 포함)를 모두 닫는다
        setEditMode(false)
        toast('편집 모드를 껐습니다')
      },
    },
    me: {
      label: '내 프로필 편집',
      sub: me ? `이름·사진·상태 메시지·아이디 (${me.name})` : '이름·사진·상태 메시지·아이디',
      onPress: () => {
        if (me) closeThen(() => openMyProfileSheet(me))
      },
    },
    clock: { label: '시계', sub: describeClock(clock), onPress: () => closeThen(openClockSheet) },
    device: { label: '기기 모양', sub: describeDevicePrefs(devicePrefs), onPress: () => closeThen(openDeviceSheet) },
    record: {
      label: '화면 녹화',
      sub: '카톡 화면만 동영상으로 저장 · 공유 창에서 "이 탭"',
      onPress: () => {
        // 공유 창은 누름 안에서 바로 열어야 한다. 편집 모드를 끄면 메뉴와 "편집 중" 알약이 사라져 녹화에 찍히지 않는다.
        // 멈추기: 화면 옆 도구 상자의 "정지", 또는 브라우저의 "공유 중지"
        setEditMode(false)
        void startRecording()
      },
    },
    capture: {
      label: '화면 캡처',
      sub: '카톡 화면만 PNG 로 저장 · 공유 창에서 "이 탭"',
      onPress: () => {
        // 녹화와 같은 까닭으로 편집 모드를 끄고, 메뉴가 닫히는 움직임이 끝난 뒤(0.5초) 찍는다
        setEditMode(false)
        void captureFrame({ delayMs: 500 })
      },
    },
    fullscreen: {
      label: '녹화용 전체 화면',
      sub: '주소창을 숨김 → 폰으로 녹화·스크린샷 후 "녹화·캡처 파일 자르기"',
      onPress: () => {
        setEditMode(false)
        toggleFullscreen().catch(() => toast('전체 화면을 열 수 없습니다'))
      },
    },
    cropVideo: {
      label: '녹화·캡처 파일 자르기',
      sub: '영상·스크린샷에서 카톡 화면만 남기기',
      onPress: () => {
        // 파일 고르는 창도 누름 안에서 바로 연다(백업 가져오기와 같은 까닭)
        const picked = pickFile(CROP_ACCEPT)
        onClose()
        void picked.then((file) => {
          if (file) void runCropFile(file)
        })
      },
    },
    badges: { label: '탭 배지', sub: '채팅·지금 숫자, 더보기 빨간 점', onPress: () => closeThen(openTabBadgeSheet) },
    sample: {
      label: '예시 데이터 불러오기',
      sub: dataset ? `지금: ${DATASET_LABEL[dataset]}` : undefined,
      onPress: () => closeThen(() => void runLoadSample()),
    },
    clear: { label: '모두 지우기', sub: '빈 계정으로', danger: true, onPress: () => closeThen(() => void runClearAll()) },
    export: { label: '백업 내보내기', sub: 'JSON 파일로 내려받기', onPress: () => closeThen(() => void runExportBackup()) },
    import: {
      label: '백업 가져오기',
      sub: 'JSON 파일 고르기',
      onPress: () => {
        const picked = pickFile(BACKUP_ACCEPT)
        onClose()
        void picked.then((file) => {
          if (file) void runImportBackup(file)
        })
      },
    },
  }

  return (
    <BottomSheet open={open} onClose={onClose} onExited={onExited} halfHeight={halfHeight} dismissOnDim testId="edit-menu">
      <SheetHeader title="편집" onClose={onClose} closeTestId="edit-menu-close" />
      <div style={{ paddingBottom: `calc(${u(MENU_PAD_BOTTOM)} + var(--inset-bottom))` }}>
        {menuItems().map((id, i) => {
          const item = items[id]
          return (
            <button
              key={id}
              type="button"
              onClick={item.onPress}
              className="flex w-full flex-col justify-center px-40 text-left"
              style={{ height: u(MENU_ROW_H), boxShadow: i > 0 ? `inset 0 ${u(1)} 0 ${EDIT_LINE}` : 'none' }}
              data-testid={`edit-menu-${id}`}
            >
              <span className="fs-30 leading-40 font-medium" style={{ color: item.danger ? EDIT_DANGER : EDIT_INK }}>
                {item.label}
              </span>
              {item.sub && (
                <span className="truncate fs-23 leading-30" style={{ color: EDIT_SUB }}>
                  {item.sub}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </BottomSheet>
  )
}
