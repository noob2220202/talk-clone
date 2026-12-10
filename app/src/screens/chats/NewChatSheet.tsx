import { useState, type ComponentType } from 'react'
import { useGoBack } from '@/app/navigation'
import { CoachMark } from '@/components/overlay/CoachMark'
import { TopSheet } from '@/components/overlay/TopSheet'
import { Pressable } from '@/components/ui/Pressable'
import { SubAppBar } from '@/components/ui/SubAppBar'
import { u } from '@/lib/u'
import { NearbyIcon, NormalChatIcon, SecretChatIcon, TeamChatIcon } from '@/screens/chats/icons'

/*
 * 새로운 채팅 시트(주소 /chats/new). 채팅 탭 위에 위에서 내려온다. 기준: 스크린샷 3 #10(Screenshot_20261210_231554, 멈춘 모습),
 * video1 t104·영상 3 k086~k088(움직임, ±2), 명세 1.4·3.1·3.2.
 *
 * 시트 0..545 = 상태바 48(TopSheet 가 넣음) + 머리줄 112(SubAppBar) + 본문 385. 아래 모서리 각짐.
 * 시트 밑(어둠막 위)에 팀채팅 안내(CoachMark)가 붙어 시트와 함께 내려오고 올라간다(말풍선 위 끝 − 시트 아래 끝 = 313 이 내내 같음).
 *
 * 누르면:
 *   - ←: 시트와 안내가 함께 올라가 사라진 뒤(TopSheet 의 닫힘 움직임) 주소를 되돌린다(video1 @105.63~106.0). docs/api/ui.md "주소로 여는 시트".
 *     닫히는 동안 ← 를 또 눌러도 open 은 이미 false 라 아무 일 없다(onExited 는 한 번만) → 뒤로 두 칸 가지 않는다.
 *   - 시스템 뒤로: 주소가 먼저 바뀌고, 채팅 탭의 OverlayOutlet 이 빠지는 시트를 붙잡아 같은 닫힘 움직임을 재생한다(onExited 는 불리지 않음).
 *   - 일반채팅·팀채팅·비밀채팅·채팅 생성/초대·입장코드로 참여·더 알아보기·어둠막: 누른 장면이 없다 → 눌림만 보이고 아무 일도 하지 않는다.
 * 안내를 닫는 방법(따로 닫기·바깥 누르기)은 영상에 없다. 시트를 열 때마다 보인다(한 번만 보이는지는 미확인, 명세 7절).
 * 이 화면은 OverlayOutlet 안에 그려지므로 주소가 바뀔 때 다시 그려지는 훅(useLocation 등)을 쓰지 않는다(docs/api/ui.md "BackDismiss").
 */
export function NewChatSheet() {
  // ← : 앱 안에서 온 곳으로 한 칸 뒤로(navigate(-1)), 주소로 바로 열어 앞 항목이 없으면 채팅 탭으로 바꿔 연다(공용 useGoBack, docs/api/app.md).
  // 대체 주소에 지금의 ?filter 를 붙인다: 안읽음 보기에서 연 시트(/chats/new?filter=unread)는 안읽음 보기로 돌아간다.
  // 이 화면은 주소를 구독하지 않으므로(OverlayOutlet 안) 그린 순간의 window.location 을 읽는다.
  const goBack = useGoBack({ pathname: '/chats', search: window.location.search })
  const [open, setOpen] = useState(true)
  const close = () => setOpen(false)
  return (
    <TopSheet
      open={open}
      onClose={close}
      onExited={goBack}
      testId="chats-newchat"
      // 시트 아래 545 → 안내 그림 위 829. 그림은 #10 에서 자른 이 묶음의 그림(320 x 147: 알약 201.8..518.9 x 854.85..974.95 + 위로 튀어나온 머리, 잉크 위 831)이다.
      // 그림 아래 끝 976 이 공용 기본 그림(314 x 142, 834..976)과 같아 글자 자리는 그대로다(#10 제목 잉크 1015..1043 · 단추 1150..1205 와 1 안).
      // 공용 CoachMark 의 기본 그림(/assets/ui/coach-teamchat.png)도 2026-12-11 통합에서 같은 #10 그림으로 바꿨다(docs/requests/video3-chrome.md 2). 이 묶음은 제 그림을 그대로 넘긴다.
      below={
        <div className="pt-284">
          <CoachMark
            image="/assets/chats/coach-teamchat.png"
            imageWidth={320}
            imageHeight={147}
            title="모임과 그룹에 최적화된 팀채팅"
            body={'멤버와 채팅방 관리가 필요하다면,\n지금 방장이 되어 팀채팅을 시작해보세요!'}
            actionLabel="더 알아보기"
            testId="chats-newchat-coach"
          />
        </div>
      }
    >
      <SubAppBar title="새로운 채팅" onBack={close} backTestId="chats-newchat-back" />
      {/* 본문: 화면 y 160..545 */}
      <div className="relative h-385">
        {CHAT_KINDS.map((kind, i) => (
          <ChatKindButton key={kind.testId} kind={kind} left={30 + i * KIND_W} />
        ))}
        {/* 구분선: 30..690, y 325, 두께 1, #e0e0e0(#10 의 x 200 세로줄. 영상에서는 324..326 세 줄로 번져 #ececec 로 어림했었다) */}
        <div className="absolute top-165 left-30 h-1 w-660 bg-[#e0e0e0]" />
        <NearbySection />
      </div>
    </TopSheet>
  )
}

