import { useEffect, useRef, useState } from 'react'
import { getUnitPx } from '@/app/unit'
import { u } from '@/lib/u'
import { LockIcon } from '@/screens/profile/icons'
import { BAND_EXIT_SECONDS, BAND_SHOW_MS, bandExitKeyframes, noticeStartedAt } from '@/screens/profile/noticeBand'

/*
 * 내 프로필 아래 띠 "친구에게만 게시물 공개 중이에요."(#04: y 1492..1600 #484f56, 자물쇠 x 172..192, 글 25u 굵기 400 x 210.., 줄 가운데 1531.9).
 * 굵기는 textfit 진하기로 맞췄다: 기준 0.29, 굵기 400 캡처 0.31. (textfit 의 후보 그림은 실제 캡처보다 0.04~0.06 옅게 나와서
 * 후보끼리만 보면 500(0.31)이 가까워 보이지만, 500 으로 그린 캡처는 기준보다 진해진다.)
 * 띠 높이 = 80 + 제스처 바(28) — 글이 80 칸 가운데(1532)에 온다.
 * video3: 내용이 나타난 f0704(25.399초)에 띠도 함께 제자리에 나타나고(들어오는 움직임 없음), f0759(28.585초)까지 그대로 있다가
 *   아래로 빠진다. 빠지는 자리는 프레임마다 잰 값을 그대로 잇는다(noticeBand.ts BAND_EXIT_TRACK: 0.119초 동안 97u, 그중 처음 0.034초에 84u).
 *   끝난 때는 다음 화면이 겹쳐 미확인. 편집에서 돌아온 k020(f0824~)에는 없다.
 * 사라지는 조건(시간인지, 프로필 편집을 누르려고 손을 댔기 때문인지)은 기준에 없다(미확인) → 처음 보인 뒤 BAND_SHOW_MS 에 내린다.
 * 편집에서 돌아올 때는 "밑에 있던 내 프로필이 그대로 다시 보이는" 것처럼 처음 보인 때를 이어 쓴다(noticeBand.ts — 그래서 k020 처럼 이미 내려가 있다).
 */

export function MyNoticeBand() {
  const [start] = useState(() => noticeStartedAt())
  const [shown, setShown] = useState(() => performance.now() - start < BAND_SHOW_MS)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const left = BAND_SHOW_MS - (performance.now() - start)
    if (left <= 0) return
    const timer = setTimeout(() => {
      // 움직이는 동안은 키프레임이 자리를 정하고, 끝나면 아래 style 의 translateY(100%) 가 그대로 이어받는다
      ref.current?.animate?.(bandExitKeyframes(getUnitPx()), { duration: BAND_EXIT_SECONDS * 1000, easing: 'linear' })
      setShown(false)
    }, left)
    return () => clearTimeout(timer)
  }, [start])
  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-[#484f56]"
      style={{
        height: `calc(${u(80)} + var(--inset-bottom))`,
        transform: shown ? 'translateY(0)' : 'translateY(100%)',
      }}
      data-testid="profile-notice"
      data-shown={shown ? 'true' : 'false'}
    >
      <div className="relative h-80 text-white">
        <div className="absolute" style={{ left: u(170), top: u(1516 - 1492) }}>
          <LockIcon />
        </div>
        <p className="absolute fs-25 leading-36 font-normal whitespace-nowrap" style={{ left: u(209), top: u(1531.9 - 1492 - 18) }}>
          친구에게만 게시물 공개 중이에요.
        </p>
      </div>
    </div>
  )
}
