import { BrowserWindow, screen, shell } from 'electron'
import { join } from 'node:path'
import { IpcChannels } from '@shared/ipc'

let companionWindow: BrowserWindow | null = null
let reminderWindow: BrowserWindow | null = null
let rpmWindow: BrowserWindow | null = null
let patrolTimer: NodeJS.Timeout | null = null

const PRELOAD = join(__dirname, '../preload/index.js')

function loadRenderer(win: BrowserWindow, page: 'index' | 'reminder'): void {
  if (process.env.ELECTRON_RENDERER_URL) {
    const base = process.env.ELECTRON_RENDERER_URL.replace(/\/$/, '')
    void win.loadURL(page === 'index' ? base : `${base}/${page}.html`)
  } else {
    void win.loadFile(join(__dirname, `../renderer/${page === 'index' ? 'index' : page}.html`))
  }
}

export function getCompanionWindow(): BrowserWindow | null {
  return companionWindow
}

export function getReminderWindow(): BrowserWindow | null {
  return reminderWindow
}

/** Recreate or focus the solid main panel so the tray click always works. */
export function showCompanionWindow(): BrowserWindow {
  if (companionWindow && !companionWindow.isDestroyed()) {
    if (companionWindow.isMinimized()) companionWindow.restore()
    companionWindow.show()
    companionWindow.focus()
    companionWindow.moveTop()
    return companionWindow
  }
  return createCompanionWindow()
}

