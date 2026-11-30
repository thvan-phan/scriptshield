// Chỗ dành cho giải thích bằng AI. Độc lập với phần rule: mọi nhánh chỉ hiển thị thông tin bổ sung.
// App hiện chỉ truyền status='unavailable'; 'loading' và 'error' có sẵn cho giai đoạn sau.
export default function LlmSlot({ status = 'unavailable', text }) {
  let body
  if (status === 'loading') {
    body = <p className="llm-slot-text" role="status">Đang tạo giải thích bằng AI…</p>
  } else if (status === 'error') {
    body = (
      <p className="llm-slot-text" role="alert">
        Chưa tạo được giải thích bằng AI. Kết quả phía trên vẫn đúng.
      </p>
    )
  } else if (status === 'ready' && text) {
    body = <p className="llm-slot-text">{text}</p>
  } else {
    body = <p className="llm-slot-text">Giải thích bằng AI sẽ có ở giai đoạn sau</p>
  }

  return (
    <aside className={`llm-slot llm-slot-${status}`} aria-label="Giải thích bằng AI">
      {body}
    </aside>
  )
}
