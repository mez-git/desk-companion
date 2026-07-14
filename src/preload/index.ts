import { contextBridge, ipcRenderer } from 'electron'
import { IpcChannels } from '@shared/ipc'
import type { AppSettings, DrinkResult, PetState, SkipResult } from '@shared/types'

const api = {
  getPet: (): Promise<PetState> => ipcRenderer.invoke(IpcChannels.PET_GET),
  drank: (): Promise<DrinkResult> => ipcRenderer.invoke(IpcChannels.PET_DRANK),
  skip: (): Promise<SkipResult> => ipcRenderer.invoke(IpcChannels.PET_SKIP),
  getSettings: (): Promise<AppSettings> => ipcRenderer.invoke(IpcChannels.SETTINGS_GET),
  setSettings: (partial: Partial<AppSettings>): Promise<AppSettings> =>
    ipcRenderer.invoke(IpcChannels.SETTINGS_SET, partial),
  pickAvatar: (): Promise<AppSettings> => ipcRenderer.invoke(IpcChannels.AVATAR_PICK),
  getAvatarDataUrl: (): Promise<string | null> => ipcRenderer.invoke(IpcChannels.AVATAR_GET),
  openRpmCreator: (): Promise<void> => ipcRenderer.invoke(IpcChannels.RPM_OPEN_CREATOR),
  notifyRpmExported: (url: string): void => ipcRenderer.send(IpcChannels.RPM_EXPORTED, url),
  triggerReminderNow: (): Promise<void> => ipcRenderer.invoke(IpcChannels.REMINDER_TRIGGER_NOW),
  closeReminderWindow: (): void => ipcRenderer.send(IpcChannels.REMINDER_CLOSE),
  resizeReminder: (taller: boolean): void => ipcRenderer.send(IpcChannels.REMINDER_RESIZE, taller),
  onPetUpdated: (cb: (pet: PetState) => void): (() => void) => {
    const listener = (_: Electron.IpcRendererEvent, pet: PetState): void => cb(pet)
    ipcRenderer.on(IpcChannels.PET_UPDATED, listener)
    return () => ipcRenderer.removeListener(IpcChannels.PET_UPDATED, listener)
  },
  onSettingsUpdated: (cb: (settings: AppSettings) => void): (() => void) => {
    const listener = (_: Electron.IpcRendererEvent, settings: AppSettings): void => cb(settings)
    ipcRenderer.on(IpcChannels.SETTINGS_UPDATED, listener)
    return () => ipcRenderer.removeListener(IpcChannels.SETTINGS_UPDATED, listener)
  },
  onReminder: (cb: (payload: { companionName: string; at: string }) => void): (() => void) => {
    const listener = (
      _: Electron.IpcRendererEvent,
      payload: { companionName: string; at: string }
    ): void => cb(payload)
    ipcRenderer.on(IpcChannels.REMINDER_TRIGGERED, listener)
    return () => ipcRenderer.removeListener(IpcChannels.REMINDER_TRIGGERED, listener)
  },
  onReminderFocus: (cb: () => void): (() => void) => {
    const listener = (): void => cb()
    ipcRenderer.on(IpcChannels.REMINDER_FOCUS, listener)
    return () => ipcRenderer.removeListener(IpcChannels.REMINDER_FOCUS, listener)
  },
  onOpenSettings: (cb: () => void): (() => void) => {
    const listener = (): void => cb()
    ipcRenderer.on(IpcChannels.OPEN_SETTINGS, listener)
    return () => ipcRenderer.removeListener(IpcChannels.OPEN_SETTINGS, listener)
  },
  closeWindow: (): void => ipcRenderer.send(IpcChannels.WINDOW_CLOSE),
  minimizeWindow: (): void => ipcRenderer.send(IpcChannels.WINDOW_MINIMIZE)
}

contextBridge.exposeInMainWorld('deskCompanion', api)

export type DeskCompanionApi = typeof api
