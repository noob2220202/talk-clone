import type { ReactNode } from 'react'
import { Editable } from '@/components/edit/Editable'
import { useEditMode } from '@/components/edit/editMode'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { ROW_H } from '@/screens/friends/metrics'
import { useLongPress } from '@/screens/room/useLongPress'

/*
 * 친구 보기의 목록 줄 한 칸(생일 줄, 생일 확인 줄, 추천친구, 채널, 친구 줄이 모두 이 모양).
 * 잰 값(줄 윗변 기준, friends.jpg 생일 줄 + video1 t010·t012 친구 줄):
 *   - 높이 123, 구분선 없음, 바탕 흰색.
 *   - 아바타 90x90: x 30, 위 여백 16.5 (줄 안 세로 가운데).
 *   - 글자 왼쪽 x 143 (잉크는 144~147에서 시작 — 한글 글자 왼쪽 여백 1~2).
 *   - 두 줄일 때: 첫 줄 줄중심 47, 둘째 줄 줄중심 81 (생일 줄 47.1 / 81.3, 친구 줄 46.5 / 80.5)
 *   - 한 줄일 때: 줄중심 63 = 아바타 가운데 (친구 줄 63, 추천친구 63, 생일 확인 줄 63.1)
 *   - 글자는 오른쪽 끝(기본 x 664)에서 한 줄로 말줄임한다(video1 t012 상태 메시지 잉크 끝 664, 그 오른쪽이 색인 막대).
 *
 * 줄 전체를 누르면 눌림 표시 + onPress(준 줄만. 친구 줄 → 그 친구 프로필, FriendRow). 나머지 줄은 누른 장면이 없어 눌림만.
 * 줄 안에 따로 눌리는 버튼(선물하기)이 있을 수 있어서
 * 버튼 안에 버튼을 넣지 않도록, 줄 전체를 덮는 버튼을 맨 아래에 깔고 내용은 그 위에 "누름이 통과되게" 올린다.
 * 흰 바탕이 들어 있는 그림(자산)은 mix-blend-multiply 로 그려서 눌림 회색이 그림 바탕에 가려지지 않게 한다.
 * 편집 모드(onEdit 를 준 줄): 줄 전체가 Editable(누르면 편집 시트, 점선 테두리). 감싸는 요소를 만들지 않아 가상화 목록 안에서도 같다.
 */

const TEXT_LEFT = 143
const LINE_H = 30
/** 두 줄일 때 첫 줄 위(= 줄중심 47 − 15), 둘째 줄은 거기서 34 아래(줄중심 81) */
const TWO_LINE_TOP = 47 - LINE_H / 2
const SECOND_LINE_GAP = 81 - 47 - LINE_H
/** 한 줄일 때 위(= 줄중심 63 − 15) */
const ONE_LINE_TOP = 63 - LINE_H / 2

type ListRowProps = {
  /** 화면 읽기용 이름(줄 전체 버튼) */
  label: string
  /** 90x90 자리의 그림 */
  avatar: ReactNode
  /** 첫 줄 내용(글자 모양은 쓰는 쪽이 정한다) */
  title: ReactNode
  /** 둘째 줄 내용. 없으면 첫 줄이 아바타 가운데 높이에 온다 */
  subtitle?: ReactNode
  /** 글자 영역의 오른쪽 끝 x(u). 기본 664 */
  textRight?: number
  /** 오른쪽에 따로 눌리는 것(생일 줄의 선물하기 버튼). 줄 안 좌표로 직접 놓는다 */
  trailing?: ReactNode
  testId?: string
  /** 편집 모드에서 줄을 누르면 부를 것(편집 시트 열기). 없으면 편집할 수 없는 줄 */
  onEdit?: () => void
  /** 평소에 줄을 누르면 부를 것. 편집 모드에서는 Editable 이 누름을 먼저 가로채므로 불리지 않는다 */
  onPress?: () => void
  /** 길게 누르면 부를 것(친구 줄 → 친구 메뉴, 영상 4). 편집 모드에서는 쓰지 않는다 */
  onLongPress?: () => void
}

export function ListRow({ label, avatar, title, subtitle, textRight = 664, trailing, testId, onEdit, onPress, onLongPress }: ListRowProps) {
  const editMode = useEditMode()
  const press = useLongPress(() => onLongPress?.(), onLongPress !== undefined && !editMode)
  const row = (
    <div className={`relative ${onLongPress ? 'select-none' : ''}`} style={{ height: u(ROW_H) }} data-testid={testId} {...(onLongPress ? press : {})}>
      <Pressable shape="rect" className="absolute inset-0" onClick={onPress}>
        <span className="sr-only">{label}</span>
      </Pressable>
      <div className="pointer-events-none absolute top-16.5 left-30 size-90">{avatar}</div>
      <div
        className="pointer-events-none absolute flex flex-col"
        style={{ left: u(TEXT_LEFT), right: u(720 - textRight), top: u(subtitle ? TWO_LINE_TOP : ONE_LINE_TOP), gap: u(SECOND_LINE_GAP) }}
      >
        <div className="flex h-30 min-w-0 items-center">{title}</div>
        {subtitle && <div className="flex h-30 min-w-0 items-center">{subtitle}</div>}
      </div>
      {trailing}
    </div>
  )
  return onEdit ? <Editable onEdit={onEdit}>{row}</Editable> : row
}
