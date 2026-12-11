/*
 * 소식 본문의 "화면 내용"(광고). 사람이 만든 내용(게시물)은 데이터에서 읽고, 광고는 여기 자료로 모은다(ARCHITECTURE 10.1).
 * 여기 값은 **기본값**이다. 편집 모드에서 바꾼 값은 저장소 content 표에 아래 키로 들어가고, 화면은 useContent(키, 기본값)로 읽는다
 * (바꾼 값이 없으면 이 값 그대로 → 평소 화면이 기준과 같다. docs/EDITING.md 1절 "화면 내용", docs/api/feed.md "편집 모드").
 * 글자는 기준(video1 t006, 21.87·22.42초, t022)에 보이는 그대로다(광고·기업 이름이라 개인정보가 아니다).
 * 그림은 스크린샷에서 자른 것만 쓴다(흐린 그림 금지 — COMMON 1.3, 사용자 지시 "에셋 흐리면 절대 안 돼"):
 *   배너는 친구 보기와 같은 friends.jpg 그림(video1@20.4 의 소식 보기에도 같은 배너가 있다),
 *   광고 게시물의 로고·그림은 영상(21.87·22.42초)에만 있어 빈 글자 = 같은 크기의 회색 빈 자리다(편집 모드의 광고 게시물 시트로 넣는다).
 */

/** 화면 내용 키: 맨 위 광고 배너(값 = FeedBannerContent) */
export const FEED_BANNER_KEY = 'feed.banner'
/** 화면 내용 키: 게시물 사이 광고 게시물(값 = FeedAd[]). 빈 배열이면 광고 게시물이 없다 */
export const FEED_ADS_KEY = 'feed.ads'

/** 맨 위 광고 배너(그림 한 장에 글자·"AD" 까지 들어 있다) */
export type FeedBannerContent = {
  /** 자산 경로 또는 편집에서 고른 사진('img:<id>'). 빈 글자면 그림 없이 회색 자리만 */
  src: string
  /** 화면 읽기용 이름 */
  label: string
}

/**
 * friends.jpg 30,262,660,187(friends 자산 — 친구 보기 옛 배너 "돈워리 B마트"). video1@20.4 의 소식 보기 배너 자리에 같은 그림이 있다.
 * t005·t006 의 소식 배너(배민B마트, 다른 그림)는 영상에만 있어 쓰지 않는다 — 전에 쓰던 그 자른 그림은 흐려서 뺐다(_removed/2026-12-11/).
 */
export const FEED_BANNER: FeedBannerContent = {
  src: '/assets/friends/ad-banner-bmart.png',
  label: '광고 배너',
}

/*
 * 옛 기본 그림 경로. 2026-12-11 에 영상에서 자른 흐린 그림 셋을 빼면서(_removed/2026-12-11/app/public/assets/feed/) 기본값이 바뀌었다.
 * 그 전에 편집 시트로 저장한 값(시트는 모든 칸을 저장한다)이나 그때 만든 백업에는 옛 경로가 남아 있을 수 있고, 파일이 없으니
 * 그대로 그리면 깨진 그림(흰 칸에 회색 테)이 된다. 그래서 읽을 때(sanitizeBanner · sanitizeAds) 지금 기본값으로 바꾼다:
 * 배너 → 지금 기본 배너 그림(FEED_BANNER.src), 광고주 로고 · 광고 그림 → 빈 글자(같은 크기의 회색 빈 자리 — 지금 기본값).
 */
const RETIRED_BANNER_SRC = '/assets/feed/ad-banner-bmart-feed.png'
const RETIRED_AD_SRCS: ReadonlySet<string> = new Set(['/assets/feed/ad-post-logo.png', '/assets/feed/ad-post-image.png'])

/**
 * 저장소에서 읽은 배너 값을 그릴 수 있는 꼴로 맞춘다(저장소는 "객체인지"까지만 본다 — sanitizeAds 와 같은 까닭).
 * 글자가 아닌 그림 칸은 빈 글자(회색 자리), 빈 이름은 기본 이름, 옛 기본 그림 경로는 지금 기본 그림으로.
 */
export function sanitizeBanner(value: unknown): FeedBannerContent {
  const banner = (typeof value === 'object' && value !== null ? value : {}) as Partial<Record<keyof FeedBannerContent, unknown>>
  const src = typeof banner.src === 'string' ? banner.src : ''
  const label = typeof banner.label === 'string' && banner.label ? banner.label : FEED_BANNER.label
  return { src: src === RETIRED_BANNER_SRC ? FEED_BANNER.src : src, label }
}

