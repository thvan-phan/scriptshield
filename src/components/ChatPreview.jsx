import { useMemo } from 'react'
import casesData from '../../data/cases.json'
import signalsData from '../../data/signals.json'
import actionsData from '../../data/actions.json'
import { analyzeText } from '../lib/rules.js'
import LevelBadge from './LevelBadge.jsx'

const MAX_BUBBLES = 3

function toBubbles(text) {
  return (text || '')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, MAX_BUBBLES)
}

export default function ChatPreview({ caseId }) {
  const sample = useMemo(() => {
    const list = casesData.cases || []
    return list.find((c) => c.id === caseId) || list.find((c) => c.id === 'A1')
  }, [caseId])
  const result = useMemo(
    () => (sample ? analyzeText(sample.text, signalsData, actionsData) : null),
    [sample]
  )
  const bubbles = useMemo(() => toBubbles(sample?.text), [sample])

  if (!sample || !result) return null

  return (
    <div className="chat-preview" aria-label="Ví dụ đoạn chat đáng ngờ">
      <div className="chat-preview-head">Ví dụ đoạn chat · {sample.id}</div>
      <div className="chat-preview-body">
        {bubbles.map((b, i) => (
          <p key={i} className="chat-bubble">
            {b}
          </p>
        ))}
      </div>
      <div className="chat-preview-foot">
        <LevelBadge level={result.level} score={result.score} label={result.label} size="sm" />
      </div>
    </div>
  )
}
