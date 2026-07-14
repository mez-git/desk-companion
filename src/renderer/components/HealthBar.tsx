import type { AppSettings, PetState } from '@shared/types'

interface HealthBarProps {
  pet: PetState
  dailyTarget: number
}

export function HealthBar({ pet, dailyTarget }: HealthBarProps): React.JSX.Element {
  const points = typeof pet.housePoints === 'number' ? pet.housePoints : 0
  const target = Math.max(1, dailyTarget)
  const progress = Math.min(100, Math.round((pet.drinksToday / target) * 100))
  const met = pet.drinksToday >= target

  return (
    <div className="health">
      <div className="health-label">
        <span>Today&apos;s target</span>
        <span>
          {pet.drinksToday}/{target} sips{met ? ' · done!' : ''}
        </span>
      </div>
      <div
        className="health-track"
        role="progressbar"
        aria-valuenow={pet.drinksToday}
        aria-valuemin={0}
        aria-valuemax={target}
        aria-label="Daily sip progress"
      >
        <div className={`health-fill gryff${met ? ' met' : ''}`} style={{ width: `${progress}%` }} />
      </div>
      <div className="health-label subtle">
        <span>House cup</span>
        <span>
          {points} pts · {pet.emotion}
        </span>
      </div>
      <div
        className="health-track thin"
        role="progressbar"
        aria-valuenow={pet.health}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="health-fill gryff" style={{ width: `${pet.health}%` }} />
      </div>
      <div className="stats">
        <span>Gryffindor: {points}</span>
        <span>Skips: {pet.skipsToday}</span>
      </div>
    </div>
  )
}
