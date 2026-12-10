import { Editable } from '@/components/edit/Editable'
import { useImageSrc } from '@/data/images'
import type { Post } from '@/data/types'
import { u } from '@/lib/u'
import { PictureStackIcon } from '@/screens/profile/icons'
import { GRID_TOP, gridHeight, TILE_GAP, TILE_H } from '@/screens/profile/layout'
import { openProfilePostSheet } from '@/screens/profile/profileSheets'

/*
 * 게시물 격자(#20·#21): 3열, 칸 높이 319, 사이 2(열 0..238 · 241..479 · 482..719 = 폭 239 · 239 · 238, 줄 간격 321). 첫 사진을 꽉 채워 자른다.
 *   열 폭은 똑같이 나누지 않는다: #21 에서 둘째 틈이 480..481(같은 폭 238.67 이면 479.33..481.33)이다.
 * 기준의 칸 사진은 사람의 사진이라 옮기지 않는다 — 사진이 없는 게시물은 같은 크기의 빈 자리(흰색 12%, 정한 값)로 두고
 * 편집 모드에서 사진을 넣는다. 칸을 눌렀을 때 무엇이 열리는지는 기준 영상에 없다 → 아무 일 없음.
 * 빈 상태: 친구 = "아직 친구가 남긴 소식이 없어요"(#19), 나 = 겹친 사진 + "첫 번째 게시물을 올려보세요." + "게시물 올리기"(#04).
 */

/** 열마다 [왼쪽, 폭](#21 y 1000 의 틈 239..240 · 480..481 — 그 양옆 238 · 241 · 479 · 482 는 칸 사진 색) */
const COLUMNS = [
  [0, 239],
  [241, 239],
  [482, 238],
] as const
/** 사진 없는 칸(정한 값 — 기준에 사진 없는 칸이 없다) */
const EMPTY_TILE = 'rgba(255,255,255,0.12)'

function Tile({ post, index }: { post: Post; index: number }) {
  const src = useImageSrc(post.photos[0]?.src)
  const [left, width] = COLUMNS[index % 3]!
  const row = Math.floor(index / 3)
  return (
    <Editable onEdit={() => openProfilePostSheet(post)}>
      <button
        type="button"
        aria-label="게시물"
        data-testid={`profile-post-${post.id}`}
        className="absolute overflow-hidden"
        style={{
          left: u(left),
          top: u(row * (TILE_H + TILE_GAP)),
          width: u(width),
          height: u(TILE_H),
          backgroundColor: src ? undefined : EMPTY_TILE,
        }}
      >
        {src && <img src={src} alt="" draggable={false} className="size-full object-cover" />}
      </button>
    </Editable>
  )
}

export function PostGrid({ posts }: { posts: Post[] }) {
  return (
    <div className="relative" style={{ height: u(gridHeight(posts.length)) }} data-testid="profile-posts">
      {posts.map((post, i) => (
        <Tile key={post.id} post={post} index={i} />
      ))}
    </div>
  )
}

/** 빈 상태 칸의 높이: 격자 윗변(1047.5)부터 제스처 바 위(1572)까지 */
export const EMPTY_AREA_H = 1600 - 28 - GRID_TOP

/** 친구 빈 상태: 25u 굵기 400(캡처 진하기 0.27 = 기준 0.26), 줄 가운데 1239.4(#19 — textfit 1238.8), 가운데 맞춤 */
export function FriendEmpty() {
  return (
    <p
      className="absolute inset-x-0 text-center fs-25 leading-36 font-normal text-white/90"
      style={{ top: u(1239.4 - GRID_TOP - 18) }}
      data-testid="profile-empty"
    >
      아직 친구가 남긴 소식이 없어요
    </p>
  )
}

/** 내 빈 상태(#04): 그림 1140.., 글 줄 가운데 1273.4, 단추 x 253..467 · y 1326..1396 (흰색 11%, 글 25u 줄 가운데 1362.6) */
export function MyEmpty() {
  return (
    <div className="absolute inset-0" data-testid="profile-empty">
      <div className="absolute" style={{ left: u(306), top: u(1140 - GRID_TOP) }}>
        <PictureStackIcon />
      </div>
      <p className="absolute inset-x-0 text-center fs-25 leading-36 font-normal text-white" style={{ top: u(1273.4 - GRID_TOP - 18) }}>
        첫 번째 게시물을 올려보세요.
      </p>
      <button
        type="button"
        data-testid="profile-upload"
        className="absolute flex h-71 items-center justify-center r-14 fs-25 leading-36 font-normal text-white"
        style={{ left: u(253), top: u(1326 - GRID_TOP), width: u(215), backgroundColor: 'rgba(255,255,255,0.11)' }}
      >
        <span className="relative top-1">게시물 올리기</span>
      </button>
    </div>
  )
}
