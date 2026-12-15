import { Fragment, type ReactNode } from 'react'
import { useGoBack, useNavigateOnce } from '@/app/navigation'
import { SubAppBar } from '@/components/ui/SubAppBar'
import { setContent, useContent } from '@/data/content'
import { u } from '@/lib/u'

/*
 * 설정의 하위 화면 틀(설정 → 친구 · 채팅 · 개인/보안, 영상 4 — 2026-12-15 화면 녹화 11:47, 480x1066 → × 1.5).
 * 잰 값(친구 화면 22.5초 프레임, ±2):
 *   - 상단바: 설정 화면과 같은 SubAppBar(← · 제목). 목록만 스크롤된다.
 *   - 묶음 머리("친구 추가"): 글 19.5 #767676, 줄 가운데 = 상단바 아래 + 33.5(첫 묶음) / 묶음 사이 줄 + 67.5(다음 묶음).
 *   - 줄 이름: 29.25 #191919(설정 목록과 같은 글자), 설명: 22 #767676 줄 간격 30, 이름 줄 아래 12 에서 시작.
 *     첫 줄 이름 가운데 = 머리 가운데 + 85.5. 줄 사이 가는 줄 x 30..690 #efefef(설명 끝 + 32.5, 다음 이름 위 28.5).
 *   - 묶음 사이: 화면 폭 1 #e0e0e0(마지막 줄 설명 끝 + 60).
 *   - 설명 오른쪽 끝 약 x 555(스위치 왼쪽 597 에서 42 띄움), 오른쪽 그림만 있는 줄(새로고침)은 약 x 604. 스위치 96 x 60(x 597..693), 줄 내용 세로 가운데.
 *   - 한 줄짜리(설명 없는) 줄은 높이 108(숨긴 친구 관리 · 차단 친구 관리), 작은 글이 붙은 줄(채팅방 폴더 / 사용 중)은 이름 아래 작은 글 22.
 * 스위치는 누르면 바뀌고 저장소 화면 내용(settings.toggles)에 남는다. 앱의 다른 동작에는 아무 영향이 없다(기준에 그 결과 화면이 없다).
 * 이름만 있는 줄 중 열리는 화면이 기준에 있는 것(숨긴 · 차단 친구 관리)만 눌러서 간다. 나머지는 눌림만.
 */

export type SubRow = {
  key: string
  title: string
  /** 이름 아래 설명(여러 줄은 \n) */
  desc?: string
  /** 이름 아래 작은 글 한 줄(채팅방 폴더 → "사용 중") */
  sub?: string
  /** 스위치. 값은 기본값(켜짐/꺼짐) */
  toggle?: boolean
  /** 오른쪽 끝 그림(친구 목록 새로고침의 도는 화살표) */
  trailing?: ReactNode
  /** 누르면 갈 곳 */
  to?: string
  onPress?: () => void
}

export type SubSection = { title: string; rows: SubRow[] }

export const TOGGLES_KEY = 'settings.toggles'
const TOGGLES_DEFAULT: Record<string, boolean> = {}

/** 화면 이름(friends · chat · privacy) + 줄 key 로 스위치 값을 읽는다 */
function useToggles(): Record<string, boolean> {
  return useContent<Record<string, boolean>>(TOGGLES_KEY, TOGGLES_DEFAULT)
}

export function SettingsSubPage({ id, title, sections, footer }: { id: string; title: string; sections: SubSection[]; footer?: ReactNode }) {
  const goBack = useGoBack('/settings')
  return (
    <div data-testid={`settings-${id}-page`} className="flex h-full flex-col overflow-hidden bg-surface">
      <div className="shrink-0" style={{ paddingTop: 'var(--inset-top)' }}>
        <SubAppBar title={title} onBack={goBack} testId={`settings-${id}-appbar`} backTestId={`settings-${id}-back`} />
      </div>
      <div data-scroll-root className="min-h-0 flex-1 overflow-y-auto" style={{ paddingBottom: `calc(${u(28)} + var(--inset-bottom))` }}>
        {sections.map((section, i) => (
          <Fragment key={section.title}>
            {i > 0 && <div className="h-1 bg-[#e0e0e0]" />}
            <Section page={id} section={section} first={i === 0} />
          </Fragment>
        ))}
        {footer}
      </div>
    </div>
  )
}

