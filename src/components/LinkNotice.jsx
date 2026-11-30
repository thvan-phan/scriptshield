// Lưu ý cho chế độ "Dán link": ScriptShield không tra cơ sở dữ liệu link độc.
// Nội dung lấy từ guidance.linkCheck; thiếu dữ liệu thì bỏ qua khối.
export default function LinkNotice({ guidance }) {
  const lc = guidance && guidance.linkCheck
  if (!lc || !lc.note) return null
  const lookup = Array.isArray(lc.lookup) ? lc.lookup.filter((l) => /^https:\/\//.test(l.url || '')) : []
  return (
    <div className="link-notice" role="note">
      <p>{lc.note}</p>
      {lookup.length > 0 && (
        <div className="link-notice-actions">
          {lookup.map((l) => (
            <a key={l.url} className="btn-ghost" href={l.url} target="_blank" rel="noopener noreferrer">
              {l.label} ↗
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
