import type { HandGestures } from '@/types'

export interface GestureLesson {
  id: string
  /** nome exibido */
  label: string
  /** descrição para o usuário */
  howTo: string
  /** função que extrai 0..1 (confiança) a partir dos gestos detectados */
  score: (g: HandGestures) => number
  /** limiar para considerar o gesto feito */
  threshold: number
  /** cor de destaque */
  color: string
  /** breve estilo de desenho (para futuro) */
  emoji: string
}

/** Catálogo de lições ensináveis na página de prática */
export const GESTURE_LESSONS: GestureLesson[] = [
  {
    id: 'palm',
    label: 'Palma aberta',
    howTo: 'Estenda todos os dedos, com a mão aberta e a palma virada para a câmera.',
    score: (g) => g.palma?.confidence ?? 0,
    threshold: 0.7,
    color: 'var(--ok)',
    emoji: '✋',
  },
  {
    id: 'fist',
    label: 'Punho fechado',
    howTo: 'Feche a mão totalmente, dobre os dedos sobre a palma.',
    score: (g) => g.punho?.confidence ?? 0,
    threshold: 0.7,
    color: 'var(--danger)',
    emoji: '✊',
  },
  {
    id: 'pinch',
    label: 'Pinça',
    howTo: 'Junte a ponta do polegar com a ponta do indicador, como se pegasse algo pequeno.',
    score: (g) => g.pinça?.confidence ?? 0,
    threshold: 0.5,
    color: 'var(--warn)',
    emoji: '🤏',
  },
  {
    id: 'point',
    label: 'Apontar',
    howTo: 'Estenda apenas o indicador e mantenha os demais dedos dobrados.',
    score: (g) => g.pontar?.confidence ?? 0,
    threshold: 0.6,
    color: 'var(--accent)',
    emoji: '☝️',
  },
]