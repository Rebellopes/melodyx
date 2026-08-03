import type { Point } from '@/types'

/** Distância euclidiana 2D entre dois pontos */
export function distance2D(a: Point, b: Point): number {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return Math.sqrt(dx * dx + dy * dy)
}

/** Distância euclidiana 3D entre dois pontos */
export function distance3D(a: Point, b: Point): number {
  const dx = a.x - b.x
  const dy = a.y - b.y
  const dz = a.z - b.z
  return Math.sqrt(dx * dx + dy * dy + dz * dz)
}

/** Subtrai b de a, retornando um vetor */
export function subtract(a: Point, b: Point): Point {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }
}

/** Norma (magnitude) de um vetor */
export function magnitude(v: Point): number {
  return Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z)
}

/** Ângulo entre três pontos (graus), com vértice em `vertex` */
export function angleDeg(a: Point, vertex: Point, c: Point): number {
  const ab = subtract(a, vertex)
  const cb = subtract(c, vertex)
  const dot = ab.x * cb.x + ab.y * cb.y + ab.z * cb.z
  const mag = magnitude(ab) * magnitude(cb)
  if (mag === 0) return 0
  const cos = Math.max(-1, Math.min(1, dot / mag))
  return (Math.acos(cos) * 180) / Math.PI
}

/** Distância do ponto `p` ao segmento AB (2D) */
export function pointToSegmentDistance(p: Point, a: Point, b: Point): number {
  const abx = b.x - a.x
  const aby = b.y - a.y
  const apx = p.x - a.x
  const apy = p.y - a.y
  const len2 = abx * abx + aby * aby
  if (len2 === 0) return distance2D(p, a)
  let t = (apx * abx + apy * aby) / len2
  t = Math.max(0, Math.min(1, t))
  const proj = { x: a.x + t * abx, y: a.y + t * aby, z: p.z }
  return distance2D(p, proj)
}

/** Suaviza uma série de pontos usando média móvel simples para estabilidade */
export function smooth(prev: Point[], next: Point[], factor: number): Point[] {
  return next.map((p, i) => {
    const prevP = prev[i] ?? p
    return {
      x: prevP.x + (p.x - prevP.x) * factor,
      y: prevP.y + (p.y - prevP.y) * factor,
      z: prevP.z + (p.z - prevP.z) * factor,
    }
  })
}