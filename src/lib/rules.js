/**
 * Rule engine — đọc data/signals.json + data/actions.json.
 * Toán KT chỉ sửa file trong /data. CS sửa file này khi đổi cách khớp hoặc schema.
 *
 * Ba lớp:
 * 1. Tín hiệu (`signals`): khớp keyword, cộng `weight`.
 *    Bỏ qua tín hiệu nếu câu chứa keyword cũng chứa cụm ngữ cảnh an toàn:
 *    `safeContext` (dùng chung, ví dụ "không cung cấp cho bất kỳ ai") hoặc `exclude` riêng của tín hiệu.
 * 2. Tổ hợp kịch bản (`patterns`): khi đủ các tín hiệu trong `all` (và ít nhất một trong `any` nếu có),
 *    cộng thêm `bonus` và đưa một dòng vào breakdown với `type: "pattern"`.
 * 3. Điểm = tổng (giới hạn 100), mức theo `thresholds`, nhãn = nhóm A/B/C có tổng cao nhất.
 * 4. Tâm lý (`psychology`): cộng weight của các tín hiệu đã khớp theo `psychologyAxis`, theo thứ tự `psychologyAxes`.
 *
 * Cách khớp keyword:
 * - Theo nguyên từ: "otp" không khớp trong "hotpot". Keyword mở đầu hoặc kết thúc bằng dấu câu
 *   (".xyz", "momo-") thì không xét ranh giới ở phía đó.
 * - Người gõ có dấu chỉ khớp keyword cùng dấu ("gặp" không khớp "gấp"); người gõ không dấu khớp mọi keyword cùng chữ.
 */

const WORD_CHAR = /[\p{L}\p{N}]/u
const FAMILIES = ['A', 'B', 'C']

// Bỏ dấu từng ký tự, giữ nguyên độ dài để vị trí trong bản gốc và bản bỏ dấu trùng nhau.
function stripChar(c) {
  const base = c.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd')
  return base.length === c.length ? base : c
}

function prepare(text) {
  const lower = (text || '').normalize('NFC').toLowerCase()
  let plain = ''
  for (const c of lower) plain += stripChar(c)
  return { lower, plain }
}

function boundaryOk(text, start, end, kw) {
  if (WORD_CHAR.test(kw[0]) && start > 0 && WORD_CHAR.test(text[start - 1])) return false
  if (WORD_CHAR.test(kw[kw.length - 1]) && end < text.length && WORD_CHAR.test(text[end])) return false
  return true
}

function matches(input, keyword) {
  const kw = prepare(keyword)
  if (!kw.plain) return false
  let from = 0
  while (from <= input.plain.length) {
    const i = input.plain.indexOf(kw.plain, from)
    if (i < 0) return false
    const end = i + kw.plain.length
    const span = input.lower.slice(i, end)
    const sameWriting = span === kw.lower || span === kw.plain
    if (sameWriting && boundaryOk(input.lower, i, end, kw.plain)) return true
    from = i + 1
  }
  return false
}

// Tách câu theo dấu kết câu có khoảng trắng phía sau hoặc xuống dòng,
// để dấu chấm trong link ("momo-xacthuc.top") không làm tách câu.
function splitSentences(text) {
  return (text || '')
    .split(/(?<=[.!?;])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(prepare)
}

function findSignalKeyword(sentences, signal, safeContext) {
  const exclude = [...safeContext, ...(signal.exclude || [])]
  for (const sentence of sentences) {
    const keyword = (signal.keywords || []).find((kw) => matches(sentence, kw))
    if (!keyword) continue
    if (exclude.some((ex) => matches(sentence, ex))) continue
    return keyword
  }
  return null
}

function patternMatches(pattern, hitIds) {
  const all = pattern.all || []
  const any = pattern.any || []
  if (all.length === 0 && any.length === 0) return false
  if (!all.every((id) => hitIds.has(id))) return false
  return any.length === 0 || any.some((id) => hitIds.has(id))
}

export function analyzeText(rawText, signalsConfig, actionsConfig) {
  const signalsCfg = signalsConfig || {}
  const actionsCfg = actionsConfig || {}
  const sentences = splitSentences(rawText)
  const safeContext = signalsCfg.safeContext || []
  const breakdown = []
  const familyScores = { A: 0, B: 0, C: 0 }
  let score = 0

  const add = (row) => {
    breakdown.push(row)
    score += row.weight
    if (FAMILIES.includes(row.family)) familyScores[row.family] += row.weight
  }

  for (const signal of signalsCfg.signals || []) {
    const keyword = findSignalKeyword(sentences, signal, safeContext)
    if (!keyword) continue
    add({ id: signal.id, family: signal.family, keyword, weight: signal.weight || 0, type: 'signal' })
  }

  const hits = breakdown.map((b) => b.id)
  const axisOf = Object.fromEntries((signalsCfg.signals || []).map((sg) => [sg.id, sg.psychologyAxis]))
  const hitIds = new Set(hits)
  const patterns = []
  for (const pattern of signalsCfg.patterns || []) {
    if (!patternMatches(pattern, hitIds)) continue
    const bonus = pattern.bonus || 0
    patterns.push({ id: pattern.id, family: pattern.family, label: pattern.label || pattern.id, bonus })
    add({ id: pattern.id, family: pattern.family, keyword: pattern.label || pattern.id, weight: bonus, type: 'pattern' })
  }

  const rawScore = score
  score = Math.min(100, rawScore)
  const { red = 70, yellow = 40 } = signalsCfg.thresholds || {}
  let level = 'safe'
  if (score >= red) level = 'red'
  else if (score >= yellow) level = 'yellow'

  let label = 'SAFE'
  if (level !== 'safe') {
    const top = Object.entries(familyScores).sort((a, b) => b[1] - a[1])[0]
    label = top && top[1] > 0 ? top[0] : 'ALL'
  }

  const psychology = (signalsCfg.psychologyAxes || []).map((axis) => ({
    id: axis.id,
    label: axis.label || axis.id,
    short: axis.short || axis.label || axis.id,
    score: breakdown
      .filter((b) => b.type === 'signal' && axisOf[b.id] === axis.id)
      .reduce((sum, b) => sum + b.weight, 0),
  }))

  const familyKey = FAMILIES.includes(label) ? label : 'SAFE'
  // data/actions.json dùng `actions`; giữ fallback `byFamily` cho schema cũ.
  const byFamily = actionsCfg.actions || actionsCfg.byFamily || {}
  const actions = byFamily[familyKey] || byFamily.SAFE || []

  // Kịch bản (tổ hợp) đứng trước, rồi tới từng tín hiệu.
  const reasons = [
    ...patterns.map((p) => `Kịch bản: ${p.label} (+${p.bonus})`),
    ...breakdown.filter((b) => b.type === 'signal').map((b) => `Phát hiện tín hiệu “${b.keyword}” (+${b.weight})`),
  ].slice(0, 5)

  if (reasons.length === 0) {
    reasons.push('Chưa thấy tín hiệu lừa đảo điển hình trong nội dung')
  }

  return {
    score,
    level,
    label,
    reasons,
    actions: actions.slice(0, 3),
    hits,
    breakdown,
    patterns,
    psychology,
    rawScore,
    capped: rawScore > 100,
    thresholds: { yellow, red },
    disclaimer: actionsCfg.disclaimer || '',
  }
}
