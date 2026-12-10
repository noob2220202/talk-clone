import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { getFlag } from '@/app/flags'
import { u } from '@/lib/u'

/*
 * 시작 화면(주소 /). docs/spec/feed.md 1.S, 기준 video1 t000.
 *
 * 모습: 화면 전체(상태바 자리 포함) #111111 바탕, 가운데에 말풍선 "TALK" 로고(그림 자산). 그 밖에는 아무것도 없다.
 *   로고 잉크 277..440 × 724..875 → 세로는 화면 가운데(800), 가로는 화면 가운데보다 1 왼쪽(잉크 가운데 358.5).
 *   가로 위치는 t000 과 0.90·1.30·1.70초 프레임 모두 왼쪽 가장자리 277 로 같았다 → 가운데에 놓고 1 왼쪽으로 옮긴다.
 *   자산은 로고 둘레에 바탕색이 4 씩 들어가게 잘랐다(273,720,172,160) → 바탕과 이어져 경계가 보이지 않는다.
 *   표시되는 동안 로고의 크기·위치는 변하지 않는다(video1@0.70 과 @1.63 의 잉크 상자가 같음).
 *
 * 머무는 시간: 1.13초 뒤 친구 탭의 소식 보기로 바로 넘어간다(움직임 없음, replace 라 뒤로 가기로 돌아오지 않는다).
 *   잰 값(video1 을 초당 30장으로 뽑아 화면 평균색을 비교. 아래 표가 근거이고, 명세의 같은 내용은 docs/spec/feed.md 3절 첫 두 줄):
 *     0.37~0.63초  시스템이 앱 창을 키우는 애니메이션(홈 화면이 둘레에 보임) — 앱이 만들지 않는다
 *     0.667초      시작 화면이 화면 전체에 보이기 시작
 *     1.767초      마지막으로 온전한 시작 화면, 1.80초 다음 화면과 섞인 한 장, 1.833초 다음 화면
 *   → 온전히 보인 시간 1.13초(±0.03). 영상은 한 번뿐이라 데이터 준비 시간 등에 따라 달라지는지는 미확인.
 *   다음 화면: 영상에서는 더보기 탭이었지만, 더보기 탭은 만들지 않으므로 소식 보기로 간다(사용자 결정, ARCHITECTURE 맨 위).
 * 플래그 splashHold=true: 넘어가지 않고 시작 화면에 머문다(검사용).
 * 편집 모드: 바꿀 내용이 없다. 로고는 앱 자체의 그림이고(사람이 만든 내용·광고가 아님, docs/EDITING.md 1절 "화면 내용"),
 *   1.13초 뒤 넘어가므로 누를 틈도 없다. 편집용으로 더한 것은 없다.
 */

const BACKGROUND = '#111111'
const LOGO = { src: '/assets/feed/splash-logo.png', width: 172, height: 160 }
const SHOW_MS = 1130
const NEXT_ROUTE = '/friends?view=feed'

export function SplashPage() {
  const navigate = useNavigate()
  const hold = getFlag('splashHold', false)

  useEffect(() => {
    if (hold) return
    const timer = window.setTimeout(() => navigate(NEXT_ROUTE, { replace: true }), SHOW_MS)
    return () => window.clearTimeout(timer)
  }, [hold, navigate])

  return (
    <div className="flex h-full items-center justify-center" style={{ backgroundColor: BACKGROUND }} data-testid="splash">
      <img
        src={LOGO.src}
        alt=""
        draggable={false}
        className="relative -left-1 block max-w-none"
        style={{ width: u(LOGO.width), height: u(LOGO.height) }}
      />
    </div>
  )
}
