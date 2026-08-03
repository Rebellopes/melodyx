import type { InstrumentKind } from '@/types'

export interface AudioEngineState {
  instrument: InstrumentKind
  bpm: number
  masterVolume: number
  delayTime: number
  delayFeedback: number
  reverbMix: number
  filterCutoff: number
  filterQ: number
  enabled: boolean
}

export const DEFAULT_AUDIO_STATE: AudioEngineState = {
  instrument: 'piano',
  bpm: 120,
  masterVolume: 0.8,
  delayTime: 0.25,
  delayFeedback: 0.4,
  reverbMix: 0.3,
  filterCutoff: 8000,
  filterQ: 1,
  enabled: true,
}

/** Faixa máxima de oitavas mapeada ao movimento da mão */
export const OCTAVE_RANGE = 3

/** Curvas de mapeamento disponíveis */
export type MappingCurve = 'linear' | 'log' | 'exp'

export const MAPPING_PRESETS = {
  iniciante: {
    label: 'Iniciante',
    description: 'Uma nota por altura, volume por abertura',
  },
  expressivo: {
    label: 'Expressivo',
    description: 'Melodia + acordes + efeitos',
  },
  sintetizador: {
    label: 'Sintetizador',
    description: 'Profundidade=oitava, rotação=filtro',
  },
} as const