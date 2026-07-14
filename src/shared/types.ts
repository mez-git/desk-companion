export type Emotion = 'happy' | 'sleepy' | 'angry' | 'disappointed' | 'excited'

export interface PetState {
  health: number
  emotion: Emotion
  lastDrinkAt: string | null
  drinksToday: number
  skipsToday: number
  housePoints: number
  dayKey: string
  createdAt: string
  updatedAt: string
}

export interface AppSettings {
  /** Numeric amount; unit is waterIntervalUnit */
  waterIntervalValue: number
  waterIntervalUnit: 'seconds' | 'minutes'
  /** @deprecated kept for old saved configs — migrated on read */
  waterIntervalMinutes?: number
  /** Goal: how many confirmed sips per day */
  dailyDrinksTarget: number
  notificationsEnabled: boolean
  soundsEnabled: boolean
  companionName: string
  avatarPath: string
  rpmAvatarUrl: string
}

export interface StoredData {
  pet: PetState
  settings: AppSettings
}

export interface DrinkResult {
  pet: PetState
  message: string
}

export interface SkipResult {
  pet: PetState
  message: string
}