/** 피드 사이에 끼는 광고 게시물(1.B·1.C) */
export type FeedAd = {
  /** 목록에서 광고를 가리키는 이름(React key, 편집 단계의 저장소 id) */
  id: string
  /** 게시물 몇 개 뒤에 끼우는지. 앞의 게시물이 그만큼 없으면 끼우지 않는다(feedItems.ts) */
  position: number
  /** 광고주 이름과 로고(69x69). 로고는 자산 경로 또는 'img:<id>', 빈 글자면 같은 크기의 회색 빈 자리 */
  advertiser: string
  logoSrc: string
  /** 광고 그림(660x660). 비율이 달라도 자리를 꽉 채워 자른다. 빈 글자면 회색 자리만 */
  imageSrc: string
  /** 그림 아래 회색 버튼의 글자 */
  buttonLabel: string
  /** 카드 아래 첫 줄(굵기 500). 비어 있으면 그 줄을 그리지 않는다 */
  title: string
  /** 카드 아래 둘째 줄(굵기 400). 비어 있으면 그 줄을 그리지 않는다 */
  description: string
  /** 하트 수. 0 이면 숫자를 쓰지 않는다(2.2: 광고에서만 본 모습) */
  likeCount: number
}

/**
 * 기준의 광고 게시물: 게시물 2개 뒤(2.3절 순서 3).
 * 로고·그림은 영상(video1@21.87·22.42, t022)에만 있고 스크린샷이 없어 빈 자리다(docs/STATUS.md "스크린샷이 있어야 채울 것").
 */
export const FEED_ADS: FeedAd[] = [
  {
    id: 'ad-1',
    position: 2,
    advertiser: '별콩패밀리',
    logoSrc: '',
    imageSrc: '',
    buttonLabel: '신청하기',
    title: '협찬 청소년모델 모집',
    description: '평범한 청소년모델 찾아요',
    likeCount: 0,
  },
]

/**
 * 저장소에서 읽은 광고 게시물 값을 그릴 수 있는 꼴로 맞춘다. 저장소는 "배열인지"까지만 본다(docs/api/data.md E3) —
 * 다른 판의 백업 등으로 항목 칸이 빠져 있어도 화면이 죽지 않게 빈 글자·0 으로 채우고, 객체가 아닌 항목은 뺀다.
 * 편집 시트가 저장하는 값은 늘 모든 칸이 차 있으므로 보통은 그대로 지나간다.
 * id 는 React key(FeedPanel)라 겹치지 않게 한다: 빠졌거나 앞 항목과 같으면 자리 번호로 새로 짓는다
 * (전에는 [{id 없음}, {id: 'ad-1'}] 이면 둘 다 'ad-1' 이 되어 key 가 겹쳤다 — verify-feed 가 고침).
 * 로고 · 그림 칸의 옛 기본 그림 경로(RETIRED_AD_SRCS)는 빈 글자 = 지금 기본값으로 바꾼다(위 까닭).
 */
export function sanitizeAds(value: readonly unknown[]): FeedAd[] {
  const used = new Set<string>()
  const uniqueId = (raw: unknown, i: number) => {
    let id = typeof raw === 'string' && raw && !used.has(raw) ? raw : `ad-${i + 1}`
    for (let n = 2; used.has(id); n++) id = `ad-${i + 1}-${n}`
    used.add(id)
    return id
  }
  return value.flatMap((item, i) => {
    if (typeof item !== 'object' || item === null) return []
    const ad = item as Partial<Record<keyof FeedAd, unknown>>
    const text = (v: unknown) => (typeof v === 'string' ? v : '')
    const picture = (v: unknown) => (RETIRED_AD_SRCS.has(text(v)) ? '' : text(v))
    const count = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.round(v)) : 0)
    return [
      {
        id: uniqueId(ad.id, i),
        position: count(ad.position),
        advertiser: text(ad.advertiser),
        logoSrc: picture(ad.logoSrc),
        imageSrc: picture(ad.imageSrc),
        buttonLabel: text(ad.buttonLabel),
        title: text(ad.title),
        description: text(ad.description),
        likeCount: count(ad.likeCount),
      },
    ]
  })
}
