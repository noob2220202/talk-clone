import { useLayoutEffect, useMemo, useRef } from 'react'
import { Editable } from '@/components/edit/Editable'
import { useEditMode } from '@/components/edit/editMode'
import { Pressable } from '@/components/ui/Pressable'
import { useContent } from '@/data/content'
import { useImageSrc } from '@/data/images'
import { bannerRevealAnimation } from '@/screens/friends/bannerReveal'
import { EMPTY_IMAGE_FILL } from '@/screens/friends/ContentImage'
import { openBannerSheet } from '@/screens/friends/contentSheets'
import { BANNER, FRIENDS_CONTENT_KEY, isAssetSrc, sanitizeImage } from '@/screens/friends/content'

/*
 * 친구 보기 맨 위의 광고 배너. friends.jpg 30,262,660,187 (본문 맨 위 251 에서 11 아래), 모서리 22, 테두리·그림자 없음.
 * 글자까지 그림 한 장이다(자산). 영상에서는 그림이 바뀌지만(순환 광고로 보임) 규칙을 몰라 한 장으로 둔다.
 * 영상의 첫 진입 때 배너가 흰색 → 회색 → 그림으로 나타나는 것은 그림을 늦게 받는 모습으로 보여 평소에는 따라 하지 않았다.
 * 누른 장면이 없다 → 눌림 표시만.
 * 편집 모드: 누르면 배너 시트(friends.banner, contentSheets.ts). 고른 사진은 같은 자리에 꽉 채워(object-cover) 그리고,
 * 그림을 지우면 옅은 회색 자리만 남는다(누를 자리는 그대로 — 다시 고칠 수 있게).
 *   점선이 그림에 덮이지 않게, 편집 모드에서만 단추를 쌓임 맥락(isolate)으로 만들고 그림을 그 맨 아래(-z-1)로 내린다.
 *   Pressable 의 내용은 위치 지정된 span 안이라 단추의 점선(outline)보다 나중에 칠해진다 — 그대로 두면 배너 그림이 점선을 덮고
 *   곱하기 섞기로 검게 만들었다(잰 값: 점선 자리 #050d19, 배너 바탕 #1a1a1a. 섞기를 빼도 그림이 덮어 #1a1a1a).
 *   평소 모드의 클래스는 예전 그대로다.
 * 배너 아래 5.5 띄움은 배너 쪽 여백이다(업데이트 프로필 구역이 없을 때도 남는다): video1 t007(업데이트 구역이 아직 없는 프레임)에서
 * "생일인 친구" 글자 줄중심이 512.5 = 업데이트 머리줄 자리(513.5, ±1)였다. 전에는 업데이트 구역의 위 여백(mt-5.5)이었다.
 * imageHidden: 검사용 불러오는 중 화면(friendsLoading 'banner', t007) — 자리는 있고 그림만 없다(흰색).
 * reveal: 검사용 다시 들어올 때 모습(friendsLoading 'banner-v3', video3 k113 f4416~f4441 — bannerReveal.ts).
 *   그려진 뒤 450ms 동안 자리만 흰색, 그 뒤 약 0.2초 동안 그림이 0.97 → 1 배로 커지며 짙어진다(Web Animations, 끝난 뒤 그대로).
 *   그림 자체에도 모서리 22 를 주어 작아진 동안에도 모서리가 둥글다(평소에는 단추가 잘라 주므로 주지 않는다 — 평소 모습 그대로).
 */
export function AdBanner({ imageHidden = false, reveal = false }: { imageHidden?: boolean; reveal?: boolean }) {
  const stored = useContent<unknown>(FRIENDS_CONTENT_KEY.banner, BANNER)
  const banner = useMemo(() => (stored === BANNER ? BANNER : sanitizeImage(stored, BANNER)), [stored])
  const src = useImageSrc(banner.src || undefined)
  const editing = useEditMode()
  const showImage = Boolean(src) && !imageHidden
  const imageRef = useRef<HTMLImageElement>(null)
  useLayoutEffect(() => {
    const image = imageRef.current
    if (!reveal || !showImage || !image || typeof image.animate !== 'function') return
    const { keyframes, timing } = bannerRevealAnimation()
    const animation = image.animate(keyframes, timing)
    return () => animation.cancel()
  }, [reveal, showImage])
  return (
    <Editable onEdit={openBannerSheet}>
      <Pressable
        shape="rect"
        aria-label={banner.label}
        data-testid="friends-banner"
        className={`mx-30 mt-11 mb-5.5 block h-187 w-660 overflow-hidden r-22${editing ? ' isolate' : ''}`}
        style={src || imageHidden ? undefined : { backgroundColor: EMPTY_IMAGE_FILL }}
      >
        {showImage && (
          <img
            ref={imageRef}
            src={src}
            alt=""
            draggable={false}
            data-testid={reveal ? 'friends-banner-reveal' : undefined}
            className={`block h-187 w-660 max-w-none mix-blend-multiply${isAssetSrc(banner.src) ? '' : ' object-cover'}${editing ? ' relative -z-1' : ''}${reveal ? ' r-22' : ''}`}
          />
        )}
      </Pressable>
    </Editable>
  )
}
