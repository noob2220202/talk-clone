import { Editable } from '@/components/edit/Editable'
import { openMyProfileSheet } from '@/components/edit/editMenuActions'
import { EditTrigger } from '@/components/edit/EditTrigger'
import { Avatar } from '@/components/ui/Avatar'
import { useMe } from '@/data/hooks'

/*
 * 친구 탭 상단바 왼쪽: 내 프로필 그림 + 이름. 두 보기(친구·소식)가 같다.
 * friends.jpg: 그림 30,73 크기 64.5 (앱 기본 프로필), 이름 굵게 34u, 잉크 시작 x 110, 줄중심 y 106.
 * 내용은 데이터의 "나"(useMe)에서 읽는다 → 프로필을 고치면 여기도 바뀐다.
 * 이름이 길어도 오른쪽 아이콘(검색 칸 왼쪽 끝 x 405)을 넘지 않게 한 줄 말줄임한다(최대 폭은 정한 값).
 *
 * 편집(docs/EDITING.md 1절·4절):
 *   - 이름 글자 = 숨은 편집 트리거(EditTrigger: 빠르게 3번 누르면 켜고 끔). 다른 탭의 제목 글자와 같은 자리다.
 *   - 그림 = 편집 모드에서 누르면 내 프로필 시트(편집 메뉴의 "내 프로필"과 같은 openMyProfileSheet).
 *     이름까지 묶어 Editable 로 감싸지 않는다: 누름을 가로채 이름의 세 번 누름(편집 모드 끄기)이 닿지 않게 되기 때문.
 *     Avatar 는 누름 속성을 DOM 까지 넘기지 않는 부품이라 같은 크기의 span(flex, 줄 높이가 생기지 않게)으로 감싸 두었다.
 */
/** avatarOnly: 검사용 불러오는 중 화면(friendsLoading 'entry', video1 t004)에서 그림만 */
export function MyProfile({ avatarOnly = false }: { avatarOnly?: boolean }) {
  const me = useMe()
  if (!me) return null
  return (
    // 상단바(y 48~) 안의 위치: 48 + 25 = 73
    <div className="absolute top-25 left-30 flex items-center">
      <Editable onEdit={() => openMyProfileSheet(me)}>
        <span className="flex shrink-0" data-testid="friends-my-avatar">
          <Avatar spec={me.avatar} size={64.5} />
        </span>
      </Editable>
      {!avatarOnly && (
        <EditTrigger>
            <span className="relative top-0.75 ml-14 max-w-290 truncate fs-34 leading-48 font-bold text-ink" data-testid="friends-my-name">
            {me.name}
          </span>
        </EditTrigger>
      )}
    </div>
  )
}
