import { TOUCH_MIN } from '@/components/edit/editTheme'
import { formatClock } from '@/lib/time'

/*
 * 편집 모드 채팅방의 입력줄 위 줄(RoomEditRow)의 크기·글. 부품 파일과 나눈 까닭: 목록(MessageList)·화면(GeneralRoom)도 이 값을 쓰는데,
 * 부품 파일이 부품 말고 다른 것을 내보내면 개발 서버의 빠른 새로 고침(fast refresh)이 그 파일을 다시 불러오지 못한다(oxlint only-export-components).
 */

/** 줄의 크기(u). 정한 값: 칩(누르는 자리 96 = TOUCH_MIN) + 위아래 12 */
export const EDIT_ROW = {
  height: TOUCH_MIN + 24,
  /** 칩 사이 */
  gap: 12,
  /** 칩 안 사람 그림 */
  avatar: 52,
  /** 칩 안 이름의 가장 큰 폭(넘으면 말줄임) */
  nameMax: 200,
  /** 길게 누름으로 보는 시간(ms). 정한 값(안드로이드 길게 누르기 기본값은 확인하지 않았다) */
  longPressMs: 500,
}

/**
 * 채팅방 뿌리에 거는 CSS 변수 이름. 값 = 이 줄의 높이(편집 모드일 때만 건다. 없으면 0).
 * 목록의 끝 여백(MessageList 꼬리말)·입력줄에 가려진 높이(GeneralRoom 의 BOTTOM_AREA)가 이 값만큼 늘어난다.
 * 변수로 건네는 까닭: 목록 꼬리말 부품은 고정이라(react-virtuoso 의 components) props 로 높이를 바꿀 수 없다.
 */
export const EDIT_ROW_VAR = '--room-edit-row'

/** 시각 칩의 글: "12월 9일 오후 9:12". 날짜까지 보이는 까닭: "+1일"로 어제·오늘 대화를 이어 쓸 때 어느 날에 쓰는지 알아야 한다 */
export function chipTimeText(at: number): string {
  const d = new Date(at)
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${formatClock(at)}`
}
