import { Suspense, lazy } from 'react'
import type { Emotion } from '@shared/types'
import { WizardAvatar } from './WizardAvatar'
import { RenderErrorBoundary } from './RenderErrorBoundary'

interface Props {
  emotion: Emotion
  name: string
  walking?: boolean
  size?: 'md' | 'lg'
}

const Lazy3D = lazy(async () => {
  const mod = await import('./AnimatedHarry')
  return { default: mod.AnimatedHarry }
})

/** Reminder popup: try 3D harry.glb; fall back to CSS wizard. */
export function WalkingAvatar3D(props: Props): React.JSX.Element {
  const fallback = <WizardAvatar {...props} />
  return (
    <RenderErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <Lazy3D {...props} />
      </Suspense>
    </RenderErrorBoundary>
  )
}
