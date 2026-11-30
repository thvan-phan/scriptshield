export default function EmptyResult({ onBack }) {
  return (
    <div className="empty-result" role="status">
      <p>Chưa có kết quả để hiển thị. Hãy dán một đoạn tin nhắn hoặc link ở bước Soi trước.</p>
      <button type="button" className="primary" onClick={onBack}>
        Soi lại
      </button>
    </div>
  )
}
