import { useEffect, useRef, type MouseEvent } from 'react'
import { useNavigateOnce } from '@/app/navigation'
import { Editable } from '@/components/edit/Editable'
import { openMyProfileSheet } from '@/components/edit/editMenuActions'
import { getEditMode } from '@/components/edit/editMode'
import { EditTrigger } from '@/components/edit/EditTrigger'
import { TRIPLE_TAP } from '@/components/edit/tripleTap'
import { Avatar } from '@/components/ui/Avatar'
import { Pressable } from '@/components/ui/Pressable'
import { useMe } from '@/data/hooks'

/*
 * 친구 탭 상단바 왼쪽: 내 프로필 그림 + 이름. 두 보기(친구·소식)가 같다.
 * friends.jpg: 그림 30,73 크기 64.5 (앱 기본 프로필), 이름 굵게 34u, 잉크 시작 x 110, 줄중심 y 106.
 * 내용은 데이터의 "나"(useMe)에서 읽는다 → 프로필을 고치면 여기도 바뀐다.
 * 이름이 길어도 오른쪽 아이콘(검색 칸 왼쪽 끝 x 405)을 넘지 않게 한 줄 말줄임한다(최대 폭은 정한 값).
 *
 * 누르면 내 프로필(/profile/me). 기준 video3 k015 → k017(f0667~f0686):
 *   - 눌림 칸은 그림·이름 폭과 상관없이 고정: x 30..370, y 53..158(f0677·f0679, 영상이라 ±2). 모서리 각짐(0~5 구분 못 함).
 *   - 눌림 색 #f6~#f7(흰 바탕) → 검정 3.5%. 기준은 누른 자리(이름 근처, x 약 132)에서 원이 퍼져 f0668(24.649) → f0673(24.737)에
 *     칸을 다 덮는다(y 152 에서 눌림 색의 오른쪽 끝 191 → 225 → 265 → 301 → 331 → 352 → 366 → 370). 공용 Pressable 의 rectFrom="pointer"
 *     (overlay/motion.ts 의 RECT_RIPPLE — 바로 이 장면 k015 에 맞춘 값: 칸 반대각선 × 0.45 로 누른 자리에서 시작해 0.18초 동안 칸을 채움)를 쓴다.
 *     겉층이 진해지는 시간은 0.1초(PRESS_IN) 그대로.
 *   - 화면이 바뀌기 시작하는 때 f0680(24.861) = 누름 시작(약 24.63)에서 0.23초. 전환 움직임은 앱 틀(routeTransitions)과 profile 담당.
 *
 * 편집(docs/EDITING.md 1절·4절):
 *   - 이름 글자 = 숨은 편집 트리거(EditTrigger: 빠르게 3번 누르면 켜고 끔). 다른 탭의 제목 글자와 같은 자리다.
 *     이름을 한 번 누르면 프로필로 가야 하므로(기준), 이름을 누른 때만 TRIPLE_TAP.gapMs(0.4초) 동안 다음 누름을 기다렸다가 간다.
 *     그 사이 다시 누르면(두세 번 누름) 가지 않는다 → 세 번 누름이 그대로 편집 모드를 켜고 끈다. 기준보다 0.4초 늦게 넘어가는 차이는
 *     docs/requests/video3-friends.md 에 적었다. 그림·빈 자리를 누르면 기다리지 않고 바로 간다.
 *   - 그림 = 편집 모드에서 누르면 내 프로필 시트(편집 메뉴의 "내 프로필"과 같은 openMyProfileSheet). 누름을 가로채므로 프로필로 가지 않는다.
 *     이름까지 묶어 Editable 로 감싸지 않는다: 누름을 가로채 이름의 세 번 누름(편집 모드 끄기)이 닿지 않게 되기 때문.
 *     Avatar 는 누름 속성을 DOM 까지 넘기지 않는 부품이라 같은 크기의 span(flex, 줄 높이가 생기지 않게)으로 감싸 두었다.
 *   - 편집 모드에서는 어디를 눌러도 프로필로 가지 않는다(그림 = 시트, 이름 = 세 번 누름).
 */

/** 눌림 칸(화면 x 30..370, y 53..158 → 상단바(y 48) 안 위 5) */
const PRESS_COLOR = 'rgba(0,0,0,0.035)'
/** 눌림이 칸을 다 덮기까지(f0667 → f0673, 0.1초) */
const PRESS_IN = 0.1

/** avatarOnly: 검사용 불러오는 중 화면(friendsLoading 'entry', video1 t004)에서 그림만 */
export function MyProfile({ avatarOnly = false }: { avatarOnly?: boolean }) {
  const me = useMe()
  const go = useNavigateOnce()
  const nameRef = useRef<HTMLSpanElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const lastTap = useRef(Number.NEGATIVE_INFINITY)
  useEffect(() => () => clearTimeout(timer.current), [])
  if (!me) return null

  // 이름의 EditTrigger 가 먼저(안쪽에서) 누름을 센 뒤 여기로 올라온다. 바로 앞 누름과 0.4초 안이면 여러 번 누름의 일부라 가지 않는다
  const onTap = (e: MouseEvent<HTMLButtonElement>) => {
    clearTimeout(timer.current)
    const chained = e.timeStamp - lastTap.current < TRIPLE_TAP.gapMs
    lastTap.current = e.timeStamp
    if (chained || getEditMode()) return
    const onName = e.target instanceof Node && nameRef.current?.contains(e.target) === true
    if (!onName) {
      go('/profile/me')
      return
    }
    timer.current = setTimeout(() => {
      if (!getEditMode()) go('/profile/me')
    }, TRIPLE_TAP.gapMs)
  }

  return (
    <Pressable
      shape="rect"
      rectFrom="pointer"
      pressColor={PRESS_COLOR}
      pressInDuration={PRESS_IN}
      onClick={onTap}
      aria-label="내 프로필"
      data-testid="friends-my-profile"
      // 그림 위 끝 73 = 칸 위 53 + 20
      className="absolute top-5 left-30 flex h-105 w-340 items-start pt-20 text-left"
    >
      <span className="flex items-center">
        <Editable onEdit={() => openMyProfileSheet(me)}>
          <span className="flex shrink-0" data-testid="friends-my-avatar">
            <Avatar spec={me.avatar} size={64.5} />
          </span>
        </Editable>
        {!avatarOnly && (
          <EditTrigger>
            <span ref={nameRef} className="relative top-0.75 ml-14 max-w-290 truncate fs-34 leading-48 font-bold text-ink" data-testid="friends-my-name">
              {me.name}
            </span>
          </EditTrigger>
        )}
      </span>
    </Pressable>
  )
}
