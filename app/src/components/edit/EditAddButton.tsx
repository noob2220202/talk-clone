import { createPortal } from 'react-dom'
import { useEditMode } from '@/components/edit/editMode'
import { useEditFloat, useFloatLift } from '@/components/edit/editFloat'
import { ADD_BUTTON_SIZE, EDIT_YELLOW, FLOAT_BOTTOM } from '@/components/edit/editTheme'
import { PlusIcon } from '@/components/edit/icons'
import { u } from '@/lib/u'

/*
 * 편집 모드에서만 보이는 "+" 단추(docs/EDITING.md 1절 "추가"): 친구 탭 = 친구 추가, 채팅 탭 = 채팅방 만들기, 소식 = 게시물 추가.
 *
 *   <EditAddButton label="친구 추가" onPress={() => openEditSheet({ … })} />
 *
 * - 편집 모드가 꺼져 있으면 아무것도 그리지 않는다(평소 화면 그대로).
 * - 화면 안 어디에 두어도 EditHost 의 떠 있는 층(editFloat.ts)으로 옮겨 그린다. 자리는 늘 같다:
 *   오른쪽 아래. 하단 탭·채팅방 입력줄(108)과 탭 위 안내 말풍선(71) 위로 14, 제스처 바(--inset-bottom)만큼 더 위
 *   (editTheme.ts FLOAT_BOTTOM). 화면 내용 배치는 밀지 않는다.
 * - 한 화면에 하나만 둔다(같은 자리에 겹친다). 친구 탭처럼 한 화면 안에서 보기가 바뀌면 지금 보기의 것만 그린다.
 */

type EditAddButtonProps = {
  /** 무엇을 더하는지(화면 읽기용 이름). 예 "친구 추가" */
  label: string
  onPress: () => void
  /** data-testid. 기본 "edit-add" */
  testId?: string
}

export function EditAddButton({ label, onPress, testId = 'edit-add' }: EditAddButtonProps) {
  const on = useEditMode()
  const root = useEditFloat((s) => s.root)
  const lift = useFloatLift()
  if (!on || !root) return null
  return createPortal(
    <button
      type="button"
      aria-label={label}
      title={label}
      data-testid={testId}
      onClick={onPress}
      className="absolute right-30 flex items-center justify-center rounded-full text-ink"
      style={{
        bottom: `calc(var(--inset-bottom) + ${u(FLOAT_BOTTOM + lift)})`,
        width: u(ADD_BUTTON_SIZE),
        height: u(ADD_BUTTON_SIZE),
        backgroundColor: EDIT_YELLOW,
        boxShadow: `0 ${u(4)} ${u(14)} rgba(0,0,0,0.22)`,
        // 떠 있는 층은 누름을 통과시키므로(pointer-events: none) 단추만 다시 켠다
        pointerEvents: 'auto',
      }}
    >
      <PlusIcon size={52} />
    </button>,
    root,
  )
}
