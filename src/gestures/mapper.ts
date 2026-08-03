import type { Hand, HandGestures, HandRole, MappedParameters } from '@/types'
import { LandmarkIndex as L } from '@/types'
import { normalizedToPosition, scalePositionToMidi, SCALES } from '@/utils/music'

export interface MappingConfig {
  /** tônica (MIDI) */
  tonic: number
  /** nome da escala */
  scale: string
  /** quantas oitavas cobrem a altura da mão */
  octaveRange: number
  /** papel atribuído à mão */
  role: HandRole
}

/**
 * Mapeia a geometria da mão (altura, abertura, gestos) para
 * parâmetros musicais (nota MIDI, volume, acorde, filtro).
 */
export class HandMapper {
  private readonly tonic: number
  private readonly scale: number[]
  private readonly octaveRange: number

  constructor(cfg: Partial<MappingConfig> = {}) {
    this.tonic = cfg.tonic ?? 60
    this.scale = SCALES[cfg.scale ?? 'maior'] ?? SCALES['maior']
    this.octaveRange = cfg.octaveRange ?? 3
  }

  map(hand: Hand, gestures: HandGestures, prev: MappedParameters | null = null): MappedParameters {
    const pts = hand.landmarks
    const tip = pts[L.INDEX_TIP]

    // Palco vertical: o tip do indicador define a altura → nota
    const h = clamp01(1 - tip.y)
    const position = normalizedToPosition(h, this.octaveRange * 12 + 1)
    const midi = scalePositionToMidi(position, this.tonic, this.scale)

    // volume: quão aberta está a mão
    const aperture = gestures.abertura?.value ?? 0.5
    const volume = clamp01(aperture)

    // acorde: dedos/gesto de palma → tríade a partir da nota
    const chord = gestures.palma?.active
      ? [midi, midi + 4, midi + 7]
      : []

    // edge de strike ao formar a pinça
    const pinch = gestures.pinça?.active ?? false
    const wasPinched = prev?.noteStrike ?? false
    const noteStrike = pinch && !wasPinched

    const rotation = gestures.rotacao?.value ?? 0
    const filter = clamp01((rotation + 90) / 180)

    return {
      midiNote: midi,
      volume,
      octave: Math.floor(midi / 12) - 1,
      filter,
      attack: 0.2,
      chord,
      rotation,
      noteStrike,
    }
  }
}

export function defaultMappingConfig(store: Partial<GestureStore> = {}): MappingConfig {
  return {
    tonic: store.tonic ?? 60,
    scale: store.scaleName ?? 'maior',
    octaveRange: store.octaveRange ?? 3,
    role: 'melody',
  }
}

export interface GestureStore {
  tonic: number
  scaleName: string
  octaveRange: number
}

// --- helpers ---
function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v
}