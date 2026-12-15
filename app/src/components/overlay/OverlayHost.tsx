import { useState } from 'react'
import { motion } from 'motion/react'
import { TOAST } from '@/components/overlay/motion'
import { useToastStore } from '@/components/overlay/toast'
import { OverlayPortal } from '@/components/overlay/OverlayPortal'
import { u } from '@/lib/u'

/*
 * 앱 전체에 하나만 있는 오버레이(지금은 토스트). AppFrame 이 그린다.
 * 시트·대화상자·팝오버는 쓰는 화면이 직접 그리고(OverlayPortal 로 #overlay-root 에 들어감), 여기는 전역 호출(toast())만 맡는다.
 *
 * 토스트 모양(video1 @144.6 흰 바탕 위, 영상 ±2). 토스트가 사라진 뒤 같은 화면(@145.5)을 바탕으로 두고
 * 화소마다 "덮인 정도"를 계산해 가장자리를 쟀다.
 *   - 상자 x 141.6..578.0(폭 436.4, 글에 맞춰 늘어남), y 1320.7..1436.7(높이 116.0, 두 줄).
 *     반지름 26(오른쪽 위 모서리 18행의 가장자리 x 가 반지름 26 원과 ±0.1 로 맞음).
 *   - 바탕은 반투명 rgba(66,66,66,0.74) + 뒤 흐림 33u(video3 쇼핑 와이파이 토스트, 2026-12-11 다시 잼).
 *     뒤가 고른 곳에서 "토스트 없는 바탕 B → 토스트 위 O" 를 세 바탕에서 쟀다(채널별, 0~255):
 *       흰 바탕(f2090 → f2120·f2130, x 552..570): B 254.8 → O 114.6
 *       베이지 사진(f2171·f2175·f2190·f2200, 상자 양옆): B (216.7,203.1,189.5) → (106.8,103.0,98.9), B (219.1,201.7,186.8) → (105.7,100.4,95.1)
 *       파란 사진(f2250, 상자 양옆): B (153.0,190.2,219.1) → (86.1,97.7,104.4), B (133.0,179.3,212.6) → (85.0,94.9,100.5)
 *     O = 0.258·B + 48.6 한 식이 다섯 쌍 모두를 ±3.1 안에서 맞춘다 → 불투명도 1 − 0.258 = 0.742, 색 48.6 / 0.742 = 65.5.
 *     (흰 바탕 위 0.258·255 + 48.6 = 114.4. video1 에서 잰 112 와 2 차 — 더 새 근거인 video3 를 따른다)
 *     흐림: 같은 스크롤의 토스트 없는 f2090 을 가우스 흐림 σ 로 흐린 뒤 위 식을 씌워 f2130(상자 152..568 × 1330..1428)과 견주면
 *     제곱평균 차가 σ 0 에서 11.4, 12u 4.1, 18u 3.7, 30u 3.5, 33u 3.35(가장 작음), 37.5u 3.45, 48u 3.8 → σ 33u(CSS blur 값이 곧 σ).
 *     18~37u 는 차이가 작아 어림값이다. 흐림이 없으면 흰 바탕 위에서 아래 글자가 그대로 비쳐 보인다(기준은 번진 그림자만 보임).
 *   - 글자: 흰색(video3 흰 바탕·베이지·파란 사진 위 모두 가장 밝은 화소가 #ffffff → 비치지 않는 흰색), fs 25, 줄 간격 32, 가운데 정렬. 굵기 500: 두 줄의 잉크 합이 우리 400 보다 1.22 배(500/400 비 1.21).
 *   - 안쪽 여백: 좌우 29.5, 위 24, 아래 28(위·아래 합 52 는 그대로라 상자 높이는 같다). 글 줄 가운데(tools/textfit 굵기 500)가
 *     video1 @144 1361.6 / 1393.6, video3 f2130 1362.6 / 1393.5 인데 위 23·아래 29 일 때 우리는 1360.5 / 1392.5 로 1 위였다
 *     → 1 내렸다(2026-12-11, ui toast 14.86 → 12.10, shop v3-toast 11.76 → 11.49). 위보다 아래가 넓다.
 *   - 아래 끝 = 화면 아래 − 163(= 제스처 바 위 135).
 *   - 나타날 때 0.33초 동안 직선으로 진해지고, 걷힐 때 0.18초 동안 직선으로 옅어진다(motion.ts TOAST).
 *     옅어지는 동안에도 같은 상자(data-testid="toast", data-state="leaving")가 남아 있다. 그사이 새 토스트가 오면 바로 바뀐다.
 * 누름은 토스트를 지나 아래 화면으로 간다(토스트 줄은 화면 폭 전체라, 막으면 그 높이의 목록 줄·단추가 눌리지 않는다).
 */
