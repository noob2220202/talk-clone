import { openEditSheet } from '@/components/edit/editSheets'
import { EDIT_COUNT_MAX } from '@/components/edit/editTheme'
import type { Field, PersonRef } from '@/components/edit/editTypes'
import { addPost, deletePost, getImageSize, updatePost } from '@/data/edit'
import { ME_ID, type FeedPost, type Me, type Post, type PostKind, type PostPhoto } from '@/data/types'
import { now } from '@/lib/clock'

/*
 * 소식 게시물의 편집 시트(docs/EDITING.md 4절 feed: 작성자, 시각, 종류, 사진, 하트·댓글 수, 본문, 삭제).
 *   openPostSheet(post)    편집 모드에서 게시물을 누르면(FeedPanel → PostCard 의 Editable)
 *   openNewPostSheet(me)   편집 모드의 "+"(게시물 추가)
 * 시트는 저장된 꼴(Post) 그대로가 아니라 고치기 쉬운 꼴(PostView)로 바꿔 넘기고, 저장할 때 되돌린다(docs/api/edit.md 5절).
 *
 * 사진 모양: 기준에서 본 사진은 1:1(프로필 업데이트 글, 660x660)과 4:5(글, 660x825) 두 가지다(docs/spec/feed.md 2.1).
 *   앨범 사진은 비율이 제각각이라 "1:1 · 4:5 · 사진 그대로" 중 하나로 고르게 했다. 1:1·4:5 는 사진을 그 틀에 꽉 채워 자르고
 *   (PostPhotos 의 object-cover), 사진 그대로는 첫 사진의 비율이다(여러 장은 첫 장 비율로 맞춘다 — PostPhotos).
 *   저장 값은 지금까지와 같은 꼴(photos: { width, height, src? }[])이라 화면·데이터 층은 바뀌지 않는다.
 */

/** 사진 모양(시트에서만 쓰는 값. 저장할 때 photos 의 width·height 로 바뀐다) */
export type PhotoShape = 'square' | 'portrait' | 'original'

/** 1:1·4:5 의 저장 크기. 예시 데이터와 같은 값(data/seed/feed.ts 의 SQUARE·PORTRAIT) */
const SHAPE_SIZE: Record<Exclude<PhotoShape, 'original'>, { width: number; height: number }> = {
  square: { width: 1080, height: 1080 },
  portrait: { width: 1080, height: 1350 },
}

/** 사진 한 장(시트 안). width·height 는 사진을 고르지 않은 자리(회색)를 "사진 그대로"로 둘 때의 비율이다 */
export type PostPhotoView = { src?: string; width: number; height: number }

export type PostView = {
  author: PersonRef
  createdAt: number
  kind: PostKind
  photos: PostPhotoView[]
  shape: PhotoShape
  text: string
  likeCount: number
  commentCount: number
}

/** 저장된 사진들 → 시트의 사진 모양. 사진이 없으면 종류에 따라(기준: 프로필 업데이트 1:1, 글 4:5) */
export function shapeOf(photos: readonly PostPhoto[], kind: PostKind): PhotoShape {
  const first = photos[0]
  if (!first) return kind === 'profileUpdate' ? 'square' : 'portrait'
  if (first.width === first.height) return 'square'
  if (first.width * 5 === first.height * 4) return 'portrait'
  return 'original'
}

/** 게시물(쓴 사람의 지금 이름·그림이 붙은 FeedPost) → 시트 값 */
export function toPostView(post: FeedPost): PostView {
  return {
    author: {
      id: post.authorId,
      name: post.authorName,
      avatar: post.authorAvatar,
      kind: post.authorId === ME_ID ? 'me' : 'friend',
    },
    createdAt: post.createdAt,
    kind: post.kind,
    photos: post.photos.map((p) => ({ src: p.src, width: p.width, height: p.height })),
    shape: shapeOf(post.photos, post.kind),
    text: post.text ?? '',
    likeCount: post.likeCount,
    commentCount: post.commentCount,
  }
}

/** 새 게시물의 처음 값: 쓴 사람 = 나, 지금 시각, 글, 사진 없음 */
export function newPostView(me: Me | undefined, at: number): PostView {
  return {
    // 빈 계정의 나도 이름(기본 "나")·그림이 있다(docs/api/data.md E10). 읽기 전이면 같은 기본값으로
    author: { id: ME_ID, name: me?.name ?? '나', avatar: me?.avatar ?? { kind: 'default', tone: 'mint' }, kind: 'me' },
    createdAt: at,
    kind: 'post',
    photos: [],
    shape: 'portrait',
    text: '',
    likeCount: 0,
    commentCount: 0,
  }
}

/**
 * 시트 값 → 저장할 사진들. 1:1·4:5 는 정한 크기, 사진 그대로는 고른 사진의 크기(저장소가 아는 크기), 모르면 그 자리의 크기.
 * sizeOf 를 받는 까닭: 테스트에서 저장소 없이 돌리려고(기본은 getImageSize).
 */
