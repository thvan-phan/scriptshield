// Nhờ LLM viết lời giải thích cho kết quả của rule engine. LLM KHÔNG đổi điểm, mức hay nhóm.
import { llmConfig, postJson } from './client.js'
import { signalLabel } from '../signalLabels.js'

export const MAX_TEXT = 4000 // Lambda từ chối nội dung dài hơn

export function explainAvailable(url = llmConfig().explainUrl) {
  return Boolean(url)
}

// Chỉ gửi phần cần thiết, không gửi hành động hay disclaimer.
function slimResult(r) {
  return {
    score: r.score,
    level: r.level,
    label: r.label,
    // Kèm tên dễ hiểu để AI không viết lại mã nội bộ (vay_ho, otp...) vào lời giải thích.
    breakdown: (r.breakdown || []).slice(0, 12).map((b) => (b.type === 'signal' ? { ...b, label: signalLabel(b.id) } : b)),
    patterns: (r.patterns || []).slice(0, 5),
    psychology: r.psychology || [],
  }
}

export async function explainResult(text, result, opts = {}) {
  const url = opts.url ?? llmConfig().explainUrl
  if (!url) return { ok: false, error: 'Giải thích bằng AI chưa được kết nối.' }
  const clean = String(text || '').trim().slice(0, MAX_TEXT)
  if (!clean || !result) return { ok: false, error: 'Chưa có nội dung để giải thích.' }
  const r = await postJson(url, { text: clean, result: slimResult(result) }, opts)
  if (!r.ok) return r
  const out = String(r.data.text || '').trim()
  if (r.data.blocked || !out) return { ok: false, error: 'Không tạo được giải thích phù hợp lúc này.' }
  return { ok: true, text: out }
}