export function OverlayHost() {
  const current = useToastStore((s) => s.current)
  // 마지막으로 보인 토스트. 걷힌 뒤(current 가 null) 옅어지는 동안 이것을 그린다(그리는 중에 고침 — RouteStage 와 같은 방식)
  const [last, setLast] = useState(current)
  if (current && current !== last) setLast(current)
  const toast = current ?? last
  if (!toast) return null
  const leaving = !current
  return (
    <OverlayPortal>
      <div
        className="absolute inset-x-0 flex justify-center"
        // 누름 통과를 클래스(pointer-events-none)가 아니라 style 로 준다: index.css 의 `#overlay-root > * { pointer-events: auto }` 는
        // Tailwind 층(@layer utilities) 밖의 규칙이라 클래스를 이긴다(층 밖 규칙이 늘 이김). style 속성은 그 규칙보다 앞선다.
        // 토스트 상자도 이 값을 물려받아 누름을 막지 않는다(docs/requests/edit-core.md 2).
        style={{ bottom: `calc(var(--inset-bottom) + ${u(135)})`, pointerEvents: 'none' }}
      >
        <motion.div
          // 새 글이 오면 처음부터 다시 나타난다
          key={toast.id}
          role="status"
          data-testid="toast"
          data-state={leaving ? 'leaving' : 'shown'}
          aria-hidden={leaving || undefined}
          className="max-w-600 r-26 bg-[rgba(66,66,66,0.74)] px-29.5 pt-24 pb-28 text-center fs-25 leading-32 font-medium whitespace-pre-line text-white"
          // 흐림 반지름은 u 단위라 클래스(backdrop-blur-*)로 못 써서 style 로 준다(값의 근거는 위 머리말)
          style={{ backdropFilter: `blur(${u(33)})` }}
          initial={{ opacity: 0 }}
          animate={{ opacity: leaving ? 0 : 1 }}
          transition={{ duration: leaving ? TOAST.outDuration : TOAST.inDuration, ease: 'linear' }}
          onAnimationComplete={() => {
            if (leaving) setLast(null)
          }}
        >
          {toast.icon ? (
            // 영상 4(57.5초): 토스트 x 132..585, 노란 원 그림 지름 약 42 가 글 앞 14 에, 한 줄. 그림이 있으면 글은 왼쪽 맞춤으로 나란히
            <span className="flex items-center gap-14 whitespace-nowrap">
              <TalkBadge />
              {toast.text}
            </span>
          ) : (
            toast.text
          )}
        </motion.div>
      </div>
    </OverlayPortal>
  )
}

/** 토스트 앞의 노란 원 그림: 노란 원 안 짙은 갈색 말풍선(꼬리 왼쪽 아래)과 노란 "TALK" 글자. 영상 4 그대로 그린 벡터 */
function TalkBadge() {
  return (
    <svg viewBox="0 0 42 42" className="size-42 shrink-0" aria-hidden="true">
      <circle cx="21" cy="21" r="21" fill="#fee500" />
      <ellipse cx="21" cy="19.5" rx="13" ry="10" fill="#3c1e1e" />
      <path d="M13.5 25.5L12 32L18.5 28Z" fill="#3c1e1e" />
      <text x="21" y="22.6" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#fee500" fontFamily="Arial, sans-serif">
        TALK
      </text>
    </svg>
  )
}
