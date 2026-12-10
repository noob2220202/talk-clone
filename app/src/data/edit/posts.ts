/**
 * 소식 게시물 편집. docs/EDITING.md 4절 feed. 게시물은 시각(createdAt) 순으로 보인다(최근 것부터, useFeedPosts).
 */
import { db } from '@/data/db'
import { applyPatch, assertRow, editTransaction, ROW_RULES, withoutUndefined } from '@/data/edit/shared'
import { newId } from '@/data/newId'
import type { Post } from '@/data/types'
import { now } from '@/lib/clock'

/** 게시물을 더하고 id 를 돌려준다. 시각을 주지 않으면 지금(시계). 쓴 사람은 친구 id 또는 ME_ID */
export async function addPost(input: Omit<Post, 'id' | 'createdAt'> & { createdAt?: number }): Promise<string> {
  return editTransaction([db.posts], async () => {
    const post = withoutUndefined({ ...input, id: newId('post'), createdAt: input.createdAt ?? now() })
    assertRow(post, ROW_RULES.post)
    await db.posts.add(post)
    return post.id
  })
}

/** 게시물을 고친다(쓴 사람·시각·종류·사진·하트·댓글 수·본문). 값을 undefined 로 주면 그 필드를 비운다 */
export async function updatePost(id: string, patch: Partial<Omit<Post, 'id'>>): Promise<void> {
  await editTransaction([db.posts], async () => {
    const post = await db.posts.get(id)
    if (!post) throw new Error(`없는 게시물: ${id}`)
    const next = applyPatch(post, patch, ['id'])
    assertRow(next, ROW_RULES.post)
    await db.posts.put(next)
  })
}

export async function deletePost(id: string): Promise<void> {
  await editTransaction([db.posts], async () => {
    await db.posts.delete(id)
  })
}
