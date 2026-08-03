import { useCallback, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useVision } from '@/hooks/useVision'
import { GestureDetector } from '@/gestures/detector'
import { GESTURE_LESSONS, type GestureLesson } from '@/gestures/lessons'
import { HandOverlay } from '@/components/HandOverlay'
import type { Hand } from '@/types'

/**
 * Página de prática: ensina um gesto e dá feedback em tempo real
 * usando a câmera e o overlay dos pontos da mão.
 */
export function PracticePage() {
  const { lessonId } = useParams()
  const [enabled, setEnabled] = useState(false)
  const [hands, setHands] = useState<Hand[]>([])
  const [detector] = useState(() => new GestureDetector())
  const [scores, setScores] = useState<Record<string, number>>({})
  const [progress, setProgress] = useState<Record<string, boolean>>({})
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const lesson =
    GESTURE_LESSONS.find((l) => l.id === lessonId) ?? GESTURE_LESSONS[0]

  const onHands = useCallback(
    (detected: Hand[]) => {
      setHands(detected)
      if (detected.length === 0) {
        setScores({})
        return
      }
      const gestures = detector.detectHand(detected[0])
      const newScores: Record<string, number> = {}
      const newProgress: Record<string, boolean> = {}
      for (const l of GESTURE_LESSONS) {
        const s = l.score(gestures)
        newScores[l.id] = s
        newProgress[l.id] = s >= l.threshold
      }
      setScores(newScores)
      setProgress(newProgress)
    },
    [detector],
  )

  const { status, error } = useVision({ enabled, videoRef, onHands, facingMode: 'user' })

  return (
    <div className="practice">
      <header className="editor-header">
        <div className="brand"><span className="brand-mark">M</span><span className="brand-name">Treino de Gestos</span></div>
        <button className={enabled ? 'primary' : ''} onClick={() => setEnabled((v) => !v)}>
          {enabled ? 'Desligar câmera' : 'Ligar câmera'}
        </button>
      </header>

      <div className="practice-body">
        <div className="stage practice-stage">
          <video ref={videoRef} className="stage-video" autoPlay muted playsInline data-facing="user" />
          {enabled && hands.length > 0 && <HandOverlay hands={hands} video={videoRef.current} />}
          <div className="stage-meta">
            <span className={`dot ${status === 'running' ? 'ok' : status === 'error' ? 'err' : ''}`} />
            <span className="stage-status">
              {status === 'running' ? 'Rastreando mãos' : status === 'starting' ? 'Iniciando câmera…' : status === 'error' ? 'Erro' : 'Câmera desligada'}
            </span>
          </div>
          {status === 'error' && <div className="stage-error">{error}</div>}
        </div>

        <aside className="practice-lessons">
          <h3>Gesto em destaque</h3>
          <HighlightLessonCard lesson={lesson} score={scores[lesson.id] ?? 0} done={progress[lesson.id] ?? false} />

          <h3>Todos os gestos</h3>
          <div className="lesson-list">
            {GESTURE_LESSONS.map((l) => (
              <LessonRow key={l.id} lesson={l} score={scores[l.id] ?? 0} done={progress[l.id] ?? false} />
            ))}
          </div>
        </aside>
      </div>
    </div>
  )
}

function HighlightLessonCard({ lesson, score, done }: { lesson: GestureLesson; score: number; done: boolean }) {
  const pct = Math.round(Math.min(1, Math.max(0, score)) * 100)
  return (
    <div className="lesson-card" style={{ borderColor: lesson.color }}>
      <div className="lesson-emoji">{lesson.emoji}</div>
      <div className="lesson-title">{lesson.label}</div>
      <p className="lesson-how">{lesson.howTo}</p>
      <div className="lesson-meter">
        <div className="meter-fill" style={{ width: `${pct}%`, backgroundColor: lesson.color }} />
      </div>
      <div className={`lesson-status ${done ? 'done' : ''}`}>
        {done ? '✓ Conseguiu!' : `Progresso: ${pct}%`}
      </div>
    </div>
  )
}

function LessonRow({ lesson, score, done }: { lesson: GestureLesson; score: number; done: boolean }) {
  const pct = Math.round(Math.min(1, Math.max(0, score)) * 100)
  return (
    <a className={`lesson-row ${done ? 'done' : ''}`} href={`/praticar/${lesson.id}`}>
      <span className="lesson-row-emoji">{lesson.emoji}</span>
      <span className="lesson-row-label">{lesson.label}</span>
      <span className="lesson-row-bar"><span className="bar-fill" style={{ width: `${pct}%`, backgroundColor: lesson.color }} /></span>
    </a>
  )
}