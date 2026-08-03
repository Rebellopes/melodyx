import { describe, expect, it } from 'vitest'
import {
  midiToFrequency,
  frequencyToMidi,
  midiToNoteName,
  midiToOctave,
  scalePositionToMidi,
  normalizedToPosition,
  SCALES,
} from '@/utils/music'

describe('music utils', () => {
  it('converte A4 69 para 440 Hz (Lá 4)', () => {
    expect(midiToFrequency(69)).toBeCloseTo(440, 6)
  })

  it('converte 440 Hz de volta ao MIDI 69', () => {
    expect(frequencyToMidi(440)).toBe(69)
  })

  it('mapeia nota MIDI para nome', () => {
    expect(midiToNoteName(60)).toBe('C')
    expect(midiToNoteName(61)).toBe('C#')
  })

  it('oitava correta', () => {
    expect(midiToOctave(60)).toBe(4)
    expect(midiToOctave(72)).toBe(5)
  })

  it('retorna a tônica para a posição 0', () => {
    expect(scalePositionToMidi(0, 60, SCALES['maior'])).toBe(60)
  })

  it('escala maior sobe um grau (0 → 2 semitons)', () => {
    expect(scalePositionToMidi(1, 60, SCALES['maior'])).toBe(62)
  })
})

describe('normalização', () => {
  it('normalizedToPosition respeito aos limites', () => {
    expect(normalizedToPosition(0, 5)).toBe(0)
    expect(normalizedToPosition(1, 5)).toBe(4)
  })

  it('escala de semitons tem 12 passos', () => {
    expect(SCALES['cromatica']).toHaveLength(12)
  })
})