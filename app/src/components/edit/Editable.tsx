import { Children, cloneElement, type CSSProperties, type MouseEvent, type MouseEventHandler, type ReactElement, type ReactNode } from 'react'
import '@/components/edit/editable.css'
import { useEditMode } from '@/components/edit/editMode'
import { EDIT_ACCENT, TOUCH_MIN } from '@/components/edit/editTheme'
import { PencilIcon } from '@/components/edit/icons'
import { u } from '@/lib/u'

/*
 * 편집할 수 있는 내용 요소 표시(docs/EDITING.md 1절 "누름 규칙", 3절).
 *
 *   <Editable onEdit={() => openFriendSheet(f)}><div className="relative">…</div></Editable>              // mode="tap"(기본)
 *   <Editable mode="badge" onEdit={() => openRoomSheet(r)}><div className="relative">…</div></Editable>  // 목록 줄
 *
 * - 편집 모드가 꺼져 있으면 자식을 **그대로** 돌려준다(같은 요소 객체, 감싸는 요소 없음, props 그대로) → 평소 화면이 픽셀까지 같다.
 * - 켜져 있으면 자식을 cloneElement 로 복사하며 props 만 더한다. 감싸는 요소를 만들지 않으므로 켜고 꺼도 자식이 새로
 *   만들어지지 않는다(안쪽 상태가 그대로다). 가상화 목록(react-virtuoso)의 줄 안에서도 그대로 쓴다.
 *   모양은 style 이 아니라 data-editable 속성 + editable.css 로 준다 → 끄면 속성이 없어져 요소가 켜기 전과 같다(빈 style="" 도 남지 않음).
 *   - tap: 누름을 가로챈다(클릭의 capture 단계에서 막고 onEdit). 원래 동작(들어가기 등)은 일어나지 않는다.
 *          점선 테두리는 요소 위에 덮는 ::after 의 outline 이라 배치가 바뀌지 않고, 안의 그림·위치 지정된 자손에 가리지 않는다.
 *          pointer-events-none 인 글자도 누를 수 있게 pointer-events 를 켠다.
 *   - badge: 원래 동작은 그대로 두고, 자식 안 오른쪽에 연필 단추를 겹쳐 그린다(absolute, 배치를 밀지 않음).
 *   - 둘 다 자식에 위치 지정(relative·absolute 등)이 없으면 relative 가 된다(점선 층·연필의 기준 상자, editable.css).
 *
 * 자식 조건: DOM 요소(div·span·button·a·p …)를 준다. 부품을 바로 주려면 그 부품이 onClickCapture·children·data-*
 * 를 바깥 DOM 요소까지 넘겨야 한다(Avatar 처럼 넘기지 않는 부품은 그것을 감싼 DOM 요소를 준다).
 * 자식이 인라인 style 로 pointer-events 를 끄거나 자기 ::after 를 쓰면 편집 표시와 부딪친다(2026-12-10 의 앱에는 없다).
 * 누름이 아니라 손가락을 대는 순간(pointerdown)에 일어나는 동작은 막지 않는다(끌기·스크롤을 망가뜨리지 않으려고).
 */

type EditableChildProps = {
  onClickCapture?: MouseEventHandler<Element>
  children?: ReactNode
  'data-editable'?: string
  // 자식은 DOM 요소다. 아래 둘은 Editable 이 건드리지 않고 그대로 둔다(createElement 로 만든 자식도 형 검사가 알아보게 적어 둠)
  className?: string
  style?: CSSProperties
}

type EditableProps = {
  /** 편집 시트를 여는 함수(보통 openEditSheet 를 부른다) */
  onEdit: () => void
  /** tap = 누르면 편집(기본), badge = 원래 동작은 두고 연필 단추로 편집(다른 화면으로 가는 줄) */
  mode?: 'tap' | 'badge'
  /** 연필 단추의 화면 읽기용 이름 앞부분(예 "채팅방" → "채팅방 편집") */
  label?: string
  /** 연필 단추의 data-testid. 기본 "edit-pencil" */
  testId?: string
  children: ReactElement<EditableChildProps>
}

export function Editable({ onEdit, mode = 'tap', label, testId, children }: EditableProps) {
  const on = useEditMode()
  if (!on) return children
  const child = Children.only(children)

  if (mode === 'tap') {
    return cloneElement(child, {
      'data-editable': 'tap',
      onClickCapture: (e: MouseEvent<Element>) => {
        // 자식과 그 안쪽의 onClick(그리고 링크 이동 같은 기본 동작)이 돌기 전에 끊는다
        e.preventDefault()
        e.stopPropagation()
        onEdit()
      },
    })
  }

  const inner = child.props.children
  return cloneElement(
    child,
    { 'data-editable': 'badge' },
    // 원래 자식들을 같은 자리에 그대로 두고 맨 뒤에 연필만 더한다(배열로 한 번 더 감싸면 React 가 안쪽을 새로 만든다)
    ...(Array.isArray(inner) ? inner : [inner]),
    <EditPencil key="edit-pencil" onEdit={onEdit} label={label} testId={testId} />,
  )
}

/** 줄 오른쪽에 겹쳐 그리는 연필 단추. 누르는 자리는 96 x 96, 보이는 원은 지름 60 */
function EditPencil({ onEdit, label, testId = 'edit-pencil' }: { onEdit: () => void; label?: string; testId?: string }) {
  return (
    <button
      type="button"
      aria-label={label ? `${label} 편집` : '편집'}
      data-testid={testId}
      onClick={(e) => {
        // 줄의 원래 동작(들어가기)으로 번지지 않게
        e.preventDefault()
        e.stopPropagation()
        onEdit()
      }}
      className="absolute top-1/2 right-6 z-1 flex -translate-y-1/2 items-center justify-center"
      // 자식이 pointer-events-none 이어도(누름이 아래 단추로 통과되는 줄) 연필은 눌려야 한다
      style={{ width: u(TOUCH_MIN), height: u(TOUCH_MIN), pointerEvents: 'auto' }}
    >
      <span
        className="flex size-60 items-center justify-center rounded-full text-white"
        style={{ backgroundColor: EDIT_ACCENT, boxShadow: `0 ${u(2)} ${u(8)} rgba(0,0,0,0.25)` }}
      >
        <PencilIcon size={32} />
      </span>
    </button>
  )
}
