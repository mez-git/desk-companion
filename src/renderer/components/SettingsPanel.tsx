import { useEffect, useState } from 'react'
import type { AppSettings } from '@shared/types'

interface SettingsPanelProps {
  open: boolean
  onClose: () => void
  onSaved: (settings: AppSettings) => void
}

export function SettingsPanel({ open, onClose, onSaved }: SettingsPanelProps): React.JSX.Element | null {
  const [draft, setDraft] = useState<AppSettings | null>(null)
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!open) return
    void window.deskCompanion.getSettings().then(setDraft)
    setStatus('')
  }, [open])

  if (!open || !draft) return null

  const update = <K extends keyof AppSettings>(key: K, value: AppSettings[K]): void => {
    setDraft((prev) => (prev ? { ...prev, [key]: value } : prev))
  }

  const save = async (): Promise<void> => {
    const next = await window.deskCompanion.setSettings({
      ...draft,
      waterIntervalValue: Math.max(1, Number(draft.waterIntervalValue) || 1),
      waterIntervalUnit: draft.waterIntervalUnit === 'seconds' ? 'seconds' : 'minutes',
      dailyDrinksTarget: Math.max(1, Math.min(50, Number(draft.dailyDrinksTarget) || 8)),
      companionName: draft.companionName.trim() || 'Harry'
    })
    onSaved(next)
    setStatus(
      `Saved — target ${next.dailyDrinksTarget}/day, every ${next.waterIntervalValue} ${next.waterIntervalUnit === 'seconds' ? 'sec' : 'min'}`
    )
  }

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <div className="modal">
        <h2 id="settings-title">Settings</h2>
        <div className="settings">
          <div className="field">
            <label htmlFor="companionName">Companion name</label>
            <input
              id="companionName"
              type="text"
              value={draft.companionName}
              onChange={(e) => update('companionName', e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="dailyTarget">Daily sip target</label>
            <input
              id="dailyTarget"
              type="number"
              min={1}
              max={50}
              value={draft.dailyDrinksTarget}
              onChange={(e) => update('dailyDrinksTarget', Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label htmlFor="interval">Water reminder interval</label>
            <div className="interval-row">
              <input
                id="interval"
                type="number"
                min={1}
                value={draft.waterIntervalValue}
                onChange={(e) => update('waterIntervalValue', Number(e.target.value))}
              />
              <select
                id="intervalUnit"
                aria-label="Interval unit"
                value={draft.waterIntervalUnit}
                onChange={(e) =>
                  update('waterIntervalUnit', e.target.value === 'seconds' ? 'seconds' : 'minutes')
                }
              >
                <option value="seconds">Seconds</option>
                <option value="minutes">Minutes</option>
              </select>
            </div>
          </div>
          <label className="check">
            <input
              type="checkbox"
              checked={draft.notificationsEnabled}
              onChange={(e) => update('notificationsEnabled', e.target.checked)}
            />
            Desktop notifications
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={draft.soundsEnabled !== false}
              onChange={(e) => update('soundsEnabled', e.target.checked)}
            />
            Sound effects
          </label>
        </div>
        {status ? <p className="toast">{status}</p> : null}
        <div className="modal-actions">
          <button type="button" className="primary" onClick={() => void save()}>
            Save
          </button>
          <button type="button" className="ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
