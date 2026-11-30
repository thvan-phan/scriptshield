/**
 * Sao chép văn bản vào clipboard.
 * Thử Clipboard API trước, sau đó fallback execCommand('copy') trên textarea ẩn.
 * Trả về Promise<boolean>: true nếu thành công, false nếu thất bại (UI tự báo).
 */
function legacyCopy(text) {
  if (typeof document === 'undefined' || !document.body) return false
  const ta = document.createElement('textarea')
  ta.value = text
  ta.setAttribute('readonly', '')
  ta.setAttribute('aria-hidden', 'true')
  ta.style.position = 'fixed'
  ta.style.top = '0'
  ta.style.left = '-9999px'
  ta.style.opacity = '0'
  document.body.appendChild(ta)
  try {
    ta.focus()
    ta.select()
    ta.setSelectionRange(0, text.length)
    return document.execCommand('copy') === true
  } catch {
    return false
  } finally {
    document.body.removeChild(ta)
  }
}

export async function copyText(text) {
  const value = String(text ?? '')
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value)
      return true
    }
  } catch {
    // bị từ chối hoặc không khả dụng: chuyển sang fallback
  }
  return legacyCopy(value)
}
