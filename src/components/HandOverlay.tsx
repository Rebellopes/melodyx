import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Hand } from '@/types'
import { LandmarkIndex as L } from '@/types'

/** Conexões anatômicas dos 21 landmarks (MediaPipe Hands) */
const HAND_CONNECTIONS: ReadonlyArray<[number, number]> = [
  [L.THUMB_CMC, L.THUMB_MCP],
  [L.THUMB_MCP, L.THUMB_IP],
  [L.THUMB_IP, L.THUMB_TIP],
  [L.WRIST, L.THUMB_CMC],
  [L.WRIST, L.INDEX_MCP],
  [L.INDEX_MCP, L.INDEX_PIP],
  [L.INDEX_PIP, L.INDEX_DIP],
  [L.INDEX_DIP, L.INDEX_TIP],
  [L.WRIST, L.MIDDLE_MCP],
  [L.MIDDLE_MCP, L.MIDDLE_PIP],
  [L.MIDDLE_PIP, L.MIDDLE_DIP],
  [L.MIDDLE_DIP, L.MIDDLE_TIP],
  [L.WRIST, L.RING_MCP],
  [L.RING_MCP, L.RING_PIP],
  [L.RING_PIP, L.RING_DIP],
  [L.RING_DIP, L.RING_TIP],
  [L.WRIST, L.PINKY_MCP],
  [L.PINKY_MCP, L.PINKY_PIP],
  [L.PINKY_PIP, L.PINKY_DIP],
  [L.PINKY_DIP, L.PINKY_TIP],
]

interface HandOverlayProps {
  hands: Hand[]
  /** elemento <video> para ler a proporção real do feed */
  video: HTMLVideoElement | null
}

interface Rect {
  w: number
  h: number
}

/**
 * Desenha os pontos da mão e as ligações por cima da câmera.
 * Projeta as coordenadas normalizadas [0..1] no retângulo real do vídeo
 * (considerando `object-fit: contain` + espelhamento) para alinhamento exato.
 */
export function HandOverlay({ hands, video }: HandOverlayProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const [size, setSize] = useState<Rect>({ w: 0, h: 0 })

  // mede o palco (container do vídeo) e reajusta em redimensionamentos
  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const observer = new ResizeObserver((entries) => {
      const r = entries[0].contentRect
      setSize({ w: r.width, h: r.height })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const vw = video?.videoWidth || 640
  const vh = video?.videoHeight || 480

  const elements = useMemo(() => {
    if (size.w === 0 || size.h === 0) return null
    // retângulo "contain": o vídeo cabe inteiro, centrado
    const scale = Math.min(size.w / vw, size.h / vh)
    const cw = vw * scale
    const ch = vh * scale
    const ox = (size.w - cw) / 2
    const oy = (size.h - ch) / 2

    // projeta landmark normalizado → px no palco, espelhando no eixo X
    const toPx = (x: number, y: number): { x: number; y: number } => ({
      x: size.w - (ox + x * cw),
      y: oy + y * ch,
    })

    return hands.map((hand, hi) => {
      const lines = HAND_CONNECTIONS.map(([a, b], li) => {
        const pa = hand.landmarks[a]
        const pb = hand.landmarks[b]
        if (!pa || !pb) return null
        const A = toPx(pa.x, pa.y)
        const B = toPx(pb.x, pb.y)
        return (
          <line key={`${hi}-l-${li}`} x1={A.x} y1={A.y} x2={B.x} y2={B.y} className="hand-line" />
        )
      })
      const points = hand.landmarks.map((p, pi) => {
        const P = toPx(p.x, p.y)
        const highlight = pi === L.INDEX_TIP
        return (
          <circle
            key={`${hi}-p-${pi}`}
            cx={P.x}
            cy={P.y}
            r={highlight ? 8 : 5}
            className={highlight ? 'hand-point lead' : 'hand-point'}
          />
        )
      })
      return (
        <g key={hi}>
          {lines}
          {points}
        </g>
      )
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hands, size, vw, vh])

  return (
    <div ref={wrapRef} className="hand-overlay">
      {elements && (
        <svg width={size.w} height={size.h} className="hand-overlay-svg">
          {elements}
        </svg>
      )}
    </div>
  )
}