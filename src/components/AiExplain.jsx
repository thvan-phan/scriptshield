import { explainAvailable } from '../lib/llm/explain.js'
// Khối "AI giải thích" ngay dưới kết quả ở bước 1. Chỉ gọi khi người dùng bấm (tiết kiệm credit, và nội dung chỉ
// rời trình duyệt khi người dùng đồng ý). Trạng thái do App giữ để không gọi lại khi chuyển bước.
// Không ảnh hưởng điểm hay hành động. Chưa nối API thì không hiện gì.
// Props: state ({ status: 'idle'|'loading'|'ready'|'error', text }), onRun(), guidance (đọc guidance.explainCheck).

// Tách lời giải thích thành câu: câu đầu làm tiêu đề, các câu sau thành gạch đầu dòng cho dễ đọc lướt.
export function splitSentences(text) {
  return String(text || '')
    .split(/(?<=[.!?])\s+(?=[A-ZÀ-Ỹ0-9"“(])/u)
    .map((s) => s.trim())
    .filter(Boolean)
}

export default function AiExplain({ state, onRun, guidance }) {
  const cfg = guidance && guidance.explainCheck
  if (!explainAvailable() || !cfg) return null
  const { status, text } = state || { status: 'idle', text: '' }
  const [lead, ...rest] = status === 'ready' ? splitSentences(text) : []
  return (
    <section className={`ai-card ai-card-${status}`} aria-label="Giải thích bằng AI" aria-live="polite">
      <div className="ai-card-head">
        <span className="ai-card-badge" aria-hidden="true">✦ AI</span>
        <h3 className="ai-card-title">Vì sao có kết quả này?</h3>
      </div>

      {status === 'idle' && (
        <>
          <button type="button" className="btn btn-primary ai-card-btn" onClick={onRun}>
            {cfg.button || 'Giải thích bằng AI'}
          </button>
          {cfg.privacy && <p className="ai-card-fine">{cfg.privacy}</p>}
        </>
      )}

      {status === 'loading' && (
        <div className="ai-card-skeleton" role="status" aria-label="Đang tạo giải thích">
          <span /><span /><span />
        </div>
      )}

      {status === 'ready' && (
        <>
          {lead && <p className="ai-card-lead">{lead}</p>}
          {rest.length > 0 && (
            <ul className="ai-card-points">
              {rest.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          )}
          {cfg.note && <p className="ai-card-fine">{cfg.note}</p>}
        </>
      )}

      {status === 'error' && (
        <>
          <p className="ai-card-errmsg" role="alert">{text || 'Chưa tạo được giải thích bằng AI.'} Kết quả chấm điểm phía trên vẫn đúng.</p>
          <button type="button" className="btn btn-ghost ai-card-btn" onClick={onRun}>Thử lại</button>
        </>
      )}
    </section>
  )
}
