import { openEditSheet } from '@/components/edit/editSheets'
import type { Field } from '@/components/edit/editTypes'
import { resetContentAction } from '@/components/edit/resetContentAction'
import { readContent } from '@/data/content'
import { setContent } from '@/data/edit'
import { newId } from '@/data/newId'
import { CHANNEL_AD, GAME, MORE_AD, MORE_CONTENT_KEY, WEATHER } from '@/screens/more/content'
import { NOW_CARDS } from '@/screens/more/nowCards'
import {
  LIST_MAX,
  sanitizeAd,
  sanitizeChannelAd,
  sanitizeGame,
  sanitizeNowCards,
  sanitizeServicePages,
  sanitizeWeather,
  storeAd,
  storeChannelAd,
  storeGame,
  storeNowCards,
  storeServicePages,
  storeWeather,
} from '@/screens/more/sanitize'
import { SERVICE_PAGES } from '@/screens/more/services'

/*
 * 더보기 탭의 화면 내용 편집 시트(docs/EDITING.md 1절 "화면 내용", docs/api/more.md).
 *   openServicePageSheet(쪽)  서비스 칸 한 쪽(이름·그림·빨간 점, 최대 12칸)
 *   openAdSheet()             광고 카드(동영상/상품 추천, 동영상의 세 모습, 글·그림)
 *   openNowCardsSheet()       카카오 나우 카드들(제목 두 줄·설명·굵게·글자 자리·색·그림)
 *   openWeatherSheet()        날씨(지역·기온·그림)
 *   openChannelAdSheet()      채널 광고(글·가게 사진)
 *   openGameSheet()           게임 칩(배너·점 수·제목·장르·게임 카드)
 * pay 잔액과 지갑 카드 묶음은 돈·증명서라 시트를 두지 않는다(편집 모드로도 못 바꿈).
 * 기본값은 content.ts·services.ts·nowCards.ts 이고 바꾼 값만 저장한다. "기본값으로"는 그 값을 지운다.
 *
 * 저장은 늘 "다듬고(sanitize…) → 저장 꼴로(store…)" 적는다: 지운 그림은 '' 로 남아 백업(JSON)을 거쳐도 지운 채로 돌아온다(sanitize.ts).
 * 새 항목(newItem)의 그림은 '' = 그림 없음. 목록이 정한 수(LIST_MAX)를 넘으면 저장하지 않고 알린다 — 전에는 저장할 때 말없이 잘렸다.
 */

/** 목록이 정한 수를 넘으면 시트가 알림으로 보일 오류를 던진다(시트는 열린 채 — docs/api/edit.md 5절) */
function assertMax(count: number, max: number, what: string): void {
  if (count > max) throw new Error(`${what}: ${max}개까지 넣을 수 있습니다(지금 ${count}개). 넘는 것을 지운 뒤 저장해 주세요.`)
}

const maxHelp = (max: number, unit: string) => `${max}${unit}까지. 넘으면 저장할 때 알려 줍니다.`

/**
 * 시트 하나: value(시트가 고치는 꼴) → 저장할 때 check(넘침 등) → toStored(저장소에 적을 꼴, 기본값과 같은 꼴)
 */
function sheet<T>(title: string, key: string, value: T, fields: Field[], testId: string, toStored: (next: T) => unknown, check?: (next: T) => void): void {
  openEditSheet<T>({
    title,
    value,
    fields,
    onSave: (next) => {
      check?.(next)
      return setContent(key, toStored(next))
    },
    actions: [resetContentAction(key)],
    testId,
  })
}

export function openServicePageSheet(page: number): void {
  const pages = sanitizeServicePages(readContent<unknown>(MORE_CONTENT_KEY.services, SERVICE_PAGES))
  openEditSheet<{ items: (typeof pages)[number] }>({
    title: `서비스 ${page + 1}쪽`,
    value: { items: pages[page] ?? [] },
    fields: [
      {
        kind: 'list',
        key: 'items',
        label: '칸(4열 × 3줄)',
        help: maxHelp(LIST_MAX.services, '칸'),
        item: [
          { kind: 'text', key: 'name', label: '이름' },
          { kind: 'image', key: 'icon', label: '그림', shape: 'rect', help: '66 × 66 자리에 꽉 채워 보입니다.' },
          { kind: 'toggle', key: 'dot', label: '빨간 점' },
        ],
        newItem: () => ({ key: newId('service'), name: '새 서비스', icon: '', dot: false }),
      },
    ],
    onSave: (next) => {
      assertMax(next.items.length, LIST_MAX.services, `서비스 ${page + 1}쪽 칸`)
      const all = pages.map((items, i) => (i === page ? next.items : items))
      return setContent(MORE_CONTENT_KEY.services, storeServicePages(sanitizeServicePages(all)))
    },
    actions: [resetContentAction(MORE_CONTENT_KEY.services, '모든 쪽 기본값으로')],
    testId: 'more-services-sheet',
  })
}

