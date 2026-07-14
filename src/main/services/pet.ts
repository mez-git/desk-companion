import { HEALTH } from '@shared/constants'
import type { DrinkResult, Emotion, PetState, SkipResult } from '@shared/types'
import { storageService } from './storage'

function clampHealth(value: number): number {
  return Math.max(HEALTH.min, Math.min(HEALTH.max, Math.round(value)))
}

export function emotionFromHealth(health: number, surge?: 'excited'): Emotion {
  if (surge === 'excited' && health >= HEALTH.happyThreshold) return 'excited'
  if (health >= HEALTH.excitedThreshold) return 'happy'
  if (health >= HEALTH.happyThreshold) return 'happy'
  if (health >= HEALTH.sleepyThreshold) return 'sleepy'
  if (health >= HEALTH.disappointedThreshold) return 'disappointed'
  return 'angry'
}

function withEmotion(pet: PetState, surge?: 'excited'): PetState {
  return {
    ...pet,
    emotion: emotionFromHealth(pet.health, surge),
    updatedAt: new Date().toISOString()
  }
}

function ensurePoints(pet: PetState): PetState {
  return {
    ...pet,
    housePoints: typeof pet.housePoints === 'number' ? pet.housePoints : 0
  }
}

export const petService = {
  get(): PetState {
    return ensurePoints(storageService.getPet())
  },

  drank(_companionName: string): DrinkResult {
    const current = ensurePoints(storageService.getPet())
    const { dailyDrinksTarget } = storageService.getSettings()
    const awarded = 500
    const drinksToday = current.drinksToday + 1
    const next = withEmotion(
      {
        ...current,
        health: clampHealth(current.health + HEALTH.drinkBonus),
        lastDrinkAt: new Date().toISOString(),
        drinksToday,
        housePoints: current.housePoints + awarded
      },
      'excited'
    )
    storageService.setPet(next)

    const hitTarget = drinksToday === dailyDrinksTarget
    const overTarget = drinksToday > dailyDrinksTarget
    let message = `${awarded} points to Gryffindor! (${drinksToday}/${dailyDrinksTarget} today)`
    if (hitTarget) {
      message = `Daily target hit! ${drinksToday}/${dailyDrinksTarget} sips — ${awarded} points to Gryffindor!`
    } else if (overTarget) {
      message = `Bonus sip! ${drinksToday}/${dailyDrinksTarget} — ${awarded} more points to Gryffindor!`
    }

    return { pet: next, message }
  },

  skip(_companionName: string): SkipResult {
    const current = ensurePoints(storageService.getPet())
    const deducted = 50
    const next = withEmotion({
      ...current,
      health: clampHealth(current.health - HEALTH.skipPenalty),
      skipsToday: current.skipsToday + 1,
      housePoints: Math.max(0, current.housePoints - deducted)
    })
    storageService.setPet(next)

    return {
      pet: next,
      message: `${deducted} points from Gryffindor! Drink next time.`
    }
  }
}
