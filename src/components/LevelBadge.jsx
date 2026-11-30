const LEVEL_TEXT = {
  red: 'Rủi ro cao',
  yellow: 'Thận trọng',
}

// Mức safe không ghi "An toàn": engine chỉ biết là chưa thấy đủ dấu hiệu.
function safeLevelText(score) {
  return score > 0 ? 'Rủi ro thấp' : 'Chưa thấy dấu hiệu'
}

const FAMILY_NAME = {
  A: 'A · Vay hộ / điểm tín dụng',
  B: 'B · OTP / giả nhân viên',
  C: 'C · Tiền treo / link giả',
  SAFE: 'Chưa thuộc nhóm nào',
  ALL: 'Chung',
}

export function labelText(label) {
  return FAMILY_NAME[label] || label
}

export default function LevelBadge({ level, score, label, size = 'md' }) {
  const lv = LEVEL_TEXT[level] ? level : 'safe'
  const levelText = lv === 'safe' ? safeLevelText(score) : LEVEL_TEXT[lv]
  return (
    <div className={`level-badge level-${lv} level-badge-${size}`}>
      <span className="level-text">{levelText}</span>
      <span className="level-score mono">
        {score}
        <span className="level-score-max">/100</span>
      </span>
      {label !== 'SAFE' && <span className="label-badge mono">{labelText(label)}</span>}
    </div>
  )
}
