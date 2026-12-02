// Lưu ý cho chế độ "Dán link": ScriptShield không tra cơ sở dữ liệu link độc.
// Nội dung lấy từ guidance.linkCheck.note; thiếu dữ liệu thì bỏ qua khối.
// Không gắn nút hay link sang trang web khác.
export default function LinkNotice({ guidance }) {
  const lc = guidance && guidance.linkCheck
  if (!lc || !lc.note) return null
  return (
    <div className="link-notice" role="note">
      <p>{lc.note}</p>
    </div>
  )
}
