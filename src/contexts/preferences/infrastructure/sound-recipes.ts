import type { Sound } from '../domain/sound'

/** Один тон. Время — в секундах, частота — в герцах. */
export interface Tone {
  readonly at: number
  readonly length: number
  readonly pitch: number
  /** К какой частоте тон приходит в конце. */
  readonly slideTo?: number
  readonly shape?: OscillatorType
  /** От 0 до 1. */
  readonly volume?: number
}

/** Звуки собираются из тонов: файлы не нужно загружать, и права на них не нужны. */
export const SOUND_RECIPES: Readonly<Record<Sound, readonly Tone[]>> = {
  click: [{ at: 0, length: 0.07, pitch: 1400, slideTo: 700, shape: 'triangle' }],
  drop: [
    { at: 0, length: 0.09, pitch: 500, slideTo: 1300 },
    { at: 0.09, length: 0.14, pitch: 1300, slideTo: 900, volume: 0.5 },
  ],
  bell: [
    { at: 0, length: 1.1, pitch: 880 },
    { at: 0, length: 0.7, pitch: 2217, volume: 0.35 },
    { at: 0.28, length: 1.2, pitch: 1175 },
  ],
  coin: [
    { at: 0, length: 0.09, pitch: 988, shape: 'triangle' },
    { at: 0.08, length: 0.45, pitch: 1319, shape: 'triangle' },
  ],
  fanfare: [
    { at: 0, length: 0.16, pitch: 523, shape: 'triangle' },
    { at: 0.14, length: 0.16, pitch: 659, shape: 'triangle' },
    { at: 0.28, length: 0.16, pitch: 784, shape: 'triangle' },
    { at: 0.42, length: 0.8, pitch: 1047, shape: 'triangle' },
    { at: 0.42, length: 0.8, pitch: 659, shape: 'triangle', volume: 0.5 },
  ],
  chord: [
    { at: 0, length: 1, pitch: 392, volume: 0.6 },
    { at: 0.03, length: 1, pitch: 494, volume: 0.6 },
    { at: 0.06, length: 1, pitch: 587, volume: 0.6 },
  ],
  knock: [
    { at: 0, length: 0.1, pitch: 220, slideTo: 110 },
    { at: 0.16, length: 0.12, pitch: 190, slideTo: 95 },
  ],
  gong: [
    { at: 0, length: 2, pitch: 147 },
    { at: 0, length: 1.6, pitch: 220, volume: 0.5 },
    { at: 0, length: 1, pitch: 349, volume: 0.35 },
  ],
  bubble: [
    { at: 0, length: 0.08, pitch: 300, slideTo: 650 },
    { at: 0.1, length: 0.1, pitch: 420, slideTo: 950 },
  ],
  chime: [
    { at: 0, length: 0.9, pitch: 1568, volume: 0.6 },
    { at: 0.12, length: 0.9, pitch: 2093, volume: 0.5 },
    { at: 0.24, length: 1, pitch: 2637, volume: 0.4 },
  ],
}
