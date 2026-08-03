import { describe, expect, it } from 'vitest'
import { GestureDetector } from '@/gestures/detector'
import type { Hand } from '@/types'
import { LandmarkIndex as L } from '@/types'

const pt = (x: number, y: number, z = 0) => ({ x, y, z })

/** Mão "aberta": todos os dedos estendidos (ponta longe do pulso) */
function openHand(): Hand {
  const landmarks = Array.from({ length: 21 }, () => pt(0.5, 0.5))
  // pulso
  landmarks[L.WRIST] = pt(0.5, 0.8)
  // pontas dos dedos no alto
  landmarks[L.THUMB_TIP] = pt(0.3, 0.2)
  landmarks[L.INDEX_TIP] = pt(0.42, 0.15)
  landmarks[L.MIDDLE_TIP] = pt(0.52, 0.14)
  landmarks[L.RING_TIP] = pt(0.6, 0.18)
  landmarks[L.PINKY_TIP] = pt(0.66, 0.22)
  // falanges (articulações)
  landmarks[L.INDEX_PIP] = pt(0.42, 0.3)
  landmarks[L.MIDDLE_PIP] = pt(0.52, 0.3)
  landmarks[L.RING_PIP] = pt(0.6, 0.32)
  landmarks[L.PINKY_PIP] = pt(0.66, 0.36)
  return { landmarks, handedness: 'Right', score: 1 }
}

/** Mão fechada (punho): pontas próximas do pulso */
function fistHand(): Hand {
  const landmarks = Array.from({ length: 21 }, () => pt(0.5, 0.5))
  landmarks[L.WRIST] = pt(0.5, 0.6)
  landmarks[L.THUMB_TIP] = pt(0.47, 0.55)
  landmarks[L.INDEX_TIP] = pt(0.44, 0.66)
  landmarks[L.MIDDLE_TIP] = pt(0.5, 0.66)
  landmarks[L.RING_TIP] = pt(0.56, 0.66)
  landmarks[L.PINKY_TIP] = pt(0.62, 0.66)
  landmarks[L.INDEX_PIP] = pt(0.44, 0.62)
  landmarks[L.MIDDLE_PIP] = pt(0.5, 0.62)
  landmarks[L.RING_PIP] = pt(0.56, 0.62)
  landmarks[L.PINKY_PIP] = pt(0.62, 0.64)
  return { landmarks, handedness: 'Left', score: 0.9 }
}

describe('GestureDetector', () => {
  it('mão aberta ativa palma', () => {
    const d = new GestureDetector()
    const g = d.detectHand(openHand())
    expect(g.palma?.active).toBe(true)
    expect(g.punho?.active).toBe(false)
  })

  it('mão fechada ativa punho', () => {
    const d = new GestureDetector()
    const g = d.detectHand(fistHand())
    expect(g.punho?.active).toBe(true)
    expect(g.palma?.active).toBe(false)
  })

  it('infere papel correto por gesto', () => {
    const d = new GestureDetector()
    expect(d.inferRole({ palma: { name: 'palma', active: true, confidence: 1 } })).toBe('chord')
    expect(d.inferRole({ punho: { name: 'punho', active: true, confidence: 1 } })).toBe('control')
    expect(d.inferRole({ pinça: { name: 'pinça', active: true, confidence: 1 } })).toBe('melody')
  })
})