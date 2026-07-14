import type { Emotion } from '@shared/types'
import { WalkingAvatar } from './WalkingAvatar'

interface CompanionProps {
  emotion: Emotion
  name: string
  avatarUrl?: string
}

export function Companion({ emotion, name }: CompanionProps): React.JSX.Element {
  return (
    <div className="companion-stage" aria-label={`${name} is ${emotion}`}>
      <WalkingAvatar name={name} emotion={emotion} walking={false} size="md" />
    </div>
  )
}
