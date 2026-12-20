import { useLayoutEffect, useRef, useState, type UIEvent } from 'react'
import { useSearchParams } from 'react-router'
import { EditAddButton } from '@/components/edit/EditAddButton'
import { openMyProfileSheet } from '@/components/edit/editMenuActions'
import { useGoBack, useNavigateOnce } from '@/app/navigation'
import { getUnitPx } from '@/app/unit'
import { openDirectRoom } from '@/data/actions'
import { toast } from '@/components/overlay/toast'
import { u } from '@/lib/u'
import { useFriendSheetOpener } from '@/screens/friends/friendSheets'
import { FriendHero } from '@/screens/profile/FriendHero'
import { MyNoticeBand } from '@/screens/profile/MyNoticeBand'
import { EMPTY_AREA_H, MyEmpty, PostGrid } from '@/screens/profile/PostGrid'
import { ProfileHeader } from '@/screens/profile/ProfileHeader'
import { ProfileHero } from '@/screens/profile/ProfileHero'
import { nextFolded, PROFILE_GRAY, TILE_GAP } from '@/screens/profile/layout'
import { callLabel, useAuthorPosts, useProfilePerson, type ProfilePerson } from '@/screens/profile/profileData'
import { openBackgroundSheet, openNewProfilePostSheet } from '@/screens/profile/profileSheets'
import { useProfileTheme } from '@/screens/profile/themeColor'

/*
 * 프로필 화면 하나(나·친구 공용). 무엇이 보이는지는 데이터가 정한다(docs/spec/profile.md 1절):
 *   배경 그림이 있으면 그림 + 바탕 색(#20), 없으면 회색(#19·#04) / 게시물이 있으면 격자(#20·#21), 없으면 빈 상태.
 * startAt = 'bottom' 은 "게시물 모아 보기"(#21 = 같은 화면을 끝까지 올린 꼴, video3 k095~k097)로 열 때.
 * 머리줄은 내용 위에 떠 있고, 많이 올리면 접힌 꼴로 바뀌었다가 맨 위 가까이 내려와야 펼쳐진다(layout.ts FOLD_AT · UNFOLD_AT).
 */

type ProfileViewProps = { personId: string | undefined; startAt?: 'top' | 'bottom' }

export function ProfileView({ personId, startAt = 'top' }: ProfileViewProps) {
  const person = useProfilePerson(personId)
  const goBack = useGoBack('/friends')
  if (person === undefined) return <div className="h-full" style={{ backgroundColor: PROFILE_GRAY }} data-testid="profile-page" data-state="loading" />
  if (person === null) {
    return (
      <div className="relative h-full overflow-hidden" style={{ backgroundColor: PROFILE_GRAY }} data-testid="profile-page" data-state="missing">
        <ProfileHeader kind="none" folded={false} barColor={PROFILE_GRAY} title="" call="" onBack={goBack} onEditProfile={noop} onPay={noop} />
      </div>
    )
  }
  return <LoadedProfile key={person.id} person={person} startAt={startAt} onBack={goBack} />
}

function noop() {}

