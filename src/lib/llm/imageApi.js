// Gửi ảnh chụp tin nhắn tới endpoint đọc chữ. Chỉ nhận lại chữ; việc chấm điểm do rule engine làm.
import { llmConfig, postJson } from './client.js'

const MAX_SIDE = 1600

// Thu nhỏ ảnh và đổi sang JPEG trước khi gửi: giới hạn kích thước yêu cầu của Lambda khoảng 6 MB,
// base64 làm ảnh nặng thêm khoảng 33%.
async function prepare(file, maxSide = MAX_SIDE) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff' // JPEG không có nền trong suốt
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return { image: btoa(binary), mediaType: 'image/jpeg' }
}

export async function readImageViaApi(file, opts = {}) {
  const url = opts.url ?? llmConfig().readUrl
  if (!url) return { ok: false, error: 'Tính năng đọc chữ từ ảnh chưa được kết nối.' }
  let payload
  try {
    payload = await prepare(file)
  } catch {
    return { ok: false, error: 'Không xử lý được ảnh này. Hãy thử ảnh khác.' }
  }
  // Script mới có thể gọi Bedrock 2 lần (retry JSON) + sửa dấu → timeout 60s.
  const r = await postJson(url, payload, { timeoutMs: 60000, ...opts })
  if (!r.ok) return r
  return { ok: true, text: String(r.data.text || ''), notice: r.data.notice ? String(r.data.notice) : undefined }
}
