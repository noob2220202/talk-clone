import { AlertDialog } from '@/components/overlay/AlertDialog'
import { MenuDialog, type MenuDialogItem } from '@/components/overlay/MenuDialog'
import { toastWithIcon } from '@/components/overlay/toast'
import { deleteFriend, updateFriend } from '@/data/edit'
import { useFriendActionStore } from '@/screens/friends/friendActionStore'

/*
 * 친구 하나에 대한 메뉴와 그 뒤의 확인 창·토스트(영상 4 — 2026-12-15 화면 녹화 11:48, 친구 탭에서 친구 줄을 길게 누름).
 *
 *   길게 누름 → [이름] 즐겨찾기에 추가 · 정보 변경 · 숨기기 · 차단 · 삭제
 *     숨기기 → [숨기기] 게시물 숨기기 · 친구 숨기기
 *       친구 숨기기 → [친구 숨기기] "이제 친구 목록과 소식에서 이 친구를 숨길게요. …" 취소 · 확인
 *         확인 → 목록에서 빠지고(머리줄 숫자 1 줄어듦) 토스트 "친구가 숨김 처리되었어요."
 *     차단 → [친구 차단] 메시지 차단 · 메시지 차단, 프로필 비공개
 *       (둘 중 하나) → [친구 차단] "친구를 차단하면 메시지를 받을 수 없으며, …" 취소 · 차단
 *         차단 → 목록에서 빠지고 토스트 "친구가 차단되었어요."
 *
 *   설정 → 친구 → 숨긴 친구 관리 → 줄의 "관리" → [숨긴 친구 관리] 게시물 숨김으로 변경 · 친구 숨김 해제 · 차단 · 삭제
 *
 * 기준에 없는 것(미확인 — 지어낸 글을 넣지 않고 가장 가까운 동작만):
 *   - 즐겨찾기에 추가 · 정보 변경: 누르면 메뉴만 닫힌다(그 뒤 화면이 기준에 없다).
 *   - 게시물 숨기기: 확인 창 없이 소식에서만 빠지게 한다(숨긴 친구 관리에 "게시물 숨김"으로 나옴). 토스트는 기준 글이 없어 띄우지 않는다.
 *   - 삭제: 확인 창 글이 기준에 없어 공용 확인 창에 "삭제할까요?" 만 쓴다.
 *   - 게시물 숨김인 친구의 관리 메뉴는 숨긴 친구 메뉴를 거꾸로 한 것(친구 숨김으로 변경 · 게시물 숨김 해제 · 차단 · 삭제).
 */

