/** Tipos globais do Melodyx */

/** Pontos de referência dos landmarks (MediaPipe Hands - 21 pontos) */
export const LandmarkIndex = {
  WRIST: 0,
  THUMB_CMC: 1,
  THUMB_MCP: 2,
  THUMB_IP: 3,
  THUMB_TIP: 4,
  INDEX_MCP: 5,
  INDEX_PIP: 6,
  INDEX_DIP: 7,
  INDEX_TIP: 8,
  MIDDLE_MCP: 9,
  MIDDLE_PIP: 10,
  MIDDLE_DIP: 11,
  MIDDLE_TIP: 12,
  RING_MCP: 13,
  RING_PIP: 14,
  RING_DIP: 15,
  RING_TIP: 16,
  PINKY_MCP: 17,
  PINKY_PIP: 18,
  PINKY_DIP: 19,
  PINKY_TIP: 20,
} as const
export type LandmarkIndex = (typeof LandmarkIndex)[keyof typeof LandmarkIndex]

export interface Point {
  x: number
  y: number
  z: number
}

export interface Hand {
  /** 21 landmarks normalizados [0..1] */
  landmarks: Point[]
  /** Lado da mão: 'Left' ou 'Right' */
  handedness: 'Left' | 'Right'
  /** Confiança do rastreamento [0..1] */
  score: number
}

export interface HandFrame {
  hands: Hand[]
  /** timestamp em ms */
  timestamp: number
}

/** Resultado de um gesto detectado */
export interface GestureResult {
  name: string
  active: boolean
  confidence: number
  /** Parâmetros contínuos opcionais (ex: grau de abertura) */
  value?: number
}

/** Conjunto de gestos de uma mão em um frame */
export type HandGestures = Record<string, GestureResult>

export type InstrumentKind =
  | 'piano'
  | 'pad'
  | 'bass'
  | 'organ'
  | 'strings'
  | 'lead'

export interface InstrumentConfig {
  id: InstrumentKind
  label: string
  description: string
}

export type NoteName = 'C' | 'C#' | 'D' | 'D#' | 'E' | 'F' | 'F#' | 'G' | 'G#' | 'A' | 'A#' | 'B'

export interface MappedParameters {
  /** Nota MIDI alvo (-1 se nenhuma) */
  midiNote: number
  /** Volume 0..1 */
  volume: number
  /** Oitava */
  octave: number
  /** Cutoff do filtro 0..1 */
  filter: number
  /** Attack 0..1 */
  attack: number
  /** Acorde ativo (lista de notas MIDI) ou vazio */
  chord: number[]
  /** Rotação da mão em graus */
  rotation: number
  /** Se deve disparar a nota (edge detectado) */
  noteStrike: boolean
}

/** Papel funcional atribuído a uma mão no engine de mapeamento */
export type HandRole = 'melody' | 'chord' | 'control' | 'idle'