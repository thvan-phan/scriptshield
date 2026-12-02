import { useEffect, useRef, useState } from 'react'
import { IMAGE_ACCEPT, readTextFromImage, readerMode, validateImage } from '../lib/imageReader.js'

// Khung tải ảnh chụp tin nhắn. Chữ đọc được đi vào ô nhập qua onText; người dùng xem và sửa rồi mới chấm.
// Props: guidance (đọc guidance.imageCheck), onText(text).
// Thiếu guidance.imageCheck thì không hiện khối.
export default function ImageUpload({ guidance, onText }) {
  const cfg = guidance && guidance.imageCheck
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [status, setStatus] = useState('idle') // idle | reading | done | error
  const [message, setMessage] = useState('')
  const [dragging, setDragging] = useState(false)
  const [mock, setMock] = useState(false)

  useEffect(() => {
    if (!file) {
      setPreview('')
      return undefined
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  // Dán ảnh (Ctrl/Cmd+V) ở bất kỳ đâu trên trang, kể cả trong ô chat. Chỉ chặn khi clipboard có ảnh,
  // dán chữ vẫn chạy bình thường. Dán xong chỉ chọn ảnh, người dùng vẫn phải bấm "Đọc chữ từ ảnh".
  const pickRef = useRef(null)
  const busyRef = useRef(false)
  busyRef.current = status === 'reading'
  useEffect(() => {
    if (!cfg) return undefined
    function onPaste(e) {
      const items = [...(e.clipboardData?.items || [])]
      const item = items.find((it) => it.kind === 'file' && it.type.startsWith('image/'))
      if (!item) return
      e.preventDefault()
      if (busyRef.current) return
      const blob = item.getAsFile()
      if (!blob) return
      const ext = (blob.type.split('/')[1] || 'png').replace('jpeg', 'jpg')
      const named = new File([blob], blob.name && blob.name !== 'image.png' ? blob.name : `anh-dan.${ext}`, { type: blob.type })
      pickRef.current?.(named)
    }
    document.addEventListener('paste', onPaste)
    return () => document.removeEventListener('paste', onPaste)
  }, [cfg])

  if (!cfg) return null

  function pick(next) {
    if (!next) return
    const invalid = validateImage(next)
    if (invalid) {
      setFile(null)
      setStatus('error')
      setMessage(invalid)
      return
    }
    setFile(next)
    setStatus('idle')
    setMessage('')
    setMock(false)
  }

  function clear() {
    setFile(null)
    setStatus('idle')
    setMessage('')
    setMock(false)
    if (inputRef.current) inputRef.current.value = ''
  }

  async function read() {
    if (!file) return
    setStatus('reading')
    setMessage('')
    const result = await readTextFromImage(file)
    if (result.ok) {
      setStatus('done')
      setMock(Boolean(result.mock))
      setMessage(cfg.readNote || 'Đã đọc chữ từ ảnh. Hãy kiểm tra và sửa nếu sai.')
      onText(result.text)
    } else {
      setStatus('error')
      setMessage(result.error)
    }
  }

  pickRef.current = pick

  function onDrop(e) {
    e.preventDefault()
    setDragging(false)
    pick(e.dataTransfer?.files?.[0])
  }

  return (
    <div className="image-upload">
      <label
        className={`image-drop${dragging ? ' is-dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <input
          ref={inputRef}
          className="image-input"
          type="file"
          accept={IMAGE_ACCEPT.join(',')}
          onChange={(e) => pick(e.target.files?.[0])}
          aria-label="Tải ảnh chụp tin nhắn"
        />
        <span className="image-drop-title">{cfg.title || 'Tải ảnh chụp tin nhắn'}</span>
        {cfg.hint && <span className="image-drop-hint">{cfg.hint}</span>}
      </label>

      {file && (
        <div className="image-selected">
          {preview && <img className="image-thumb" src={preview} alt="Ảnh chụp tin nhắn đã chọn" />}
          <div className="image-selected-body">
            <p className="image-name">{file.name}</p>
            <div className="actions">
              <button type="button" className="btn-primary" onClick={read} disabled={status === 'reading'}>
                {status === 'reading' ? 'Đang đọc…' : 'Đọc chữ từ ảnh'}
              </button>
              <button type="button" className="btn-ghost" onClick={clear} disabled={status === 'reading'}>
                Bỏ ảnh
              </button>
            </div>
          </div>
        </div>
      )}

      {message && (
        <p className={`image-message is-${status}`} role={status === 'error' ? 'alert' : 'status'}>
          {message}
        </p>
      )}
      {mock && (
        <p className="image-message is-mock" role="note">
          Chế độ thử: đây là đoạn chat mẫu, chưa phải chữ đọc từ ảnh thật.
        </p>
      )}
      {status === 'done' && cfg.scoreNote && <p className="image-privacy">{cfg.scoreNote}</p>}
      {cfg.privacy && <p className="image-privacy">{cfg.privacy}</p>}
      {readerMode() === 'unavailable' && !file && cfg.unavailable && (
        <p className="image-privacy">{cfg.unavailable}</p>
      )}
    </div>
  )
}
