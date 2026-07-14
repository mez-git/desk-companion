import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ReminderApp } from './ReminderApp'
import './styles/global.css'

const root = document.getElementById('root')
if (root) {
  createRoot(root).render(
    <StrictMode>
      <ReminderApp />
    </StrictMode>
  )
}
