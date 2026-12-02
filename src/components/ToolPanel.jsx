import casesData from '../../data/cases.json'
import ImageUpload from './ImageUpload.jsx'

const TABS = [
  { key: 'chat', label: 'Dán đoạn chat' },
  { key: 'link', label: 'Dán link' },
]

export default function ToolPanel({
  mode,
  text,
  url,
  activeCaseId,
  onModeChange,
  onTextChange,
  onUrlChange,
  onLoadCase,
  onAnalyze,
  onClear,
  linkTip,
  guidance,
  onImageText,
}) {
  // Chip UI chỉ hiện case showcase (1–2 / family). Full cases.json vẫn dùng để calibrate / check:data.
  const allCases = casesData.cases || []
  const cases = allCases.some((c) => c.showcase)
    ? allCases.filter((c) => c.showcase)
    : allCases
  const input = mode === 'link' ? url : text
  const disabled = !input.trim()

  return (
    <section id="soi" className="panel tool-panel" aria-labelledby="soi-title">
      <h2 id="soi-title" className="section-title">Soi <span className="hero-title-accent">kịch bản</span></h2>

      <div className="segmented" role="tablist" aria-label="Kiểu dữ liệu đầu vào">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={mode === t.key}
            className={`segmented-btn${mode === t.key ? ' active' : ''}`}
            onClick={() => onModeChange(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {mode === 'chat' ? (
        <textarea
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder="Dán đoạn chat, SMS, hoặc mô tả cuộc gọi…"
          rows={8}
          aria-label="Đoạn chat cần kiểm tra"
        />
      ) : (
        <input
          type="url"
          value={url}
          onChange={(e) => onUrlChange(e.target.value)}
          placeholder="Dán đường dẫn nghi ngờ (hệ thống không mở link)"
          aria-label="Đường dẫn cần kiểm tra"
        />
      )}
      {mode === 'link' && linkTip && <p className="tool-tip">{linkTip}</p>}
      {mode === 'chat' && <ImageUpload guidance={guidance} onText={onImageText} />}

      <p className="case-row-label">Hoặc thử ví dụ minh họa:</p>
      <div className="case-row" aria-label="Ví dụ minh họa">
        {cases.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`chip${activeCaseId === c.id ? ' active' : ''}`}
            aria-pressed={activeCaseId === c.id}
            title={c.title}
            onClick={() => onLoadCase(c)}
          >
            <strong>{c.id}</strong> · {c.title}
          </button>
        ))}
      </div>

      <div className="actions">
        <button type="button" className="btn-primary" onClick={onAnalyze} disabled={disabled}>
          Kiểm tra rủi ro
        </button>
        <button type="button" className="btn-ghost" onClick={onClear}>
          Xóa
        </button>
      </div>
    </section>
  )
}
