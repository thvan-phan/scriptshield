import { useEffect, useRef, useState } from 'react'
import { copyText } from '../lib/clipboard.js'

// Thẻ mẫu tin trả lời (lấy từ guidance.refusal). Nút "Sao chép" đổi thành "Đã sao chép" 2 giây;
// copy thất bại thì chọn sẵn văn bản và nhắc Ctrl/Cmd+C. onChangeSample (tùy chọn) đổi sang mẫu kế tiếp.
export default function RefusalCard({ text, title = 'Trả lời người nhắn', onChangeSample, changeLabel }) {
  const [status, setStatus] = useState('idle') // idle | copied | failed
  const textRef = useRef(null)
  const timerRef = useRef(null)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  if (!text) return null

  async function handleCopy() {
    clearTimeout(timerRef.current)
    const ok = await copyText(text)
    if (ok) {
      setStatus('copied')
      timerRef.current = setTimeout(() => setStatus('idle'), 2000)
      return
    }
    setStatus('failed')
    const node = textRef.current
    if (node && typeof window !== 'undefined' && window.getSelection) {
      const range = document.createRange()
      range.selectNodeContents(node)
      const sel = window.getSelection()
      sel.removeAllRanges()
      sel.addRange(range)
    }
  }

  return (
    <article className="refusal-card">
      <div className="refusal-head">
        <h3 className="refusal-title">{title}</h3>
      </div>
      <p className="refusal-text" ref={textRef} tabIndex={-1}>{text}</p>
      <div className="refusal-actions">
        <button type="button" className="btn btn-ghost refusal-copy" onClick={handleCopy}>
          {status === 'copied' ? 'Đã sao chép' : 'Sao chép'}
        </button>
        {onChangeSample && (
          <button type="button" className="action-link-btn" onClick={onChangeSample}>
            {changeLabel || 'Đổi mẫu khác'}
          </button>
        )}
        <span className="refusal-hint" role="status" aria-live="polite">
          {status === 'failed' ? 'Hãy nhấn Ctrl/Cmd+C' : ''}
        </span>
      </div>
    </article>
  )
}
