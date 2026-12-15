import { memo } from 'react'
import { useNavigateOnce } from '@/app/navigation'
import { Avatar } from '@/components/ui/Avatar'
import type { Friend } from '@/data/types'
import { openFriendMenu } from '@/screens/friends/friendActionStore'
import { useFriendSheet } from '@/screens/friends/friendSheets'
import { ListRow } from '@/screens/friends/ListRow'

/*
 * 친구 목록의 줄 하나(video1 t010~t018).
 *   - 이름: 29.5u, 500, #191919
 *   - 상태 메시지(있을 때만 둘째 줄): 25u, 400, #767676 (screenshots3 #03 상태 메시지 4줄의 글자색 — 흰 바탕 다음으로 많은 색이 #767676,
 *     가장 어두운 색 #757575. 생일 줄 "오늘"·"어제"와 같은 색. 전에는 영상 어림값 #666666 이었다)
 *   - 상태 메시지가 없으면 이름 한 줄이 아바타 가운데 높이에 온다.
 * 이름·상태 메시지는 길어도 한 줄로 말줄임(이름 말줄임은 기준에 없어 상태 메시지와 같은 규칙을 썼다).
 * 누르면 그 친구의 프로필(/profile/<친구 id>). 기준에는 친구 줄을 누른 장면이 없다(내 프로필 줄만 video3 k015 → k017) —
 *   총괄 지시로 연 길이라 보고서에 "기준에 없는 진입"으로 적었다. 편집 모드에서는 친구 시트(friendSheets.ts, Editable 이 누름을 먼저 가로챈다).
 * 길게 누르면 친구 메뉴(즐겨찾기에 추가 · 정보 변경 · 숨기기 · 차단 · 삭제 — 영상 4, FriendActions.tsx).
 * memo: 가상화 목록은 스크롤할 때마다 보이는 줄들을 다시 부르는데, 같은 친구의 줄은 다시 그리지 않게 한다.
 */
export const FriendRow = memo(function FriendRow({ friend }: { friend: Friend }) {
  const openSheet = useFriendSheet()
  const go = useNavigateOnce()
  return (
    <ListRow
      label={friend.name}
      onEdit={() => openSheet(friend)}
      onPress={() => go(`/profile/${friend.id}`)}
      onLongPress={() => openFriendMenu(friend)}
      avatar={<Avatar spec={friend.avatar} size={90} />}
      title={<span className="min-w-0 truncate fs-29.5 leading-30 font-medium text-ink">{friend.name}</span>}
      subtitle={
        friend.statusMessage ? (
          <span className="min-w-0 truncate fs-25 leading-30 text-[#767676]">{friend.statusMessage}</span>
        ) : undefined
      }
    />
  )
})
