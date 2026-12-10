import type { ReactNode } from 'react'
import { APP_BAR_H } from '@/components/chrome/metrics'
import { EditTrigger } from '@/components/edit/EditTrigger'
import { ICON_PRESS } from '@/components/overlay/motion'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'

/*
 * 탭 화면 상단바: 왼쪽 제목 + 오른쪽 아이콘 버튼들. 상태바 아래 y 48..161.
 *
 * 잰 값:
 *   - 제목: 굵게(700) 41u, 줄 가운데 y 105.5, 잉크 왼쪽 x 31 (chats.jpg "채팅". 다른 탭 스크린샷의 제목도 같은 값).
 *     한글 글자의 왼쪽 여백이 2u 쯤이라 글자 상자는 x 29 에서 시작한다.
 *   - 제목 글자는 숨은 편집 트리거다(EditTrigger, docs/EDITING.md 1절). 친구 탭은 제목 대신 leading(프로필 + 이름)이라 친구 담당이 감싼다.
 *   - 아이콘 자리: 오른쪽부터 가운데 x 664, 588, 512, 436 (간격 76), 가운데 y 104.
 *     (chats.jpg 는 이 자리에 정확히 놓인다. friends.jpg 는 돋보기만 437 → actionCenters 로 따로 준다.)
 *   - 누르는 동안 아이콘 뒤 회색 원(공용 Pressable circle). video1 의 네 번 누름을 원래 프레임으로 쟀다(영상, ±2.
 *     친구 사람+ 28.04초, 채팅 검색 86.98초, 새 채팅 102.79초, 톱니 106.82초 — 프레임 표는 docs/spec/chrome.md 2절):
 *       크기·색: 다 커진 원은 네 번 모두 아이콘 가운데(512·512·588·664, 104)가 중심, 가로·세로 끝 화소가 77칸(지름 76~77).
 *         흰 바탕(#fdfdfd, 밝기 253)이 223~224 → 검정 약 11.7% → 지름 76 · Pressable 의 기본 색(11.5%).
 *       진하기: 프레임마다 거의 같은 양씩 진해져 66~74ms 에 다 진해진다 → 0.07초 직선.
 *       커짐: 처음 원의 가운데가 아이콘 가운데에서 1.5~6.5 어긋나(누른 쪽) 있다가 가운데로 옮겨 가며 커진다.
 *         새 채팅은 원의 왼쪽 끝이 처음부터 550(다 커진 원의 왼쪽 끝)에 붙은 채 커졌다 = "누른 자리(가운데 −14)에서 지름 48 로 시작해
 *         가운데로 옮겨 가며 76 까지" 와 프레임마다 맞는다 → circleFrom="pointer", 시작 지름은 Pressable 기본(48).
 *         진행도(반지름 24 → 38) 네 번 35점에 맞춘 곡선: 0.24초 cubic-bezier(0.2, 0.8, 0.5, 1) (맞춤값, 반지름 오차 RMS 0.57u).
 *         눈으로는 0.16초에 지름 75, 0.19초쯤 다 커진다.
 *       남아 있음: 톱니는 누른 지 약 0.11초에 팝오버가 열렸는데(손을 뗐다는 뜻) 원은 0.26초까지 다 진한 채 있다가 옅어졌다
 *         → 짧게 눌러도 0.25초는 남는다(pressMinDuration, 다 커지는 0.24초보다 길게).
 *       사라짐: 뗀 뒤 5~6프레임(약 0.1초) 동안 옅어진다. 세 번의 모양이 서로 달라(처음에 많이 / 끝에 많이) 곡선은 정하지 못했다
 *         → 0.1초 직선(직선 맞춤이 가장 단순하고 오차도 비슷하다).
 */

/** 아이콘 자리 가운데 x (오른쪽부터). 기준 화면 좌표 */
const SLOT_CENTERS = [664, 588, 512, 436]
/** 아이콘 가운데 y 를 상단바 윗변(48)에서 잰 값 */
const ICON_CY = 104 - 48
/** 누르는 칸의 크기(아이콘 48 보다 조금 넓게) */
const HIT = 64
/**
 * 누르는 동안 보이는 회색 원(위 주석의 네 번 누름). 다 커진 지름만 여기서 정하고, 움직임 값(시간은 초)은
 * 머리줄 ← 와 같은 값이라 공용 ICON_PRESS(@/components/overlay/motion)를 쓴다(docs/requests/ui.md 3 — 값은 위 주석과 같다).
 */
