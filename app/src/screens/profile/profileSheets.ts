import { openEditSheet } from '@/components/edit/editSheets'
import type { Field } from '@/components/edit/editTypes'
import { addPost, deletePost, getImageSize, updateFriend, updateMe, updatePost } from '@/data/edit'
import type { Post, PostKind, PostPhoto } from '@/data/types'
import { now } from '@/lib/clock'
import type { ProfilePerson } from '@/screens/profile/profileData'
import { saveThemeColor } from '@/screens/profile/themeColor'

/*
 * 프로필 화면의 편집 시트(docs/EDITING.md — 이름·사진·상태 메시지는 공용 시트 openMyProfileSheet / 친구 시트를 그대로 쓴다).
 *   openBackgroundSheet   배경 그림 + 아래 바탕 색(편집 모드에서 배경을 누르거나, 프로필 편집 화면의 "배경 편집")
 *   openProfilePostSheet  게시물 칸 하나(사진·올린 시각·종류, 삭제)
 *   openNewProfilePostSheet  편집 모드의 "+"(이 사람의 게시물 추가)
 */

type BackgroundView = { image?: string; color: string }

const BACKGROUND_FIELDS: Field[] = [
  { kind: 'image', key: 'image', label: '배경 그림', shape: 'rect', help: '비우면 기본 배경(회색)입니다.' },
  {
    kind: 'color',
    key: 'color',
    label: '아래 바탕 색',
    help: '배경 그림 아래로 이어지는 색(게시물 칸 뒤·접힌 머리줄). 처음 값은 그림 아래쪽의 평균 색입니다. 그림이 없으면 쓰지 않습니다.',
  },
]

export function openBackgroundSheet(person: ProfilePerson, theme: { color: string; auto: string }): void {
  openEditSheet<BackgroundView>({
    title: '프로필 배경',
    value: { image: person.background, color: theme.color },
    fields: BACKGROUND_FIELDS,
    onSave: async (v) => {
      if (person.kind === 'me') await updateMe({ background: v.image })
      else await updateFriend(person.id, { background: v.image })
      // 그림을 바꾸면 그림에서 고른 색도 바뀐다: 같은 그림이면 고른 색과 비교해 고침을 남길지 정하고,
      // 그림을 바꿨으면 색을 손댄 때만 고침으로 남긴다(손대지 않았으면 새 그림의 색을 따라가게 지운다)
      const sameImage = v.image === person.background
      const colorTouched = v.color.toLowerCase() !== theme.color.toLowerCase()
      await saveThemeColor(person.id, v.color, sameImage ? theme.auto : colorTouched ? '' : v.color)
    },
    testId: 'edit-sheet-profile-background',
  })
}

/** 게시물 시트의 값: 첫 사진만 바꾼다(격자 칸에는 첫 사진만 보인다) */
type PostView = { photo?: string; createdAt: number; kind: PostKind }

/** 사진을 고르지 않은 칸의 크기. 격자 칸(238.67x319)과 같은 3:4 */
const DEFAULT_PHOTO: PostPhoto = { width: 1080, height: 1440 }

const POST_FIELDS: Field[] = [
  { kind: 'image', key: 'photo', label: '사진', shape: 'rect', help: '격자 칸에는 첫 사진이 꽉 차게 잘려 보입니다. 비우면 빈 자리.' },
  { kind: 'datetime', key: 'createdAt', label: '올린 시각', help: '격자는 최근 것부터 놓입니다.' },
  {
    kind: 'select',
    key: 'kind',
    label: '종류',
    options: [
      { value: 'post', label: '글' },
      { value: 'profileUpdate', label: '프로필 업데이트' },
    ],
  },
]

async function photosWith(first: string | undefined, rest: PostPhoto[]): Promise<PostPhoto[]> {
  if (!first) return [{ width: rest[0]?.width ?? DEFAULT_PHOTO.width, height: rest[0]?.height ?? DEFAULT_PHOTO.height }, ...rest.slice(1)]
  const size = (await getImageSize(first)) ?? DEFAULT_PHOTO
  return [{ width: size.width, height: size.height, src: first }, ...rest.slice(1)]
}

export function openProfilePostSheet(post: Post): void {
  openEditSheet<PostView>({
    title: '게시물',
    value: { photo: post.photos[0]?.src, createdAt: post.createdAt, kind: post.kind },
    fields: POST_FIELDS,
    onSave: async (v) => updatePost(post.id, { photos: await photosWith(v.photo, post.photos), createdAt: v.createdAt, kind: v.kind }),
    onDelete: () => deletePost(post.id),
    deleteMessage: '이 사람의 게시물에서 지웁니다(소식에서도 사라집니다).',
    testId: 'edit-sheet-profile-post',
  })
}

export function openNewProfilePostSheet(authorId: string): void {
  openEditSheet<PostView>({
    title: '새 게시물',
    value: { createdAt: now(), kind: 'post' },
    fields: POST_FIELDS,
    onSave: async (v) => {
      await addPost({ authorId, kind: v.kind, createdAt: v.createdAt, photos: await photosWith(v.photo, []), likeCount: 0, commentCount: 0 })
    },
    testId: 'edit-sheet-profile-post-new',
  })
}
