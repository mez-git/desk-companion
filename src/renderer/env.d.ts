import type { DeskCompanionApi } from '../../preload/index'

declare global {
  interface Window {
    deskCompanion: DeskCompanionApi
  }
}

export {}
