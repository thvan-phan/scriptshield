import { useState } from 'react'
import RefusalCard from './RefusalCard.jsx'
import EmergencySteps from './EmergencySteps.jsx'
const FAMILIES = ['A', 'B', 'C']
// Bước 3: trợ lý hành động, rút gọn để đọc trong vài giây:
// 3 việc cần làm → 1 mẫu tin từ chối (đổi được mẫu khác) → "Nếu đã lỡ" thu gọn.
// Mẫu tin lấy từ guidance.refusal theo nhóm, không do AI viết.
// Props: result, guidance, onRestart, onBack.
export default function ActionAssistant({ result, guidance, onRestart, onBack }) {
  const [refusalIdx, setRefusalIdx] = useState(0)
  if (!result) return null
  const familyKey = FAMILIES.includes(result.label) ? result.label : 'SAFE'
  const actions = Array.isArray(result.actions) ? result.actions.slice(0, 3) : []
  const refusals =
    guidance && guidance.refusal && Array.isArray(guidance.refusal[familyKey])
      ? guidance.refusal[familyKey]
      : []
  const sample = refusals.length ? refusals[refusalIdx % refusals.length] : null
  const risky = result.level === 'red' || result.level === 'yellow'

  return (
    <div className="action-assistant container">
      <h1 className="section-title">Việc nên <span className="hero-title-accent">làm ngay</span></h1>

      {actions.length > 0 && (
        <ol className="action-steps">
          {actions.map((a, i) => (
            <li className="action-step" key={i}>
              <span className="action-step-num" aria-hidden="true">{i + 1}</span>
              <span>{a}</span>
            </li>
          ))}
        </ol>
      )}

      {sample && (
        <section className="action-refusal" aria-label="Tin trả lời người nhắn">
          <RefusalCard
            text={sample}
            title="Trả lời người nhắn"
            onChangeSample={refusals.length > 1 ? () => setRefusalIdx((i) => i + 1) : undefined}
            changeLabel={refusals.length > 1 ? `Đổi mẫu khác (${(refusalIdx % refusals.length) + 1}/${refusals.length})` : ''}
          />
        </section>
      )}

      <EmergencySteps guidance={guidance} collapsible defaultOpen={false} highlight={risky} />

      {result.disclaimer ? <p className="action-disclaimer">{result.disclaimer}</p> : null}
      <div className="action-nav">
        <button type="button" className="btn btn-primary" onClick={onRestart}>Soi kịch bản khác</button>
        <button type="button" className="btn btn-ghost" onClick={onBack}>Xem lại điểm</button>
      </div>
    </div>
  )
}
