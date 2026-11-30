import Accent from './Accent.jsx'
// Khối "STK sạch ≠ kịch bản sạch". Nhận guidance (data/guidance.json); thiếu dữ liệu thì bỏ qua khối.
export default function Insight({ guidance }) {
  const insight = guidance && guidance.insight
  if (!insight || !insight.title) return null
  const compare = Array.isArray(insight.compare) ? insight.compare : []

  return (
    <section className="insight" aria-labelledby="insight-title">
      <h2 id="insight-title" className="section-title"><Accent text={insight.title} phrase="kịch bản sạch" /></h2>
      {insight.body && <p className="insight-body">{insight.body}</p>}
      {compare.length > 0 && (
        <div className="insight-compare">
          {compare.map((c, i) => (
            <div className="insight-card" key={c.label || i}>
              <h3 className="insight-card-label">{c.label}</h3>
              <p>{c.text}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
