import { useState } from 'react'
import { useGoBack } from '@/app/navigation'
import { InitialView } from '@/screens/search/InitialView'
import { PAGE_BG } from '@/screens/search/metrics'
import { ResultsView } from '@/screens/search/ResultsView'
import { SearchBar } from '@/screens/search/SearchBar'

/*
 * 통합 검색(주소 /search). 채팅 탭 상단바의 검색(chats-search)으로 연다. 기준: video1 t087~t099(영상뿐, ±2). 명세 docs/spec/search.md.
 *
 * 위에서부터: 상태바 자리(화면 바탕색, t093 y 0..63 #f6f6f6) · 검색 머리(고정) · 본문.
 *   검색어가 없으면 첫 화면(최근 검색·광고·추천 이모티콘 스타일), 있으면 탭 줄(고정) + 결과(스크롤).
 *   검색어는 주소에 넣지 않는다(근거 없음). 들어올 때마다 빈 칸에서 시작한다.
 * 아래 시스템 영역(제스처 바)은 흰 띠다: t094·t097·t099 에서 내용이 y 1572 에서 끊기고 그 아래가 #fdfdfd~#ffffff
 * (명세 1.4절의 "제스처 바 밑까지 내용이 지나감"을 고침).
 * ←: 온 곳으로 돌아간다(기준은 채팅 탭에서 들어와 채팅 탭으로, t099→t100). 주소로 바로 열어 앱 안에 앞 항목이 없으면
 *    채팅 탭으로 바꿔 연다 — 공용 useGoBack(docs/api/app.md). 전에는 같은 일을 하는 useSearchBack.ts 가 이 폴더에 따로 있었다.
 */
export function SearchPage() {
  const [query, setQuery] = useState('')
  const goBack = useGoBack('/chats')
  return (
    <div className="flex h-full flex-col" style={{ paddingTop: 'var(--inset-top)', backgroundColor: PAGE_BG }} data-testid="search-page">
      <SearchBar query={query} onQueryChange={setQuery} onBack={goBack} />
      {query.trim() ? <ResultsView query={query} /> : <InitialView />}
      <div aria-hidden className="shrink-0 bg-white" style={{ height: 'var(--inset-bottom)' }} />
    </div>
  )
}
