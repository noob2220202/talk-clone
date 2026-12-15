import { useState } from 'react'
import { useGoBack } from '@/app/navigation'
import { ChoiceDialog } from '@/components/overlay/MenuDialog'
import { Avatar } from '@/components/ui/Avatar'
import { Pressable } from '@/components/ui/Pressable'
import { SubAppBar } from '@/components/ui/SubAppBar'
import { updateFriend } from '@/data/edit'
import { useBlockedFriends, useHiddenFriends } from '@/data/hooks'
import type { Friend } from '@/data/types'
import { matchesQuery } from '@/lib/hangul'
import { normalizePhone } from '@/lib/phone'
import { u } from '@/lib/u'
import { FriendActionHost } from '@/screens/friends/FriendActions'
import { openHiddenFriendMenu } from '@/screens/friends/friendActionStore'

/*
 * 설정 → 친구 → 숨긴 친구 관리 · 차단 친구 관리(영상 4 — 2026-12-15 화면 녹화 11:47~11:48, 480x1066 → × 1.5).
 * 잰 값(26 · 30 · 72.5초 프레임, ±2):
 *   - 비었을 때: 상단바 아래 흰 화면, 가운데(y 778.5)에 "숨긴 친구가 없습니다." / "차단한 친구가 없습니다"(마침표 없음 — 기준 그대로), 24 #404040.
 *     비었을 때는 검색 칸도 없다.
 *   - 검색 칸: x 30..690, y 157.5..235.5(높이 78), 바탕 #f4f4f4, 반지름 약 12. 자리 글 "이름(초성), 전화번호 검색"(숨긴) ·
 *     "이름(초성) 검색"(차단), 24 #9a9a9a, 글 시작 x 60.
 *   - 묶음 머리: "친구 1"(숨긴) — 기준의 차단 화면은 "채널 2"(알림톡 채널, 만들지 않음)라 친구 차단은 같은 꼴의 "친구 N". 19.5 #767676,
 *     줄 가운데 285, 오른쪽 끝(x 675)에 위를 가리키는 ∧(접기 — 눌러 접는 장면은 기준에 없어 눌러도 그대로).
 *   - 줄: 높이 105, 첫 줄 가운데 372. 사진 지름 75(x 30..105), 이름 27 #191919 가운데 357, 아래 작은 글 19.5 #767676 가운데 388.5
 *     ("친구 숨김" · 차단은 기준의 "알림톡 차단" 자리에 고른 차단 종류), 글 시작 x 130.5.
 *     "관리" 단추: x 603..687 × 54, 회색 테 #d5d5d5 둥근 알약, 글 21.
 *   - 숨긴 친구의 "관리" → 숨긴 친구 관리 메뉴(FriendActions). 차단 친구의 "관리" → "차단 관리" 고르기 창
 *     (기준은 알림톡 채널의 "알림톡 차단 / 알림톡 차단 해제" — 친구에는 "메시지 차단 / 메시지 차단, 프로필 비공개 / 차단 해제").
 */

type Kind = 'hidden' | 'blocked'

const TEXT: Record<Kind, { title: string; empty: string; placeholder: string }> = {
  hidden: { title: '숨긴 친구 관리', empty: '숨긴 친구가 없습니다.', placeholder: '이름(초성), 전화번호 검색' },
  blocked: { title: '차단 친구 관리', empty: '차단한 친구가 없습니다', placeholder: '이름(초성) 검색' },
}

function subOf(f: Friend): string {
  if (f.status === 'postsHidden') return '게시물 숨김'
  if (f.status === 'hidden') return '친구 숨김'
  return f.blockProfile ? '메시지 차단, 프로필 비공개' : '메시지 차단'
}

export function HiddenFriendsPage() {
  return <ManagedFriendsPage kind="hidden" friends={useHiddenFriends()} />
}

export function BlockedFriendsPage() {
  return <ManagedFriendsPage kind="blocked" friends={useBlockedFriends()} />
}

