import type { SoundPlayer } from '../application/ports'
import { SOUND_RECIPES, type Tone } from './sound-recipes'

const VOLUME = 0.25
/** Без нарастания и затухания в начале и в конце слышен щелчок. */
const ATTACK_S = 0.005
const SILENCE = 0.0001
/** Браузер молчит, пока на странице ничего не нажали. Опоздавший звук уже ни о чём не говорит. */
const TOO_LATE_MS = 1000

/** Играет звуки через Web Audio. */
export function createWebAudioPlayer(): SoundPlayer {
  let context: AudioContext | undefined
  let stopCurrent = () => {}

  function playTones(audio: AudioContext, tones: readonly Tone[]): Promise<void> {
    const output = new GainNode(audio, { gain: VOLUME })
    output.connect(audio.destination)
    for (const tone of tones) playTone(audio, output, tone)

    const length = Math.max(...tones.map((tone) => tone.at + tone.length))
    return new Promise((resolve) => {
      const finish = () => {
        clearTimeout(timer)
        output.disconnect()
        resolve()
      }
      const timer = setTimeout(finish, length * 1000)
      stopCurrent = finish
    })
  }

  return {
    async play(sound) {
      stopCurrent()
      let isStopped = false
      stopCurrent = () => {
        isStopped = true
      }

      context ??= new AudioContext()
      const askedAt = Date.now()
      await context.resume()
      if (isStopped || Date.now() - askedAt > TOO_LATE_MS) return
      await playTones(context, SOUND_RECIPES[sound])
    },
    stop: () => stopCurrent(),
  }
}

function playTone(audio: AudioContext, output: AudioNode, tone: Tone): void {
  const { at, length, pitch, slideTo, shape = 'sine', volume = 1 } = tone
  const start = audio.currentTime + at
  const end = start + length

  const oscillator = new OscillatorNode(audio, { type: shape, frequency: pitch })
  if (slideTo) {
    oscillator.frequency.setValueAtTime(pitch, start)
    oscillator.frequency.exponentialRampToValueAtTime(slideTo, end)
  }

  const envelope = new GainNode(audio, { gain: SILENCE })
  envelope.gain.setValueAtTime(SILENCE, start)
  envelope.gain.exponentialRampToValueAtTime(volume, start + ATTACK_S)
  envelope.gain.exponentialRampToValueAtTime(SILENCE, end)

  oscillator.connect(envelope).connect(output)
  oscillator.start(start)
  oscillator.stop(end)
}
