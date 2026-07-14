import { useCallback, useEffect, useState } from 'react'
import type { AppSettings, PetState } from '@shared/types'
import { Companion } from './components/Companion'
import { HealthBar } from './components/HealthBar'
import { SettingsPanel } from './components/SettingsPanel'
import { playCue } from './sounds'

type Modal = 'none' | 'settings'

export default function App(): React.JSX.Element {
  const [pet, setPet] = useState<PetState | null>(null)
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [modal, setModal] = useState<Modal>('none')
  const [toast, setToast] = useState('')
  const [toastError, setToastError] = useState(false)

  const showToast = useCallback((message: string, error = false): void => {
    setToast(message)
    setToastError(error)
  }, [])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const [p, s] = await Promise.all([
          window.deskCompanion.getPet(),
          window.deskCompanion.getSettings()
        ])
        if (cancelled) return
        setPet(p)
        setSettings(s)
      } catch (err) {
        console.error('Failed to load pet/settings', err)
        if (!cancelled) {
          showToast(err instanceof Error ? err.message : 'Failed to load companion', true)
          setPet({
            health: 80,
            emotion: 'happy',
            lastDrinkAt: null,
            drinksToday: 0,
            skipsToday: 0,
            housePoints: 0,
            dayKey: new Date().toISOString().slice(0, 10),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          })
          setSettings({
            waterIntervalValue: 60,
            waterIntervalUnit: 'minutes',
            dailyDrinksTarget: 8,
            notificationsEnabled: true,
            soundsEnabled: true,
            companionName: 'Harry',
            avatarPath: '',
            rpmAvatarUrl: ''
          })
        }
      }
    })()

    const offPet = window.deskCompanion.onPetUpdated(setPet)
    const offSettingsUpdated = window.deskCompanion.onSettingsUpdated(setSettings)
    const offSettings = window.deskCompanion.onOpenSettings(() => {
      setModal('settings')
    })
    return () => {
      cancelled = true
      offPet()
      offSettingsUpdated()
      offSettings()
    }
  }, [showToast])

  const onDrank = async (): Promise<void> => {
    const result = await window.deskCompanion.drank()
    setPet(result.pet)
    setModal('none')
    const hit = result.message.toLowerCase().includes('target')
    void playCue(hit ? 'target' : 'drink', settings?.soundsEnabled !== false)
    showToast(result.message)
  }

  const onSkip = async (): Promise<void> => {
    const result = await window.deskCompanion.skip()
    setPet(result.pet)
    void playCue('skip', settings?.soundsEnabled !== false)
    showToast(result.message, true)
  }

  if (!pet || !settings) {
    return (
      <div className="app-shell">
        <div className="panel">
          <p>Waking up your companion…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <div className="panel" style={{ position: 'relative' }}>
        <div className="panel-top">
          <span className="panel-kicker">Desk Companion</span>
          <button
            type="button"
            className="settings-chip"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              setModal('settings')
            }}
          >
            Settings
          </button>
        </div>

        <Companion emotion={pet.emotion} name={settings.companionName} />
        <div className="meta">
          <h1>{settings.companionName}</h1>
          <p>Gryffindor desk wizard · drink for house points</p>
        </div>
        <HealthBar pet={pet} dailyTarget={settings.dailyDrinksTarget} />
        <p className={`toast${toastError ? ' error' : ''}`}>{toast}</p>
        <div className="actions">
          <button type="button" className="primary" onClick={() => void onDrank()}>
            I drank water
          </button>
          <button type="button" className="ghost" onClick={() => void onSkip()}>
            I skipped
          </button>
        </div>
        <button
          type="button"
          className="primary call-mini"
          onClick={() => void window.deskCompanion.triggerReminderNow()}
        >
          Call Harry
        </button>

        <SettingsPanel
          open={modal === 'settings'}
          onClose={() => setModal('none')}
          onSaved={(next) => {
            setSettings(next)
            showToast('Settings saved')
          }}
        />
      </div>
    </div>
  )
}
