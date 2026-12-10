import { getFlag } from '@/app/flags'
import { useGoBack } from '@/app/navigation'
import { SubAppBar } from '@/components/ui/SubAppBar'
import { u } from '@/lib/u'
import { AlbumIcon, FlashOffIcon, ScanFrame } from '@/screens/friend-add/icons'
import { PressFade } from '@/screens/friend-add/PressFade'

/*
 * QR 스캔(주소 /add-friend/qr). 친구 추가 시트의 "QR 코드" 로 연다. 기준: video1 t031(영상이라 ±2), t030.
 *
 * - 화면 전체(상태바 뒤 포함) 검정. 카메라 미리보기(t032 의 y 320..1280 띠)는 자료가 없어 그리지 않는다.
 * - 플래시 버튼: 영상에서는 화면이 열리고 약 0.27초 뒤에 생긴다(t030 → t031, 카메라가 준비되는 시간으로 보임).
 *   우리 앱에는 기다릴 카메라가 없으므로 처음부터 보인다(COMMON 4.4 "불러오는 중"은 기본 동작으로 재현하지 않음).
 *   그 0.27초의 모습(S2a)은 플래그 qrFlashPending=true 로만 볼 수 있다.
 * - 뒤로(← 또는 시스템 뒤로) → 친구 탭(시트가 아님. 시트 자리를 이 화면으로 바꿔 열었기 때문, SCENES t033).
 *   ← 는 공용 useGoBack(앞 항목이 없으면 친구 탭으로 바꿔 엶). 나갈 때 화면이 70 아래로 밀리는 움직임은 앱 틀(app/RouteStage.tsx)이 그린다.
 * - 앨범·플래시·"내프로필"·"송금코드": 누른 장면이 없다 → 눌림만 보이고 아무 일도 하지 않는다.
 * - 편집 모드: 이 화면은 앱 글자·아이콘뿐이라 바꿀 내용이 없다(알약만 보인다).
 * 세로 자리: 머리줄 아래(y 160)부터 잰 값으로 둔다. 아래 알약 탭만 화면 아래(제스처 바 위)에 붙인다.
 */
export function QrScanPage() {
  const goBack = useGoBack('/friends')
  const flashPending = getFlag('qrFlashPending', false)

  return (
    <div className="relative h-full overflow-hidden bg-black text-white" data-testid="friend-add-qr-page">
      <div style={{ paddingTop: 'var(--inset-top)' }}>
        <SubAppBar tone="light" title="QR 코드" onBack={goBack} backTestId="friend-add-qr-back" />
        {/* 머리줄 아래(화면 y 160)가 이 상자의 위 끝. 안의 top 값 = 화면 y − 160 */}
        <div className="relative">
          {/* 앨범 알약: x 30..190, y 172..256, 바탕 #1e1e1e. 아이콘 (64,199) 31x31, 글자 시작 x 110 · 잉크 y 202..226 */}
          <PressFade className="absolute top-12 left-30 h-84 w-160 rounded-full bg-[#1e1e1e]" data-testid="friend-add-qr-album">
            <AlbumIcon className="absolute top-27 left-34 size-31" />
            <span className="absolute top-27.25 left-79 fs-27.5 leading-34 font-medium">앨범</span>
          </PressFade>
          {/* 플래시 끔: 원 지름 84, x 606..690(오른쪽 여백 30), y 172..256 */}
          {!flashPending && (
            <PressFade aria-label="플래시" className="absolute top-12 right-30 size-84 rounded-full bg-[#1e1e1e]" data-testid="friend-add-qr-flash">
              <FlashOffIcon className="block size-84" />
            </PressFade>
          )}
          {/* 스캔 틀: (309,692) 104x104, 노랑 */}
          <ScanFrame className="absolute top-532 left-309 size-104 text-[#ffec15]" />
          {/* 안내 두 줄: 23u, 가운데 x 360, 줄 가운데 y 860·895(간격 35) → 첫 줄 상자 윗변 842.5 */}
          <p className="absolute inset-x-0 top-682.5 text-center fs-23 leading-35">
            QR코드/바코드를 스캔하거나 QR 이미지를 업로드 해보세요.
            <br />
            (친구·채널 추가, 송금, 결제, 공과금 납부 등 이용가능)
          </p>
        </div>
      </div>
      <ScanModeTabs />
    </div>
  )
}

/** 아래 알약 탭의 칸. 이름은 앱 고정 문구. 첫 칸(코드스캔)이 고른 칸이다 */
const MODES = [
  { key: 'scan', label: '코드스캔', testId: 'friend-add-qr-tab-scan' },
  { key: 'profile', label: '내프로필', testId: 'friend-add-qr-tab-profile' },
  { key: 'pay', label: '송금코드', testId: 'friend-add-qr-tab-pay' },
] as const

/*
 * 아래 알약 탭(t031):
 *   - 바깥 알약 x 112..608(496), y 1425.5..1512.5(87), 바탕 #1e1e1e. 아래 끝이 화면 아래 끝에서 87.5 위
 *     = 제스처 바(28) 위 59.5.
 *   - 칸 셋: 바깥 안쪽 여백 가로 8 · 세로 7.5, 칸 160 x 72. 고른 칸은 둥근 알약 #2d2d2d.
 *     글자 가운데 x 199 / 360 / 520(잉크)이 칸 가운데 200 / 360 / 520 과 맞는다.
 *   - 글자 27.25u(textfit: 굵게 27.2 · 500 굵기 27.5). 줄 가운데 1469.5(textfit 1469.1~1469.6) → 칸 가운데(1469)보다 0.5 아래.
 *   - 고른 칸은 굵게(700) 흰색. 나머지는 500 굵기 #e0e0e0: 같은 굵기의 흰 글자 "앨범" 과 "번진 밝기의 합"을 견주어
 *     (기준÷우리 비: 앨범 0.894, 내프로필 0.874, 송금코드 0.922 → 30 + 194 × 0.898/0.894 ≈ 225) 정했다.
 */
function ScanModeTabs() {
  return (
    <div
      role="tablist"
      aria-label="스캔 종류"
      className="absolute left-112 flex h-87 w-496 rounded-full bg-[#1e1e1e] px-8 py-7.5"
      style={{ bottom: `calc(var(--inset-bottom) + ${u(59.5)})` }}
    >
      {MODES.map((m, i) => {
        const selected = i === 0
        return (
          <PressFade
            key={m.key}
            role="tab"
            aria-selected={selected}
            data-testid={m.testId}
            className={`h-72 w-160 rounded-full fs-27.25 leading-36 ${selected ? 'bg-[#2d2d2d] font-bold text-white' : 'font-medium text-[#e0e0e0]'}`}
          >
            <span className="relative top-0.5">{m.label}</span>
          </PressFade>
        )
      })}
    </div>
  )
}
