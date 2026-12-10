import { useState, type ComponentType } from 'react'
import { useGoBack, useNavigateOnce } from '@/app/navigation'
import { TopSheet } from '@/components/overlay/TopSheet'
import { SubAppBar } from '@/components/ui/SubAppBar'
import { u } from '@/lib/u'
import { ContactBookIcon, QrScanIcon, RecommendIcon, TalkIdIcon } from '@/screens/friend-add/icons'
import { MyQrCard } from '@/screens/friend-add/MyQrCard'
import { PressFade } from '@/screens/friend-add/PressFade'

/*
 * 친구 추가 시트(주소 /friends/add). 친구 탭 위에 위에서 내려온다. 기준: friend-add-qr.jpg, video1 t028~t029.
 *
 * 시트 높이 325 = 상태바 48(TopSheet 가 넣음) + 머리줄 112 + 방법 버튼 줄 165.
 * 흐름(reference/SCENES.md t030·t033·t035·t038):
 *   - "QR 코드" · "연락처" · "카카오톡 ID": 시트 자리를 그 화면으로 바꿔 연다(replace). 그래서 그 화면에서 뒤로 가면 시트가 아니라 친구 탭이다.
 *     시트는 움직임 없이 바로 사라진다(video1 @30.7 → @30.733, @35.667 / video3 f0472 → f0473).
 *     "카카오톡 ID"(video3 k009 → k010): 누름 f0462(16.090, 글자 #191919 → #bcbcbc = 옅어짐 0.29), 뗌 f0467(16.190),
 *     ID 화면이 한 프레임에 나타남 f0473(16.389). 뗀 뒤 0.2 초의 틈은 다른 두 방법처럼 두지 않는다(누른 결과가 바로 열림, 명세 7절).
 *   - ←: 닫히는 움직임(TopSheet) 뒤에 주소를 되돌린다. 영상에서 이 시트의 ← 는 누른 적이 없어,
 *     같은 TopSheet·머리줄을 쓰는 "새로운 채팅" 시트의 닫힘과 같다고 둔다(docs/spec/ui.md 7절).
 *   - "추천친구", 어둠막: 누른 장면이 없다 → 눌림만 보이고 아무 일도 하지 않는다.
 * ← 와 이동은 공용 훅(app/navigation.ts): useGoBack = 앞 항목이 없으면(주소로 바로 엶) 친구 탭으로 바꿔 연다,
 * useNavigateOnce = 빠르게 두 번 눌러도 이동은 한 번(docs/api/app.md).
 * 편집 모드: 시트 자체는 앱 글자뿐이라 바꿀 것이 없다. 아래 QR 카드의 이름·아이디·그림은 MyQrCard 가 받는다.
 */
export function AddFriendSheet() {
  const go = useNavigateOnce()
  const goBack = useGoBack('/friends')
  const [open, setOpen] = useState(true)
  const close = () => setOpen(false)

  const onPress: Partial<Record<MethodKey, () => void>> = {
    qr: () => go('/add-friend/qr', { replace: true }),
    contact: () => go('/add-friend/contact', { replace: true }),
    'kakao-id': () => go('/add-friend/id', { replace: true }),
  }

  return (
    <TopSheet open={open} onClose={close} onExited={goBack} testId="friend-add-sheet" below={<MyQrCard />}>
      <SubAppBar title="친구 추가" onBack={close} backTestId="friend-add-back" />
      {/* 방법 버튼 줄: 화면 y 160..325 */}
      <div className="relative h-165">
        {METHODS.map((m) => (
          <MethodButton key={m.key} method={m} onPress={onPress[m.key]} />
        ))}
      </div>
    </TopSheet>
  )
}

type MethodKey = 'qr' | 'contact' | 'kakao-id' | 'recommend'

type Method = {
  key: MethodKey
  label: string
  /** 아이콘·이름의 가로 가운데(화면 x). 잉크로 잰 값이라 간격이 175~177 로 조금씩 다르다 */
  centerX: number
  Icon: ComponentType<{ className?: string }>
  testId: string
}

/** 방법 버튼 넷(friend-add-qr.jpg). 이름 잉크 x: QR 코드 58..132, 연락처 242..298, 카카오톡 ID 395..499, 추천친구 585..663 */
const METHODS: Method[] = [
  { key: 'qr', label: 'QR 코드', centerX: 95, Icon: QrScanIcon, testId: 'friend-add-qr' },
  { key: 'contact', label: '연락처', centerX: 270, Icon: ContactBookIcon, testId: 'friend-add-contact' },
  { key: 'kakao-id', label: '카카오톡 ID', centerX: 447, Icon: TalkIdIcon, testId: 'friend-add-kakao-id' },
  { key: 'recommend', label: '추천친구', centerX: 624, Icon: RecommendIcon, testId: 'friend-add-recommend' },
]

/** 버튼 칸 폭. 이웃 버튼의 가운데 간격(175)보다 좁게 골라 칸이 겹치지 않게 한다 */
const BUTTON_W = 170

/*
 * 버튼 하나: 줄 전체 높이(165)를 누르는 칸으로 쓴다.
 *   - 아이콘: 48 칸, 가운데 y 213 → 칸 윗변은 줄 위(160)에서 29 아래.
 *   - 이름: 22u 보통 굵기. 잉크 y 264..284(가운데 274). 이 글꼴은 잉크 가운데가 줄 상자 가운데보다 약 1.25 위에 오므로
 *     줄 상자 가운데를 275.25 에 둔다 → leading-30 줄 상자 윗변 = 275.25 − 15 − 160 = 100.25.
 */
function MethodButton({ method, onPress }: { method: Method; onPress?: () => void }) {
  const { label, centerX, Icon, testId } = method
  return (
    <PressFade
      className="absolute top-0 h-165 text-ink"
      style={{ left: u(centerX - BUTTON_W / 2), width: u(BUTTON_W) }}
      data-testid={testId}
      onClick={onPress}
    >
      <Icon className="absolute top-29 left-61 size-48" />
      <span className="absolute inset-x-0 top-100.25 text-center fs-22 leading-30 whitespace-nowrap">{label}</span>
    </PressFade>
  )
}
