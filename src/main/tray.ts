import { Menu, Tray, nativeImage, app, BrowserWindow } from 'electron'
import { APP_NAME } from '@shared/constants'
import { IpcChannels } from '@shared/ipc'
import { reminderService } from './services/reminder'
import { showCompanionWindow, getCompanionWindow } from './window'

let tray: Tray | null = null

function makeTrayIcon(): Electron.NativeImage {
  // Bright 16x16 icon so it’s easy to spot in the Windows tray
  const size = 16
  const canvas = Buffer.alloc(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - 7.5
      const dy = y - 7.5
      const inside = dx * dx + dy * dy <= 42
      const i = (y * size + x) * 4
      if (inside) {
        canvas[i] = 116 // gold-ish Gryffindor
        canvas[i + 1] = 40
        canvas[i + 2] = 50
        canvas[i + 3] = 255
      }
    }
  }
  return nativeImage.createFromBuffer(canvas, { width: size, height: size })
}

function openMainPanel(): void {
  const win = showCompanionWindow()
  win.show()
  win.focus()
  win.moveTop()
}

export function createTray(): Tray {
  if (tray) return tray

  tray = new Tray(makeTrayIcon())
  tray.setToolTip(APP_NAME)

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show companion',
      click: () => openMainPanel()
    },
    {
      label: 'Remind me now',
      click: () => reminderService.triggerNow()
    },
    {
      label: 'Settings',
      click: () => {
        openMainPanel()
        const win = getCompanionWindow()
        if (!win || win.isDestroyed()) return
        win.webContents.send(IpcChannels.OPEN_SETTINGS)
      }
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        BrowserWindow.getAllWindows().forEach((w) => w.destroy())
        app.quit()
      }
    }
  ])

  tray.setContextMenu(contextMenu)
  // Always SHOW on click (don't toggle — that felt like "icon does nothing")
  tray.on('click', () => openMainPanel())
  tray.on('double-click', () => openMainPanel())

  return tray
}
