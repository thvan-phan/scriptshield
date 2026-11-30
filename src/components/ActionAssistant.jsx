import RefusalCard from './RefusalCard.jsx'
import ThreeK from './ThreeK.jsx'
import EmergencySteps from './EmergencySteps.jsx'
import LlmSlot from './LlmSlot.jsx'

const FAMILIES = ['A', 'B', 'C']

// Bước 3: trợ lý hành động. Props: result, guidance, onRestart, onBack.
export default function ActionAssistant({ result, guidance, onRestart, onBack }) {
  if (!result) return null
  const familyKey = FAMILIES.includes(result.label) ? result.label : 'SAFE'
  const actions = Array.isArray(result.actions) ? result.actions.slice(0, 3) : []
  const refusals =
    guidance && guidance.refusal && Array.isArray(guidance.refusal[familyKey])
      ? guidance.refusal[familyKey]
      : []

  return (
    <div className="action-assistant container">
      <h1 className="section-title">Việc nên <span className="hero-title-accent">làm ngay</span></h1>

      {actions.length > 0 ? (
        <ol className="action-list">
          {actions.map((a, i) => (
            <li className="action-item" key={i}>{a}</li>
          ))}
        </ol>
      ) : null}

      {refusals.length > 0 ? (
        <section className="action-refusals" aria-label="Mẫu tin nhắn từ chối">
          {refusals.map((t, i) => (
            <RefusalCard
              key={i}
              text={t}
              title={refusals.length > 1 ? `Mẫu từ chối ${i + 1}` : undefined}
            />
          ))}
        </section>
      ) : null}

      <ThreeK guidance={guidance} />
      <EmergencySteps guidance={guidance} />
      <LlmSlot status="unavailable" />

      {result.disclaimer ? <p className="action-disclaimer">{result.disclaimer}</p> : null}

      <div className="action-nav">
        <button type="button" className="btn btn-primary" onClick={onRestart}>Soi kịch bản khác</button>
        <button type="button" className="btn btn-ghost" onClick={onBack}>Xem lại điểm</button>
      </div>
    </div>
  )
}
