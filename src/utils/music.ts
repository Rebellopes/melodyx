import type { NoteName } from '@/types'

/** Converte um valor MIDI para frequência (Hz) na equalização 12-TET, A4=440Hz */
export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

/** Converte frequência para o MIDI mais próximo */
export function frequencyToMidi(freq: number): number {
  return Math.round(69 + 12 * Math.log2(freq / 440))
}

/** Nome da nota a partir do MIDI (ex: 60 -> C4) */
const noteNames: NoteName[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

export function midiToNoteName(midi: number): NoteName {
  const pc = ((midi % 12) + 12) % 12
  return noteNames[pc]
}

/** Oitava da nota MIDI */
export function midiToOctave(midi: number): number {
  return Math.floor(midi / 12) - 1
}

/** Intervalos (em semitons) das escalas/modos a partir da tônica */
export const SCALES: Record<string, number[]> = {
  maior: [0, 2, 4, 5, 7, 9, 11],
  menor: [0, 2, 3, 5, 7, 8, 10],
  pentatonicaMaior: [0, 2, 4, 7, 9],
  pentatonicaMenor: [0, 3, 5, 7, 10],
  dorico: [0, 2, 3, 5, 7, 9, 10],
  frigio: [0, 1, 3, 5, 7, 8, 10],
  lidio: [0, 2, 4, 6, 7, 9, 11],
  mixolidio: [0, 2, 4, 5, 7, 9, 10],
  locrio: [0, 1, 3, 5, 6, 8, 10],
  cromatica: Array.from({ length: 12 }, (_, i) => i),
}

/**
 * Converte um índice 0..n-1 dentro da escala em um MIDI, dada a tônica.
 * Usa repetição da escala através das oitavas.
 */
export function scaleDegreeToMidi(degree: number, tonic: number, scale: number[]): number {
  const len = scale.length
  if (len === 0) return tonic
  const norm = ((degree % len) + len) % len
  const octaveOffset = Math.floor(degree / len)
  return tonic + scale[norm] + octaveOffset * 12
}

/** Converte um índice 'contínuo' (inclui frações) para MIDI com zoom na escala */
export function scalePositionToMidi(position: number, tonic: number, scale: number[]): number {
  const floored = Math.floor(position)
  const frac = position - floored
  const low = scaleDegreeToMidi(floored, tonic, scale)
  const high = scaleDegreeToMidi(floored + 1, tonic, scale)
  return Math.round(low + (high - low) * frac)
}

/** Construção de acorde a partir de raiz e estrutura de intervalos */
export function buildChord(root: number, intervals: number[]): number[] {
  return intervals.map((i) => root + i)
}

export const CHORD_SHAPES: Record<string, number[]> = {
  maior: [0, 4, 7],
  menor: [0, 3, 7],
  diminuto: [0, 3, 6],
  aumentado: [0, 4, 8],
  setimaMaior: [0, 4, 7, 11],
  setimaMenor: [0, 3, 7, 10],
  suspenso: [0, 2, 7],
}

/** Converte valor normalizado 0..1 em index de escala (posição contínua) */
export function normalizedToPosition(v: number, size: number): number {
  const clamped = Math.max(0, Math.min(1, v))
  return clamped * (size - 1)
}