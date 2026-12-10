import type { CSSProperties, ReactNode } from 'react'
import { u } from '@/lib/u'
import { COLOR } from '@/screens/search/metrics'

/*
 * 채팅방·메시지 줄의 첫 줄(방 이름 또는 메시지 글)과 오른쪽 끝의 날짜(명세 1.6·1.8절).
 *   글: 줄 위 + textTop, 한 줄 말줄임, 가장 넓으면 textWidth(화면 566 까지 — 기준에서 말줄임이 끝난 자리)
 *   날짜: 20u, 줄 위 + dateTop, 글자 상자 오른쪽 끝 = 이 줄의 오른쪽 끝(화면 665.5)
 * 둘을 한 가로 줄에 두는 이유: 작년 이전 날짜("2025.12.25", 폭 약 100)는 시작이 565 라 566 까지 가는 글과 닿는다
 * (verify-search 의 내용 바꿔 보기에서 찾음). 기준의 날짜("12월 7일")에서는 글이 566 에서 먼저 끝나 자리가 그대로다.
 * 글과 날짜 사이 최소 8 은 기준에 없는 경우라 정한 값이다.
 * 글이 비어도(이름 없는 방) 둘째 줄이 올라오지 않게 글 줄의 높이(lineHeight)를 고정한다.
 */
type LineWithDateProps = {
  textWidth: number
  textTop: number
  lineHeight: number
  dateTop: number
  date?: string
  /** 글의 글자 크기·색 등(줄 높이는 lineHeight 로) */
  textClassName: string
  textStyle?: CSSProperties
  children: ReactNode
}

export function LineWithDate({ textWidth, textTop, lineHeight, dateTop, date, textClassName, textStyle, children }: LineWithDateProps) {
  return (
    <div className="flex items-start">
      <p
        className={`min-w-0 truncate ${textClassName}`}
        style={{ marginTop: u(textTop), maxWidth: u(textWidth), height: u(lineHeight), lineHeight: u(lineHeight), ...textStyle }}
      >
        {children}
      </p>
      {date !== undefined && (
        <span className="ml-auto shrink-0 pl-8 fs-20 leading-30 whitespace-nowrap" style={{ marginTop: u(dateTop), color: COLOR.date }}>
          {date}
        </span>
      )}
    </div>
  )
}
