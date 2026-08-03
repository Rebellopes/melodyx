import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { EditorPage } from '@/pages/editor/EditorPage'
import { PracticePage } from '@/pages/practice/PracticePage'
import './App.css'

function Home() {
  return (
    <div className="home">
      <div className="brand hero-brand"><span className="brand-mark">M</span><span>Melodyx</span></div>
      <h1>Música a partir dos seus gestos</h1>
      <p>Transforme o movimento das suas mãos em notas, acordes e efeitos — em tempo real, direto no navegador.</p>
      <a className="cta" href="/editor">Abrir Editor</a>
      <a className="cta ghost" href="/praticar">Treinar Gestos</a>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/editor" element={<EditorPage />} />
        <Route path="/praticar" element={<PracticePage />} />
        <Route path="/praticar/:lessonId" element={<PracticePage />} />
      </Routes>
    </BrowserRouter>
  )
}