import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision'
import type { Hand, Point } from '@/types'

const HANDS_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
const CDN_WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.0.1/wasm'

export interface HandLandmarkerConfig {
  numHands?: number
  /** Pasta remota (ou local) dos assets WASM do MediaPipe */
  wasmPath?: string
}

/**
 * Envolve o HandLandmarker do MediaPipe tasks-vision.
 * Detectar landmarks de mãos a partir de um VideoFrame/HTMLVideoElement.
 */
export class HandDetector {
  private landmarker: HandLandmarker | null = null
  private ready = false
  private readonly numHands: number

  constructor(config: HandLandmarkerConfig = {}) {
    this.numHands = config.numHands ?? 2
    this.applyConfig(config)
  }

  private applyConfig(_config: HandLandmarkerConfig): void {
    // config reservada (wasmPath personalizada)
  }

  get isReady(): boolean {
    return this.ready
  }

  /** Carrega o model de visão (WASM + TFLite) */
  async load(config: HandLandmarkerConfig = {}): Promise<void> {
    const wasm = config.wasmPath ?? CDN_WASM
    const vision = await FilesetResolver.forVisionTasks(wasm)
    this.landmarker = await HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: HANDS_MODEL_URL,
        delegate: 'GPU',
      },
      runningMode: 'VIDEO',
      numHands: this.numHands,
      minHandDetectionConfidence: 0.5,
      minHandPresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    })
    this.ready = true
  }

  /** Detecta mãos num frame do vídeo (modo VIDEO) */
  detect(video: HTMLVideoElement, timestampMs: number): Hand[] {
    if (!this.ready || !this.landmarker) return []

    const isDynamic =
      typeof HTMLMediaElement !== 'undefined' && video instanceof HTMLMediaElement
    const result = isDynamic
      ? this.landmarker.detectForVideo(video, timestampMs)
      : this.landmarker.detect(video)

    const hands: Hand[] = []
    if (result && result.landmarks) {
      for (let i = 0; i < result.landmarks.length; i++) {
        const lm = result.landmarks[i]
        const handedness = result.handedness?.[i]?.[0]?.categoryName
        hands.push({
          landmarks: lm.slice(0, 21).map((p) => ({ x: p.x, y: p.y, z: p.z } as Point)),
          handedness: (handedness === 'Left' ? 'Left' : 'Right') as Hand['handedness'],
          score: result.handedness?.[i]?.[0]?.score ?? 1,
        })
      }
      // ordena: mídia dominante primeiro? mantém ordem natural
    }
    return hands
  }

  close(): void {
    this.landmarker?.close()
    this.landmarker = null
    this.ready = false
  }
}