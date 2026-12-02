// Khối "Nếu đã lỡ (OTP / vay / link)". Props: guidance (data/guidance.json), collapsible (thu gọn trong <details>),
// defaultOpen, highlight (viền cảnh báo khi kết quả vàng/đỏ). Thiếu dữ liệu thì bỏ qua khối.
export default function EmergencySteps({ guidance, collapsible = false, defaultOpen = false, highlight = false }) {
  const emergency = guidance && guidance.emergency
  const steps = emergency && Array.isArray(emergency.steps) ? emergency.steps : []
  if (steps.length === 0) return null
  const body = (
    <>
      <ol className="emergency-list">
        {steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
      {emergency.note ? <p className="emergency-note">{emergency.note}</p> : null}
    </>
  )
  if (collapsible) {
    return (
      <details className={`emergency emergency-collapsible${highlight ? ' is-highlight' : ''}`} open={defaultOpen}>
        <summary className="emergency-summary">
          <span>Đã lỡ chuyển tiền, đưa mã hoặc bấm link?</span>
          <span className="emergency-summary-hint">Xem {steps.length} bước khẩn cấp</span>
        </summary>
        {body}
      </details>
    )
  }
  return (
    <section className="emergency" aria-labelledby="emergency-title">
      <h2 id="emergency-title" className="section-title">Nếu <span className="hero-title-accent">đã lỡ</span> (OTP / vay / link)</h2>
      {body}
    </section>
  )
}
