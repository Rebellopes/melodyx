# Melodyx — Música com gestos

Transforme o movimento das suas mãos em música, em tempo real, direto no navegador.

## Visão geral

O Melodyx usa visão computacional (MediaPipe Hands) para rastrear suas mãos pela câmera e converte os gestos em notas, acordes e efeitos por meio de síntese de áudio (Tone.js). Funciona 100% no browser, sem servidor.

## Como funciona

1. A câmera captura a sua mão.
2. O rastreador de landmarks (21 pontos) detecta posições e gestos.
3. O engine de gestos identifica abertura, pinça, punho, palma, etc.
4. O mapeador converte altura → nota (escalas), abertura → volume.
5. O engine de áudio (Tone.js) toca os instrumentos e efeitos (delay/reverb/filtro).

## Telas

- `/` — Home
- `/editor` — tocar música com as mãos
- `/praticar` — aprender e treinar os gestos com a câmera

## Stack

- React 19 + Vite 8 + TypeScript
- Zustand (estado), React Router (rotas)
- @mediapipe/tasks-vision (landmarks de mãos)
- Tone.js (síntese de áudio)
- Vitest + Testing Library (testes)

## Desenvolvimento

```bash
npm install
npm run dev     # servidor local
npm run build   # build de produção
npm test        # testes unitários
npm run lint    # oxlint
```
