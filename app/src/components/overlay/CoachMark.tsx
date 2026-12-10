import { u } from '@/lib/u'

/*
 * 어둠막 위에 뜨는 기능 안내(새로운 채팅 시트 아래의 "팀채팅" 안내). 잰 값은 video1 t104(영상, ±2).
 * 꼬리 달린 말풍선이 아니라 그림 + 글 + 테두리 버튼이 가운데 정렬된 덩어리다(꼬리는 보이지 않음).
 *
 * 세로 배치(그림 아래 끝 = 기준 화면 y 976 을 142 로 — 아래 줄들은 그림 아래 끝에서 잰다):
 *   ..142      그림(coach-teamchat.png, 320 x 147 — 스크린샷 3 #10 의 200,829 에서 자름. 화면 y 829..976. 2026-12-11 에 video1 t104 에서 자른
 *              314 x 142(834..976, 흐림)를 바꿈 — docs/requests/video3-chrome.md 2. 아래 끝이 같아 글자 자리는 그대로)
 *   195        제목 줄 가운데(잉크 y 1015..1043), 흰색, 굵게
 *   245.5/277  본문 두 줄 가운데, #cdcdcd(잉크 y 1068..1089 / 1099..1121)
 *   316..372   "더 알아보기" 테두리 알약(폭 149, 높이 56, 테두리 2 #c8c8c8, 글 #ededed)
 * 글자 크기는 잉크 폭으로 맞춘 값이다(제목 잉크 폭 408 → fs 32.5, 본문 fs 25). 비교 후 조정.
 */

type CoachMarkProps = {
  /** 그림 주소. 기본은 팀채팅 그림 */
  image?: string
  /** 그림 크기(u) */
  imageWidth?: number
  imageHeight?: number
  title: string
  /** 두 줄 설명. 줄바꿈은 \n */
  body: string
  actionLabel?: string
  onAction?: () => void
  testId?: string
}

export function CoachMark({
  image = '/assets/ui/coach-teamchat.png',
  imageWidth = 320,
  imageHeight = 147,
  title,
  body,
  actionLabel,
  onAction,
  testId,
}: CoachMarkProps) {
  return (
    <div className="flex flex-col items-center text-center" data-testid={testId}>
      <img src={image} alt="" draggable={false} style={{ width: u(imageWidth), height: u(imageHeight) }} />
      {/* 그림 끝(화면 976) → 제목 줄(높이 40) 위 34.5 아래. 잉크 y 1015..1043·폭 408 에 맞춘 값(비교 후 조정) */}
      <p className="mt-34.5 fs-32.5 leading-40 font-bold text-white">{title}</p>
      {/* 제목 줄 끝 216.5 → 본문 첫 줄(높이 31.5) 위 229.75. 1 내림: 본문 잉크가 기준보다 약 1.07 위였다(chats-new 겹쳐 잼 — docs/requests/chats.md 9) */}
      <p className="mt-13.25 fs-25 leading-31.5 whitespace-pre-line text-[#cdcdcd]">{body}</p>
      {actionLabel && (
        <button
          type="button"
          onClick={onAction}
          data-testid={testId && `${testId}-action`}
          // 본문을 1 내린 만큼 줄여 알약 자리(316..372, 기준 잉크 1150..1204)는 그대로 둔다
          className="mt-23.25 h-56 w-149 rounded-full bw-2 border-[#c8c8c8] fs-25 text-[#ededed]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