function ManagedFriendsPage({ kind, friends }: { kind: Kind; friends: Friend[] }) {
  const goBack = useGoBack('/settings/friends')
  const text = TEXT[kind]
  const [query, setQuery] = useState('')
  const [blockTarget, setBlockTarget] = useState<Friend | null>(null)
  const [choice, setChoice] = useState('message')
  const q = query.trim()
  const shown = q
    ? friends.filter((f) => matchesQuery(f.name, q) || (kind === 'hidden' && /\d/.test(q) && (f.phone ?? '').includes(normalizePhone(q))))
    : friends

  const manage = (f: Friend) => {
    if (kind === 'hidden') {
      openHiddenFriendMenu(f)
      return
    }
    setChoice(f.blockProfile ? 'profile' : 'message')
    setBlockTarget(f)
  }

  const confirmBlock = () => {
    const f = blockTarget
    setBlockTarget(null)
    if (!f) return
    const patch: Partial<Friend> =
      choice === 'unblock' ? { status: undefined, blockProfile: undefined } : { status: 'blocked', blockProfile: choice === 'profile' || undefined }
    updateFriend(f.id, patch).catch((e: unknown) => console.error(e))
  }

  return (
    <div data-testid={`settings-${kind}-page`} className="flex h-full flex-col overflow-hidden bg-surface">
      <div className="shrink-0" style={{ paddingTop: 'var(--inset-top)' }}>
        <SubAppBar title={text.title} onBack={goBack} testId={`settings-${kind}-appbar`} backTestId={`settings-${kind}-back`} />
      </div>
      {friends.length === 0 ? (
        // 가운데 778.5: 상단바 아래(160)부터 화면 아래까지의 가운데(880)보다 위 — 상단바 아래 칸 위에서 618.5
        <p className="pt-603.5 text-center fs-24 leading-30 text-[#404040]" data-testid={`settings-${kind}-empty`}>
          {text.empty}
        </p>
      ) : (
        <div data-scroll-root className="min-h-0 flex-1 overflow-y-auto" style={{ paddingBottom: `calc(${u(28)} + var(--inset-bottom))` }}>
          <label className="mx-30 flex h-78 items-center r-12 bg-[#f4f4f4] px-30">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={text.placeholder}
              aria-label={text.placeholder}
              data-testid={`settings-${kind}-search`}
              className="min-w-0 flex-1 bg-transparent fs-24 text-ink outline-none placeholder:text-[#9a9a9a]"
            />
          </label>
          {/* 머리 가운데 285: 검색 칸 끝 235.5 → 34.5 아래 */}
          <div className="relative mt-34.5 h-30 px-30">
            <span className="fs-19.5 leading-30 text-[#767676]">친구 {friends.length}</span>
            <svg viewBox="0 0 20 20" className="absolute top-5 right-36 size-20" fill="none" stroke="#9a9a9a" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4.5 12.5L10 7L15.5 12.5" />
            </svg>
          </div>
          {/* 머리 끝 300 → 첫 줄 위 319.5 */}
          <div className="pt-19.5">
            {shown.map((f) => (
              <div key={f.id} className="relative flex h-105 items-center" data-testid={`settings-${kind}-row-${f.id}`}>
                <div className="ml-30 size-75 shrink-0">
                  <Avatar spec={f.avatar} size={75} />
                </div>
                <div className="ml-25.5 min-w-0 flex-1 pr-20">
                  <p className="truncate fs-27 leading-36 text-ink">{f.name}</p>
                  <p className="-mt-4.5 truncate fs-19.5 leading-30 text-[#767676]">{subOf(f)}</p>
                </div>
                <Pressable
                  shape="rect"
                  onClick={() => manage(f)}
                  data-testid={`settings-${kind}-manage-${f.id}`}
                  className="mr-33 flex h-54 w-84 shrink-0 items-center justify-center rounded-full border-2 border-[#d5d5d5] fs-21 text-ink"
                >
                  관리
                </Pressable>
              </div>
            ))}
          </div>
        </div>
      )}
      {kind === 'hidden' && <FriendActionHost />}
      {kind === 'blocked' && (
        <>
          <ChoiceDialog
            open={blockTarget !== null}
            onClose={() => setBlockTarget(null)}
            title="차단 관리"
            value={choice}
            onChange={setChoice}
            onConfirm={confirmBlock}
            testId="block-manage"
            options={[
              { value: 'message', label: '메시지 차단' },
              { value: 'profile', label: '메시지 차단, 프로필 비공개' },
              { value: 'unblock', label: '차단 해제' },
            ]}
          />
        </>
      )}
    </div>
  )
}
