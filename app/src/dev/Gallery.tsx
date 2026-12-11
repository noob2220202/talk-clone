// 공용 부품(ui 담당) 확인 화면. 주소: dev/gallery?item=<이름>
// 각 장면은 기준 화면과 같은 자리에 부품을 놓는다. 아래 깔린 화면(목록·채팅방)은 다른 담당의 것이라 흰 바탕으로 두고,
// tools/specs/ui.json 에서 그 자리를 가린다. 목록에 없는 이름이면 장면 목록을 보여 준다.
// 대화상자 두 장면·새 채팅 시트는 흰 바탕이면 상자 둘레 띠가 기준(흐려진 방·목록)과 늘 달라, ui.json 검사는 같은 부품이 뜨는
// 실제 화면(예시 오픈채팅방 open/open-1·open/open-2, 채팅 탭 chats/new)에서 찍는다(2026-12-11). 이 장면들은 부품만 따로 볼 때 쓴다.
// 범위 축소(사용자 결정 2026-12-09)로 빠진 화면만 가리키던 장면(지금 탭의 오픈채팅 기본 그림, 채팅방 첨부 시트)은 지웠다.
// 대화상자·토스트 장면은 남긴다: 부품은 다음 단계의 편집 모드가 확인 창으로 쓰고, 치수의 근거가 이 장면들뿐이다.
import { useEffect, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { AlertDialog } from '@/components/overlay/AlertDialog'
import { BottomSheet } from '@/components/overlay/BottomSheet'
import { CoachMark } from '@/components/overlay/CoachMark'
import { PopoverMenu } from '@/components/overlay/PopoverMenu'
import { toast, useToastStore } from '@/components/overlay/toast'
import { TopSheet } from '@/components/overlay/TopSheet'
import { SubAppBar } from '@/components/ui/SubAppBar'
import { EDIT_SCENES } from '@/dev/galleryEditList'
import {
  AvatarListScene,
  AvatarMissingScene,
  AvatarPhotoScene,
  AvatarScene,
  BadgeScene,
  PressScene,
  SubAppBarScene,
} from '@/dev/galleryUiScenes'

const SCENES: Record<string, () => ReactNode> = {
  'topsheet-friendadd': TopSheetFriendAdd,
  'topsheet-newchat': TopSheetNewChat,
  dialog: DialogTitled,
  'dialog-plain': DialogPlain,
  popover: Popover,
  toast: ToastScene,
  'toast-keep': ToastKeepScene,
  avatar: AvatarScene,
  'avatar-list': AvatarListScene,
  'avatar-photo': AvatarPhotoScene,
  'avatar-missing': AvatarMissingScene,
  badge: BadgeScene,
  'bottomsheet-header': BottomSheetHeaderScene,
  subappbar: SubAppBarScene,
  press: PressScene,
  back: BackScene,
  // 편집 부품(edit-core): edit-pill, edit-menu, edit-field-<종류>, edit-sheet-all, edit-clock, edit-person, edit-confirm, edit-editable …
  ...EDIT_SCENES,
}

export function Gallery() {
  const [params] = useSearchParams()
  const item = params.get('item') ?? ''
  const Scene = SCENES[item]
  return (
    <div className="absolute inset-0 bg-white" data-testid="gallery">
      {Scene ? (
        <Scene />
      ) : (
        <ul className="p-40 fs-28 leading-56">
          {Object.keys(SCENES).map((name) => (
            <li key={name}>
              <a href={`?item=${name}`}>{name}</a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** 열려 있는 상태로 시작해, 닫기 요청이 오면 닫는다(닫힘 움직임 확인용). 다시 열기 버튼을 둔다 */
function useOpen(initial = true) {
  const [open, setOpen] = useState(initial)
  return { open, show: () => setOpen(true), close: () => setOpen(false) }
}

function Reopen({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" data-testid="reopen" className="absolute bottom-200 left-40 fs-24 text-ink" onClick={onClick}>
      다시 열기
    </button>
  )
}

// friend-add-qr.jpg: 시트 0..325, 머리줄 "친구 추가". 방법 버튼 줄(180..300)은 friend-add 담당이라 빈칸
function TopSheetFriendAdd() {
  const s = useOpen()
  return (
    <>
      <Reopen onClick={s.show} />
      <TopSheet open={s.open} onClose={s.close} dismissOnDim dismissOnBack testId="g-topsheet">
        <SubAppBar title="친구 추가" onBack={s.close} backTestId="g-topsheet-back" />
        <div className="h-165" />
      </TopSheet>
    </>
  )
}

// video1 t104: 시트 0..545 + 아래 안내(그림 위 끝 y 834 = 시트 아래 + 289)
function TopSheetNewChat() {
  const s = useOpen()
  return (
    <>
      <Reopen onClick={s.show} />
      <TopSheet
        open={s.open}
        onClose={s.close}
        dismissOnDim
        dismissOnBack
        testId="g-topsheet"
        below={
          // 시트 아래 545 → 그림 위 829(그림 320 x 147, 아래 끝 976 — CoachMark 머리 주석)
          <div className="pt-284">
            <CoachMark
              title="모임과 그룹에 최적화된 팀채팅"
              body={'멤버와 채팅방 관리가 필요하다면,\n지금 방장이 되어 팀채팅을 시작해보세요!'}
              actionLabel="더 알아보기"
              testId="g-coach"
            />
          </div>
        }
      >
        <SubAppBar title="새로운 채팅" onBack={s.close} backTestId="g-topsheet-back" />
        <div className="h-385" />
      </TopSheet>
    </>
  )
}

// video1 t117. 기준 장면(오픈채팅 입장)은 빠진 화면이지만, 겹쳐 보려고 그 장면의 글을 그대로 쓴다
function DialogTitled() {
  const s = useOpen()
  return (
    <>
      <Reopen onClick={s.show} />
      <AlertDialog
        open={s.open}
        onClose={s.close}
        title="채팅방 참여 허용"
        actions={[
          { label: '취소', onPress: s.close, testId: 'g-dialog-cancel' },
          { label: '참여', onPress: s.close, testId: 'g-dialog-ok' },
        ]}
        testId="g-dialog"
      >
        {'내보내기가 해제되었습니다. 해당 채팅방에\n다시 참여하시겠습니까?'}
      </AlertDialog>
    </>
  )
}

// video1 t121: 제목 없는 한 줄 + "확인"(위와 같은 까닭으로 기준 장면의 글)
function DialogPlain() {
  const s = useOpen()
  return (
    <>
      <Reopen onClick={s.show} />
      <AlertDialog open={s.open} onClose={s.close} actions={[{ label: '확인', onPress: s.close, testId: 'g-dialog-ok' }]} testId="g-dialog">
        채팅방이 없습니다.
      </AlertDialog>
    </>
  )
}

// video1 t107: 톱니(잉크 646..682 x 84..124) 아래
function Popover() {
  const s = useOpen()
  return (
    <>
      <Reopen onClick={s.show} />
      <PopoverMenu
        open={s.open}
        onClose={s.close}
        items={[
          { label: '채팅방 관리', onPress: () => {} },
          { label: '정렬', onPress: () => {} },
          { label: '채팅방 폴더 관리', onPress: () => {} },
          { label: '전체 설정', onPress: () => {} },
        ]}
        testId="g-popover"
      />
    </>
  )
}

// video1 t143 (앱이 띄우는 안내 글). 기준 장면(쇼핑 탭)은 빠진 화면이지만, 겹쳐 보려고 그 장면의 글을 그대로 쓴다
function ToastScene() {
  return (
    <button type="button" data-testid="g-toast" className="absolute top-200 left-40 fs-28 text-ink" onClick={() => toast('와이파이 환경이 아닌 경우\n데이터 사용료가 발생할 수 있습니다.')}>
      토스트 띄우기
    </button>
  )
}

// 띄운 채로 둔다(toast(text, Infinity)). 누르지 않고 겹쳐 보기용. 장면을 떠나면 걷는다
function ToastKeepScene() {
  useEffect(() => {
    const id = toast('와이파이 환경이 아닌 경우\n데이터 사용료가 발생할 수 있습니다.', Infinity)
    return () => useToastStore.getState().hide(id)
  }, [])
  return null
}

/*
 * BottomSheet 의 header 안 단추·입력칸이 마우스·터치로 눌리는지(docs/requests/edit-core.md 3). 누른 것을 화면 글로 남긴다.
 * 손잡이를 끌면 따라오고, header 의 단추 위에서 시작해도 끌면(16u 넘게) 시트 끌기가 된다.
 */
function BottomSheetHeaderScene() {
  const s = useOpen()
  const [log, setLog] = useState<string[]>([])
  const add = (t: string) => setLog((l) => [...l, t])
  return (
    <>
      <Reopen onClick={s.show} />
      <p data-testid="g-sheet-log" className="absolute top-100 left-40 fs-24 text-ink">{`log: ${log.join(',')}`}</p>
      <BottomSheet
        open={s.open}
        onClose={s.close}
        testId="g-sheet"
        header={
          <div className="flex h-100 items-center gap-20 px-30">
            <button type="button" data-testid="g-sheet-header-button" className="h-80 r-16 bg-chip px-30 fs-26 text-ink" onClick={() => add('button')}>
              머리 단추
            </button>
            <input data-testid="g-sheet-header-input" className="h-80 w-300 r-16 bw-1 border-[#d0d0d0] px-20 fs-26" onFocus={() => add('focus')} />
          </div>
        }
      >
        <div className="h-1200 px-30 pt-20 fs-26 text-ink">본문</div>
      </BottomSheet>
    </>
  )
}

// 뒤로 가기 확인: 버튼으로 대화상자를 열고, history.back() 으로 닫히는지 본다. 상태 글로 결과를 보인다
function BackScene() {
  const s = useOpen(false)
  const [log, setLog] = useState<string[]>([])
  const add = (t: string) => setLog((l) => [...l, t])
  return (
    <>
      <button type="button" data-testid="g-back-open" className="absolute top-200 left-40 fs-28 text-ink" onClick={() => { s.show(); add('open') }}>
        대화상자 열기
      </button>
      <p data-testid="g-back-log" className="absolute top-300 left-40 fs-24 text-ink">
        {`log: ${log.join(',')} / history.length=${history.length} / open=${s.open}`}
      </p>
      <AlertDialog
        open={s.open}
        onClose={() => {
          s.close()
          add('close')
        }}
        onExited={() => add('exited')}
        actions={[{ label: '확인', onPress: () => { s.close(); add('ok') }, testId: 'g-back-ok' }]}
        testId="g-back-dialog"
      >
        뒤로 가기로 닫혀야 합니다.
      </AlertDialog>
    </>
  )
}
