// Gọi endpoint LLM (API Gateway -> Lambda -> Bedrock). Không bao giờ ném lỗi: luôn trả { ok, data?, error? }.
// Chỉ đọc địa chỉ API và khóa usage plan từ biến môi trường VITE_*. Khóa AWS KHÔNG bao giờ đặt ở frontend:
// biến VITE_* được nhúng vào mã và ai cũng xem được.

export function llmConfig() {
  const e = (typeof import.meta !== 'undefined' && import.meta.env) || {}
  return {
    readUrl: e.VITE_READ_IMAGE_URL || '',
    explainUrl: e.VITE_EXPLAIN_URL || '',
    apiKey: e.VITE_API_KEY || '',
  }
}

export async function postJson(url, body, opts = {}) {
  const { apiKey = llmConfig().apiKey, timeoutMs = 30000, fetchImpl = globalThis.fetch } = opts
  const headers = { 'content-type': 'application/json' }
  if (apiKey) headers['x-api-key'] = apiKey
  try {
    const res = await fetchImpl(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok) return { ok: true, data }
    if (res.status === 429 || res.status === 403) {
      return { ok: false, error: 'Dịch vụ AI đang tạm hết lượt. Hãy thử lại sau.' }
    }
    return { ok: false, error: data.error || 'Dịch vụ AI chưa phản hồi được lúc này.' }
  } catch {
    return { ok: false, error: 'Không kết nối được dịch vụ AI lúc này.' }
  }
}
