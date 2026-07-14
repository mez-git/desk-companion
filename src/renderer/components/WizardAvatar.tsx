import type { Emotion } from '@shared/types'

interface WizardAvatarProps {
  emotion: Emotion
  name: string
  walking?: boolean
  size?: 'md' | 'lg'
}

/** Gryffindor-inspired wizard roommate (fan tribute). */
export function WizardAvatar({
  emotion,
  name,
  walking = false,
  size = 'lg'
}: WizardAvatarProps): React.JSX.Element {
  return (
    <div
      className={`wizard wizard-${size}${walking ? ' is-walking' : ''} emotion-${emotion}`}
      role="img"
      aria-label={`${name} the wizard (${emotion})`}
    >
      <div className="wizard-figure">
        <div className="wizard-wand" />
        <div className="wizard-head">
          <div className="wizard-hair" />
          <div className="wizard-scar" />
          <div className="wizard-glasses">
            <span />
            <span />
          </div>
          <div className={`wizard-eyes eye-${emotion}`}>
            <i />
            <i />
          </div>
          <div className={`wizard-mouth mouth-${emotion}`} />
        </div>
        <div className="wizard-scarf">
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="wizard-robe">
          <div className="wizard-arms">
            <span className="arm left" />
            <span className="arm right" />
          </div>
        </div>
        <div className="wizard-legs">
          <span className="leg left" />
          <span className="leg right" />
        </div>
      </div>
    </div>
  )
}
