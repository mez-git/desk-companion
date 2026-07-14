import { useCallback, useEffect, useState } from 'react'
import type { AppSettings, PetState } from '@shared/types'
import { WalkingAvatar3D } from './components/WalkingAvatar3D'
import { playCue } from './sounds'

type Phase = 'enter' | 'ask' | 'leave'

/** Floating Harry — drink or skip; soft sounds when enabled. */
export function ReminderApp(): React.JSX.Element {
  const [pet, setPet] = useState<PetState | null>(null)
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [phase, setPhase] = useState<Phase>('enter')
  const [bubble, setBubble] = useState('Hydration charm — sip of water?')

  const load = useCallback(async (): Promise<void> => {
    const [p, s] = await Promise.all([
      window.deskCompanion.getPet(),
      window.deskCompanion.getSettings()
    ])
    setPet(p)
    setSettings(s)
  }, [])

  useEffect(() => {
    void load()
    setPhase('enter')
    setBubble('Hydration charm — sip of water?')

    const offFocus = window.deskCompanion.onReminderFocus(() => {
      void load()
      setPhase('ask')
    })
    const fallback = window.setTimeout(() => {
      setPhase((p) => (p === 'enter' ? 'ask' : p))
    }, 2200)

    const offPet = window.deskCompanion.onPetUpdated(setPet)
    return () => {
      offPet()
      offFocus()
      window.clearTimeout(fallback)
    }
  }, [load])

  useEffect(() => {
    if (phase !== 'enter' || !settings) return
    void playCue('arrive', settings.soundsEnabled !== false)
  }, [phase, settings])

  const leave = (message?: string): void => {
    if (message) setBubble(message)
    setPhase('leave')
    window.setTimeout(() => {
      window.deskCompanion.closeReminderWindow()
    }, 300)
  }

  const onDrank = async (): Promise<void> => {
    const result = await window.deskCompanion.drank()
    setPet(result.pet)
    const soundsOn = settings?.soundsEnabled !== false
    const hit =
      result.pet.drinksToday >= (settings?.dailyDrinksTarget ?? 8) &&
      result.message.toLowerCase().includes('target')
    void playCue(hit ? 'target' : 'drink', soundsOn)
    leave(result.message)
  }

  const onSkip = async (): Promise<void> => {
    const result = await window.deskCompanion.skip()
    setPet(result.pet)
    void playCue('skip', settings?.soundsEnabled !== false)
    leave(result.message)
  }

  if (!pet || !settings) {
    return <div className="float-stage" />
  }

  const walking = phase === 'enter' || phase === 'leave'

  return (
    <div className={`float-stage stage-${phase}`}>
      {phase === 'ask' ? (
        <button type="button" className="float-x" aria-label="Dismiss" onClick={() => leave()}>
          ×
        </button>
      ) : null}

      <div className="float-character">
        <WalkingAvatar3D
          name={settings.companionName}
          emotion={pet.emotion}
          walking={walking}
          size="lg"
        />
      </div>

      {phase === 'leave' && bubble ? <p className="float-toast">{bubble}</p> : null}

      {phase === 'ask' ? (
        <div className="float-bubble" role="dialog" aria-live="polite">
          <p>{bubble}</p>
          <div className="speech-actions">
            <button type="button" className="primary" onClick={() => void onDrank()}>
              Yup, drank
            </button>
            <button type="button" className="ghost" onClick={() => void onSkip()}>
              Skipped
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
