import { useEffect, useState } from 'react'
import { readContent, setContent, useContent } from '@/data/content'
import { useImageSrc } from '@/data/images'
import { PROFILE_GRAY } from '@/screens/profile/layout'

/*
 * 프로필 바탕 색(배경 그림 아래로 이어지는 색 — #20·#21 의 남색 #5d68aa~#626dad, 접힌 머리줄 #616cac).
 * 카카오톡이 이 색을 어떻게 고르는지는 기준에 없다(미확인). 그래서
 *   1) 그림의 아래쪽 띠(아래 1/5) 평균 색을 처음 값으로 쓰고(정한 규칙),
 *   2) 편집 모드의 배경 시트에서 사람마다 직접 고칠 수 있게 했다(내용 열쇠 THEMES_KEY = { [사람 id]: '#rrggbb' }).
 * 배경 그림이 없으면 회색(#788490).
 */

/** 사람별 바탕 색 고침(내용 열쇠). 값이 없는 사람은 그림에서 고른 색 */
export const THEMES_KEY = 'profile.themes'
export type ThemeMap = Record<string, string>
const NO_THEMES: ThemeMap = {}

/** RGBA 화소 묶음의 평균 색('#rrggbb'). 비었으면 회색 */
export function averageColor(data: ArrayLike<number>): string {
  let r = 0
  let g = 0
  let b = 0
  let n = 0
  for (let i = 0; i + 3 < data.length; i += 4) {
    const a = data[i + 3] / 255
    r += data[i] * a
    g += data[i + 1] * a
    b += data[i + 2] * a
    n += a
  }
  if (n === 0) return PROFILE_GRAY
  const hex = (v: number) => Math.round(v / n).toString(16).padStart(2, '0')
  return `#${hex(r)}${hex(g)}${hex(b)}`
}

/** 그림 주소 → 아래쪽 띠의 평균 색(읽는 중·못 읽으면 undefined) */
export function useAutoTheme(url: string | undefined): string | undefined {
  const [picked, setPicked] = useState<{ url: string; color: string }>()
  useEffect(() => {
    if (!url) return
    let alive = true
    const img = new Image()
    img.onload = () => {
      if (!alive) return
      // 24x24 로 줄여 아래 5줄(≈ 1/5)만 본다. 큰 그림을 다 읽지 않으려는 것
      const canvas = document.createElement('canvas')
      canvas.width = 24
      canvas.height = 24
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.drawImage(img, 0, 0, 24, 24)
      try {
        setPicked({ url, color: averageColor(ctx.getImageData(0, 19, 24, 5).data) })
      } catch {
        // 다른 출처 그림이라 화소를 읽을 수 없다 → 처음 값(회색)으로 둔다
      }
    }
    img.src = url
    return () => {
      alive = false
    }
  }, [url])
  return picked && picked.url === url ? picked.color : undefined
}

export type ProfileTheme = {
  /** 지금 쓰는 색 */
  color: string
  /** 그림에서 고른 색(그림이 없거나 읽는 중이면 회색) */
  auto: string
  /** 그림의 실제 주소(useImageSrc 를 거친 것) */
  backgroundUrl?: string
}

export function useProfileTheme(personId: string, background: string | undefined): ProfileTheme {
  const backgroundUrl = useImageSrc(background)
  const auto = useAutoTheme(backgroundUrl) ?? PROFILE_GRAY
  const themes = useContent<ThemeMap>(THEMES_KEY, NO_THEMES)
  const own = background ? themes[personId] : undefined
  return { color: own ?? auto, auto, backgroundUrl }
}

/** 배경 시트의 "저장": 고른 색이 그림에서 고른 색과 같으면 고침을 지운다(그림을 바꾸면 다시 따라가게) */
export async function saveThemeColor(personId: string, color: string, auto: string): Promise<void> {
  const next: ThemeMap = { ...readContent<ThemeMap>(THEMES_KEY, NO_THEMES) }
  if (color.toLowerCase() === auto.toLowerCase()) delete next[personId]
  else next[personId] = color
  await setContent(THEMES_KEY, next)
}
