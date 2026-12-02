import Accent from './Accent.jsx'

// Giải thích nhãn A/B/C. Đọc từ guidance.families.
// variant "brief": trang chủ — mã, tên, mô tả ngắn + nút xem thêm.
// variant "detail": trang Thủ đoạn — kèm examples, signs, rule.
export default function FamilyGuide({ guidance, variant = 'brief', onMore, onSoi }) {
  const families = guidance && guidance.families
  if (!families || !Array.isArray(families.items) || families.items.length === 0) return null
  const detail = variant === 'detail'

  return (
    <section
      className={`family-guide${detail ? ' family-guide-page' : ' family-guide-brief'}`}
      id="nhom-kich-ban"
      aria-labelledby="family-guide-title"
    >
      <h2 id="family-guide-title" className="section-title">
        <Accent text={families.title || 'Ba nhóm kịch bản'} phrase="kịch bản" />
      </h2>
      {families.intro && <p className="family-guide-intro">{families.intro}</p>}
      <div className="family-guide-grid">
        {families.items.map((item) => {
          const examples = detail && Array.isArray(item.examples) ? item.examples : []
          const signs = detail && Array.isArray(item.signs) ? item.signs : []
          return (
            <article className="family-guide-card" key={item.code}>
              <p className="family-guide-code mono">Nhóm {item.code}</p>
              <h3 className="family-guide-name">{item.name}</h3>
              <p className="family-guide-text">{item.text}</p>
              {examples.length > 0 && (
                <>
                  <h4 className="family-guide-sub">Thủ đoạn thường gặp</h4>
                  <ul className="family-guide-list">
                    {examples.map((e, i) => <li key={i}>{e}</li>)}
                  </ul>
                </>
              )}
              {signs.length > 0 && (
                <>
                  <h4 className="family-guide-sub">Câu hay gặp</h4>
                  <ul className="family-guide-signs" aria-label={`Câu hay gặp trong nhóm ${item.code}`}>
                    {signs.map((s, i) => (
                      <li key={i} className="family-guide-sign">
                        “{s}”
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {detail && item.rule && (
                <p className="family-guide-rule">
                  <strong>Nhớ:</strong> {item.rule}
                </p>
              )}
            </article>
          )
        })}
      </div>
      {!detail && onMore && (
        <div className="family-guide-actions">
          <button type="button" className="btn-ghost" onClick={onMore}>
            Xem thủ đoạn chi tiết →
          </button>
        </div>
      )}
      {detail && onSoi && (
        <div className="family-guide-actions">
          <button type="button" className="btn-primary" onClick={onSoi}>
            Soi ngay
          </button>
        </div>
      )}
    </section>
  )
}
