// Đồng hồ nửa vòng 0–100: ba vùng theo ngưỡng (mờ) + cung điểm theo màu mức rủi ro + số điểm ở giữa.
// Props: score, level ('red'|'yellow'|'safe'), thresholds ({yellow, red}).
const R = 80
const CX = 100
const CY = 96
const clamp = (n) => Math.max(0, Math.min(100, Number(n) || 0))
// Điểm trên cung: 0 ở bên trái, 100 ở bên phải.
function point(v) {
  const a = Math.PI * (1 - clamp(v) / 100)
  return [CX + R * Math.cos(a), CY - R * Math.sin(a)]
}
function arc(from, to) {
  const [x1, y1] = point(from)
  const [x2, y2] = point(to)
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`
}
export default function RiskGauge({ score, level, thresholds }) {
  const s = clamp(score)
  const y = clamp(thresholds?.yellow ?? 40)
  const r = clamp(thresholds?.red ?? 70)
  const [nx, ny] = point(s)
  return (
    <svg className={`gauge gauge-${level}`} viewBox="0 0 200 112" role="img" aria-label={`Điểm rủi ro ${s} trên 100`}>
      <path className="gauge-zone gauge-zone-safe" d={arc(0, y)} />
      <path className="gauge-zone gauge-zone-yellow" d={arc(y, r)} />
      <path className="gauge-zone gauge-zone-red" d={arc(r, 100)} />
      {s > 0 && <path className="gauge-value" d={arc(0, s)} pathLength="100" style={{ '--len': s }} />}
      <circle className="gauge-dot" cx={nx} cy={ny} r="7" />
      <text className="gauge-score" x={CX} y={CY - 8} textAnchor="middle">{s}</text>
      <text className="gauge-max" x={CX} y={CY + 12} textAnchor="middle">/ 100 điểm</text>
    </svg>
  )
}
