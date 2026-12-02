import LinkNotice from './LinkNotice.jsx'
import RiskGauge from './RiskGauge.jsx'
import HighlightedChat from './HighlightedChat.jsx'
import AiExplain from './AiExplain.jsx'
import { axisLabel, topAxes } from './PsychologyRadar.jsx'
import { labelText, levelText } from './LevelBadge.jsx'
import { signalLabel } from '../lib/signalLabels.js'

// Câu chốt dưới mức rủi ro: nói người dùng nên làm gì ngay, không kết luận "an toàn".
function verdictLine(level, score) {
  if (level === 'red') return 'Dừng lại. Đừng chuyển tiền, đưa mã hay bấm link theo tin nhắn này.'
  if (level === 'yellow') return 'Chậm lại. Kiểm chứng qua kênh chính thức trước khi làm theo.'
  if (score > 0) return 'Có vài dấu hiệu nhỏ. Vẫn kiểm chứng nếu bị nhờ chuyển tiền hay đưa mã.'
  return 'Chưa thấy dấu hiệu điển hình, nhưng điều đó chưa có nghĩa là không có rủi ro.'
}

// Thẻ kết quả ở bước 1: đồng hồ điểm + kết luận, dấu hiệu đã bắt, đoạn chat tô sáng, rồi AI giải thích.
// Props: result, inputText (nội dung đã chấm), guidance, ai ({status, text}), onRunAi, onViewDetail, onViewActions.
export default function ResultSummary({ result, inputText, guidance, ai, onRunAi, onViewDetail, onViewActions }) {
  if (!result) return null
  const level = ['red', 'yellow'].includes(result.level) ? result.level : 'safe'
  const isLink = result.inputMode === 'link'
  const axes = topAxes(result.psychology)
  const breakdown = Array.isArray(result.breakdown) ? result.breakdown : []
  const found = [
    ...breakdown.filter((b) => b.type === 'pattern').map((b) => ({ kind: 'pattern', title: b.keyword, weight: b.weight })),
    ...breakdown.filter((b) => b.type === 'signal').map((b) => ({ kind: 'signal', title: signalLabel(b.id), keyword: b.keyword, weight: b.weight })),
  ].slice(0, 5)
  return (
    <section className={`result-summary verdict verdict-${level}`} aria-live="polite" aria-labelledby="verdict-title">
      <div className="verdict-head">
        <RiskGauge score={result.score} level={level} thresholds={result.thresholds} />
        <div className="verdict-copy">
          <p className="verdict-kicker">Kết quả soi</p>
          <h2 id="verdict-title" className="verdict-title">{levelText(level, result.score)}</h2>
          {result.label !== 'SAFE' && (
            <p className="verdict-family"><span className="verdict-family-code">{result.label}</span>{labelText(result.label).replace(/^[ABC] · /, '')}</p>
          )}
          <p className="verdict-line">{verdictLine(level, result.score)}</p>
        </div>
      </div>

      {(found.length > 0 || axes.length > 0) && (
        <div className="verdict-body">
          {found.length > 0 && (
            <div className="verdict-block">
              <h3 className="verdict-block-title">Dấu hiệu bắt được</h3>
              <ul className="found-list">
                {found.map((f, i) => (
                  <li key={i} className={`found-item found-${f.kind}`}>
                    <span className="found-text">
                      <span className="found-title">{f.kind === 'pattern' ? `Kịch bản: ${f.title}` : f.title}</span>
                      {f.keyword && <span className="found-keyword">“{f.keyword}”</span>}
                    </span>
                    <span className="found-weight mono">+{f.weight}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {axes.length > 0 && (
            <div className="verdict-block">
              <h3 className="verdict-block-title">Kẻ gian đang đánh vào</h3>
              <ul className="axis-chips">
                {axes.map((a) => <li key={a.id || a.label} className="axis-chip">{axisLabel(a.label)}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}

      {!isLink && <HighlightedChat text={inputText} breakdown={breakdown} ignoreDiacritics={result.diacriticsIgnored} />}

      {level === 'safe' && !isLink && guidance?.safeWatch && <p className="result-watch">{guidance.safeWatch}</p>}
      {result.diacriticsIgnored && guidance?.imageCheck?.scoreNote && <p className="tool-tip">{guidance.imageCheck.scoreNote}</p>}
      {isLink && <LinkNotice guidance={guidance} />}

      <AiExplain state={ai} onRun={onRunAi} guidance={guidance} />

      {result.disclaimer && (
        <p className="result-disclaimer"><span className="result-disclaimer-tag">STK sạch ≠ kịch bản sạch</span>{result.disclaimer.replace(/^Lưu ý quan trọng:\s*/, '')}</p>
      )}
      <div className="result-actions">
        <button type="button" className="btn btn-primary" onClick={onViewActions}>Việc nên làm →</button>
        <button type="button" className="btn btn-ghost" onClick={onViewDetail}>Xem chi tiết điểm</button>
      </div>
    </section>
  )
}
