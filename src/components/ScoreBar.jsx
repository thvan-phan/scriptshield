// Thanh 0–100: vùng safe [0, yellow], yellow [yellow, red], red [red, 100].
// Vạch mốc và nhãn lấy từ `thresholds`, không hardcode.
const clamp = (n) => Math.max(0, Math.min(100, Number(n) || 0))

export default function ScoreBar({ score, thresholds }) {
  const s = clamp(score)
  const y = clamp(thresholds?.yellow)
  const r = clamp(thresholds?.red)
  return (
    <div className="score-bar">
      <div
        className="score-bar-track"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={s}
        aria-label={`Điểm rủi ro ${s}/100`}
      >
        <div className="score-bar-zone zone-safe" style={{ left: 0, width: `${y}%` }} />
        <div className="score-bar-zone zone-yellow" style={{ left: `${y}%`, width: `${r - y}%` }} />
        <div className="score-bar-zone zone-red" style={{ left: `${r}%`, width: `${100 - r}%` }} />
        <div className="score-bar-fill" style={{ width: `${s}%` }} />
        <span className="score-bar-tick" style={{ left: `${y}%` }} />
        <span className="score-bar-tick" style={{ left: `${r}%` }} />
      </div>
      <div className="score-bar-labels" aria-hidden="true">
        <span className="score-bar-label" style={{ left: 0 }}>0</span>
        <span className="score-bar-label" style={{ left: `${y}%` }}>{thresholds?.yellow}</span>
        <span className="score-bar-label" style={{ left: `${r}%` }}>{thresholds?.red}</span>
        <span className="score-bar-label" style={{ left: '100%' }}>100</span>
      </div>
    </div>
  )
}
