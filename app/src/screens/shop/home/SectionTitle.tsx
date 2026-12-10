import { InfoIcon } from '@/screens/shop/icons'

/*
 * 쇼핑 홈 구역 제목("오늘의 PICK ⓘ", "오늘특가, 카카오에서 깎아 드림", "나를 위한 추천 딜 ⓘ").
 * 세 제목을 재면 32~33u / 500 / #000000 으로 같은 꼴이다(영상이라 ±0.5) → 32.5 하나로 둔다(video1 t137 "오늘의 PICK").
 * 줄 상자 높이 44: 글자의 줄 가운데가 상자 가운데. 위아래 간격은 쓰는 쪽이 margin 으로 정한다.
 * ⓘ: 글자 잉크 끝(198)에서 6 떨어진 25x25 (t137 x 204..229).
 */
export function SectionTitle({ title, info = false, className = '' }: { title: string; info?: boolean; className?: string }) {
  return (
    <h2 className={`flex h-44 items-center px-29.5 ${className}`}>
      <span className="truncate fs-32.5 leading-44 font-medium text-black">{title}</span>
      {info && <InfoIcon className="ml-5 size-25 shrink-0 text-[#8b8b8b]" />}
    </h2>
  )
}
