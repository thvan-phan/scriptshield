// Khối "Kẻ lừa đang đánh vào tâm lý nào": biểu đồ radar 5 cạnh từ result.psychology (Engine).
// Vẽ bằng SVG, không thư viện. Bán kính mỗi trục tỉ lệ với trục cao nhất trong kết quả này.
// Không có trục nào > 0 thì bỏ qua khối.

// "Urgency / Áp lực thời gian" → "Áp lực thời gian"
export function axisLabel(label = '') {
  const parts = label.split(' / ')
  return parts[parts.length - 1]
}

// Các trục có điểm, cao nhất trước. Dùng cho dòng tóm tắt ở màn Soi.
export function topAxes(psychology, limit = 3) {
  return (psychology || [])
    .filter((a) => a.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}

// Khung rộng hơn cao để nhãn hai bên không bị cắt.
const WIDTH = 440
const HEIGHT = 330
const CX = WIDTH / 2
const CY = HEIGHT / 2
const RADIUS = 104
const LABEL_GAP = 22
const RINGS = [0.25, 0.5, 0.75, 1]

function point(i, n, ratio) {
  const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n
  return [CX + Math.cos(angle) * RADIUS * ratio, CY + Math.sin(angle) * RADIUS * ratio]
}

const toPoints = (pts) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

function anchorFor(x) {
  if (x < CX - 8) return 'end'
  if (x > CX + 8) return 'start'
  return 'middle'
}

export default function PsychologyRadar({ psychology }) {
  const axes = Array.isArray(psychology) ? psychology : []
  const n = axes.length
  const max = Math.max(0, ...axes.map((a) => a.score))
  if (n < 3 || max === 0) return null

  const dataPts = axes.map((a, i) => point(i, n, a.score / max))
  const summary = axes.map((a) => `${axisLabel(a.label)} ${a.score}`).join(', ')

  return (
    <section className="psychology" aria-labelledby="psychology-title">
      <h2 id="psychology-title" className="section-title">
        Kẻ lừa đang đánh vào <span className="hero-title-accent">tâm lý</span> nào
      </h2>
      <div className="psychology-body">
        <svg
          className="psychology-radar"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`Biểu đồ radar tâm lý: ${summary}`}
        >
          {RINGS.map((r) => (
            <polygon
              key={r}
              className="radar-ring"
              points={toPoints(axes.map((_, i) => point(i, n, r)))}
            />
          ))}
          {axes.map((a, i) => {
            const [x, y] = point(i, n, 1)
            return <line key={a.id} className="radar-axis" x1={CX} y1={CY} x2={x} y2={y} />
          })}
          <g className="radar-data">
            <polygon className="radar-area" points={toPoints(dataPts)} />
            {dataPts.map(([x, y], i) =>
              axes[i].score > 0 ? <circle key={axes[i].id} className="radar-dot" cx={x} cy={y} r="4" /> : null,
            )}
          </g>
          {axes.map((a, i) => {
            const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n
            const x = CX + Math.cos(angle) * (RADIUS + LABEL_GAP)
            const y = CY + Math.sin(angle) * (RADIUS + LABEL_GAP)
            const dy = y < CY - 8 ? -6 : y > CY + 8 ? 12 : 4
            return (
              <text
                key={a.id}
                className={`radar-label${a.score > 0 ? '' : ' is-empty'}`}
                x={x}
                y={y + dy}
                textAnchor={anchorFor(x)}
              >
                <tspan>{a.short || axisLabel(a.label)}</tspan>
                <tspan className="radar-score" x={x} dy="15">
                  {a.score > 0 ? `+${a.score}` : '0'}
                </tspan>
              </text>
            )
          })}
        </svg>
        <ul className="psychology-legend">
          {axes.map((a) => (
            <li key={a.id} className={a.score > 0 ? '' : 'is-empty'}>
              <span>{axisLabel(a.label)}</span>
              <span className="mono">{a.score > 0 ? `+${a.score}` : '0'}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="psychology-note">
        Tính từ các tín hiệu đã khớp, mỗi tín hiệu thuộc một trục tâm lý. Trục cao nhất chạm vòng ngoài cùng.
      </p>
    </section>
  )
}
