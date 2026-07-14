export const IpcChannels = {
  PET_GET: 'pet:get',
  PET_DRANK: 'pet:drank',
  PET_SKIP: 'pet:skip',
  PET_UPDATED: 'pet:updated',
  SETTINGS_GET: 'settings:get',
  SETTINGS_SET: 'settings:set',
  SETTINGS_UPDATED: 'settings:updated',
  REMINDER_TRIGGERED: 'reminder:triggered',
  REMINDER_TRIGGER_NOW: 'reminder:trigger-now',
  REMINDER_FOCUS: 'reminder:focus',
  REMINDER_CLOSE: 'reminder:close',
  REMINDER_RESIZE: 'reminder:resize',
  AVATAR_PICK: 'avatar:pick',
  AVATAR_GET: 'avatar:get',
  RPM_OPEN_CREATOR: 'rpm:open-creator',
  RPM_EXPORTED: 'rpm:exported',
  WINDOW_CLOSE: 'window:close',
  WINDOW_MINIMIZE: 'window:minimize',
  OPEN_SETTINGS: 'window:open-settings'
} as const

export type IpcChannel = (typeof IpcChannels)[keyof typeof IpcChannels]