type ChatKind = { label: string; Icon: ComponentType; testId: string }

/** 세 칸(x 30..250 · 250..470 · 470..690, 가운데 140 · 360 · 580) */
const CHAT_KINDS: ChatKind[] = [
  { label: '일반채팅', Icon: NormalChatIcon, testId: 'chats-newchat-normal' },
  { label: '팀채팅', Icon: TeamChatIcon, testId: 'chats-newchat-team' },
  { label: '비밀채팅', Icon: SecretChatIcon, testId: 'chats-newchat-secret' },
]
const KIND_W = 220

/*
 * 칸 하나 = 아이콘 + 이름이 한 버튼(본문 위 0..165 = 화면 y 160..325, 구분선 위까지).
 *   아이콘: 48 칸, 위 끝 y 189.5(→ 29.5). 그림은 icons.tsx 에 화면 좌표로.
 *   이름: 22u 보통 #191919, 잉크 y 264..284 → 이 글꼴은 잉크 가운데가 줄 상자 가운데보다 약 1.25 위라
 *        줄 상자 가운데를 275.25 에 둔다 → leading-30 윗변 260.25(→ 100.25 = 아이콘 끝 77.5 + 22.75).
 * Pressable 은 내용을 relative 인 inline 상자로 감싸므로 absolute 로 자리를 잡지 않고 세로 흐름으로 쌓는다.
 */
function ChatKindButton({ kind, left }: { kind: ChatKind; left: number }) {
  const { label, Icon, testId } = kind
  return (
    <Pressable
      shape="rect"
      data-testid={testId}
      className="absolute top-0 flex h-165 flex-col text-ink"
      style={{ left: u(left), width: u(KIND_W) }}
    >
      <span className="flex flex-col items-center pt-29.5">
        <Icon />
        <span className="mt-22.75 fs-22 leading-30">{label}</span>
      </span>
    </Pressable>
  )
}

/*
 * "주변 친구와 채팅하기" 묶음(화면 y 367..515).
 *   아이콘: NearbyIcon(SVG, 화면 32,367 의 50 x 50 칸) → 본문 (32, 207). 전에는 영상에서 자른 그림(icon-nearby.png — 흐림, 지움)이었다
 *   제목: 25u 굵게, 잉크 x 99..314 · y 363..386 → 줄중심 375(→ 215)
 *   설명: 23u 보통, 잉크 x 100..585 · y 399..420 → 줄중심 410.5(→ 250.5)
 *   버튼 둘: y 444..515(→ 284, 높이 71 — #10 의 x 40 세로줄·y 455 가로줄. 영상으로는 444.5 로 보았다),
 *     x 30.5..352 · 368..689.5(폭 321.5, 사이 16), 바탕 #f0f0f0,
 *     모서리 18(모서리 곡선을 다섯 세로줄에서 재서 맞춘 값, 영상). 글 25u 보통 #191919 가운데(잉크 115..267 · 447..609).
 */
function NearbySection() {
  return (
    <>
      <NearbyIcon className="absolute top-207 left-32" />
      <p className="absolute left-97.5 fs-25 leading-36 font-bold text-ink" style={{ top: u(215 - 18) }}>
        주변 친구와 채팅하기
      </p>
      <p className="absolute left-98.5 fs-23 leading-30 text-ink" style={{ top: u(250.5 - 15) }}>
        카톡 친구가 아니어도 주변 친구와 채팅할 수 있어요.
      </p>
      <div className="absolute top-284 left-30.5 flex gap-16">
        <NearbyButton label="채팅 생성/초대" testId="chats-newchat-create" />
        <NearbyButton label="입장코드로 참여" testId="chats-newchat-code" />
      </div>
    </>
  )
}

function NearbyButton({ label, testId }: { label: string; testId: string }) {
  return (
    <Pressable shape="rect" data-testid={testId} className="h-71 w-321.5 overflow-hidden r-18 bg-[#f0f0f0] fs-25 text-ink">
      {label}
    </Pressable>
  )
}
