import LevelBadge from './LevelBadge.jsx'
import ScoreBar from './ScoreBar.jsx'
import Insight from './Insight.jsx'
import PsychologyRadar from './PsychologyRadar.jsx'
import LinkNotice from './LinkNotice.jsx'
import { labelText } from './LevelBadge.jsx'

// Bước 2: chi tiết điểm. Mọi số liệu lấy từ result (Engine), không hardcode.
export default function ScoreDetail({ result, guidance, onBack, onNext }) {
  if (!result) return null
  const breakdown = Array.isArray(result.breakdown) ? result.breakdown : []
  const rawScore = result.rawScore ?? breakdown.reduce((s, b) => s + (b.weight || 0), 0)

  return (
    <section className="score-detail step" aria-labelledby="score-detail-title">
      <h1 id="score-detail-title" className="section-title">Chi tiết <span className="hero-title-accent">điểm</span></h1>

      <LevelBadge level={result.level} score={result.score} label={result.label} size="lg" />

      <ScoreBar score={result.score} thresholds={result.thresholds} />

      {breakdown.length === 0 ? (
        <p className="breakdown-empty">
          Chưa thấy tín hiệu điển hình của kịch bản lừa đảo trong nội dung này. Điều đó chưa có nghĩa là
          an toàn tuyệt đối, hãy vẫn kiểm chứng qua kênh chính thức.
        </p>
      ) : (
        <div className="breakdown" role="table" aria-label="Chi tiết các tín hiệu đã khớp">
          <div className="breakdown-row breakdown-head" role="row">
            <span role="columnheader">Tín hiệu</span>
            <span role="columnheader">Từ khóa khớp</span>
            <span role="columnheader">Nhóm</span>
            <span role="columnheader" className="breakdown-weight">Điểm</span>
          </div>
          {breakdown.map((b, i) => (
            <div
              className={`breakdown-row${b.type === 'pattern' ? ' breakdown-pattern' : ''}`}
              role="row"
              key={`${b.id}-${i}`}
            >
              <span role="cell" data-label="Tín hiệu" className="mono">
                {b.type === 'pattern' ? 'Kịch bản' : b.id}
              </span>
              <span role="cell" data-label="Từ khóa khớp">{b.keyword}</span>
              <span role="cell" data-label="Nhóm">{labelText(b.family)}</span>
              <span role="cell" data-label="Điểm" className="breakdown-weight mono">+{b.weight}</span>
            </div>
          ))}
          <div className="breakdown-row breakdown-total" role="row">
            <span role="cell" className="breakdown-total-label">Tổng</span>
            <span role="cell" className="breakdown-weight mono">{result.score}</span>
          </div>
          {result.capped && (
            <p className="breakdown-capped">Tổng thô {rawScore}, giới hạn 100</p>
          )}
        </div>
      )}

      {result.inputMode === 'link' && <LinkNotice guidance={guidance} />}
      <PsychologyRadar psychology={result.psychology} />
      <Insight guidance={guidance} />

      <div className="detail-actions">
        <button type="button" className="btn-ghost" onClick={onBack}>Soi lại</button>
        <button type="button" className="btn-primary" onClick={onNext}>Việc nên làm →</button>
      </div>
    </section>
  )
}
