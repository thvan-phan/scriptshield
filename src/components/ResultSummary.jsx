import LevelBadge from './LevelBadge.jsx'
import LinkNotice from './LinkNotice.jsx'
import { axisLabel, topAxes } from './PsychologyRadar.jsx'

export default function ResultSummary({ result, guidance, onViewDetail, onViewActions }) {
  if (!result) return null
  const reasons = (result.reasons || []).slice(0, 5)
  const isLink = result.inputMode === 'link'
  const axes = topAxes(result.psychology)
  return (
    <section className="result-summary" aria-live="polite">
      <LevelBadge level={result.level} score={result.score} label={result.label} />
      {axes.length > 0 && (
        <p className="result-psychology">
          Đánh vào tâm lý: <strong>{axes.map((a) => axisLabel(a.label)).join(' · ')}</strong>
        </p>
      )}
      {reasons.length > 0 && (
        <ul className="result-reasons">
          {reasons.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      )}
      {result.level === 'safe' && !isLink && guidance?.safeWatch && (
        <p className="result-watch">{guidance.safeWatch}</p>
      )}
      {isLink && <LinkNotice guidance={guidance} />}
      {result.disclaimer && <p className="result-disclaimer">{result.disclaimer}</p>}
      <div className="result-actions">
        <button type="button" className="btn btn-ghost" onClick={onViewDetail}>
          Xem chi tiết điểm →
        </button>
        <button type="button" className="btn btn-primary" onClick={onViewActions}>
          Việc nên làm →
        </button>
      </div>
    </section>
  )
}
