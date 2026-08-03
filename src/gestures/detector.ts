import type { GestureResult, Hand, HandGestures, HandRole, Point } from '@/types'
import { LandmarkIndex as L } from '@/types'
import { distance2D } from '@/utils/geometry'

export interface GestureDetectorOptions {
  /** limiar de confiança para considerar o gesto ativo [0..1] */
  threshold?: number
}

/**
 * Detector de gestos baseado em geometria dos landmarks.
 * Calcula, para cada mão, um conjunto de gestos simples
 * (pinça, mão aberta/fechada, apontar, etc.) e graus contínuos.
 */
export class GestureDetector {
  private readonly threshold: number

  constructor(opts: GestureDetectorOptions = {}) {
    this.threshold = opts.threshold ?? 0.5
  }

  /** Detecta gestos de todas as mãos em um frame */
  detect(frame: { hands: Hand[] }): HandGestures[] {
    return frame.hands.map((hand) => this.analyze(hand))
  }

  detectHand(hand: Hand): HandGestures {
    return this.analyze(hand)
  }

  /** Papel sugerido da mão com base nos gestos detectados */
  inferRole(gestures: HandGestures): HandRole {
    if (gestures.pinça?.active) return 'melody'
    if (gestures.palma?.active) return 'chord'
    if (gestures.punho?.active) return 'control'
    return 'idle'
  }

  private analyze(hand: Hand): HandGestures {
    const pts = hand.landmarks
    const out: HandGestures = {}

    const wrist = pts[L.WRIST]
    const indexTip = pts[L.INDEX_TIP]
    const indexPip = pts[L.INDEX_PIP]
    const thumbTip = pts[L.THUMB_TIP]
    const middleTip = pts[L.MIDDLE_TIP]
    const middlePip = pts[L.MIDDLE_PIP]
    const ringTip = pts[L.RING_TIP]
    const ringPip = pts[L.RING_PIP]
    const pinkyTip = pts[L.PINKY_TIP]
    const pinkyPip = pts[L.PINKY_PIP]

    // --- Pinça (thumb + indicador próximos) ---
    const pinchDist = distance2D(thumbTip, indexTip)
    const pinch = clamp01(mapRange(pinchDist, 0.15, 0.06, 0, 1))
    out.pinça = { name: 'pinça', active: pinch > this.threshold, confidence: pinch, value: pinchDist }

    // --- Abertura dos dedos (extensão) da mão ---
    // palmSize: referência de escala entre punho e o MCP do dedo médio
    const palmSize = Math.max(distance2D(wrist, pts[L.MIDDLE_MCP]), 1e-3)
    const indexOpen = this.fingerOpen(indexTip, indexPip, palmSize)
    const middleOpen = this.fingerOpen(middleTip, middlePip, palmSize)
    const ringOpen = this.fingerOpen(ringTip, ringPip, palmSize)
    const pinkyOpen = this.fingerOpen(pinkyTip, pinkyPip, palmSize)

    const cam: number[] = [indexOpen, middleOpen, ringOpen, pinkyOpen]
    const meanOpen = cam.reduce((a, b) => a + b, 0) / cam.length

    // --- Palma aberta (todos dedos estendidos) ---
    const allOpen = (indexOpen + middleOpen + ringOpen + pinkyOpen) / 4
    out.palma = { name: 'palma', active: allOpen > 0.7, confidence: allOpen, value: allOpen }

    // --- Punho fechado (todos dedos dobrados) ---
    const allClosed = 1 - allOpen
    out.punho = { name: 'punho', active: allClosed > 0.7, confidence: allClosed, value: allClosed }

    // --- Apontar (só indicador estendido) ---
    const pointing = indexOpen * (1 - middleOpen) * (1 - ringOpen) * (1 - pinkyOpen)
    out.pontar = { name: 'pontar', active: pointing > 0.6, confidence: pointing, value: pointing }

    // --- Rotação e inclinação da mão (via atrito com wrist) ---
    out.inclinação = this.tiltGesture(wrist, indexTip)

    // --- Grau contínuo de abertura global [0..1] ---
    out.abertura = { name: 'abertura', active: true, confidence: meanOpen, value: meanOpen }

    return out
  }

  /** Extensão de um dedo: quanto a ponta fica acima da articulação (escala da mão) */
  private fingerOpen(tip: Point, pip: Point, palmSize: number): number {
    const rise = pip.y - tip.y
    return clamp01(rise / (palmSize * 0.6))
  }

  private tiltGesture(wrist: Point, indexMpc: Point): GestureResult {
    const angle = Math.atan2(indexMpc.y - wrist.y, indexMpc.x - wrist.x) * (180 / Math.PI)
    const confidence = Math.abs(angle) / 90
    return { name: 'rotacao', active: true, confidence: clamp01(confidence), value: angle }
  }
}

// --- helpers ---
function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v
}
function mapRange(v: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
  if (inMax === inMin) return outMin
  return ((v - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin
}