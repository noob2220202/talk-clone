import { useEffect, useRef } from 'react'
import { INTRO_ICON, INTRO_SRC, INTRO_VIDEO, INTRO_ZOOM_MS, introReady, useIntro } from '@/app/device/intro'

/*
 * 녹화 인트로 층(intro.ts). 카톡 화면 틀(.app-frame) 안, 화면들 위 · 상태바(DeviceChrome z-300) 아래(z-250)에 깐다.
 * 영상은 틀을 꽉 채운다(object-fit cover, 가운데) — 아이콘 자리도 같은 셈으로 틀 좌표로 옮긴다.
 * 열림(zoom): 영상 마지막 장면을 흐리게 하면서, 앱 화면들을 담은 상자([data-app-stage])를 아이콘 자리에서 전체로 키운다.
 */

const EASE = 'cubic-bezier(0.2, 0.9, 0.25, 1)'

export function IntroLayer() {
  const phase = useIntro((s) => s.phase)
  const videoRef = useRef<HTMLVideoElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)

  // 영상 재생
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    if (phase === 'video') {
      v.currentTime = 0
      void v.play().catch(() => useIntro.setState({ phase: 'zoom' }))
    }
  }, [phase])

  // 열림
  useEffect(() => {
    if (phase !== 'zoom') return
    const frame = layerRef.current?.closest('.app-frame') as HTMLElement | null
    const stage = frame?.querySelector<HTMLElement>('[data-app-stage]')
    const layer = layerRef.current
    if (!frame || !stage || !layer) {
      useIntro.setState({ phase: 'off' })
      return
    }
    const W = frame.clientWidth
    const H = frame.clientHeight
    // object-fit: cover 가운데 맞춤과 같은 셈으로 아이콘을 틀 좌표로
    const k = Math.max(W / INTRO_VIDEO.w, H / INTRO_VIDEO.h)
    const ox = (W - INTRO_VIDEO.w * k) / 2
    const oy = (H - INTRO_VIDEO.h * k) / 2
    const ix = ox + INTRO_ICON.x * k
    const iy = oy + INTRO_ICON.y * k
    const is = INTRO_ICON.size * k
    const sx = is / W
    const sy = is / H
    const r0 = INTRO_ICON.radius * k
    const frameRadius = parseFloat(getComputedStyle(frame).borderTopLeftRadius) || 0
    stage.style.zIndex = '260'
    stage.style.overflow = 'hidden'
    stage.style.transformOrigin = '0 0'
    const grow = stage.animate(
      [
        // 크기를 줄여도 모서리가 아이콘 모서리로 보이게 반지름을 배율로 나눠 준다(가로세로 배율이 달라 타원 반지름)
        { transform: `translate(${ix}px, ${iy}px) scale(${sx}, ${sy})`, borderRadius: `${r0 / sx}px / ${r0 / sy}px` },
        { transform: 'translate(0, 0) scale(1, 1)', borderRadius: `${frameRadius}px` },
      ],
      { duration: INTRO_ZOOM_MS, easing: EASE, fill: 'forwards' },
    )
    const blur = layer.animate([{ filter: 'blur(0px)' }, { filter: 'blur(14px)' }], { duration: INTRO_ZOOM_MS, easing: EASE, fill: 'forwards' })
    let cancelled = false
    const clear = () => {
      grow.cancel()
      blur.cancel()
      stage.style.zIndex = ''
      stage.style.overflow = ''
      stage.style.transformOrigin = ''
    }
    grow.finished.then(
      () => {
        if (cancelled) return
        clear()
        useIntro.setState({ phase: 'off' })
      },
      () => undefined,
    )
    return () => {
      cancelled = true
      clear()
    }
  }, [phase])

  if (phase === 'off') return null
  return (
    <div ref={layerRef} className="absolute inset-0 z-[250] overflow-hidden bg-black" data-testid="record-intro" data-phase={phase}>
      <video
        ref={videoRef}
        src={INTRO_SRC}
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 size-full object-cover"
        onLoadedData={introReady}
        onEnded={() => useIntro.setState({ phase: 'zoom' })}
      />
    </div>
  )
}
