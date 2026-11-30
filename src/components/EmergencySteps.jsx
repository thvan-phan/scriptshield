// Khối "Nếu đã lỡ (OTP / vay / link)". Props: guidance (data/guidance.json). Thiếu dữ liệu thì bỏ qua khối.
export default function EmergencySteps({ guidance }) {
  const emergency = guidance && guidance.emergency
  const steps = emergency && Array.isArray(emergency.steps) ? emergency.steps : []
  if (steps.length === 0) return null

  return (
    <section className="emergency" aria-labelledby="emergency-title">
      <h2 id="emergency-title" className="section-title">Nếu <span className="hero-title-accent">đã lỡ</span> (OTP / vay / link)</h2>
      <ol className="emergency-list">
        {steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
      {emergency.note ? <p className="emergency-note">{emergency.note}</p> : null}
    </section>
  )
}