export async function photosOf(
  view: Pick<PostView, 'photos' | 'shape'>,
  sizeOf: (ref: string) => Promise<{ width: number; height: number } | undefined> = getImageSize,
): Promise<PostPhoto[]> {
  return Promise.all(
    view.photos.map(async (p) => {
      const size =
        view.shape === 'original' ? ((p.src ? await sizeOf(p.src) : undefined) ?? { width: p.width, height: p.height }) : SHAPE_SIZE[view.shape]
      return p.src ? { ...size, src: p.src } : { ...size }
    }),
  )
}

/** 시트 값 → 저장할 게시물(id 빼고). 본문이 띄어쓰기·줄바꿈뿐이면 본문 없음(undefined = 그 칸을 지운다) */
export async function toPostInput(view: PostView, sizeOf?: Parameters<typeof photosOf>[1]): Promise<Omit<Post, 'id'>> {
  // 친구가 아닌 사람의 글은 소식에 나오지 않는다(useFeedPosts 는 쓴 사람이 나·친구인 글만 그린다). 사람 고르기에서 새 사람을 막아 두었지만 한 번 더 본다
  if (view.author.kind === 'other') throw new Error('쓴 사람은 나 또는 친구만 고를 수 있습니다')
  return {
    authorId: view.author.id,
    kind: view.kind,
    createdAt: view.createdAt,
    photos: await photosOf(view, sizeOf),
    text: view.text.trim() ? view.text : undefined,
    likeCount: view.likeCount,
    commentCount: view.commentCount,
  }
}

/** 게시물 시트의 필드(순서는 EDITING 4절 feed 그대로) */
export const POST_FIELDS: Field[] = [
  // 새 사람(친구 아님)은 고를 수 없다: 게시물의 쓴 사람은 친구 id 또는 나여야 소식에 나온다
  { kind: 'person', key: 'author', label: '쓴 사람', includeMe: true, help: '나 또는 친구. 이름·사진은 그 사람의 지금 프로필을 따릅니다.' },
  { kind: 'datetime', key: 'createdAt', label: '올린 시각', help: '머리의 "3일 전"·"11월 27일" 은 시계의 지금과 이 시각으로 계산합니다.' },
  {
    kind: 'select',
    key: 'kind',
    label: '종류',
    options: [
      { value: 'post', label: '글' },
      { value: 'profileUpdate', label: '프로필 업데이트' },
    ],
    help: '프로필 업데이트: 시각 뒤에 "· 프로필 업데이트", 단추는 하트·댓글만. 글: 하트·댓글·공유·저장.',
  },
  {
    kind: 'list',
    key: 'photos',
    label: '사진',
    item: [{ kind: 'image', key: 'src', label: '사진', shape: 'rounded' }],
    newItem: () => ({ ...SHAPE_SIZE.square }),
    help: '두 장 이상이면 옆으로 넘기는 줄이 됩니다. 사진을 고르지 않은 칸은 회색 자리로 보입니다.',
  },
  {
    kind: 'select',
    key: 'shape',
    label: '사진 모양',
    options: [
      { value: 'square', label: '1:1' },
      { value: 'portrait', label: '4:5' },
      { value: 'original', label: '사진 그대로' },
    ],
    help: '1:1·4:5 는 사진을 그 틀에 꽉 채워 자릅니다. 여러 장이면 모두 첫 장 모양을 따릅니다.',
  },
  // 하트·댓글 수: 큰 수를 "1.2만" 처럼 줄여 쓰는지는 미확인이라(명세 7절) 그대로 그리고, 위 끝(EDIT_COUNT_MAX)으로 줄 넘침만 막는다
  { kind: 'number', key: 'likeCount', label: '하트 수', min: 0, max: EDIT_COUNT_MAX, help: '0 이면 숫자를 쓰지 않습니다.' },
  { kind: 'number', key: 'commentCount', label: '댓글 수', min: 0, max: EDIT_COUNT_MAX, help: '0 이면 숫자를 쓰지 않습니다.' },
  { kind: 'text', key: 'text', label: '본문', multiline: true, placeholder: '비워 두면 본문 없음' },
]

/** 편집 모드에서 게시물을 누르면 */
export function openPostSheet(post: FeedPost): void {
  openEditSheet<PostView>({
    title: '게시물',
    value: toPostView(post),
    fields: POST_FIELDS,
    onSave: async (v) => updatePost(post.id, await toPostInput(v)),
    onDelete: () => deletePost(post.id),
    deleteMessage: '소식에서 이 게시물을 지웁니다.',
    testId: 'edit-sheet-post',
  })
}

/** 편집 모드의 "+"(게시물 추가). 쓴 사람의 처음 값은 나(빈 계정에는 친구가 없으므로) */
export function openNewPostSheet(me: Me | undefined): void {
  openEditSheet<PostView>({
    title: '새 게시물',
    value: newPostView(me, now()),
    fields: POST_FIELDS,
    onSave: async (v) => {
      await addPost(await toPostInput(v))
    },
    testId: 'edit-sheet-post-new',
  })
}
