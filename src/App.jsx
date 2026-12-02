import { useEffect, useRef, useState } from 'react'
import casesData from '../data/cases.json'
import signalsData from '../data/signals.json'
import actionsData from '../data/actions.json'
import guidance from '../data/guidance.json'
import sources from '../data/sources.json'
import { analyzeText } from './lib/rules.js'
import { explainResult } from './lib/llm/explain.js'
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
  const [step, setStep] = useState('soi') // 'soi' | 'chitiet' | 'hanhdong' | 'faq' | 'nguon' | 'thu-doan'
  const [mode, setMode] = useState('chat') // 'chat' | 'link'
  const [text, setText] = useState('')
  const [url, setUrl] = useState('')
  const [result, setResult] = useState(null)
  const [activeCaseId, setActiveCaseId] = useState(null)
  // true khi chữ trong ô nhập đến từ ảnh: chấm không phân biệt dấu (LLM hay sai dấu). Tắt khi xóa, chọn case hoặc ô trống.
  const [fromImage, setFromImage] = useState(false)
  // Neo cần cuộn tới sau khi bước 1 render xong. Dùng object để cùng neo vẫn kích hoạt lại effect.
  const [pendingScroll, setPendingScroll] = useState(null)
  // Giải thích bằng AI cho kết quả hiện tại. Giữ ở App để không gọi lại khi chuyển bước; xóa khi kết quả đổi.
  const [ai, setAi] = useState({ status: 'idle', text: '' })
  const aiFor = useRef(null) // kết quả mà lượt gọi AI đang chạy thuộc về

  const cases = casesData.cases || []

  useEffect(() => {
    if (!pendingScroll) return
    const el = document.getElementById(pendingScroll.anchor)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    else window.scrollTo({ top: 0 })
    setPendingScroll(null)
  }, [pendingScroll])
  useEffect(() => {
    aiFor.current = null
    setAi({ status: 'idle', text: '' })
  }, [result])
  async function runAi() {
    if (!result) return
    const target = result
    aiFor.current = target
    setAi({ status: 'loading', text: '' })
    const r = await explainResult(target.inputMode === 'link' ? url : text, target)
    if (aiFor.current !== target) return // kết quả đã đổi trong lúc chờ
    setAi(r.ok ? { status: 'ready', text: r.text } : { status: 'error', text: r.error })
  }

  function analyze() {
    const input = mode === 'link' ? url : text
    if (!input.trim()) return
    const options = { ignoreDiacritics: mode === 'chat' && fromImage }
    setResult({ ...analyzeText(input, signalsData, actionsData, options), inputMode: mode })
  }

  function goTo(next) {
    setStep(next)
    window.scrollTo({ top: 0 })
  }

  function goHome(anchor) {
    if (anchor === 'faq' || anchor === 'nguon' || anchor === 'thu-doan') {
      setStep(anchor)
      window.scrollTo({ top: 0 })
      return
    }
    setStep('soi')
    setPendingScroll({ anchor: anchor || 'soi' })
  }

  function reset() {
    setFromImage(false)
    setText('')
    setUrl('')
    setResult(null)
    setActiveCaseId(null)
  }

  function onTextChange(v) {
    if (!v.trim()) setFromImage(false)
    setText(v)
    setResult(null)
    setActiveCaseId(null)
  }

  // Chữ đọc từ ảnh đi vào ô nhập như người dùng tự dán; người dùng xem và sửa rồi mới bấm kiểm tra.
  function onImageText(v) {
    setFromImage(true)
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
    setFromImage(false)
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
      {step !== 'faq' && step !== 'nguon' && step !== 'thu-doan' && <Stepper step={step} />}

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
              inputText={result.inputMode === 'link' ? url : text}
              ai={ai}
              onRunAi={runAi}
              onViewDetail={() => goTo('chitiet')}
              onViewActions={() => goTo('hanhdong')}
            />
          )}
          <Insight guidance={guidance} />
          <FamilyGuide
            guidance={guidance}
            variant="brief"
            onMore={() => goHome('thu-doan')}
          />
          <ThreeK guidance={guidance} />
        </main>
      )}

      {step === 'thu-doan' && (
        <main>
          <FamilyGuide
            guidance={guidance}
            variant="detail"
            onSoi={() => goHome('soi')}
          />
        </main>
      )}

      {step === 'faq' && (
        <main>
          <Faq guidance={guidance} onSoi={() => goHome('soi')} />
        </main>
      )}

      {step === 'nguon' && (
        <main>
          <Sources sources={sources} onSoi={() => goHome('soi')} />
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

      <Footer />
    </div>
  )
}
