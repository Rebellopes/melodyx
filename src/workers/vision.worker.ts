import { HandDetector } from '@/vision/detector'
import type { Hand } from '@/types'

export type VisionWorkerRequest =
  | { id: string; type: 'init' }
  | { id: string; type: 'process'; video: HTMLVideoElement; timestamp: number }
  | { id: string; type: 'close' }

export interface VisionWorkerResponse {
  id: string
  type: 'ready' | 'hands' | 'error'
  hands?: Hand[]
  error?: string
}

let detector: HandDetector | null = null

self.onmessage = async (ev: MessageEvent<VisionWorkerRequest>) => {
  const msg = ev.data

  if (msg.type === 'init') {
    try {
      detector = new HandDetector()
      await detector.load()
      postMessage({ id: msg.id, type: 'ready' } satisfies VisionWorkerResponse)
    } catch (err) {
      postMessage({
        id: msg.id,
        type: 'error',
        error: err instanceof Error ? err.message : String(err),
      } satisfies VisionWorkerResponse)
    }
    return
  }

  if (msg.type === 'process') {
    if (!detector || !detector.isReady) {
      postMessage({ id: msg.id, type: 'hands', hands: [] } satisfies VisionWorkerResponse)
      return
    }
    try {
      const hands = detector.detect(msg.video, msg.timestamp)
      postMessage({ id: msg.id, type: 'hands', hands } satisfies VisionWorkerResponse)
    } catch (err) {
      postMessage({
        id: msg.id,
        type: 'error',
        error: err instanceof Error ? err.message : String(err),
      } satisfies VisionWorkerResponse)
    }
    return
  }

  if (msg.type === 'close') {
    detector?.close()
    detector = null
  }
}