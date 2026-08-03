import { describe, expect, it } from 'vitest'
import { distance2D, distance3D, angleDeg, smooth } from '@/utils/geometry'
import type { Point } from '@/types'

const p = (x: number, y: number, z = 0): Point => ({ x, y, z })

describe('distance2D', () => {
  it('distância entre dois pontos', () => {
    expect(distance2D(p(0, 0), p(3, 4))).toBeCloseTo(5, 6)
  })
  it('ponto igual → 0', () => {
    expect(distance2D(p(1, 2), p(1, 2))).toBe(0)
  })
})

describe('distance3D', () => {
  it('distância euclidiana em 3D', () => {
    expect(distance3D(p(0, 0, 0), p(1, 1, 1))).toBeCloseTo(Math.sqrt(3), 6)
  })
})

describe('angleDeg', () => {
  it('ângulo reto', () => {
    expect(angleDeg(p(1, 0), p(0, 0), p(0, 1))).toBeCloseTo(90, 6)
  })
  it('colineares → 0 ou 180', () => {
    expect(angleDeg(p(1, 0), p(0, 0), p(2, 0))).toBeCloseTo(0, 6)
  })
})

describe('smooth', () => {
  it('interpola entre séries', () => {
    const prev = [p(0, 0), p(0, 0)]
    const next = [p(2, 2), p(2, 2)]
    const out = smooth(prev, next, 0.5)
    expect(out[0].x).toBeCloseTo(1, 6)
    expect(out[1].y).toBeCloseTo(1, 6)
  })
})