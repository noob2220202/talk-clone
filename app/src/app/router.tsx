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
 *   /now                지금 탭            /shop  쇼핑 탭(?tab=home 홈)       /more  더보기 탭
 *   (지금 · 쇼핑 · 더보기는 12-09 에 뺐다가 2026-12-10 되살렸다 — docs/HANDOFF.md 3절)
 *   /add-friend/qr      QR 스캔            /add-friend/contact  연락처로 추가
 *   /search             통합 검색
 *   /chat/:roomId       채팅방
 *   /add-friend/id      카카오톡 ID로 추가
 *   /profile/:personId  프로필(personId = 'me' 또는 친구 id)   /profile/me/edit  프로필 편집
 *   /profile/:personId/posts  게시물 모아 보기                  /profile/:personId/photo  프로필 사진 크게
 *   /pay/send/:friendId 송금 금액 입력(모양만)
 *   /chat/:roomId/menu  채팅방 서랍
 *   /settings           설정
 *   /open/:openId       오픈채팅방(지금 탭에서)
 *   /settings/friends   설정 → 친구       └ /settings/friends/hidden · /settings/friends/blocked  숨긴 · 차단 친구 관리
 *   /settings/chat      설정 → 채팅       /settings/privacy  설정 → 개인/보안(위 다섯은 영상 4, 2026-12-15)
 *   (위 8개는 2026-12-10 영상 3 작업에서 주소를 깔고 2026-12-11 에 화면을 채웠다. 화면이 바뀔 때의 움직임은 routeTransitions.ts)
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
          {
            path: 'now',
            lazy: screen(() => import('@/screens/now/NowTab'), 'NowTab'),
            ErrorBoundary: RouteError,
          },
          {
            path: 'shop',
            lazy: screen(() => import('@/screens/shop/ShopTab'), 'ShopTab'),
            ErrorBoundary: RouteError,
          },
          {
            path: 'more',
            lazy: screen(() => import('@/screens/more/MoreTab'), 'MoreTab'),
            ErrorBoundary: RouteError,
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
      {
        path: 'chat/:roomId/menu',
        lazy: screen(() => import('@/screens/room-menu/RoomMenuPage'), 'RoomMenuPage'),
        ErrorBoundary: RouteError,
      },
      {
        path: 'add-friend/id',
        lazy: screen(() => import('@/screens/friend-add/AddByIdPage'), 'AddByIdPage'),
        ErrorBoundary: RouteError,
      },
      {
        path: 'profile/me/edit',
        lazy: screen(() => import('@/screens/profile/ProfileEditPage'), 'ProfileEditPage'),
        ErrorBoundary: RouteError,
      },
      {
        path: 'profile/:personId',
        lazy: screen(() => import('@/screens/profile/ProfilePage'), 'ProfilePage'),
        ErrorBoundary: RouteError,
      },
      {
        path: 'profile/:personId/posts',
        lazy: screen(() => import('@/screens/profile/ProfilePostsPage'), 'ProfilePostsPage'),
        ErrorBoundary: RouteError,
      },
      {
        path: 'profile/:personId/photo',
        lazy: screen(() => import('@/screens/profile/ProfilePhotoPage'), 'ProfilePhotoPage'),
        ErrorBoundary: RouteError,
      },
      {
        path: 'pay/send/:friendId',
        lazy: screen(() => import('@/screens/pay/SendMoneyPage'), 'SendMoneyPage'),
        ErrorBoundary: RouteError,
      },
      {
        path: 'settings',
        lazy: screen(() => import('@/screens/settings/SettingsPage'), 'SettingsPage'),
        ErrorBoundary: RouteError,
      },
      // 설정의 하위 화면(영상 4 — 2026-12-15): 친구 · 숨긴/차단 친구 관리 · 채팅 · 개인/보안
      {
        path: 'settings/friends',
        lazy: screen(() => import('@/screens/settings/sub/SettingsSubPages'), 'FriendsSettingsPage'),
        ErrorBoundary: RouteError,
      },
      {
        path: 'settings/friends/hidden',
        lazy: screen(() => import('@/screens/settings/sub/ManagedFriendsPage'), 'HiddenFriendsPage'),
        ErrorBoundary: RouteError,
      },
      {
        path: 'settings/friends/blocked',
        lazy: screen(() => import('@/screens/settings/sub/ManagedFriendsPage'), 'BlockedFriendsPage'),
        ErrorBoundary: RouteError,
      },
      {
        path: 'settings/chat',
        lazy: screen(() => import('@/screens/settings/sub/SettingsSubPages'), 'ChatSettingsPage'),
        ErrorBoundary: RouteError,
      },
      {
        path: 'settings/privacy',
        lazy: screen(() => import('@/screens/settings/sub/SettingsSubPages'), 'PrivacySettingsPage'),
        ErrorBoundary: RouteError,
      },
      {
        path: 'settings/privacy/lock',
        lazy: screen(() => import('@/screens/settings/sub/LockSetupPage'), 'LockSetupPage'),
        ErrorBoundary: RouteError,
      },
      {
        path: 'open/:openId',
        lazy: screen(() => import('@/screens/room-open/OpenRoomPage'), 'OpenRoomPage'),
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