function Section({ page, section, first }: { page: string; section: SubSection; first: boolean }) {
  return (
    // 머리 줄(30) 가운데: 첫 묶음 33.5, 다음 묶음 67.5 → 위 여백 18.5 · 52.5. 마지막 줄 아래 여백(설명 끝 → 묶음 줄 60)은 줄의 아래 여백 32.5 + 27.5
    <section className="pb-27.5" style={{ paddingTop: u(first ? 18.5 : 52.5) }}>
      <h2 className="px-30 fs-19.5 leading-30 text-[#767676]">{section.title}</h2>
      {/* 머리 끝 → 첫 줄 이름 위: 85.5 − 15 − 20 = 50.5 → 줄 위 여백 28.5 를 빼고 22 */}
      <div className="pt-22">
        {section.rows.map((row, i) => (
          <Fragment key={row.key}>
            {i > 0 && <div className="mx-30 h-1 bg-[#efefef]" />}
            <Row page={page} row={row} />
          </Fragment>
        ))}
      </div>
    </section>
  )
}

function Row({ page, row }: { page: string; row: SubRow }) {
  const toggles = useToggles()
  const go = useNavigateOnce()
  const toggleKey = `${page}.${row.key}`
  const on = toggles[toggleKey] ?? row.toggle ?? false
  const flip = () => {
    setContent(TOGGLES_KEY, { ...toggles, [toggleKey]: !on }).catch((e: unknown) => console.error(e))
  }
  const press = row.toggle !== undefined ? flip : row.to ? () => go(row.to!) : row.onPress
  const plain = !row.desc && !row.sub
  return (
    <button
      type="button"
      onClick={press}
      data-testid={`settings-${page}-${row.key}`}
      className={`relative flex w-full items-center text-left transition-colors active:bg-[#f2f2f2] ${plain ? 'h-108' : 'pt-28.5 pb-32.5'}`}
    >
      <span className="min-w-0 flex-1 pl-30" style={{ paddingRight: u(row.toggle !== undefined ? 165 : row.trailing ? 116 : 30) }}>
        <span className="block fs-29.25 leading-40 text-ink">{row.title}</span>
        {row.sub && <span className="mt-6 block fs-22 leading-30 text-[#767676]">{row.sub}</span>}
        {row.desc && <span className="mt-12 block fs-22 leading-30 whitespace-pre-line text-[#767676]">{row.desc}</span>}
      </span>
      {row.toggle !== undefined && (
        <span className="absolute top-1/2 right-27 -translate-y-1/2">
          <Switch on={on} />
        </span>
      )}
      {row.trailing && <span className="absolute top-1/2 right-30 -translate-y-1/2">{row.trailing}</span>}
    </button>
  )
}

/**
 * 스위치(영상 4 22.5초: x 597..693 × 60, 켜짐 = 노란 #fee500 바탕 + 오른쪽 흰 원(지름 44) 안 회색 ✓,
 * 꺼짐(14초 "그룹채팅방 참여 설정") = 회색 바탕 + 왼쪽 흰 원 안 회색 −).
 */
export function Switch({ on }: { on: boolean }) {
  return (
    <span
      role="switch"
      aria-checked={on}
      className="relative block h-60 w-96 rounded-full transition-colors duration-150"
      style={{ backgroundColor: on ? '#fee500' : '#d6d6d6' }}
    >
      <span
        className="absolute top-8 flex size-44 items-center justify-center rounded-full bg-white transition-[left] duration-150"
        style={{ left: u(on ? 44 : 8) }}
      >
        <svg viewBox="0 0 24 24" className="size-24" fill="none" stroke="#5b5b5b" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {on ? <path d="M6 12.5L10.2 16.5L18 8" /> : <path d="M7 12H17" />}
        </svg>
      </span>
    </span>
  )
}

/** 친구 목록 새로고침의 도는 두 화살표(영상 4: 가운데 x 666, 지름 약 45) */
export function RefreshIcon() {
  return (
    <svg viewBox="0 0 44 44" className="size-44" fill="none" stroke="#191919" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M35.5 17A14.5 14.5 0 0 0 9.5 13" />
      <path d="M8.5 27A14.5 14.5 0 0 0 34.5 31" />
      <path d="M36 9.5V17H28.5" />
      <path d="M8 34.5V27H15.5" />
    </svg>
  )
}
