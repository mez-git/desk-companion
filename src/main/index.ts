import { app, BrowserWindow } from 'electron'
import { createTray } from './tray'
import { createCompanionWindow, showCompanionWindow } from './window'
import { registerIpcHandlers } from './ipc/handlers'
import { reminderService } from './services/reminder'

const gotLock = app.requestSingleInstanceLock()

if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    showCompanionWindow()
  })

  app.whenReady().then(() => {
    registerIpcHandlers()
    const win = createCompanionWindow()
    // Force-show again in case ready-to-show was missed.
    setTimeout(() => {
      if (win && !win.isDestroyed()) {
        win.show()
        win.focus()
        win.moveTop()
      }
    }, 500)
    setTimeout(() => {
      if (win && !win.isDestroyed()) {
        win.show()
        win.focus()
        win.moveTop()
      }
    }, 1500)
    createTray()
    reminderService.start()

    app.on('activate', () => {
      showCompanionWindow()
    })
  })

  app.on('window-all-closed', () => {
    // Keep running in tray on all platforms; quit explicitly via tray menu.
    if (process.platform === 'darwin') return
  })

  app.on('before-quit', () => {
    reminderService.stop()
  })
}
