import { useLiveQuery } from 'dexie-react-hooks'
import type { AvatarSpec } from '@/data/avatar'
import { db } from '@/data/db'
import { sortPostsNewestFirst, usePostsByAuthor } from '@/data/hooks'
import { ME_ID, type Friend, type Me, type Post } from '@/data/types'

/*
 * 프로필 화면이 읽는 것(docs/api/profile.md 2절).
 *   useProfilePerson(personId)  'me' 면 나, 아니면 친구 id. undefined = 읽는 중, null = 없는 사람(지운 친구·모르는 id)
 *   useAuthorPosts(authorId)    그 사람이 쓴 게시물, 최근 것부터 — 공용 훅 usePostsByAuthor(data/hooks.ts)를 그대로 씀
 *                               (2026-12-11 통합에서 옮김 — docs/requests/video3-profile.md 2)
 * 사람 읽기(useProfilePerson)는 나·친구를 한 꼴로 묶는 이 화면만의 일이라 여기서 db 를 읽는다.
 */

export type ProfilePerson = {
  kind: 'me' | 'friend'
  /** 게시물·배경 색의 열쇠. 나 = ME_ID */
  id: string
  name: string
  avatar: AvatarSpec
  statusMessage?: string
  background?: string
  phone?: string
  me?: Me
  friend?: Friend
}

/** 주소의 personId 가 나를 가리키는지('me' = ME_ID) */
export function isMeParam(personId: string | undefined): boolean {
  return personId === 'me' || personId === ME_ID
}

export function personFromMe(me: Me): ProfilePerson {
  return { kind: 'me', id: ME_ID, name: me.name, avatar: me.avatar, statusMessage: me.statusMessage, background: me.background, me }
}

export function personFromFriend(friend: Friend): ProfilePerson {
  return {
    kind: 'friend',
    id: friend.id,
    name: friend.name,
    avatar: friend.avatar,
    statusMessage: friend.statusMessage,
    background: friend.background,
    phone: friend.phone,
    friend,
  }
}

export function useProfilePerson(personId: string | undefined): ProfilePerson | null | undefined {
  return useLiveQuery(async () => {
    if (!personId) return null
    if (isMeParam(personId)) {
      const me = await db.me.get(ME_ID)
      return me ? personFromMe(me) : null
    }
    const friend = await db.friends.get(personId)
    return friend ? personFromFriend(friend) : null
  }, [personId])
}

/** 최근 것부터. 같은 시각이면 id 순(그리는 순서가 매번 같도록) — 공용 sortPostsNewestFirst 와 같음 */
export const sortPosts: (posts: Post[]) => Post[] = sortPostsNewestFirst

export const useAuthorPosts: (authorId: string | undefined) => Post[] | undefined = usePostsByAuthor

/** 상태 메시지가 보이는지(띄어쓰기뿐이면 없는 것) */
export function hasStatus(person: Pick<ProfilePerson, 'statusMessage'>): boolean {
  return Boolean(person.statusMessage?.trim())
}

/**
 * 단추 상자 왼쪽 단추 글자. #19 친구는 "통화", #20 친구는 "보이스톡" 이었다.
 * 무엇으로 갈리는지 기준에 없다(미확인) — 전화번호를 아는 친구(연락처 친구)면 "통화", 아니면 "보이스톡" 으로 정했다.
 */
export function callLabel(person: Pick<ProfilePerson, 'phone'>): string {
  return person.phone ? '통화' : '보이스톡'
}