const PRESS_CIRCLE = { size: 76, ...ICON_PRESS }

export type AppBarAction = {
  key: string
  /** 화면 읽기용 이름(아이콘만 있는 버튼이라 꼭 필요) */
  label: string
  icon: ReactNode
  onClick?: () => void
  testId?: string
  /**
   * 아이콘 오른쪽 위의 빨간 점(새 소식). 더보기·쇼핑의 설정 아이콘에 있다.
   * more-top-page1.jpg: 잉크 688..695 × 78..85(지름 7, #fd482b) = 아이콘 가운데(664)에서 +27.5, 위 81.5(docs/spec/more.md 1.1절).
   * 쇼핑(영상)도 가운데 (690.5, 81.5) 로 같은 자리다(docs/spec/shop.md 1.0절).
   */
  dot?: boolean
}

/** 빨간 점 가운데: 아이콘 가운데에서 오른쪽 27.5, 위 y 81.5(상단바 윗변 48 기준 33.5). 지름 7 */
const DOT = { dx: 27.5, cy: 81.5 - 48, size: 7 }

type MainAppBarProps = {
  /** 제목 글자. leading 을 주면 쓰지 않는다 */
  title?: string
  /** 제목 대신 왼쪽에 놓을 것(친구 탭의 프로필 + 이름) */
  leading?: ReactNode
  /** 왼쪽부터 순서대로. 마지막 것이 가장 오른쪽(x 664) 자리에 놓인다 */
  actions: AppBarAction[]
  /** 아이콘 가운데 x 를 직접 줄 때(왼쪽부터 순서대로, 기준 화면 좌표). 탭마다 1~3u 다른 경우에만 */
  actionCenters?: number[]
}

export function MainAppBar({ title, leading, actions, actionCenters }: MainAppBarProps) {
  return (
    <div className="relative" style={{ height: u(APP_BAR_H) }}>
      {leading ??
        (title && (
          // 숨은 편집 트리거: 제목 글자를 빠르게 3번 누르면 편집 모드가 켜지고 꺼진다(docs/api/edit.md 2절). 감싸는 요소를 만들지 않는다.
          <EditTrigger>
            <h1 className="absolute top-29.5 left-30 fs-41 leading-56 font-bold whitespace-nowrap text-ink">{title}</h1>
          </EditTrigger>
        ))}
      {actions.map((action, i) => {
        const cx = actionCenters?.[i] ?? SLOT_CENTERS[actions.length - 1 - i] ?? 0
        return (
          <Pressable
            key={action.key}
            shape="circle"
            circleSize={PRESS_CIRCLE.size}
            circleFrom="pointer"
            circleGrowDuration={PRESS_CIRCLE.growDuration}
            circleGrowEase={PRESS_CIRCLE.growEase}
            pressInDuration={PRESS_CIRCLE.inDuration}
            pressMinDuration={PRESS_CIRCLE.minDuration}
            pressOutDuration={PRESS_CIRCLE.outDuration}
            aria-label={action.label}
            data-testid={action.testId}
            onClick={action.onClick}
            className="absolute flex items-center justify-center text-ink"
            style={{ left: u(cx - HIT / 2), top: u(ICON_CY - HIT / 2), width: u(HIT), height: u(HIT) }}
          >
            {/* 점이 붙은 아이콘은 1 위에 그린다: 점이 있는 톱니(more-top-page1.jpg, 스크린샷 3 #23·#27)는 잉크 y 84..122,
                점이 없는 톱니(chats.jpg·friends.jpg·now.jpg, #01·#02·#22)는 85..123 이다(x 와 크기는 같음, 2026-12-11 잼). 누름 원의 가운데는 그대로 */}
            {action.dot ? <span className="relative -top-1 flex">{action.icon}</span> : action.icon}
          </Pressable>
        )
      })}
      {actions.map((action, i) => {
        if (!action.dot) return null
        const cx = actionCenters?.[i] ?? SLOT_CENTERS[actions.length - 1 - i] ?? 0
        return (
          <span
            key={`${action.key}-dot`}
            aria-hidden="true"
            data-testid={action.testId ? `${action.testId}-dot` : undefined}
            className="pointer-events-none absolute rounded-full bg-badge"
            style={{ left: u(cx + DOT.dx - DOT.size / 2), top: u(DOT.cy - DOT.size / 2), width: u(DOT.size), height: u(DOT.size) }}
          />
        )
      })}
    </div>
  )
}
