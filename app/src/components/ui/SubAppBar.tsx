import type { ReactNode } from 'react'
import { ICON_PRESS } from '@/components/overlay/motion'
import { Pressable } from '@/components/ui/Pressable'

/*
 * 하위 화면·시트의 머리줄: ← + 제목 + (오른쪽 글자 버튼).
 * 잰 값은 friend-add-qr.jpg 시트 머리줄, video1 t050 "연락처로 추가"(스크린샷·영상, ±2).
 *   - 줄: 상태바 아래 112(요소 가운데 y 104 = 48 + 56). 아래 끝은 기준에서 다른 내용에 가려 직접 못 잼(미확인).
 *   - ←: 잉크 x 35..69, y 88..120. 가로선 y 104, 굵기 3.7, #191919, 끝이 둥근 선.
 *     화살촉은 끝(36,104)에서 (50.5,89.5)·(50.5,118.5) 로. 눌림 원 지름 74, 가운데 (52.5,104)(video1 @38.0).
 *     눌림 원의 움직임은 상단바 아이콘과 같은 꼴이라 같은 값(motion.ts ICON_PRESS: 누른 자리에서 시작해 가운데로 옮겨 가며 커짐).
 *     처음 지름만 56 으로 따로 둔다: 기준 원래 프레임에서 처음 보인 원(38.050, 진하기 0.22)이 이미 지름 약 62 다.
 *     진하기가 같은 프레임끼리 맞대면 기본 처음 지름(74 × 24/38 = 46.7)은 그 프레임에서 지름이 8 작고, 56 이면 모든 프레임이 2 안에서 맞는다(docs/spec/ui.md 3.6).
 *   - 제목: 잉크 시작 x 107, 줄 가운데 104.2, fs 30.5, 굵기 700(잉크 진하기 0.32: 700 과 같고 600 은 0.28), #191919.
 *     잉크 시작 x 를 잰 곳: friend-add-qr.jpg "친구 추가" 107(스크린샷), video1 t035·t040·t050 "연락처로 추가" 107, t104 "새로운 채팅" 106, t031 "QR 코드" 106.
 *     이 글꼴은 글자 상자 왼쪽 끝 + 1 에서 잉크가 시작하므로 상자는 106 에 둔다(상자 107 일 때 우리 잉크 108 — docs/requests/chats.md 9).
 *   - 오른쪽 글자: fs 26.5, 굵기 400, 줄 가운데 107, 잉크 오른쪽 끝 686.5(오른쪽 여백 33).
 *     꺼짐 #a3a3a3(영상 원본 화소). 켜짐은 영상에서 #0c0c0c~#111111 → 제목과 같은 #191919 로 둠(추정, 미확정).
 */

type SubAppBarProps = {
  title?: string
  onBack?: () => void
  /** 오른쪽 글자 버튼(예: "확인") */
  action?: { label: string; enabled: boolean; onPress: () => void; testId?: string }
  /** 오른쪽에 글자 버튼 대신 넣을 것 */
  right?: ReactNode
  /** ← 색. 어두운 화면(QR 스캔)은 흰색 */
  tone?: 'dark' | 'light'
  testId?: string
  backTestId?: string
}

export function SubAppBar({ title, onBack, action, right, tone = 'dark', testId, backTestId }: SubAppBarProps) {
  const ink = tone === 'dark' ? 'text-ink' : 'text-white'
  return (
    <header className="relative h-112" data-testid={testId}>
      {onBack && (
        <Pressable
          shape="circle"
          circleSize={74}
          circleStartSize={56}
          circleFrom="pointer"
          circleGrowDuration={ICON_PRESS.growDuration}
          circleGrowEase={ICON_PRESS.growEase}
          pressInDuration={ICON_PRESS.inDuration}
          pressMinDuration={ICON_PRESS.minDuration}
          pressOutDuration={ICON_PRESS.outDuration}
          aria-label="뒤로"
          onClick={onBack}
          data-testid={backTestId}
          className={`absolute top-24 left-20.5 flex size-64 items-center justify-center ${ink}`}
        >
          <BackArrow />
        </Pressable>
      )}
      {title && (
        // 줄 높이 40, 윗변 37.5(잉크 위 끝을 기준 90 에 맞춤, video1 t050 비교). 왼쪽 106 = 잉크 107(위 주석)
        <h1 className={`absolute top-37.5 left-106 fs-30.5 leading-40 font-bold ${ink}`}>{title}</h1>
      )}
      {action && (
        <button
          type="button"
          disabled={!action.enabled}
          onClick={action.onPress}
          data-testid={action.testId}
          // 잉크 x 642..685, y 93..116 에 맞춘 자리(video1 t050 비교). 버튼 칸은 누르기 쉽게 위아래로 넓힌다
          className={`absolute top-18 right-31 h-80 fs-26.5 leading-40 ${action.enabled ? 'text-ink' : 'text-[#a3a3a3]'}`}
        >
          {action.label}
        </button>
      )}
      {right && <div className="absolute top-0 right-0 flex h-112 items-center">{right}</div>}
    </header>
  )
}

/** ← 모양. 64 칸(화면 x 20.5..84.5, y 72..136) 기준 좌표 */
function BackArrow() {
  return (
    <svg viewBox="0 0 64 64" className="size-64" fill="none" stroke="currentColor" strokeWidth="3.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {/* 화면 좌표에서 (20.5, 72) 를 뺀 값. 가로선 끝 x 69 → 48.5, 화살촉 끝 x 36 → 15.5 */}
      <path d="M15.5 32H46.6M30 17.5L15.5 32L30 46.5" />
    </svg>
  )
}
