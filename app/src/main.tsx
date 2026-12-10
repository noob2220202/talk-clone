import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import './index.css'
import { applyDeviceInsets } from '@/app/insets'
import { setupNative } from '@/app/native'
import { router } from '@/app/router'
import { prepareData } from '@/data/bootstrap'

applyDeviceInsets()
setupNative()

// 더미 데이터가 준비된 뒤에 첫 화면을 그린다. (빈 목록이 잠깐 보였다가 채워지는 깜빡임을 없애기 위해서다.)
await prepareData()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