const AD_FIELDS: Field[] = [
  {
    kind: 'select',
    key: 'kind',
    label: '광고 모양',
    options: [
      { value: 'video', label: '동영상' },
      { value: 'products', label: '상품 추천' },
    ],
  },
  {
    kind: 'select',
    key: 'state',
    label: '동영상 모습',
    options: [
      { value: 'poster', label: '재생 전' },
      { value: 'playing', label: '재생 중' },
      { value: 'paused', label: '멈춤' },
    ],
  },
  { kind: 'image', key: 'poster', label: '재생 전·멈춤 그림', shape: 'rect', help: '660 × 367 자리에 꽉 채워 보입니다.' },
  { kind: 'image', key: 'playingImage', label: '재생 중 그림', shape: 'rect', help: '660 × 367. 기본 그림에는 음소거 단추가 들어 있습니다.' },
  { kind: 'number', key: 'progress', label: '재생 중 진행 막대 길이(카드 폭 660 중)', min: 0, max: 660 },
  { kind: 'text', key: 'title', label: '동영상 아래 글' },
  { kind: 'text', key: 'button', label: '단추 글' },
  { kind: 'text', key: 'headline', label: '상품 추천 제목' },
  {
    kind: 'list',
    key: 'products',
    label: '상품',
    help: maxHelp(LIST_MAX.products, '개'),
    item: [
      { kind: 'text', key: 'caption', label: '설명(두 줄까지)', multiline: true },
      { kind: 'image', key: 'image', label: '그림', shape: 'rounded', help: '185 × 185 자리에 꽉 채워 보입니다.' },
    ],
    newItem: () => ({ caption: '', image: '' }),
  },
  { kind: 'text', key: 'advertiser', label: '광고주 이름' },
  { kind: 'image', key: 'advertiserLogo', label: '광고주 로고', shape: 'circle' },
]

export function openAdSheet(): void {
  const value = sanitizeAd(readContent<unknown>(MORE_CONTENT_KEY.ad, MORE_AD))
  sheet('광고 카드', MORE_CONTENT_KEY.ad, value, AD_FIELDS, 'more-ad-sheet', (next) => storeAd(sanitizeAd(next)), (next) =>
    assertMax(next.products.length, LIST_MAX.products, '상품'),
  )
}

const NOW_CARD_FIELDS: Field[] = [
  {
    kind: 'list',
    key: 'cards',
    label: '카드(2열)',
    help: maxHelp(LIST_MAX.nowCards, '장'),
    item: [
      { kind: 'text', key: 'title.0', label: '제목 첫 줄' },
      { kind: 'text', key: 'title.1', label: '제목 둘째 줄' },
      { kind: 'text', key: 'description', label: '설명' },
      { kind: 'toggle', key: 'boldDescription', label: '설명 굵게' },
      {
        kind: 'select',
        key: 'layout',
        label: '글자 자리',
        options: [
          { value: 'normal', label: '보통' },
          { value: 'notice', label: '공지(첫 카드 모양)' },
        ],
      },
      { kind: 'color', key: 'background', label: '바탕색' },
      { kind: 'color', key: 'border', label: '테두리 색' },
      { kind: 'image', key: 'image', label: '아래 그림', shape: 'rect', help: '320 × 189 자리에 꽉 채워 보입니다.' },
    ],
    newItem: () => ({
      key: newId('now'),
      title: ['', ''],
      description: '',
      boldDescription: false,
      layout: 'normal',
      background: '#ffffff',
      border: '#e0e0e0',
      image: '',
    }),
  },
]

export function openNowCardsSheet(): void {
  const cards = sanitizeNowCards(readContent<unknown>(MORE_CONTENT_KEY.nowCards, NOW_CARDS))
  sheet(
    '카카오 나우 카드',
    MORE_CONTENT_KEY.nowCards,
    { cards },
    NOW_CARD_FIELDS,
    'more-now-sheet',
    (next) => storeNowCards(sanitizeNowCards(next.cards)),
    (next) => assertMax(next.cards.length, LIST_MAX.nowCards, '카드'),
  )
}

