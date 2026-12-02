// Trang nguồn tham khảo. Nhận sources (data/sources.json).
// Mục family "ALL" là mục chung (nhãn "Chung"). Thiếu dữ liệu thì bỏ qua.
// onSoi: nút về bước Soi khi xem trang riêng (không bắt buộc).
const FAMILY_LABEL = {
  A: 'A · Mồi tiền',
  B: 'B · Giả danh',
  C: 'C · Link / app lạ',
  ALL: 'Chung',
}

function safeUrl(url) {
  return typeof url === 'string' && /^https?:\/\//i.test(url) ? url : null
}

export default function Sources({ sources, onSoi }) {
  const list = Array.isArray(sources) ? sources : sources && Array.isArray(sources.sources) ? sources.sources : []
  const items = list.filter((s) => s && s.title)
  if (items.length === 0) return null

  return (
    <section id="nguon" className="sources sources-page" aria-labelledby="nguon-title">
      <h2 id="nguon-title" className="section-title">Nguồn <span className="hero-title-accent">tham khảo</span></h2>
      <p className="sources-lead">Tin và cảnh báo công khai dùng để đối chiếu kịch bản — không thay kết luận của cơ quan chức năng.</p>
      <ul className="sources-list">
        {items.map((s, i) => {
          const href = safeUrl(s.url)
          const note = typeof s.note === 'string' ? s.note.replace(/^\[CẦN KIỂM TRA\]\s*/, '') : ''
          return (
            <li className="sources-item" key={`${s.family}-${i}`}>
              <span className="sources-family">{FAMILY_LABEL[s.family] || s.family}</span>
              {href ? (
                <a href={href} target="_blank" rel="noopener noreferrer">{s.title}</a>
              ) : (
                <span>{s.title}</span>
              )}
              {note && <p className="sources-note">{note}</p>}
            </li>
          )
        })}
      </ul>
      {onSoi && (
        <div className="sources-page-actions">
          <button type="button" className="btn-primary" onClick={onSoi}>
            Soi ngay
          </button>
        </div>
      )}
    </section>
  )
}
