/**
 * 편집 쓰기 함수 묶음(@/data/edit). docs/EDITING.md 2.4절. 쓰는 법은 docs/api/data.md "편집 단계".
 *
 * - 모두 async 이고, 하나가 트랜잭션 하나다: 방의 파생 값(마지막 메시지 last·lastMessageAt)을 같은 트랜잭션에서 다시 계산한다.
 * - 모두 settings 의 dataset 을 'user' 로 바꾼다(예시 데이터를 불러와 고쳐도 사용자 데이터가 된다 → 앱이 스스로 지우지 않는다).
 *   예외: loadSampleData 는 'sample', clearAllData 는 'empty' 로 바꾼다.
 * - 쓰고 나면 읽기 훅(useRooms, useMessages, useContent …)이 저절로 다시 읽는다.
 */
import { clearAllData, loadSampleData } from '@/data/account'
import { exportBackup, importBackup } from '@/data/backup'
import { resetContent, setContent } from '@/data/content'
import { addMessage, deleteMessage, updateMessage } from '@/data/edit/messages'
import { addFriend, deleteFriend, updateFriend, updateMe } from '@/data/edit/people'
import { addPost, deletePost, updatePost } from '@/data/edit/posts'
import { createRoom, deleteRoom, updateRoom } from '@/data/edit/rooms'
import {
  addRecentSearch,
  deleteRecentSearch,
  moveRecentSearch,
  setRecentSearches,
  updateRecentSearch,
} from '@/data/edit/searches'
import { deleteImage, getImageSize, putImage } from '@/data/images'
import { bumpClock, getClockState, now, setClockState, setClockTo } from '@/lib/clock'

export { updateMe, addFriend, updateFriend, deleteFriend }
export { createRoom, updateRoom, deleteRoom }
export { addMessage, updateMessage, deleteMessage }
export { addPost, updatePost, deletePost }
export { addRecentSearch, updateRecentSearch, deleteRecentSearch, moveRecentSearch, setRecentSearches }
export { setContent, resetContent }
export { putImage, deleteImage, getImageSize }
export { loadSampleData, clearAllData }
export { exportBackup, importBackup, BackupError } from '@/data/backup'

/**
 * 개발 모드의 손잡이 window.__talkEdit 에 여는 것: 위 함수 전부 + 시계(검증할 때 --eval 로 시각을 맞추려고).
 * 예) await __talkEdit.addFriend({ name: '테스트', avatar: { kind: 'default', tone: 'blue' } })
 */
const talkEdit = {
  updateMe,
  addFriend,
  updateFriend,
  deleteFriend,
  createRoom,
  updateRoom,
  deleteRoom,
  addMessage,
  updateMessage,
  deleteMessage,
  addPost,
  updatePost,
  deletePost,
  addRecentSearch,
  updateRecentSearch,
  deleteRecentSearch,
  moveRecentSearch,
  setRecentSearches,
  setContent,
  resetContent,
  putImage,
  deleteImage,
  getImageSize,
  loadSampleData,
  clearAllData,
  exportBackup,
  importBackup,
  clock: { now, getClockState, setClockState, setClockTo, bumpClock },
}

declare global {
  interface Window {
    /**
     * 개발 모드(import.meta.env.DEV)에서만 있는 편집 함수 손잡이(window.__talkDb 와 같은 방식). 캡처 도구의 --eval 로 쓴다.
     * 예) node tools/shot.mjs chats out.png --eval "window.__talkEdit.updateRoom('library', { unreadCount: 7 })" --wait 300
     */
    __talkEdit?: typeof talkEdit
  }
}

/** 개발 모드에서만 window.__talkEdit 를 연다(prepareData 가 부른다). 배포판에서는 아무것도 하지 않는다 */
export function exposeEditHandle(): void {
  if (import.meta.env.DEV) window.__talkEdit = talkEdit
}
