import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { CARD_LEFT, CARD_W, COLOR, HEADER_H } from '@/screens/search/metrics'
import { BackArrowIcon, ClearIcon, ScanIcon } from '@/screens/search/icons'

/*
 * 검색 머리(명세 1.0절): 회색 둥근 입력줄 안에 ← · 입력칸 · (스캔 | 지우기). 스크롤해도 움직이지 않는다.
 *
 * 입력줄: x 24..696(카드와 같은 폭), y 65..144(screenshots3 #06: 65..143 화소, 번진 줄 없음), #e7e7e7(#06. 영상 값 #e8e8e8).
 *   모서리: 왼쪽 위 모서리의 45° 지점이 두 변에서 약 3 안쪽 → 반지름 10(명세는 "약 12, ±4").
 * ←: 누르는 동안 지름 80 의 회색 원(가운데 69,105, #cdcdcd = #e8e8e8 바탕에 검정 11.6% — 공용 Pressable 의 기본 진하기와 같다, t099).
 * 입력 글자: 잉크 시작 117(t093 "남", t089 "검색" 모두), 25u 보통(textfit 24.2 · 명세 25.5 의 사이), #161616.
 *   잉크 93..115(t093 "남", t089 자리 글자 "검색" 도 같음). 입력칸은 글자를 상자 가운데에 두므로 아래 여백 4 로 글자를 2 올려 맞췄다(없으면 95..117).
 *   자리 글자는 브라우저가 입력 글자보다 2 위에 그린다(같은 "검색"을 값으로 넣으면 93..115, 자리 글자로는 91..113.
 *   줄 높이·아래 여백을 바꿔도 차이가 2 로 같다) → 자리 글자만 2 내린다.
 * 커서: t089 x 114..116 의 파란 막대 → 입력칸 왼쪽 끝을 114 에 둔다. 색은 커서 가운데 화소(COLOR.accent).
 * 오른쪽: 입력이 비었으면 스캔(잉크 632..667 x 88..122), 있으면 지우기 ⓧ(원 636..667 x 90..121). 둘 다 누른 장면이 없어 눌림 원만 보인다.
 */

const BAR_TOP = 17
const BAR_H = 79
const BAR_RADIUS = 10
/** ← 버튼 = 눌림 원 상자(화면 29..109). 입력줄 왼쪽 끝 24.5 에서 4.5 안쪽 */
const BACK_LEFT = 29 - CARD_LEFT
/** 입력칸: 화면 x 114 부터 오른쪽 아이콘 앞(620)까지 */
const INPUT_LEFT = 114 - CARD_LEFT
const INPUT_RIGHT = 620 - CARD_LEFT

type SearchBarProps = {
  query: string
  onQueryChange: (query: string) => void
  onBack: () => void
}

export function SearchBar({ query, onQueryChange, onBack }: SearchBarProps) {
  return (
    <header className="relative shrink-0" style={{ height: u(HEADER_H) }}>
      <div className="absolute bg-[#e7e7e7]" style={{ top: u(BAR_TOP), left: u(CARD_LEFT), width: u(CARD_W), height: u(BAR_H), borderRadius: u(BAR_RADIUS) }}>
        <Pressable
          shape="circle"
          circleSize={80}
          aria-label="뒤로"
          data-testid="search-back"
          onClick={onBack}
          className="absolute top-0 flex size-80 items-center justify-center text-[#141414]"
          style={{ left: u(BACK_LEFT) }}
        >
          <BackArrowIcon />
        </Pressable>
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          // 키보드의 검색 키(Enter): 키보드를 내린다(정한 값. 기준에서 키보드가 내려간 방법은 안 보였다, 명세 7절).
          // 한글 조합 중에 눌린 Enter 는 조합을 끝내는 것이라 건드리지 않는다
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.currentTarget.blur()
          }}
          // 들어오면 바로 커서가 깜박이고 키보드가 올라와 있다(t089)
          autoFocus
          // 키보드 오른쪽 아래 키가 돋보기(t088~t091 의 시스템 키보드) = 검색 동작 키
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
          placeholder="검색"
          aria-label="검색"
          data-testid="search-input"
          className="absolute top-0 pb-4 fs-25 text-[#161616] outline-none placeholder:translate-y-2 placeholder:text-[#6b6b6b]"
          style={{ left: u(INPUT_LEFT), width: u(INPUT_RIGHT - INPUT_LEFT), height: u(BAR_H), caretColor: COLOR.accent }}
        />
        {query ? (
          // 지우기 ⓧ: 누른 장면이 없어(명세 7절) 눌림 원만 보인다
          <Pressable shape="circle" circleSize={60} aria-label="입력 지우기" data-testid="search-clear" className="absolute flex size-60 items-center justify-center" style={{ left: u(621 - CARD_LEFT), top: u(75 - 65) }}>
            <ClearIcon />
          </Pressable>
        ) : (
          // 스캔: 누른 장면이 없어 눌림 원만 보인다
          <Pressable shape="circle" circleSize={60} aria-label="스캔" data-testid="search-scan" className="absolute flex size-60 items-center justify-center text-[#1e1e1e]" style={{ left: u(620 - CARD_LEFT), top: u(75 - 65) }}>
            <ScanIcon />
          </Pressable>
        )}
      </div>
    </header>
  )
}
