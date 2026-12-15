import type { ReactNode } from 'react'
import { u } from '@/lib/u'
import { ChatBubbleIcon, PhoneIcon, PlusSquareIcon, SparkleIcon, VideoIcon } from '@/screens/profile/icons'
import { BOX_ROW_H } from '@/screens/profile/layout'

/*
 * 이름 아래 단추 상자(#19 친구: 통화 | 페이스톡, #20: 보이스톡 | 페이스톡, #04 나: AI 프로필 꾸미기 / 나와의 채팅 | 새 게시물).
 * 상자: x 29.5..690.5, 한 줄 88, 모서리 14, 면 흰색 6%(#808c98), 가장자리 2u(#9ba4ad·#bcc3cb = 흰색 26%·50%)
 *       + 안쪽으로 번지는 빛(30·21·14·10·7%, #19 x=90 세로 줄).
 * 칸 나눔: 세로 2u x 359..360, 위아래 18 띄움(#19 932..984, #aab4be) · 가로 2u(#04 913..914, #b1b9c4).
 * 글자: 27u 굵기 450(textfit 진하기 기준 0.29 = 캡처 0.29) 흰색, 줄 가운데 = 줄 가운데 + 2(#19 959.6 / #04 871.0·959.5).
 * 아이콘 + 글 묶음은 칸 가운데에 놓는다(왼쪽 칸 글이 "통화"(#19)든 "보이스톡"(#20)이든 묶음 가운데가 같다: 195.5 · 196).
 * 그다음 묶음을 shift 만큼 옮기고 아이콘과 글 사이를 gap 으로 정해, 잉크 왼쪽 끝을 기준에 맞췄다(probe ink, 허용 40):
 *   칸           아이콘 왼쪽  글 시작
 *   AI 꾸미기      247        290   (#04)
 *   나와의 채팅    108        156   (#04)
 *   새 게시물      451        498   (#04)
 *   통화           148        195   (#19 · #20 보이스톡 124 · 170)
 *   페이스톡       453        502   (#19 · #20)
 *   (글꼴이 달라 글자의 옆 여백이 기준과 달라서 가운데 맞춤만으로는 1~2u 씩 어긋났다)
 * 통화(보이스톡)를 누르면 통화하기 시트(영상 5 — CallSheet.tsx). 나머지(페이스톡·AI 꾸미기·나와의 채팅·새 게시물)는 기준 영상에 없다 → 눌러도 아무 일 없음.
 */

const DIVIDER = 'rgba(255,255,255,0.35)'

type CellProps = { icon: ReactNode; gap: number; shift: number; label: string; testId?: string; onClick?: () => void }

function Cell({ icon, gap, shift, label, testId, onClick }: CellProps) {
  return (
    <button type="button" data-testid={testId} onClick={onClick} className="flex h-full flex-1 items-center justify-center text-white">
      <span className="relative flex items-center" style={{ left: u(shift) }}>
        {icon}
        <span className="relative top-2 fs-27 leading-40 font-[450] whitespace-nowrap" style={{ marginLeft: u(gap) }}>
          {label}
        </span>
      </span>
    </button>
  )
}

function VerticalDivider() {
  return <div className="h-52 w-2 shrink-0" style={{ backgroundColor: DIVIDER }} aria-hidden="true" />
}

export function ActionBox({ kind, call, top, onCall }: { kind: 'me' | 'friend'; call: string; top: number; onCall?: () => void }) {
  const rows = kind === 'me' ? 2 : 1
  return (
    <div
      className="absolute flex flex-col overflow-hidden r-14"
      style={{
        left: u(29.5),
        top: u(top),
        width: u(661),
        height: u(BOX_ROW_H * rows),
        backgroundColor: 'rgba(255,255,255,0.06)',
        border: `${u(2)} solid rgba(255,255,255,0.38)`,
        boxShadow: `inset 0 0 ${u(6)} rgba(255,255,255,0.28)`,
      }}
      data-testid="profile-actions"
    >
      {kind === 'me' ? (
        <>
          <div className="flex min-h-0 flex-1">
            <Cell icon={<SparkleIcon />} gap={12} shift={1.5} label="AI 프로필 꾸미기" testId="profile-ai" />
          </div>
          <div className="h-2 shrink-0" style={{ backgroundColor: DIVIDER }} aria-hidden="true" />
          <div className="flex min-h-0 flex-1 items-center">
            <Cell icon={<ChatBubbleIcon />} gap={14} shift={0} label="나와의 채팅" testId="profile-memo-chat" />
            <VerticalDivider />
            <Cell icon={<PlusSquareIcon />} gap={12} shift={1.5} label="새 게시물" testId="profile-new-post" />
          </div>
        </>
      ) : (
        <div className="flex min-h-0 flex-1 items-center">
          <Cell icon={<PhoneIcon scale={0.796} stroke={2.475} />} gap={16} shift={0.5} label={call} testId="profile-call" onClick={onCall} />
          <VerticalDivider />
          {/* 영상 그림은 잉크가 그림 칸 가운데보다 위에 있어(세모 아래 끝까지가 칸) 1.4 내려야 #19 잉크 947..969 에 온다 */}
          <Cell
            icon={
              <span className="relative" style={{ top: u(1.4) }}>
                <VideoIcon scale={0.836} stroke={2.8} />
              </span>
            }
            gap={14}
            shift={2}
            label="페이스톡"
            testId="profile-facetalk"
          />
        </div>
      )}
    </div>
  )
}
