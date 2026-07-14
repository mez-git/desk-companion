/** Soft Web Audio chimes — no sound files required. */

type Cue = 'arrive' | 'drink' | 'skip' | 'target'

let sharedCtx: AudioContext | null = null

function ctx(): AudioContext | null {
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  if (!sharedCtx || sharedCtx.state === 'closed') {
    sharedCtx = new AC()
  }
  return sharedCtx
}

function tone(
  audio: AudioContext,
  frequency: number,
  start: number,
  duration: number,
  type: OscillatorType = 'sine',
  gain = 0.08
): void {
  const osc = audio.createOscillator()
  const g = audio.createGain()
  osc.type = type
  osc.frequency.value = frequency
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(gain, start + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(g)
  g.connect(audio.destination)
  osc.start(start)
  osc.stop(start + duration + 0.02)
}

export async function playCue(cue: Cue, enabled = true): Promise<void> {
  if (!enabled) return
  const audio = ctx()
  if (!audio) return
  if (audio.state === 'suspended') {
    try {
      await audio.resume()
    } catch {
      return
    }
  }

  const t = audio.currentTime
  switch (cue) {
    case 'arrive':
      tone(audio, 523.25, t, 0.12, 'triangle', 0.07)
      tone(audio, 659.25, t + 0.1, 0.14, 'triangle', 0.07)
      tone(audio, 783.99, t + 0.22, 0.2, 'triangle', 0.06)
      break
    case 'drink':
      tone(audio, 587.33, t, 0.1, 'sine', 0.08)
      tone(audio, 739.99, t + 0.09, 0.12, 'sine', 0.08)
      tone(audio, 880, t + 0.2, 0.22, 'sine', 0.07)
      break
    case 'target':
      tone(audio, 523.25, t, 0.1, 'sine', 0.08)
      tone(audio, 659.25, t + 0.1, 0.1, 'sine', 0.08)
      tone(audio, 783.99, t + 0.2, 0.1, 'sine', 0.08)
      tone(audio, 1046.5, t + 0.32, 0.28, 'triangle', 0.09)
      break
    case 'skip':
      tone(audio, 392, t, 0.16, 'triangle', 0.05)
      tone(audio, 311.13, t + 0.14, 0.22, 'triangle', 0.05)
      break
  }
}
