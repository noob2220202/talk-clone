import { useEffect } from 'react'
import { toast, useToastStore } from '@/components/overlay/toast'
import { readShopToastMode } from '@/screens/shop/shopFlags'

/*
 * 쇼핑 홈의 데이터 사용 안내 토스트(video1 143.65초 ~ 145.27초, docs/spec/shop.md 1.H·3절).
 *
 * 영상에서 본 것:
 *   - 영상(LIVE) 상품 카드가 화면 아래에서 들어오고(약 142.0초), 그림이 화면에 다 들어온 뒤(142.4초)
 *     약 1.3초 지나 토스트가 한 프레임에 나타났다(143.65초). 무엇이 띄웠는지는 화면에 안 보인다.
 *     → "영상 상품의 그림이 화면에 다 들어오고 1.3초 뒤 한 번" 으로 흉내 낸다(추정).
 *   - 사라진 것은 145.27초, 하단 탭으로 더보기 탭에 간 바로 그 프레임이다(30fps 연속 프레임에서 토스트와 본문이 함께 바뀜).
 *     그래서 저절로 사라지는 시간은 알 수 없고(1.6초보다 길다), 탭을 떠나면 함께 사라진다.
 *     → 보이는 시간은 공용 토스트의 기본값을 쓰고, 쇼핑 홈이 사라질 때 이 토스트를 걷는다.
 * 검수용 플래그 shopToast: true = 처음부터 계속 떠 있음, false = 띄우지 않음.
 */
const DATA_TOAST_TEXT = '와이파이 환경이 아닌 경우\n데이터 사용료가 발생할 수 있습니다.'

/** 영상 상품 그림이 화면에 다 들어온 뒤 토스트까지(ms): 142.35초 → 143.65초 */
const DELAY_AFTER_VISIBLE_MS = 1300

/** setTimeout 이 받을 수 있는 가장 긴 시간(약 24.8일). "계속 떠 있음"(검수용)에 쓴다 */
const KEEP_SHOWING_MS = 2 ** 31 - 1

/** 이 토스트가 떠 있으면 걷는다(다른 화면이 띄운 토스트는 건드리지 않는다) */
function hideDataToast() {
  const { current, hide } = useToastStore.getState()
  if (current?.text === DATA_TOAST_TEXT) hide(current.id)
}

/**
 * @param media 영상 상품의 그림 요소(없으면 아직 그려지지 않은 것)
 */
export function useVideoDataToast(media: HTMLElement | null) {
  const mode = readShopToastMode()

  useEffect(() => {
    if (mode !== 'on') return
    toast(DATA_TOAST_TEXT, KEEP_SHOWING_MS)
    return hideDataToast
  }, [mode])

  useEffect(() => {
    if (mode !== 'auto' || !media) return
    let timer: ReturnType<typeof setTimeout> | undefined
    // 뿌리(root)를 주지 않으면 화면(뷰포트) 기준이고, 본문 스크롤 상자가 잘라 낸 부분은 안 보이는 것으로 친다
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.intersectionRatio >= 1)) return
        observer.disconnect()
        timer = setTimeout(() => toast(DATA_TOAST_TEXT), DELAY_AFTER_VISIBLE_MS)
      },
      { threshold: 1 },
    )
    observer.observe(media)
    return () => {
      observer.disconnect()
      clearTimeout(timer)
      hideDataToast()
    }
  }, [mode, media])
}
