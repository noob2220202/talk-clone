import { Editable } from '@/components/edit/Editable'
import { Pressable } from '@/components/ui/Pressable'
import { ImageSlot } from '@/screens/more/ImageSlot'
import { openChannelAdSheet } from '@/screens/more/moreSheets'
import { useChannelAd } from '@/screens/more/useMoreContent'

/*
 * 채널 추가 광고 카드. 잰 값(스크린샷3 #30 — 옛 more-scrolled-weather.jpg 와 같은 자리. 카드 30,1241,660,188 — docs/spec/more.md 1.7절. "카드 기준"은 카드 왼쪽 위 기준):
 *   - 바탕 #f3f3f3, 모서리 22, 테두리 없음
 *   - 첫 줄(줄 가운데 +47): "[동 이름]," 22.5 굵게 #1d6fc1 + 띄어쓰기 + "꽃집/꽃배달" 22.5 굵게(600~700 미확정) #696969. 잉크 시작 +57
 *   - 제목(줄 가운데 +86.5): 27.5 굵게 #191919
 *   - 가게 줄: 사진 38x38(+56, +117, 모서리 14) + 가게 이름 21.5 보통 굵기(잉크 시작 +101, 줄 가운데 = 사진 가운데 +136)
 *     가게 사진은 지역 가게의 사진이라 자르지 않고 빈 자리로 둔다(COMMON 1.2. 편집 모드에서 넣을 수 있다)
 *   - "Ch+" 버튼: 80x44 알약 #e5e5e5 (+524, +72 → 오른쪽 여백 56). 안의 그림 48x36 은 가운데보다 1 아래(+16, +5)
 *   - "AD": 지름 30 흰 원(+619, +11), 글자 굵게 #767676. textfit 은 15.4 이나 이 앱 글꼴로 15.5 는 잉크 폭이 1 넓어(21 ↔ 20) 15 로 둠
 * 글자는 Ch+ 버튼 앞에서 말줄임으로 자른다(버튼 왼쪽 끝 +524 에서 16 띄움 → 오른쪽 여백 152).
 */
export function ChannelAdCard() {
  const ad = useChannelAd()
  return (
    <Editable onEdit={openChannelAdSheet} label="채널 광고">
      <div data-testid="more-channel-ad" className="relative h-188 r-22 bg-[#f3f3f3]">
        <div className="pt-33 pr-152 pl-56 text-ink">
          <p className="truncate fs-22.5 leading-30 font-bold">
            <span className="text-[#1d6fc1]">{ad.area},</span> <span className="text-[#696969]">{ad.category}</span>
          </p>
          <p className="mt-6 truncate fs-27.5 leading-35 font-bold">{ad.title}</p>
          <p className="mt-13 flex items-center">
            <ImageSlot src={ad.shopImage} className="size-38 shrink-0 r-14" />
            <span className="ml-6 truncate fs-21.5 leading-30">{ad.shopName}</span>
          </p>
        </div>
        <Pressable
          shape="rect"
          aria-label="채널 추가"
          className="absolute top-72 right-56 flex h-44 w-80 items-center justify-center overflow-hidden r-22 bg-[#e5e5e5]"
        >
          <img src="/assets/more/ch-plus.png" alt="" draggable={false} className="mt-2 block h-36 w-48" />
        </Pressable>
        {/* 글자는 원 가운데보다 1.5 아래에 그려져 있다(잉크 1262..1272, 원 1252..1281) → 위 여백 3 */}
        <span className="absolute top-11 right-11 flex size-30 items-center justify-center rounded-full bg-white pt-3 fs-15 leading-none font-bold text-[#767676]">
          AD
        </span>
      </div>
    </Editable>
  )
}
