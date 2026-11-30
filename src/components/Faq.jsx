// FAQ dạng accordion bằng <details>/<summary>. Thiếu dữ liệu thì bỏ qua khối.
export default function Faq({ guidance }) {
  const items = guidance && Array.isArray(guidance.faq) ? guidance.faq.filter((f) => f && f.q) : []
  if (items.length === 0) return null

  return (
    <section id="faq" className="faq" aria-labelledby="faq-title">
      <h2 id="faq-title" className="section-title">Câu hỏi <span className="hero-title-accent">thường gặp</span></h2>
      <div className="faq-list">
        {items.map((f, i) => (
          <details className="faq-item" key={i}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