function LoadedProfile({ person, startAt, onBack }: { person: ProfilePerson; startAt: 'top' | 'bottom'; onBack: () => void }) {
  const posts = useAuthorPosts(person.id)
  const theme = useProfileTheme(person.id, person.background)
  const navigate = useNavigateOnce()
  const openFriend = useFriendSheetOpener()
  const [folded, setFolded] = useState(false)
  // 채팅방에서 연 친구 프로필(?from=room)은 단추가 [통화, 페이스톡], 그 밖은 [1:1 채팅, 통화](영상 aed49a57)
  const [params] = useSearchParams()
  const fromRoom = params.get('from') === 'room'
  const scrollRef = useRef<HTMLDivElement>(null)
  const placed = useRef(false)

  // "게시물 모아 보기": 게시물을 다 읽은 뒤 한 번 끝까지 내려 둔다(#21 은 맨 아래까지 올린 꼴).
  // 머리줄은 #21 처럼 접힌 꼴에서 시작한다(접힌 뒤의 규칙 nextFolded(true, …) — 스크롤이 UNFOLD_AT 이하면 펼친 꼴).
  // 게시물이 15개 이하이면 끝까지 올려도 FOLD_AT(1169)에 못 미쳐(스크롤 최대 = 321 × 줄 수 − 524.5), 손으로 밀어서는 접히지 않는다.
  // 그런 화면을 끝까지 올렸을 때 실제 앱이 접히는지는 기준에 없다(미확인) — 이 주소는 #21 을 여는 곳이라 접힌 꼴로 정했다.
  useLayoutEffect(() => {
    if (startAt !== 'bottom' || placed.current || !posts) return
    const el = scrollRef.current
    if (!el) return
    placed.current = true
    el.scrollTop = el.scrollHeight
    setFolded(nextFolded(true, el.scrollTop / getUnitPx()))
  }, [startAt, posts])

  // 스크롤 양은 px 이라 u 로 바꿔서 FOLD_AT · UNFOLD_AT(u)와 견준다
  const onScroll = (e: UIEvent<HTMLDivElement>) => {
    const top = e.currentTarget.scrollTop / getUnitPx()
    setFolded((was) => nextFolded(was, top))
  }
  const editPerson = () => {
    if (person.me) openMyProfileSheet(person.me)
    else if (person.friend) openFriend(person.friend)
  }
  // 사진 크게 보기(k099 → k100)는 기준에서 친구 프로필의 사진을 누른 것뿐이다 → 친구이고 사진이 있을 때만
  // (사진 = image, 그 대신 그린 빈 자리 = placeholder). 내 프로필 사진·기본 그림을 눌렀을 때 무엇이 열리는지는 기준에 없다(아무 일 없음)
  const openPhoto = () => {
    if (person.kind === 'friend' && (person.avatar.kind === 'image' || person.avatar.kind === 'placeholder')) navigate(`/profile/${person.id}/photo`)
  }

  return (
    <div
      className="relative h-full overflow-hidden"
      style={{ backgroundColor: theme.color }}
      data-testid="profile-page"
      data-state="ready"
      data-kind={person.kind}
      data-theme={theme.color}
    >
      <div ref={scrollRef} data-scroll-root className="absolute inset-0 overflow-y-auto" onScroll={onScroll}>
        {person.kind === 'friend' && (
          <>
            <FriendHero
              person={person}
              backgroundUrl={theme.backgroundUrl}
              buttons={fromRoom ? 'call-face' : 'chat-call'}
              onAvatar={openPhoto}
              onChat={() => {
                openDirectRoom(person.id).then(
                  (roomId) => navigate(`/chat/${roomId}`),
                  () => toast('1:1 채팅을 열지 못했습니다'),
                )
              }}
              onEditPerson={editPerson}
              onEditBackground={() => openBackgroundSheet(person, theme)}
            />
            {/* 게시물이 있는 친구의 새 꼴은 영상에 없다(미확인) — 화면 한 장 밑에 예전 격자를 이어 둔다. 게시물이 없으면 아무것도 없음(영상) */}
            {posts && posts.length > 0 && (
              <div style={{ paddingBottom: `calc(${u(TILE_GAP)} + var(--inset-bottom))` }}>
                <PostGrid posts={posts} />
              </div>
            )}
          </>
        )}
        {person.kind === 'me' && <div style={{ paddingTop: 'var(--inset-top)' }}>
          <ProfileHero
            person={person}
            backgroundUrl={theme.backgroundUrl}
            themeColor={theme.color}
            onAvatar={openPhoto}
            onEditPerson={editPerson}
            onEditBackground={() => openBackgroundSheet(person, theme)}
          />
          {posts && posts.length > 0 && (
            <div style={{ paddingBottom: `calc(${u(TILE_GAP)} + var(--inset-bottom))` }}>
              <PostGrid posts={posts} />
            </div>
          )}
          {posts && posts.length === 0 && (
            <div className="relative" style={{ height: `calc(${u(EMPTY_AREA_H)} + var(--inset-bottom))` }}>
              <MyEmpty />
            </div>
          )}
        </div>}
      </div>
      <ProfileHeader
        kind={person.kind}
        folded={folded}
        barColor={theme.color}
        title={person.name}
        call={callLabel(person)}
        onBack={onBack}
        onEditProfile={() => navigate('/profile/me/edit')}
        onPay={() => navigate(`/pay/send/${person.id}`)}
      />
      {person.kind === 'me' && <MyNoticeBand />}
      <EditAddButton label="게시물 추가" onPress={() => openNewProfilePostSheet(person.id)} testId="profile-add-post" />
    </div>
  )
}
