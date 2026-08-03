import { useRef, useState, useCallback } from 'react'
import { useVision } from '@/hooks/useVision'
import { HandOverlay } from '@/components/HandOverlay'
import type { Hand } from '@/types'

interface HandStageProps {
  enabled: boolean
  onHands: (hands: Hand[], timestamp: number) => void
}

/**
 * Palco principal: exibe o feed da câmera com o overlay dos pontos da mão
 * (landmarks) e injeta o rastreamento no pipeline.
 * O `<video>` e o overlay são espelhados para interação natural (espelho).
 */
export function HandStage({ enabled, onHands }: HandStageProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [hands, setHands] = useState<Hand[]>([])

  const handleHands = useCallback(
    (detected: Hand[], timestamp: number) => {
      setHands(detected)
      onHands(detected, timestamp)
    },
    [onHands],
  )

  const { status, error } = useVision({
    enabled,
    videoRef,
    onHands: handleHands,
    facingMode: 'user',
  })

  return (
    <div className="stage">
      <video
        ref={videoRef}
        className="stage-video"
        autoPlay
        muted
        playsInline
        data-facing="user"
      />
      {enabled && hands.length > 0 && <HandOverlay hands={hands} video={videoRef.current} />}
      <div className="stage-meta">
        <span className={`dot ${status === 'running' ? 'ok' : status === 'error' ? 'err' : ''}`} />
        <span className="stage-status">
          {status === 'running' ? 'Rastreando mãos' : status === 'starting' ? 'Iniciando câmera…' : status === 'error' ? 'Erro' : 'Câmera desligada'}
        </span>
      </div>
      {status === 'error' && <div className="stage-error">{error}</div>}
    </div>
  )
}