const WEATHER_FIELDS: Field[] = [
  { kind: 'text', key: 'region', label: '지역' },
  { kind: 'number', key: 'now.temp', label: '지금 기온', min: -99, max: 99 },
  { kind: 'image', key: 'now.icon', label: '지금 날씨 그림', shape: 'rect', help: '74 × 60 자리' },
  { kind: 'text', key: 'forecasts.0.label', label: '첫째 예보 이름' },
  { kind: 'number', key: 'forecasts.0.temp', label: '첫째 예보 기온', min: -99, max: 99 },
  { kind: 'image', key: 'forecasts.0.icon', label: '첫째 예보 그림', shape: 'rect', help: '41 × 42 자리' },
  { kind: 'text', key: 'forecasts.1.label', label: '둘째 예보 이름' },
  { kind: 'number', key: 'forecasts.1.temp', label: '둘째 예보 기온', min: -99, max: 99 },
  { kind: 'image', key: 'forecasts.1.icon', label: '둘째 예보 그림', shape: 'rect', help: '41 × 42 자리' },
]

export function openWeatherSheet(): void {
  const value = sanitizeWeather(readContent<unknown>(MORE_CONTENT_KEY.weather, WEATHER))
  sheet('날씨', MORE_CONTENT_KEY.weather, value, WEATHER_FIELDS, 'more-weather-sheet', (next) => storeWeather(sanitizeWeather(next)))
}

const CHANNEL_AD_FIELDS: Field[] = [
  { kind: 'text', key: 'area', label: '동 이름(파란 글자)' },
  { kind: 'text', key: 'category', label: '업종' },
  { kind: 'text', key: 'title', label: '제목' },
  { kind: 'text', key: 'shopName', label: '가게 이름' },
  { kind: 'image', key: 'shopImage', label: '가게 사진', shape: 'rounded', help: '38 × 38 자리' },
]

export function openChannelAdSheet(): void {
  const value = sanitizeChannelAd(readContent<unknown>(MORE_CONTENT_KEY.channelAd, CHANNEL_AD))
  sheet('채널 광고', MORE_CONTENT_KEY.channelAd, value, CHANNEL_AD_FIELDS, 'more-channel-sheet', (next) => storeChannelAd(sanitizeChannelAd(next)))
}

const GAME_FIELDS: Field[] = [
  {
    kind: 'list',
    key: 'banners',
    label: '배너(첫째는 다 보이고 둘째는 오른쪽 끝에 걸침)',
    help: maxHelp(LIST_MAX.banners, '장'),
    item: [
      { kind: 'text', key: 'title', label: '게임 이름' },
      { kind: 'text', key: 'description', label: '소개(두 줄까지)', multiline: true },
      { kind: 'toggle', key: 'best', label: 'BEST 표' },
      { kind: 'image', key: 'image', label: '배너 그림', shape: 'rounded', help: '525 × 701 자리에 꽉 채워 보입니다.' },
      { kind: 'image', key: 'icon', label: '게임 아이콘', shape: 'rounded', help: '46 × 46 자리' },
    ],
    newItem: () => ({ title: '', description: '', best: false, image: '', icon: '' }),
  },
  { kind: 'number', key: 'dotCount', label: '쪽 표시 점 수', min: 1, max: 10 },
  { kind: 'text', key: 'sectionTitle', label: '인기 게임 제목' },
  {
    kind: 'list',
    key: 'genres',
    label: '장르(첫째가 선택된 모양)',
    help: maxHelp(LIST_MAX.genres, '개'),
    item: [{ kind: 'text', key: '', label: '장르' }],
    newItem: () => '',
  },
  { kind: 'text', key: 'card.players', label: '게임 카드 표의 글(비우면 표를 그리지 않음)' },
  { kind: 'image', key: 'card.image', label: '게임 카드 그림', shape: 'rounded', help: '660 폭, 화면 아래로 이어집니다.' },
]

export function openGameSheet(): void {
  const value = sanitizeGame(readContent<unknown>(MORE_CONTENT_KEY.game, GAME))
  sheet('게임', MORE_CONTENT_KEY.game, value, GAME_FIELDS, 'more-game-sheet', (next) => storeGame(sanitizeGame(next)), (next) => {
    assertMax(next.banners.length, LIST_MAX.banners, '배너')
    assertMax(next.genres.length, LIST_MAX.genres, '장르')
  })
}
