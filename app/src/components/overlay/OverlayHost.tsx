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
 *   - 바탕 #707070: 사라진 뒤 프레임과 화소별로 견주면 흰 바탕 위에서 112.0~112.2(세 채널 같음).
 *     사진 위 장면(@143.97 갈색 사진 위 #624b3a, @144.17 남색 위 #525255)에서는 바탕색이 비쳐 보인다 → 실제는 반투명 + 흐림.
 *     흐림 반지름을 몰라 그대로 흉내 내면 흰 바탕에서 아래 글자가 비친다 → 불투명 #707070 으로 둔다(미확정).
 *   - 글자: 흰색, fs 25, 줄 간격 32, 가운데 정렬. 굵기 500: 두 줄의 잉크 합이 우리 400 보다 1.22 배(500/400 비 1.21).
 *   - 안쪽 여백: 좌우 29.5, 위 23, 아래 29. 글 줄 가운데가 기준 1360.6 / 1392.6(우리 400 에서 3.9 아래였음)이라
 *     위보다 아래가 넓다.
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
          className="max-w-600 r-26 bg-[#707070] px-29.5 pt-23 pb-29 text-center fs-25 leading-32 font-medium whitespace-pre-line text-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: leaving ? 0 : 1 }}
          transition={{ duration: leaving ? TOAST.outDuration : TOAST.inDuration, ease: 'linear' }}
          onAnimationComplete={() => {
            if (leaving) setLast(null)
          }}
        >
          {toast.text}
        </motion.div>
      </div>
    </OverlayPortal>
  )
}
