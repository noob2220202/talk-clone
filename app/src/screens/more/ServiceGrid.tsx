import { useMemo } from 'react'
import { motion, useTransform } from 'motion/react'
import { Editable } from '@/components/edit/Editable'
import { useEditMode } from '@/components/edit/editMode'
import { Pressable } from '@/components/ui/Pressable'
import { ImageSlot } from '@/screens/more/ImageSlot'
import { openServicePageSheet } from '@/screens/more/moreSheets'
import { LOADING_HIDDEN_ICONS, type ServiceItem } from '@/screens/more/services'
import { useServicePages } from '@/screens/more/useMoreContent'
import { useSwipePager } from '@/screens/more/useSwipePager'

/*
 * 서비스 그리드 카드: 4열 × 3줄의 서비스 칸이 3쪽 있고, 옆으로 끌어 넘긴다. 아래에 쪽 표시 점 3개.
 * 잰 값(스크린샷3 #27~#29, 카드 30,386,660,480 — 옛 스크린샷과 같은 자리. docs/spec/more.md 1.3절):
 *   - 흰 바탕, 모서리 22, 테두리·그림자 없음. 쪽은 카드 폭(660) 단위로 미끄러지고 카드 밖은 잘린다
 *   - 칸: 열 간격 158, 줄 간격 135. 그림 66x66 의 왼쪽 위 = (90 + 158·열, 421 + 135·줄)
 *     → 카드 안에서 좌우 여백 14 + 158 x 4 = 660, 그림 위 35
 *   - 이름: 21.5 보통 굵기, 줄 가운데 = 그림 아래 끝 + 18.25 (505.3 + 135·줄). 가운데 정렬
 *   - 빨간 점: 8x8, 그림 왼쪽 위에서 (+68, −3). 색 #ff472b(잰 값 #ff482c). 1열만 #27 에서 1 오른쪽(159)에 재졌다(±1, 그대로 둠)
 *   - 쪽 표시: 카드 윗변 + 441, 카드 가운데. 지금 쪽은 26x11 알약 #191919, 나머지는 11x11 원 #949494, 사이 9
 * 칸을 누른 결과는 기준 자료에 없어 눌림 표시만 한다.
 *
 * 편집 모드: 쪽(카드 전체 높이의 ul)을 누르면 그 쪽의 편집 시트가 열린다. 칸마다가 아니라 쪽에 거는 까닭은
 * 한 쪽의 칸을 다 지워도 그 쪽을 눌러 다시 채울 수 있어야 해서다(검수 2026-12-11: 칸마다 걸었을 때는 다 지우면 열 곳이 없었다).
 * 칸이 없는 쪽은 평소에는 넘기는 쪽에서 빼고(데이터가 없는 구역은 그리지 않는다, ARCHITECTURE 10.1) 편집 모드에서만 그린다.
 * 모든 쪽이 비면 평소에는 카드도 그리지 않는다.
 */
type ServiceGridProps = {
  /** 영상3 k063(f2639): 그림 일부가 아직 안 그려진 모습(플래그 moreHomeLoading) */
  loading?: boolean
}

export function ServiceGrid({ loading = false }: ServiceGridProps) {
  const pages = useServicePages()
  const editing = useEditMode()
  // 그리는 쪽과 그 쪽의 원래 순번(편집 시트는 원래 순번으로 연다)
  const shown = useMemo(() => pages.flatMap((items, index) => (editing || items.length > 0 ? [{ items, index }] : [])), [pages, editing])
  const { position, page, bind } = useSwipePager(shown.length)
  // 쪽 줄을 position 쪽만큼 왼쪽으로 민다. 쪽 하나의 폭 = 쪽 줄의 폭(100%)
  const transform = useTransform(position, (p) => `translateX(${-p * 100}%)`)
  if (shown.length === 0) return null
  return (
    <section
      data-testid="more-grid"
      aria-label="서비스"
      // touch-pan-y: 세로 끌기는 브라우저가 본문 스크롤로 처리하고, 가로 끌기만 여기로 온다
      className="relative mt-23 h-480 touch-pan-y overflow-hidden r-22 bg-white select-none"
      {...bind}
    >
      {/* 쪽(ul)이 카드 높이를 다 채우게 한다(h-full + 늘이기) — 빈 쪽도 누를 자리가 있게 */}
      <motion.div className="flex h-full" style={{ transform }}>
        {shown.map(({ items, index }) => (
          <Editable key={index} onEdit={() => openServicePageSheet(index)} label={`서비스 ${index + 1}쪽`}>
            <ul aria-label={`${index + 1}쪽`} className="grid w-full shrink-0 grid-cols-4 content-start px-14">
              {items.map((service) => (
                <li key={service.key}>
                  <ServiceCell service={service} hideIcon={loading && LOADING_HIDDEN_ICONS.has(service.key)} />
                </li>
              ))}
            </ul>
          </Editable>
        ))}
      </motion.div>
      <PageDots count={shown.length} current={page} />
    </section>
  )
}

function ServiceCell({ service, hideIcon }: { service: ServiceItem; hideIcon: boolean }) {
  return (
    <Pressable shape="rect" className="block h-135 w-full">
      <span className="flex h-full flex-col items-center pt-35 text-ink">
        <span className="relative size-66">
          {!hideIcon && <ImageSlot src={service.icon} className="size-66" />}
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
 * 그 사이의 정확한 곡선은 잴 수 없어 0.1초 직선으로 둔다(docs/spec/more.md 9절 미확인).
 * 누름은 통과시킨다(아래 쪽(ul)이 받는다 — 편집 모드에서 점 자리를 눌러도 그 쪽의 시트가 열리게).
 */
function PageDots({ count, current }: { count: number; current: number }) {
  return (
    <span data-testid="more-grid-dots" aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-441 flex justify-center gap-9">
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
