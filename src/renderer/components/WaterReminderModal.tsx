interface WaterReminderModalProps {
  companionName: string
  onDrank: () => void
  onSkip: () => void
  onDismiss: () => void
}

export function WaterReminderModal({
  companionName,
  onDrank,
  onSkip,
  onDismiss
}: WaterReminderModalProps): React.JSX.Element {
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="water-title">
      <div className="modal">
        <h2 id="water-title">Water check-in</h2>
        <p>
          {companionName} thinks it&apos;s time for a glass of water. Did you drink some?
        </p>
        <div className="modal-actions">
          <button type="button" className="primary" onClick={onDrank}>
            I drank water
          </button>
          <button type="button" className="ghost" onClick={onSkip}>
            Skip
          </button>
        </div>
        <button type="button" className="linkish" onClick={onDismiss}>
          Remind me later
        </button>
      </div>
    </div>
  )
}
