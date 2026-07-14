import type { Emotion } from '@shared/types'
import { WizardAvatar } from './WizardAvatar'

interface WalkingAvatarProps {
  emotion: Emotion
  name: string
  walking?: boolean
  size?: 'md' | 'lg'
  avatarUrl?: string
}

/** Main panel uses CSS wizard only — keeps the window from going blank. */
export function WalkingAvatar(props: WalkingAvatarProps): React.JSX.Element {
  return <WizardAvatar {...props} />
}
