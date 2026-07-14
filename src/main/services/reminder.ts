import { Notification } from 'electron'
import { APP_NAME, reminderIntervalMs } from '@shared/constants'
import { showReminderWindow } from '../window'
import { storageService } from './storage'

let timer: NodeJS.Timeout | null = null

function fireReminder(): void {
  const settings = storageService.getSettings()
  const name = settings.companionName

  const win = showReminderWindow()

  if (settings.notificationsEnabled && Notification.isSupported()) {
    const notification = new Notification({
      title: `${name} — Gryffindor calling!`,
      body: 'Hydration charm overdue. Drink water for house points.',
      silent: false
    })
    notification.on('click', () => {
      if (!win.isDestroyed()) {
        win.show()
        win.focus()
      }
    })
    notification.show()
  }
}

export const reminderService = {
  start(): void {
    this.stop()
    const ms = reminderIntervalMs(storageService.getSettings())

    timer = setInterval(() => {
      fireReminder()
    }, ms)
  },

  stop(): void {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  },

  restart(): void {
    this.start()
  },

  triggerNow(): void {
    fireReminder()
  }
}

export { APP_NAME }
