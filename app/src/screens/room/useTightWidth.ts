import { useLayoutEffect, useState, type RefObject } from 'react'
import { useUnitPx } from '@/app/unit'
import { useFontEpoch } from '@/screens/room/useFontEpoch'

/*
 * 여러 줄 글자를 감싼 상자의 폭을 "가장 긴 줄"에 맞춘다.
 *
 * 왜: CSS 의 fit-content 는 글자가 한 번이라도 줄바꿈되면 상자를 최대 폭까지 넓힌다.
 * 기준 화면의 말풍선은 줄바꿈이 있어도 가장 긴 줄 + 안쪽 여백만큼만 넓다(2줄 말풍선 폭 447, 최대 494).
 * 그래서 그린 뒤 Range.getClientRects() 로 줄마다의 상자를 재서 가장 긴 줄의 폭(u)을 돌려준다.
 * 줄바꿈 위치는 최대 폭에서 정해진 그대로라, 그 폭으로 좁혀도 줄이 바뀌지 않는다.
 *
 * 반환값이 undefined 인 동안(첫 그림, 글·화면 폭·글꼴이 바뀐 직후)은 상자가 최대 폭 안에서 저절로 정해진다.
 */
type Measured = { text: string | undefined; unit: number; fonts: number; value: number }

export function useTightWidth(ref: RefObject<HTMLElement | null>, text: string | undefined): number | undefined {
  const unit = useUnitPx()
  const fonts = useFontEpoch()
  const [width, setWidth] = useState<Measured | undefined>()

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const range = document.createRange()
    range.selectNodeContents(el)
    let widest = 0
    for (const rect of range.getClientRects()) widest = Math.max(widest, rect.width)
    range.detach()
    // 0.25u 단위로 올림: 반올림으로 좁아지면 마지막 글자가 다음 줄로 밀린다
    const value = Math.ceil((widest / unit) * 4) / 4
    setWidth((prev) =>
      prev && prev.text === text && prev.unit === unit && prev.fonts === fonts && prev.value === value ? prev : { text, unit, fonts, value },
    )
  }, [ref, text, unit, fonts])

  // 글·화면 폭·글꼴이 바뀐 직후에는 지난 폭을 쓰지 않는다(최대 폭에서 다시 재야 함)
  return width && width.text === text && width.unit === unit && width.fonts === fonts ? width.value : undefined
}
