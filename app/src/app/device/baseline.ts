import { useEffect, useState } from 'react'

/*
 * 글자의 "기준선(baseline)"을 정확한 높이에 놓기 위한 도우미.
 *
 * 상태바 글자는 잰 값이 "숫자 아래 끝(기준선) y" 라서, 글자 상자의 위 끝이 아니라 기준선을 그 높이에 맞춰야 한다.
 * 상자 위 끝에서 기준선까지의 거리는 글꼴마다 다르다(아이폰 모양은 애플 기기에서는 SF, 그 밖에서는 Inter 로 그려진다).
 * 그래서 실제로 그려 보고 잰다: line-height = font-size 인 글자 상자에 높이 0 짜리 inline-block 을 기준선에 붙이면
 * 그 요소의 위치가 곧 기준선이다. 비율(기준선 거리 ÷ 글자 크기)로 저장해 크기와 상관없이 쓴다.
 */

const cache = new Map<string, number>()

function measure(fontFamily: string, weight: number): number {
  const box = document.createElement('div')
  box.style.cssText = `position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;font-family:${fontFamily};font-weight:${weight};font-size:100px;line-height:100px`
  box.textContent = '0'
  const probe = document.createElement('span')
  probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'
  box.append(probe)
  document.body.append(box)
  const ratio = (probe.getBoundingClientRect().top - box.getBoundingClientRect().top) / 100
  box.remove()
  return ratio
}

/** 그 글꼴에서 (위 끝 → 기준선) ÷ 글자 크기. line-height 를 글자 크기와 같게 둔 상자 기준 */
export function useBaselineRatio(fontFamily: string, weight: number): number {
  const key = `${weight} ${fontFamily}`
  const [ratio, setRatio] = useState(() => cache.get(key) ?? measure(fontFamily, weight))
  useEffect(() => {
    let alive = true
    // 웹 글꼴은 처음 쓸 때 내려받는다. 다 받은 뒤 다시 재야 대체 글꼴의 값이 남지 않는다.
    void document.fonts
      .load(`${weight} 100px ${fontFamily}`, '0123456789%LTE')
      .catch(() => undefined)
      .then(() => {
        if (!alive) return
        const next = measure(fontFamily, weight)
        cache.set(key, next)
        setRatio(next)
      })
    return () => {
      alive = false
    }
  }, [fontFamily, weight, key])
  return ratio
}
