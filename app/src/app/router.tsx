import type { ComponentType } from 'react'
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router'
import { AppFrame } from '@/app/AppFrame'
import { RouteError } from '@/app/RouteError'
import { TabLayout } from '@/app/TabLayout'

/**
 * 화면 파일을 필요할 때 불러온다(코드 분할).
 * 화면마다 따로 불러오기 때문에, 한 화면에 오류가 있어도 다른 화면은 정상 동작한다.
 */
function screen<K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) {
  return async () => ({ Component: (await load())[name] })
}

/*
 * 주소 설계
 *   /friends            친구 탭            └ /friends/add   친구 추가 시트(친구 탭 위에 뜬다)
 *   /chats              채팅 탭            └ /chats/new     새로운 채팅 시트(채팅 탭 위에 뜬다)
 *   (지금 · 쇼핑 · 더보기 탭은 만들지 않는다 — 사용자 결정 2026-12-09. 하단 탭의 그 아이콘은 눌러도 아무 일이 없다)
 *   /add-friend/qr      QR 스캔            /add-friend/contact  연락처로 추가
 *   /search             통합 검색
 *   /chat/:roomId       채팅방
 * 시트를 주소로 둔 이유: 안드로이드 뒤로 가기 버튼으로 시트가 닫히게 하기 위해서다.
 */
const routes: RouteObject[] = [
  {
    element: <AppFrame />,
    ErrorBoundary: RouteError,
    // 첫 화면의 파일을 불러오는 짧은 동안 보여 줄 것: 내용 없는 화면 틀(흰색. 시작 화면 주소로 열 때는 index.html 의 boot-dark 로 #111111).
    hydrateFallbackElement: <div className="app-frame" />,
    children: [
      {
        index: true,
        lazy: screen(() => import('@/screens/splash/SplashPage'), 'SplashPage'),
      },
      {
        element: <TabLayout />,
        children: [
          {
            path: 'friends',
            lazy: screen(() => import('@/screens/friends/FriendsTab'), 'FriendsTab'),
            ErrorBoundary: RouteError,
            children: [
              {
                path: 'add',
                lazy: screen(() => import('@/screens/friend-add/AddFriendSheet'), 'AddFriendSheet'),
                ErrorBoundary: RouteError,
              },
            ],
          },
          {
            path: 'chats',
            lazy: screen(() => import('@/screens/chats/ChatsTab'), 'ChatsTab'),
            ErrorBoundary: RouteError,
            children: [
              {
                path: 'new',
                lazy: screen(() => import('@/screens/chats/NewChatSheet'), 'NewChatSheet'),
                ErrorBoundary: RouteError,
              },
            ],
          },
        ],
      },
      {
        path: 'add-friend/qr',
        lazy: screen(() => import('@/screens/friend-add/QrScanPage'), 'QrScanPage'),
        ErrorBoundary: RouteError,
      },
      {
        path: 'add-friend/contact',
        lazy: screen(() => import('@/screens/friend-add/AddByContactPage'), 'AddByContactPage'),
        ErrorBoundary: RouteError,
      },
      {
        path: 'search',
        lazy: screen(() => import('@/screens/search/SearchPage'), 'SearchPage'),
        ErrorBoundary: RouteError,
      },
      {
        path: 'chat/:roomId',
        lazy: screen(() => import('@/screens/room/RoomPage'), 'RoomPage'),
        ErrorBoundary: RouteError,
      },
      // 개발용 화면(측정·검수 전용)은 개발 서버에서만 둔다. 배포 빌드에서는 import.meta.env.DEV 가 false 로 바뀌어
      // 이 가지와 그 안의 import() 가 통째로 빠진다 → 화면 파일·갤러리 장면이 배포 묶음에 들어가지 않는다(빌드 결과물을 grep 으로 확인함).
      // 배포에서 /dev/… 로 오면 아래 '*' 로 친구 탭에 간다.
      ...(import.meta.env.DEV
        ? [
            {
              path: 'dev/type',
              lazy: screen(() => import('@/dev/TypeLab'), 'TypeLab'),
              ErrorBoundary: RouteError,
            },
            {
              path: 'dev/gallery',
              lazy: screen(() => import('@/dev/Gallery'), 'Gallery'),
              ErrorBoundary: RouteError,
            },
          ]
        : []),
      { path: '*', element: <Navigate to="/friends" replace /> },
    ],
  },
]

export const router = createBrowserRouter(routes)
