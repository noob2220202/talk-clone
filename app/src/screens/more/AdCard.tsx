import { Pressable } from '@/components/ui/Pressable'

/*
 * 동영상 광고 카드(NEVER CHANGE). 광고라 화면 상수로 둔다.
 * 잰 값(more-top-page1.jpg, 카드 30,889,660,455 — docs/spec/more.md 1.2절):
 *   - 광고 그림 660x367(자산 ad-never-change.png: 왼쪽 위 안내 글 2줄과 오른쪽 위 "AD" 원이 그림에 들어 있다)
 *   - 재생 진행 막대 4, 바탕 #d1d1ce. 기준 1·2쪽은 진행 0 이라 회색만 그린다(동영상 재생은 자료 없음)
 *   - 아래 띠 84, 흰색. "NEVER CHANGE" 28 보통 굵기, 잉크 시작 x 51, 줄 가운데 = 띠 가운데(1302)
 *   - "알아보기" 버튼 569,1278,102,47: 흰 바탕, 테두리 2 #cccccc, 모서리 5(±1), 글자 20.5 중간 굵기
 *   - 네 모서리 22(위 둘은 그림이 카드 모양대로 잘림)
 * 누른 결과는 기준 자료에 없어 눌림 표시만 한다. 카드 전체가 한 버튼이다(광고는 어디를 눌러도 같은 곳으로 간다고 보고,
 * "알아보기" 를 따로 버튼으로 만들지 않았다 — 버튼 안에 버튼을 둘 수 없다).
 */
export function AdCard() {
  return (
    <Pressable shape="rect" aria-label="NEVER CHANGE 광고 알아보기" className="block h-455 w-full overflow-hidden r-22 bg-white text-left">
      <span className="flex h-full flex-col">
        <img src="/assets/more/ad-never-change.png" alt="" draggable={false} className="h-367 w-full" />
        <span aria-hidden="true" className="h-4 bg-[#d1d1ce]" />
        <span className="flex flex-1 items-center justify-between pr-19 pl-19.5 text-ink">
          <span className="fs-28 leading-40">NEVER CHANGE</span>
          {/* 버튼 상자는 띠 가운데보다 0.5 위(1278..1324) → 아래 여백 1 로 맞춘다 */}
          <span className="mb-1 flex h-47 w-102 items-center justify-center r-5 bw-2 border-[#cccccc] fs-20.5 leading-30 font-medium">
            알아보기
          </span>
        </span>
      </span>
    </Pressable>
  )
}
