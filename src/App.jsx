import { useEffect, useState } from 'react'
import casesData from '../data/cases.json'
import signalsData from '../data/signals.json'
import actionsData from '../data/actions.json'
import guidance from '../data/guidance.json'
import sources from '../data/sources.json'
import { analyzeText } from './lib/rules.js'
import Nav from './components/Nav.jsx'
import Stepper from './components/Stepper.jsx'
import Hero from './components/Hero.jsx'
import ToolPanel from './components/ToolPanel.jsx'
import ResultSummary from './components/ResultSummary.jsx'
import Insight from './components/Insight.jsx'
import FamilyGuide from './components/FamilyGuide.jsx'
import ThreeK from './components/ThreeK.jsx'
import Faq from './components/Faq.jsx'
import Sources from './components/Sources.jsx'
import Footer from './components/Footer.jsx'
import ScoreDetail from './components/ScoreDetail.jsx'
import ActionAssistant from './components/ActionAssistant.jsx'
import EmptyResult from './components/EmptyResult.jsx'

export default function App() {
  const [step, setStep] = useState('soi') // 'soi' | 'chitiet' | 'hanhdong'
  const [mode, setMode] = useState('chat') // 'chat' | 'link'
  const [text, setText] = useState('')
  const [url, setUrl] = useState('')
  const [result, setResult] = useState(null)
  const [activeCaseId, setActiveCaseId] = useState(null)
  // Neo cần cuộn tới sau khi bước 1 render xong. Dùng object để cùng neo vẫn kích hoạt lại effect.
  const [pendingScroll, setPendingScroll] = useState(null)

  const cases = casesData.cases || []

  useEffect(() => {
    if (!pendingScroll) return
    const el = document.getElementById(pendingScroll.anchor)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    else window.scrollTo({ top: 0 })
    setPendingScroll(null)
  }, [pendingScroll])

  function analyze() {
    const input = mode === 'link' ? url : text
    if (!input.trim()) return
    setResult({ ...analyzeText(input, signalsData, actionsData), inputMode: mode })
  }

  function goTo(next) {
    setStep(next)
    window.scrollTo({ top: 0 })
  }

  function goHome(anchor) {
    setStep('soi')
    setPendingScroll({ anchor })
  }

  function reset() {
    setText('')
    setUrl('')
    setResult(null)
    setActiveCaseId(null)
  }

  function onTextChange(v) {
    setText(v)
    setResult(null)
    setActiveCaseId(null)
  }

  // Chữ đọc từ ảnh đi vào ô nhập như người dùng tự dán; người dùng xem và sửa rồi mới bấm kiểm tra.
  function onImageText(v) {
    setText(v)
    setResult(null)
    setActiveCaseId(null)
  }
  function onUrlChange(v) {
    setUrl(v)
    setResult(null)
    setActiveCaseId(null)
  }

  function onModeChange(m) {
    if (m === mode) return
    setMode(m)
    setResult(null)
  }

  function loadCase(c) {
    setMode('chat')
    setText(c.text)
    setActiveCaseId(c.id)
    setResult(null)
  }

  function onLoadSampleA1() {
    const a1 = cases.find((c) => c.id === 'A1')
    if (a1) loadCase(a1)
    setPendingScroll({ anchor: 'soi' })
  }

  function restart() {
    reset()
    setMode('chat')
    goHome('soi')
  }

  return (
    <div className="page">
      <Nav step={step} goHome={goHome} />
      <Stepper step={step} />

      {step === 'soi' && (
        <main>
          <Hero onLoadSampleA1={onLoadSampleA1} caseId={activeCaseId} />
          <ToolPanel
            mode={mode}
            text={text}
            url={url}
            activeCaseId={activeCaseId}
            onModeChange={onModeChange}
            onTextChange={onTextChange}
            onUrlChange={onUrlChange}
            onLoadCase={loadCase}
            onAnalyze={analyze}
            onClear={reset}
            linkTip={guidance.linkCheck?.tip}
            guidance={guidance}
            onImageText={onImageText}
          />
          {result && (
            <ResultSummary
              result={result}
              guidance={guidance}
              onViewDetail={() => goTo('chitiet')}
              onViewActions={() => goTo('hanhdong')}
            />
          )}
          <Insight guidance={guidance} />
          <FamilyGuide guidance={guidance} />
          <ThreeK guidance={guidance} />
          <Faq guidance={guidance} />
          <Sources sources={sources} />
        </main>
      )}

      {step === 'chitiet' && (
        <main>
          {result ? (
            <ScoreDetail
              result={result}
              guidance={guidance}
              onBack={() => goTo('soi')}
              onNext={() => goTo('hanhdong')}
            />
          ) : (
            <EmptyResult onBack={() => goTo('soi')} />
          )}
        </main>
      )}

      {step === 'hanhdong' && (
        <main>
          {result ? (
            <ActionAssistant
              result={result}
              guidance={guidance}
              onRestart={restart}
              onBack={() => goTo('chitiet')}
            />
          ) : (
            <EmptyResult onBack={() => goTo('soi')} />
          )}
        </main>
      )}

      <Footer step={step} goHome={goHome} />
    </div>
  )
}