export function createCompanionWindow(): BrowserWindow {
  const work = screen.getPrimaryDisplay().workArea
  const width = 380
  const height = 640
  const x = Math.round(work.x + (work.width - width) / 2)
  const y = Math.round(work.y + (work.height - height) / 2)

  companionWindow = new BrowserWindow({
    width,
    height,
    x,
    y,
    show: true,
    frame: true,
    title: 'Desk Companion',
    // Solid window so it can't "open invisibly" on Windows
    transparent: false,
    backgroundColor: '#f5efe6',
    alwaysOnTop: true,
    resizable: true,
    skipTaskbar: false,
    hasShadow: true,
    autoHideMenuBar: true,
    webPreferences: {
      preload: PRELOAD,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  companionWindow.on('ready-to-show', () => {
    companionWindow?.show()
    companionWindow?.focus()
    companionWindow?.moveTop()
    companionWindow?.center()
  })

  companionWindow.webContents.on('did-fail-load', (_e, code, desc) => {
    console.error('Companion window failed to load:', code, desc)
    companionWindow?.show()
  })

  companionWindow.webContents.on('render-process-gone', (_e, details) => {
    console.error('Renderer crashed:', details.reason)
  })

  // Devtools hint when renderer throws hard during boot.
  if (process.env.ELECTRON_RENDERER_URL) {
    companionWindow.webContents.on('console-message', (_e, level, message) => {
      if (level >= 2) console.error('[renderer]', message)
    })
  }

  companionWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  loadRenderer(companionWindow, 'index')

  companionWindow.webContents.on('did-finish-load', () => {
    const dump = (): void => {
      void companionWindow?.webContents
        .executeJavaScript(
          `({
            href: location.href,
            root: document.getElementById('root')?.innerText?.slice(0, 400) || '(empty)',
            hasApi: !!window.deskCompanion,
            html: document.getElementById('root')?.innerHTML?.slice(0, 300) || ''
          })`
        )
        .then((info) => console.log('[companion-boot]', info))
        .catch((err) => console.error('[companion-boot] failed', err))
    }
    dump()
    setTimeout(dump, 1500)
    setTimeout(dump, 4000)
  })

  companionWindow.on('closed', () => {
    companionWindow = null
  })

  return companionWindow
}

function stopPatrol(): void {
  if (patrolTimer) {
    clearInterval(patrolTimer)
    patrolTimer = null
  }
}

/** Walk the reminder window onto / across / off the desktop edge. */
function animateReminderWindow(
  win: BrowserWindow,
  mode: 'enter' | 'leave',
  onDone?: () => void
): void {
  stopPatrol()
  const work = screen.getPrimaryDisplay().workArea
  const width = 260
  const height = 420
  const y = work.y + work.height - height - 12
  const destX = work.x + work.width - width - 24
  const startX = mode === 'enter' ? work.x + work.width + 8 : destX
  const endX = mode === 'enter' ? destX : work.x + work.width + 20
  let x = startX

  win.setBounds({ x, y, width, height })
  win.show()
  win.setAlwaysOnTop(true)

  const step = mode === 'enter' ? -10 : 12
  patrolTimer = setInterval(() => {
    if (!win || win.isDestroyed()) {
      stopPatrol()
      return
    }
    x += step
    const done = mode === 'enter' ? x <= endX : x >= endX
    if (done) {
      stopPatrol()
      win.setBounds({
        x: mode === 'enter' ? endX : destX,
        y,
        width,
        height
      })
      onDone?.()
      return
    }
    win.setBounds({ x, y, width, height })
  }, 16)
}

/** Show Harry walking onto the desk, then unlock the ask UI. */
function presentReminder(win: BrowserWindow): void {
  animateReminderWindow(win, 'enter', () => {
    if (!win.isDestroyed()) {
      win.focus()
      win.webContents.send(IpcChannels.REMINDER_FOCUS)
    }
  })
}

export function hideReminderWindow(): void {
  const win = reminderWindow
  if (!win || win.isDestroyed()) {
    stopPatrol()
    return
  }
  animateReminderWindow(win, 'leave', () => {
    if (!win.isDestroyed()) win.hide()
  })
}

/** Compact popup that asks the water question when the timer fires. */
export function showReminderWindow(): BrowserWindow {
  if (reminderWindow && !reminderWindow.isDestroyed()) {
    presentReminder(reminderWindow)
    return reminderWindow
  }

  const work = screen.getPrimaryDisplay().workArea
  const width = 260
  const height = 420

  reminderWindow = new BrowserWindow({
    width,
    height,
    x: work.x + work.width + 8,
    y: work.y + work.height - height - 12,
    show: false,
    frame: false,
    // Float on desktop — no solid white board behind Harry
    transparent: true,
    backgroundColor: '#00000000',
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    hasShadow: false,
    focusable: true,
    webPreferences: {
      preload: PRELOAD,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  reminderWindow.on('ready-to-show', () => {
    if (reminderWindow && !reminderWindow.isDestroyed()) {
      presentReminder(reminderWindow)
    }
  })

  reminderWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  loadRenderer(reminderWindow, 'reminder')

  reminderWindow.on('closed', () => {
    stopPatrol()
    reminderWindow = null
  })

  return reminderWindow
}

export function resizeReminderWindow(taller: boolean): void {
  stopPatrol()
  if (!reminderWindow || reminderWindow.isDestroyed()) return
  const width = taller ? 280 : 240
  const height = taller ? 440 : 360
  const bounds = reminderWindow.getBounds()
  const display = screen.getPrimaryDisplay().workArea
  reminderWindow.setBounds({
    x: Math.min(bounds.x, display.x + display.width - width - 8),
    y: Math.min(bounds.y, display.y + display.height - height - 8),
    width,
    height
  })
}

/** Opens Ready Player Me creator; avatar .glb URL is saved via IPC. */
export function openReadyPlayerMeCreator(): void {
  if (rpmWindow && !rpmWindow.isDestroyed()) {
    rpmWindow.focus()
    return
  }

  rpmWindow = new BrowserWindow({
    width: 980,
    height: 720,
    title: 'Create your avatar — Ready Player Me',
    autoHideMenuBar: true,
    webPreferences: {
      preload: PRELOAD,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  void rpmWindow.loadURL('https://demo.readyplayer.me/avatar?frameApi')

  rpmWindow.webContents.on('did-finish-load', () => {
    void rpmWindow?.webContents.executeJavaScript(`
      (function () {
        if (window.__rpmHooked) return;
        window.__rpmHooked = true;
        window.addEventListener('message', function (event) {
          var data = event.data;
          try {
            if (typeof data === 'string') data = JSON.parse(data);
          } catch (e) { return; }
          if (!data || data.source !== 'readyplayerme') return;
          if (data.eventName === 'v1.avatar.exported' && data.data && data.data.url) {
            window.deskCompanion.notifyRpmExported(data.data.url);
          }
        });
      })();
    `)
  })

  rpmWindow.on('closed', () => {
    rpmWindow = null
  })
}

export function closeReadyPlayerMeCreator(): void {
  if (rpmWindow && !rpmWindow.isDestroyed()) {
    rpmWindow.close()
  }
  rpmWindow = null
}

export function broadcastToAllWindows(channel: string, payload: unknown): void {
  for (const win of [companionWindow, reminderWindow]) {
    if (win && !win.isDestroyed()) {
      win.webContents.send(channel, payload)
    }
  }
}
