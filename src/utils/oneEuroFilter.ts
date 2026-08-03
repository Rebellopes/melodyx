interface LowPassState {
  hasLast: boolean
  last: number
}

/**
 * Filtro One Euro — suavização adaptativa de baixa latência.
 * Filtra o jitter quando o sinal é estável e reduz a latência
 * quando o sinal se move rápido.
 */
export class OneEuroFilter {
  private readonly minCutoff: number
  private readonly beta: number
  private readonly dCutoff: number
  private xPrev: LowPassState | null = null
  private dxPrev: LowPassState | null = null
  private lastTs: number | null = null
  private lastValue = 0

  constructor(minCutoff = 1.0, beta = 0.1, dCutoff = 1.0) {
    this.minCutoff = minCutoff
    this.beta = beta
    this.dCutoff = dCutoff
  }

  filter(value: number, timestampMs: number): number {
    const dt = this.lastTs !== null ? (timestampMs - this.lastTs) / 1000 : 1 / 60
    this.lastTs = timestampMs

    const dx = (value - this.lastValue) / dt
    const edx = applyFilter(dx, this.dCutoff, this.dxPrev, dt)
    this.dxPrev = edx.state

    const cutoff = this.minCutoff + this.beta * Math.abs(edx.value)
    const filtered = applyFilter(value, cutoff, this.xPrev, dt)
    this.xPrev = filtered.state
    this.lastValue = value
    return filtered.value
  }

  reset(): void {
    this.xPrev = null
    this.dxPrev = null
    this.lastTs = null
    this.lastValue = 0
  }
}

function applyFilter(value: number, cutoff: number, prev: LowPassState | null, dt: number): { value: number; state: LowPassState } {
  const state: LowPassState = prev ?? { hasLast: false, last: value }
  const tau = 1 / (2 * Math.PI * cutoff)
  const alpha = 1 / (1 + tau / dt)
  if (state.hasLast) {
    state.last = alpha * value + (1 - alpha) * state.last
  } else {
    state.last = value
  }
  state.hasLast = true
  return { value: state.last, state }
}