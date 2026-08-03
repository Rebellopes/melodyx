import { useCallback, useEffect, useRef, useState } from 'react'
import { HandDetector } from '@/vision/detector'
import type { Hand } from '@/types'

export interface UseVisionOptions {
  enabled?: boolean
  /** elemento <video> pronto para receber o stream */
  videoRef: React.RefObject<HTMLVideoElement | null>
  onHands?: (hands: Hand[], timestamp: number) => void
  facingMode?: 'user' | 'environment'
}

/**
 * Gerencia o stream da câmera e a detecção contínua de mãos.
 * Corre no main thread: o MediaPipe precisa do HTMLVideoElement real.
 */
export function useVision({ enabled, videoRef, onHands, fps = 30 }: UseVisionOptions & { fps?: number }) {
  const [status, setStatus] = useState<'idle' | 'starting' | 'running' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)
  const detectorRef = useRef<HandDetector | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const rafRef = useRef<number>(0)
  const lastTsRef = useRef(0)
  const handlersRef = useRef(onHands)
  handlersRef.current = onHands

  const stop = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    detectorRef.current?.close()
    detectorRef.current = null
    setStatus('idle')
  }, [])

  const start = useCallback(async () => {
    if (!videoRef.current) return
    setStatus('starting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: videoRef.current.dataset.facing ?? 'user', width: 640, height: 480 },
        audio: false,
      })
      streamRef.current = stream
      const video = videoRef.current
      video.srcObject = stream
      await video.play()

      const detector = new HandDetector()
      await detector.load()
      detectorRef.current = detector

      setStatus('running')
      const loop = (ts: number): void => {
        if (!detector.isReady) {
          rafRef.current = requestAnimationFrame(loop)
          return
        }
        const tsMs = ts
        if (lastTsRef.current === 0 || tsMs - lastTsRef.current >= 1000 / fps) {
          const hands = detector.detect(video, tsMs)
          handlersRef.current?.(hands, tsMs)
          lastTsRef.current = tsMs
        }
        rafRef.current = requestAnimationFrame(loop)
      }
      rafRef.current = requestAnimationFrame(loop)
    } catch (err) {
      setStatus('error')
      setError(err instanceof Error ? err.message : String(err))
    }
  }, [videoRef, fps])

  useEffect(() => {
    if (!enabled) {
      stop()
      return
    }
    start()
    return () => stop()
  }, [enabled, start, stop])

  return { status, error, start, stop }
}