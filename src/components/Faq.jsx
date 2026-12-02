// Trang FAQ dạng accordion. Thiếu dữ liệu thì bỏ qua.
// onSoi: nút về bước Soi khi xem trang riêng (không bắt buộc).
export default function Faq({ guidance, onSoi }) {
  const items = guidance && Array.isArray(guidance.faq) ? guidance.faq.filter((f) => f && f.q) : []
  if (items.length === 0) return null

  return (
    <section id="faq" className="faq faq-page" aria-labelledby="faq-title">
      <h2 id="faq-title" className="section-title">Câu hỏi <span className="hero-title-accent">thường gặp</span></h2>
      <p className="faq-lead">Những câu hay hỏi trước khi soi tin nhắn hoặc link.</p>
      <div className="faq-list">
        {items.map((f, i) => (
          <details className="faq-item" key={i}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
      {onSoi && (
        <div className="faq-page-actions">
          <button type="button" className="btn-primary" onClick={onSoi}>
            Soi ngay
          </button>
        </div>
      )}
    </section>
  )
}
