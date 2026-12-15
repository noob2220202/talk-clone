import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { getFlag } from '@/app/flags'
import { hideNativeSplash } from '@/app/native'

/*
 * 시작 화면(주소 /). docs/spec/feed.md 1.S, 기준 video1 t000.
 *
 * 모습: 화면 전체(상태바 자리 포함) #111111 바탕, 가운데에 말풍선 "TALK" 로고. 그 밖에는 아무것도 없다.
 *   로고 잉크 277..440 × 724..875 → 세로는 화면 가운데(800), 가로는 화면 가운데보다 1 왼쪽(잉크 가운데 358.5).
 *   가로 위치는 t000 과 0.90·1.30·1.70초 프레임 모두 왼쪽 가장자리 277 로 같았다 → 가운데에 놓고 1 왼쪽으로 옮긴다.
 *   표시되는 동안 로고의 크기·위치는 변하지 않는다(video1@0.70 과 @1.63 의 잉크 상자가 같음).
 * 로고(2026-12-15): 흰 말풍선 + 바탕색으로 뚫린 "TALK"(옛 영상 그림 _removed/2026-12-11 과 같은 모양·색).
 *   2026-12-11 에는 영상에서 자른 그림이 흐려 빈 자리로 두었다. 사용자가 올린 선명한 앱 아이콘(app/branding/icon.png, 720x716)의
 *   말풍선이 같은 꼴(가로세로 비 1.080 = 상자 164/152 1.079)이라, 거기서 말풍선 모양만 뽑아 흰색으로 만들었다
 *   (노란 바탕·노란 글자 = 투명, 갈색 말풍선 = 흰색. JPEG 얼룩은 부드러운 문턱으로 걷음).
 *   1배 public/assets/feed/splash-logo.png(164x152), 폰용 4배 assets-hd/feed/splash-logo.png(656x608).
 *
 * 안드로이드 앱: 시스템 시작 화면이 같은 그림으로 이 화면 위에 덮여 있다가, 로고 그림을 불러오면 걷힌다(hideNativeSplash — 한 장으로 보이게).
 *
 * 머무는 시간: 1.13초 뒤 친구 탭의 소식 보기로 바로 넘어간다(움직임 없음, replace 라 뒤로 가기로 돌아오지 않는다).
 *   잰 값(video1 을 초당 30장으로 뽑아 화면 평균색을 비교. 아래 표가 근거이고, 명세의 같은 내용은 docs/spec/feed.md 3절 첫 두 줄):
 *     0.37~0.63초  시스템이 앱 창을 키우는 애니메이션(홈 화면이 둘레에 보임) — 앱이 만들지 않는다
 *     0.667초      시작 화면이 화면 전체에 보이기 시작
 *     1.767초      마지막으로 온전한 시작 화면, 1.80초 다음 화면과 섞인 한 장, 1.833초 다음 화면
 *   → 온전히 보인 시간 1.13초(±0.03). 영상은 한 번뿐이라 데이터 준비 시간 등에 따라 달라지는지는 미확인.
 *   다음 화면: 영상에서는 더보기 탭이었지만, 12-09 범위 축소 때 정한 소식 보기 그대로다(더보기를 되살린 뒤에도 — 되돌릴지는
 *   총괄 판단, ARCHITECTURE 9절 표·docs/STATUS.md "총괄·사용자가 정할 것").
 * 플래그 splashHold=true: 넘어가지 않고 시작 화면에 머문다(검사용).
 * 편집 모드: 바꿀 내용이 없다. 로고는 앱 자체의 그림이고(사람이 만든 내용·광고가 아님, docs/EDITING.md 1절 "화면 내용"),
 *   1.13초 뒤 넘어가므로 누를 틈도 없다.
 */

const BACKGROUND = '#111111'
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
      {/* 로고: 잉크 상자 277,724,164,152 와 같은 크기·자리. 위 머리 주석 */}
      <img src="/assets/feed/splash-logo.png" alt="" aria-hidden="true" draggable={false} onLoad={hideNativeSplash} onError={hideNativeSplash} className="relative -left-1 h-152 w-164" data-testid="splash-logo" />
    </div>
  )
}
