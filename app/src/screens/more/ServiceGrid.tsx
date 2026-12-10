import { motion, useTransform } from 'motion/react'
import { Pressable } from '@/components/ui/Pressable'
import { type Service, SERVICE_PAGES, serviceIcon } from '@/screens/more/services'
import { useSwipePager } from '@/screens/more/useSwipePager'

/*
 * 서비스 그리드 카드: 4열 × 3줄의 서비스 칸이 3쪽 있고, 옆으로 끌어 넘긴다. 아래에 쪽 표시 점 3개.
 * 잰 값(more-top-page1~3.jpg, 카드 30,386,660,480 — docs/spec/more.md 1.2절):
 *   - 흰 바탕, 모서리 22, 테두리·그림자 없음. 쪽은 카드 폭(660) 단위로 미끄러지고 카드 밖은 잘린다
 *   - 칸: 열 간격 158, 줄 간격 135. 그림 66x66 의 왼쪽 위 = (90 + 158·열, 421 + 135·줄)
 *     → 카드 안에서 좌우 여백 14 + 158 x 4 = 660, 그림 위 35
 *   - 이름: 21.5 보통 굵기, 줄 가운데 = 그림 아래 끝 + 18.25 (505.3 + 135·줄). 가운데 정렬
 *   - 빨간 점: 8x8, 그림 왼쪽 위에서 (+68, −3). 색은 하단 탭 배지와 같은 #ff472b(잰 값 #ff482c)
 *   - 쪽 표시: 카드 윗변 + 441, 카드 가운데. 지금 쪽은 26x11 알약 #191919, 나머지는 11x11 원 #949494, 사이 9
 * 칸을 누른 결과는 기준 자료에 없어 눌림 표시만 한다(docs/spec/more.md 7절).
 */
export function ServiceGrid() {
  const { position, page, bind } = useSwipePager(SERVICE_PAGES.length)
  // 쪽 줄을 position 쪽만큼 왼쪽으로 민다. 쪽 하나의 폭 = 쪽 줄의 폭(100%)
  const transform = useTransform(position, (p) => `translateX(${-p * 100}%)`)

  return (
    <section
      data-testid="more-grid"
      aria-label="서비스"
      // touch-pan-y: 세로 끌기는 브라우저가 본문 스크롤로 처리하고, 가로 끌기만 여기로 온다
      className="relative h-480 touch-pan-y overflow-hidden r-22 bg-white select-none"
      {...bind}
    >
      <motion.div className="flex" style={{ transform }}>
        {SERVICE_PAGES.map((services, i) => (
          <ul key={i} aria-label={`${i + 1}쪽`} className="grid w-full shrink-0 grid-cols-4 content-start px-14">
            {services.map((service) => (
              <li key={service.key}>
                <ServiceCell service={service} />
              </li>
            ))}
          </ul>
        ))}
      </motion.div>
      <PageDots count={SERVICE_PAGES.length} current={page} />
    </section>
  )
}

function ServiceCell({ service }: { service: Service }) {
  return (
    <Pressable shape="rect" className="block h-135 w-full">
      <span className="flex h-full flex-col items-center pt-35 text-ink">
        <span className="relative size-66">
          <img src={serviceIcon(service.key)} alt="" draggable={false} className="size-66" />
          {service.dot && <span role="img" aria-label="새 소식" className="absolute -top-3 left-68 size-8 rounded-full bg-badge" />}
        </span>
        {/*
          줄 높이 36.5 = 그림 아래 끝에서 줄 가운데까지(18.25)의 두 배. 겹쳐 보니 글자가 기준보다 1 위에 그려져
          (잉크 위 끝 494 ↔ 495) 1 내렸다(글꼴 차이).
        */}
        <span className="mt-1 max-w-full truncate fs-21.5 leading-36.5">{service.name}</span>
      </span>
    </Pressable>
  )
}

/**
 * 쪽 표시. 쪽이 바뀌면 옛 알약이 줄고 새 알약이 는다(영상에서 2~3프레임 = 0.07~0.1초 동안 중간 모양이 보임).
 * 그 사이의 정확한 곡선은 잴 수 없어 0.1초 직선으로 둔다(docs/spec/more.md 7절 미확인).
 */
function PageDots({ count, current }: { count: number; current: number }) {
  return (
    <span data-testid="more-grid-dots" aria-hidden="true" className="absolute inset-x-0 top-441 flex justify-center gap-9">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={`h-11 r-5.5 transition-[width,background-color] duration-100 ease-linear ${
            i === current ? 'w-26 bg-ink' : 'w-11 bg-[#949494]'
          }`}
        />
      ))}
    </span>
  )
}
