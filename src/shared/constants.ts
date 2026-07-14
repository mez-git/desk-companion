import type { AppSettings, PetState } from './types'

export const APP_NAME = 'Desk Companion'

export const DEFAULT_SETTINGS: AppSettings = {
  waterIntervalValue: 60,
  waterIntervalUnit: 'minutes',
  dailyDrinksTarget: 8,
  notificationsEnabled: true,
  soundsEnabled: true,
  companionName: 'Harry',
  avatarPath: '',
  rpmAvatarUrl: ''
}

/** Milliseconds between water reminders */
export function reminderIntervalMs(settings: AppSettings): number {
  const value = Math.max(1, Number(settings.waterIntervalValue) || 1)
  if (settings.waterIntervalUnit === 'seconds') {
    return value * 1000
  }
  return value * 60 * 1000
}

export function createInitialPet(): PetState {
  const now = new Date().toISOString()
  return {
    health: 80,
    emotion: 'happy',
    lastDrinkAt: null,
    drinksToday: 0,
    skipsToday: 0,
    housePoints: 0,
    dayKey: todayKey(),
    createdAt: now,
    updatedAt: now
  }
}

export function todayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10)
}

export const HEALTH = {
  min: 0,
  max: 100,
  drinkBonus: 15,
  skipPenalty: 20,
  excitedThreshold: 90,
  happyThreshold: 70,
  sleepyThreshold: 45,
  disappointedThreshold: 20
} as const
