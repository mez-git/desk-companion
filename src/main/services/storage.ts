import Store from 'electron-store'
import {
  createInitialPet,
  DEFAULT_SETTINGS,
  todayKey
} from '@shared/constants'
import type { AppSettings, PetState, StoredData } from '@shared/types'

const store = new Store<StoredData>({
  name: 'desk-companion',
  defaults: {
    pet: createInitialPet(),
    settings: { ...DEFAULT_SETTINGS }
  }
})

function rollDayIfNeeded(pet: PetState): PetState {
  const key = todayKey()
  if (pet.dayKey === key) return pet
  return {
    ...pet,
    dayKey: key,
    drinksToday: 0,
    skipsToday: 0,
    updatedAt: new Date().toISOString()
  }
}

export const storageService = {
  getPet(): PetState {
    const pet = rollDayIfNeeded(store.get('pet'))
    store.set('pet', pet)
    return pet
  },

  setPet(pet: PetState): PetState {
    const next = { ...pet, updatedAt: new Date().toISOString() }
    store.set('pet', next)
    return next
  },

  getSettings(): AppSettings {
    const raw = store.get('settings') as AppSettings & {
      waterIntervalMinutes?: number
      projectPath?: string
      penaltyPackage?: string
      penaltyEnabled?: boolean
    }
    const merged = { ...DEFAULT_SETTINGS, ...raw }

    // Migrate older installs that only had minutes
    if (
      (raw.waterIntervalValue === undefined || Number.isNaN(Number(raw.waterIntervalValue))) &&
      raw.waterIntervalMinutes != null
    ) {
      merged.waterIntervalValue = Math.max(1, Number(raw.waterIntervalMinutes) || 60)
      merged.waterIntervalUnit = 'minutes'
    }

    if (merged.waterIntervalUnit !== 'seconds' && merged.waterIntervalUnit !== 'minutes') {
      merged.waterIntervalUnit = 'minutes'
    }
    merged.waterIntervalValue = Math.max(1, Number(merged.waterIntervalValue) || 60)

    // Never keep package-uninstall settings
    return {
      waterIntervalValue: merged.waterIntervalValue,
      waterIntervalUnit: merged.waterIntervalUnit,
      dailyDrinksTarget: Math.max(1, Math.min(50, Number(merged.dailyDrinksTarget) || 8)),
      notificationsEnabled: Boolean(merged.notificationsEnabled),
      soundsEnabled: merged.soundsEnabled !== false,
      companionName: merged.companionName || 'Harry',
      avatarPath: merged.avatarPath || '',
      rpmAvatarUrl: merged.rpmAvatarUrl || ''
    }
  },

  setSettings(partial: Partial<AppSettings>): AppSettings {
    const current = this.getSettings()
    const next: AppSettings = {
      waterIntervalValue: Math.max(
        1,
        Number(partial.waterIntervalValue ?? current.waterIntervalValue) || 1
      ),
      waterIntervalUnit:
        partial.waterIntervalUnit === 'seconds' || partial.waterIntervalUnit === 'minutes'
          ? partial.waterIntervalUnit
          : current.waterIntervalUnit,
      dailyDrinksTarget: Math.max(
        1,
        Math.min(50, Number(partial.dailyDrinksTarget ?? current.dailyDrinksTarget) || 8)
      ),
      notificationsEnabled:
        partial.notificationsEnabled !== undefined
          ? Boolean(partial.notificationsEnabled)
          : current.notificationsEnabled,
      soundsEnabled:
        partial.soundsEnabled !== undefined ? Boolean(partial.soundsEnabled) : current.soundsEnabled,
      companionName: (partial.companionName ?? current.companionName).trim() || 'Harry',
      avatarPath: partial.avatarPath ?? current.avatarPath,
      rpmAvatarUrl: partial.rpmAvatarUrl ?? current.rpmAvatarUrl
    }
    store.set('settings', next)
    return next
  },

  getAll(): StoredData {
    return {
      pet: this.getPet(),
      settings: this.getSettings()
    }
  }
}