/** 메뉴·확인 창을 그리는 곳. 친구 탭과 숨긴 친구 관리 화면에 하나씩 둔다 */
export function FriendActionHost() {
  const { friend, step, blockProfile, go, setBlockProfile } = useFriendActionStore()
  const close = () => go(null)
  const name = friend?.name ?? ''
  const id = friend?.id

  const run = (task: () => Promise<void>, after?: () => void) => {
    close()
    if (!id) return
    task().then(after, (e: unknown) => console.error(e))
  }

  const mainItems: MenuDialogItem[] = [
    { label: '즐겨찾기에 추가', onPress: close, testId: 'friend-menu-favorite' },
    { label: '정보 변경', onPress: close, testId: 'friend-menu-info' },
    { label: '숨기기', onPress: () => go('hide'), testId: 'friend-menu-hide' },
    { label: '차단', onPress: () => go('block'), testId: 'friend-menu-block' },
    { label: '삭제', onPress: () => go('delete'), testId: 'friend-menu-delete' },
  ]

  const postsHidden = friend?.status === 'postsHidden'
  const manageItems: MenuDialogItem[] = postsHidden
    ? [
        { label: '친구 숨김으로 변경', onPress: () => run(() => updateFriend(id!, { status: 'hidden' })), testId: 'hidden-menu-to-friend' },
        { label: '게시물 숨김 해제', onPress: () => run(() => updateFriend(id!, { status: undefined })), testId: 'hidden-menu-unhide' },
        { label: '차단', onPress: () => go('block'), testId: 'hidden-menu-block' },
        { label: '삭제', onPress: () => go('delete'), testId: 'hidden-menu-delete' },
      ]
    : [
        { label: '게시물 숨김으로 변경', onPress: () => run(() => updateFriend(id!, { status: 'postsHidden' })), testId: 'hidden-menu-to-posts' },
        { label: '친구 숨김 해제', onPress: () => run(() => updateFriend(id!, { status: undefined })), testId: 'hidden-menu-unhide' },
        { label: '차단', onPress: () => go('block'), testId: 'hidden-menu-block' },
        { label: '삭제', onPress: () => go('delete'), testId: 'hidden-menu-delete' },
      ]

  return (
    <>
      <MenuDialog open={step === 'menu'} onClose={close} title={name} items={mainItems} testId="friend-menu" />
      <MenuDialog open={step === 'manageHidden'} onClose={close} title="숨긴 친구 관리" items={manageItems} testId="hidden-menu" />
      <MenuDialog
        open={step === 'hide'}
        onClose={close}
        title="숨기기"
        testId="friend-hide-menu"
        items={[
          { label: '게시물 숨기기', onPress: () => run(() => updateFriend(id!, { status: 'postsHidden' })), testId: 'friend-hide-posts' },
          { label: '친구 숨기기', onPress: () => go('hideConfirm'), testId: 'friend-hide-friend' },
        ]}
      />
      <AlertDialog
        open={step === 'hideConfirm'}
        onClose={close}
        title="친구 숨기기"
        testId="friend-hide-confirm"
        actions={[
          { label: '취소', onPress: close },
          {
            label: '확인',
            testId: 'friend-hide-ok',
            onPress: () =>
              run(
                () => updateFriend(id!, { status: 'hidden' }),
                () => toastWithIcon('친구가 숨김 처리되었어요.', 'talk'),
              ),
          },
        ]}
      >
        {'이제 친구 목록과 소식에서 이 친구를\n숨길게요.\n\n다시 보고 싶을 땐 [설정] - [친구] - [숨긴\n친구 관리]에서 해제할 수 있어요.'}
      </AlertDialog>
      <MenuDialog
        open={step === 'block'}
        onClose={close}
        title="친구 차단"
        testId="friend-block-menu"
        items={[
          {
            label: '메시지 차단',
            onPress: () => {
              setBlockProfile(false)
              go('blockConfirm')
            },
            testId: 'friend-block-message',
          },
          {
            label: '메시지 차단, 프로필 비공개',
            onPress: () => {
              setBlockProfile(true)
              go('blockConfirm')
            },
            testId: 'friend-block-profile',
          },
        ]}
      />
      <AlertDialog
        open={step === 'blockConfirm'}
        onClose={close}
        title="친구 차단"
        testId="friend-block-confirm"
        actions={[
          { label: '취소', onPress: close },
          {
            label: '차단',
            testId: 'friend-block-ok',
            onPress: () =>
              run(
                () => updateFriend(id!, { status: 'blocked', blockProfile: blockProfile || undefined }),
                () => toastWithIcon('친구가 차단되었어요.', 'talk'),
              ),
          },
        ]}
      >
        {'친구를 차단하면 메시지를 받을 수 없으며,\n친구 목록에서 삭제돼요.\n\n상대방은 차단 여부를 알 수 없고 해제는\n설정에서 할 수 있어요.'}
      </AlertDialog>
      <AlertDialog
        open={step === 'delete'}
        onClose={close}
        testId="friend-delete-confirm"
        actions={[
          { label: '취소', onPress: close },
          { label: '확인', testId: 'friend-delete-ok', onPress: () => run(() => deleteFriend(id!)) },
        ]}
      >
        {`${name} 님을 삭제할까요?`}
      </AlertDialog>
    </>
  )
}
