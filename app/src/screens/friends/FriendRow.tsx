import { memo } from 'react'
import { Avatar } from '@/components/ui/Avatar'
import type { Friend } from '@/data/types'
import { useFriendSheet } from '@/screens/friends/friendSheets'
import { ListRow } from '@/screens/friends/ListRow'

/*
 * 친구 목록의 줄 하나(video1 t010~t018).
 *   - 이름: 29.5u, 500, #191919
 *   - 상태 메시지(있을 때만 둘째 줄): 25u, 400, #666666 (영상 가장 어두운 색 #626262~#666668. 같은 프레임의 "오늘" 은 #767676 이라 더 진하다)
 *   - 상태 메시지가 없으면 이름 한 줄이 아바타 가운데 높이에 온다.
 * 이름·상태 메시지는 길어도 한 줄로 말줄임(이름 말줄임은 기준에 없어 상태 메시지와 같은 규칙을 썼다).
 * 눌렀을 때 열리는 화면은 기준에 없다 → 눌림 표시만. 편집 모드에서는 친구 시트(friendSheets.ts).
 * memo: 가상화 목록은 스크롤할 때마다 보이는 줄들을 다시 부르는데, 같은 친구의 줄은 다시 그리지 않게 한다.
 */
export const FriendRow = memo(function FriendRow({ friend }: { friend: Friend }) {
  const openSheet = useFriendSheet()
  return (
    <ListRow
      label={friend.name}
      onEdit={() => openSheet(friend)}
      avatar={<Avatar spec={friend.avatar} size={90} />}
      title={<span className="min-w-0 truncate fs-29.5 leading-30 font-medium text-ink">{friend.name}</span>}
      subtitle={
        friend.statusMessage ? (
          <span className="min-w-0 truncate fs-25 leading-30 text-[#666666]">{friend.statusMessage}</span>
        ) : undefined
      }
    />
  )
})
