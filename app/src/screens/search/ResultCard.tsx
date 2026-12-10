import type { CSSProperties, MouseEventHandler, ReactNode } from 'react'
import { Editable } from '@/components/edit/Editable'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { ChevronRightIcon, InfoIcon } from '@/screens/search/icons'
import { CARD_BOTTOM_PAD, CARD_LEFT, CARD_RADIUS, CARD_W, COLOR, MORE_FOOTER, SECTION_TITLE } from '@/screens/search/metrics'

/*
 * 결과 카드 한 장의 틀(명세 1.5절): 흰 바탕 · 모서리 20 · 테두리·그림자 없음.
 *   위: 구역 제목(27.5u 굵게, 줄중심 카드 위 + 47) + 메시지·프로필은 제목 뒤 ⓘ
 *   가운데: 목록(bodyTop = 카드 위 → 첫 줄 윗변. 카드마다 달라서 쓰는 쪽이 준다)
 *   아래: "더보기 >" 바닥줄(more 일 때) 또는 빈 여백
 * 카드 안의 x 는 "화면 x − 24.5" 로 적는다(카드 왼쪽 끝 = 화면 24.5).
 * onEdit 을 주면(고정 결과 카드) 편집 모드에서 카드 어디를 눌러도 그 편집 시트가 열린다(Editable tap — 감싸는 요소 없음,
 * 편집 모드가 꺼져 있으면 카드 그대로).
 */

type ResultCardProps = {
  title: string
  /** 제목 뒤 ⓘ 의 data-testid. 없으면 ⓘ 를 그리지 않는다 */
  infoTestId?: string
  /** 카드 위 → 첫 줄 윗변(u) */
  bodyTop: number
  /** 마지막 줄 → 카드 아래 끝(바닥줄이 없을 때, u). 기본 CARD_BOTTOM_PAD */
  bottomPad?: number
  /** "더보기 >" 바닥줄의 data-testid. 없으면 바닥줄 대신 빈 여백 */
  moreTestId?: string
  /** 마지막 줄 → 바닥줄 위(u). 기본 22 */
  moreGap?: number
  testId: string
  /** 편집 모드에서 카드를 누르면 부를 것(고정 결과 카드만). 없으면 편집 표시도 없다 */
  onEdit?: () => void
  children: ReactNode
}

export function ResultCard({ onEdit, ...props }: ResultCardProps) {
  const card = <CardSection {...props} />
  return onEdit ? <Editable onEdit={onEdit}>{card}</Editable> : card
}

type CardSectionProps = Omit<ResultCardProps, 'onEdit'> & {
  /** 편집 모드의 Editable 이 더하는 것(누름 가로채기·점선 테두리). 그대로 section 에 넘긴다 */
  onClickCapture?: MouseEventHandler<Element>
  style?: CSSProperties
  'data-editable'?: string
}

function CardSection({
  title,
  infoTestId,
  bodyTop,
  bottomPad = CARD_BOTTOM_PAD,
  moreTestId,
  moreGap = MORE_FOOTER.gapAbove,
  testId,
  children,
  onClickCapture,
  style,
  'data-editable': editable,
}: CardSectionProps) {
  return (
    <section
      onClickCapture={onClickCapture}
      data-editable={editable}
      className="relative overflow-hidden bg-white"
      style={{ marginLeft: u(CARD_LEFT), width: u(CARD_W), borderRadius: u(CARD_RADIUS), paddingTop: u(bodyTop), ...style }}
      data-testid={testId}
    >
      <h2
        className="absolute flex items-center fs-27.5 font-bold whitespace-nowrap"
        style={{ top: u(SECTION_TITLE.top), left: u(SECTION_TITLE.left - CARD_LEFT), height: u(SECTION_TITLE.lineHeight), color: COLOR.title }}
      >
        {title}
        {infoTestId && <InfoButton testId={infoTestId} />}
      </h2>
      {children}
      {moreTestId ? <MoreFooter testId={moreTestId} gap={moreGap} /> : <div aria-hidden style={{ height: u(bottomPad) }} />}
    </section>
  )
}

/**
 * 제목 뒤 ⓘ(명세 1.5절): 지름 29, 회색 #7a7a7a 근처(미확정). 누른 장면이 없어 눌림 원만.
 * t093 메시지: 제목 잉크 57..129 · 원 137..165 → 잉크 사이 8. 버튼 상자 40 안에 원이 5.5 들어가 있고 글자 오른쪽 여백이 약 2 라 앞 여백 0.5(캡처로 맞춤).
 */
function InfoButton({ testId }: { testId: string }) {
  return (
    <Pressable shape="circle" circleSize={44} aria-label="안내" data-testid={testId} className="ml-0.5 flex size-40 items-center justify-center text-[#7a7a7a]">
      <InfoIcon />
    </Pressable>
  )
}

/**
 * "더보기 >" 바닥줄: 높이 84, 카드 폭 전체, 바탕 #fafafa. "더보기" 25u #444444 + 꺾쇠, 둘을 합쳐 가운데(t093 잉크 319..402).
 * 글 끝 → 꺾쇠 사이 약 8(t094 글 잉크 끝 385 · 꺾쇠 393). 누른 장면이 없어 눌림 표시만.
 * 바탕은 단추(Pressable 은 relative)가 아니라 위치 지정이 없는 감싸개에 칠한다: 편집 모드의 점선(Editable 이 카드에 안쪽으로 그리는 outline)은
 * 카드 안의 위치 지정된 자식보다 먼저 칠해져, 단추에 바탕이 있으면 카드 아래 끝의 점선이 가려졌다(docs/requests/edit-core.md 9).
 * 평소 화면은 같은 자리·같은 색이라 그대로다(verify-search).
 */
function MoreFooter({ testId, gap }: { testId: string; gap: number }) {
  return (
    <div style={{ marginTop: u(gap), backgroundColor: MORE_FOOTER.bg }}>
      <Pressable
        shape="rect"
        data-testid={testId}
        className="flex w-full items-center justify-center fs-25"
        style={{ height: u(MORE_FOOTER.height), color: MORE_FOOTER.color }}
      >
        <span className="inline-flex items-center gap-7.5">
          더보기
          <ChevronRightIcon />
        </span>
      </Pressable>
    </div>
  )
}
