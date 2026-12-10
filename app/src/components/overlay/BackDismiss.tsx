import { useBackDismiss } from '@/components/overlay/useBackDismiss'

/*
 * useBackDismiss 를 아무것도 그리지 않는 부품으로 감싼 것. 오버레이 부품(TopSheet·AlertDialog·BottomSheet·PopoverMenu)은
 * 훅을 직접 부르지 않고 이 부품을 곁에 둔다. 하는 일은 useBackDismiss(open, onClose) 와 같다.
 *
 * 왜: useBackDismiss 는 useLocation 을 쓰므로, 부른 부품이 주소가 바뀔 때마다 다시 그려진다. 오버레이가 직접 부르면
 * 주소가 바뀔 때 오버레이가 다시 그려져 안쪽 <AnimatePresence propagate> 에 새 children 이 들어간다.
 * 주소로 연 시트를 시스템 뒤로 가기로 닫을 때(바깥 OverlayOutlet 의 AnimatePresence 가 그 시트를 빼는 중)
 * 그렇게 되면 motion 15.0.2 의 AnimatePresence 가 같은 key 의 자식을 둘 그리려 해서
 * React 가 "Encountered two children with the same key" 를 찍고 시트가 닫힘 움직임 없이 바로 사라졌다
 * (docs/requests/friend-add.md 1, 재현: friends → 사람+ → history.back()).
 * 이 부품으로 가두면 주소가 바뀔 때 이 부품만 다시 그려지고 오버레이는 그대로다.
 */
export function BackDismiss({ open, onClose }: { open: boolean; onClose: () => void }) {
  useBackDismiss(open, onClose)
  return null
}
