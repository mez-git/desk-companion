import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'

const el = document.getElementById('root')

function paint(html: string): void {
  if (el) el.innerHTML = html
}

async function boot(): Promise<void> {
  if (!el) {
    document.body.textContent = 'Missing #root'
    return
  }

  paint(
    `<div style="padding:20px;font-family:Segoe UI,sans-serif;color:#1c2b30;background:#f5efe6">
      <strong>Starting Desk Companion…</strong>
    </div>`
  )

  if (!window.deskCompanion) {
    paint(
      `<div style="padding:20px;font-family:Segoe UI,sans-serif;color:#741010;background:#f5efe6">
        <h2 style="margin:0 0 8px">Preload missing</h2>
        <p style="margin:0;font-size:13px">Close all Electron processes, then run <code>npm run dev</code> again.</p>
      </div>`
    )
    return
  }

  try {
    const { default: App } = await import('./App')
    createRoot(el).render(
      <StrictMode>
        <App />
      </StrictMode>
    )
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error(err)
    paint(
      `<div style="padding:20px;font-family:Segoe UI,sans-serif;color:#1c2b30;background:#f5efe6">
        <h2 style="margin:0 0 8px">UI failed to load</h2>
        <p style="margin:0;font-size:13px;word-break:break-word">${message}</p>
      </div>`
    )
  }
}

void boot()
