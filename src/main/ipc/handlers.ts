import { promises as fs } from 'node:fs'
import path from 'node:path'
import { BrowserWindow, dialog, ipcMain } from 'electron'
import { IpcChannels } from '@shared/ipc'
import type { AppSettings } from '@shared/types'
import { petService } from '../services/pet'
import { reminderService } from '../services/reminder'
import { storageService } from '../services/storage'
import {
  broadcastToAllWindows,
  closeReadyPlayerMeCreator,
  getCompanionWindow,
  hideReminderWindow,
  openReadyPlayerMeCreator,
  resizeReminderWindow
} from '../window'

const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp'])

function broadcastPet(): void {
  broadcastToAllWindows(IpcChannels.PET_UPDATED, petService.get())
}

function broadcastSettings(): void {
  broadcastToAllWindows(IpcChannels.SETTINGS_UPDATED, storageService.getSettings())
}

async function readAvatarDataUrl(filePath: string): Promise<string | null> {
  const trimmed = filePath.trim()
  if (!trimmed) return null
  const ext = path.extname(trimmed).toLowerCase()
  if (!IMAGE_EXT.has(ext)) return null

  try {
    const buf = await fs.readFile(trimmed)
    const mime =
      ext === '.png'
        ? 'image/png'
        : ext === '.gif'
          ? 'image/gif'
          : ext === '.webp'
            ? 'image/webp'
            : ext === '.bmp'
              ? 'image/bmp'
              : 'image/jpeg'
    return `data:${mime};base64,${buf.toString('base64')}`
  } catch {
    return null
  }
}

export function registerIpcHandlers(): void {
  ipcMain.handle(IpcChannels.PET_GET, () => petService.get())

  ipcMain.handle(IpcChannels.PET_DRANK, () => {
    const settings = storageService.getSettings()
    const result = petService.drank(settings.companionName)
    broadcastPet()
    return result
  })

  ipcMain.handle(IpcChannels.PET_SKIP, () => {
    const settings = storageService.getSettings()
    const result = petService.skip(settings.companionName)
    broadcastPet()
    return result
  })

  ipcMain.handle(IpcChannels.SETTINGS_GET, () => storageService.getSettings())

  ipcMain.handle(IpcChannels.SETTINGS_SET, (_event, partial: Partial<AppSettings>) => {
    const next = storageService.setSettings(partial)
    reminderService.restart()
    broadcastSettings()
    return next
  })

  ipcMain.handle(IpcChannels.REMINDER_TRIGGER_NOW, () => {
    reminderService.triggerNow()
  })

  ipcMain.handle(IpcChannels.AVATAR_GET, async () => {
    const { avatarPath } = storageService.getSettings()
    return readAvatarDataUrl(avatarPath)
  })

  ipcMain.handle(IpcChannels.AVATAR_PICK, async () => {
    const parent = getCompanionWindow()
    const options: Electron.OpenDialogOptions = {
      title: 'Choose your mini-me photo',
      properties: ['openFile'],
      filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp'] }]
    }
    const result =
      parent && !parent.isDestroyed()
        ? await dialog.showOpenDialog(parent, options)
        : await dialog.showOpenDialog(options)
    if (result.canceled || result.filePaths.length === 0) {
      return storageService.getSettings()
    }
    return storageService.setSettings({ avatarPath: result.filePaths[0] })
  })

  ipcMain.handle(IpcChannels.RPM_OPEN_CREATOR, () => {
    openReadyPlayerMeCreator()
  })

  ipcMain.on(IpcChannels.RPM_EXPORTED, (_event, url: string) => {
    if (typeof url !== 'string' || !url.includes('readyplayer.me')) return
    storageService.setSettings({ rpmAvatarUrl: url })
    broadcastSettings()
    closeReadyPlayerMeCreator()
    getCompanionWindow()?.show()
    getCompanionWindow()?.focus()
  })

  ipcMain.on(IpcChannels.REMINDER_CLOSE, () => {
    hideReminderWindow()
  })

  ipcMain.on(IpcChannels.REMINDER_RESIZE, (_event, taller: boolean) => {
    resizeReminderWindow(Boolean(taller))
  })

  ipcMain.on(IpcChannels.WINDOW_CLOSE, (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    win?.hide()
  })

  ipcMain.on(IpcChannels.WINDOW_MINIMIZE, (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    win?.minimize()
  })
}
