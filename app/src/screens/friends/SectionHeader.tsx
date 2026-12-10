import type { ReactNode } from 'react'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { SECTION_HEADER_H } from '@/screens/friends/metrics'
import { ChevronUpIcon } from '@/screens/friends/icons'

/*
 * 구역 머리줄: "업데이트 프로필 13", "생일인 친구 5", "친구 1496" + 오른쪽 접기 화살표.
 * 잰 값(friends.jpg, video1 t010):
 *   - 높이 87. 글자 줄중심 = 머리줄 윗변 + 59 (생일인 친구 776.6 = 717.5 + 59.1, 친구 610.6 = 551.5 + 59.1)
 *     우리 글꼴은 잉크가 줄 상자 가운데보다 약 1 아래에 찍힌다(검증 때 textfit: 줄 상자 가운데를 59 에 두면
 *     업데이트 514.6 · 생일 777.6 / 기준 513.6 · 776.6). 그래서 제목 줄 상자만 가운데를 58 에 둔다.
 *     화살표는 59 그대로(잉크 가운데 차이 0.04).
 *   - 글자: 25.25u(textfit 25.2~26.0, 겹쳐 보며 글자 폭이 맞는 값), 600(미확정), #191919, 잉크 왼쪽 x 31~32.
 *     제목과 숫자는 같은 색·같은 크기, 한 칸 띄움.
 *   - 접기 화살표: 22x13, x 666..688, 꼭짓점이 줄중심보다 약 4.5 위.
 * 숫자는 데이터에서 센 값을 받는다(편집하면 바뀜). 숫자를 아직 모르면(처음 읽기 전) 제목만.
 * 화살표를 누른 장면은 기준에 없다 → 눌림 표시만(접히지 않는다).
 */

const TITLE_CENTER = 59
/** 제목 줄 상자의 가운데(위 주석: 잉크가 줄 상자 가운데보다 약 1 아래에 찍히는 만큼 올림) */
const TITLE_BOX_CENTER = 58
const LINE_H = 30
/** 화살표 누르는 칸(64x64)의 가운데: x 677(666..688), y 글자 줄중심 */
const TOGGLE_CENTER_X = 677
const TOGGLE_HIT = 64

type SectionHeaderProps = {
  title: string
  count?: number
  toggleTestId: string
  /** 머리줄 안에 더 놓을 것(친구 머리줄의 정렬 칩). 머리줄 상자 기준으로 직접 놓는다 */
  children?: ReactNode
}

export function SectionHeader({ title, count, toggleTestId, children }: SectionHeaderProps) {
  return (
    <div className="relative" style={{ height: u(SECTION_HEADER_H) }}>
      <h2
        className="absolute left-31 fs-25.25 leading-30 font-semibold whitespace-nowrap text-ink"
        style={{ top: u(TITLE_BOX_CENTER - LINE_H / 2) }}
      >
        {count === undefined ? title : `${title} ${count}`}
      </h2>
      {children}
      <Pressable
        shape="circle"
        aria-label={`${title} 접기`}
        data-testid={toggleTestId}
        className="absolute flex items-center justify-center"
        style={{
          left: u(TOGGLE_CENTER_X - TOGGLE_HIT / 2),
          top: u(TITLE_CENTER - TOGGLE_HIT / 2),
          width: u(TOGGLE_HIT),
          height: u(TOGGLE_HIT),
        }}
      >
        <ChevronUpIcon />
      </Pressable>
    </div>
  )
}
