import { highlightRanges } from '../lib/rules.js'
import { signalLabel } from '../lib/signalLabels.js'
// Đoạn chat đã soi: tô sáng đúng các từ khóa mà bộ quy tắc đã bắt, như bút dạ quang trên giấy.
// Dòng "Bạn:" (lời của chính người dùng) hiện mờ vì không được chấm.
// Props: text, breakdown (result.breakdown), ignoreDiacritics.
export default function HighlightedChat({ text, breakdown, ignoreDiacritics = false }) {
  const signals = (breakdown || []).filter((b) => b.type === 'signal')
  if (!text || !signals.length) return null
  const byKeyword = new Map(signals.map((b) => [b.keyword, b]))
  const { text: nfc, ranges, skipped } = highlightRanges(text, [...byKeyword.keys()], ignoreDiacritics)
  if (!ranges.length) return null
  // Hai loại đoạn không chồng nhau: từ khóa (trong dòng được chấm) và dòng "Bạn:" bị bỏ qua.
  const spans = [
    ...ranges.map((r) => ({ ...r, kind: 'mark' })),
    ...skipped.map((r) => ({ ...r, kind: 'self' })),
  ].sort((a, b) => a.start - b.start)
  const parts = []
  let pos = 0
  spans.forEach((sp, i) => {
    if (sp.start > pos) parts.push(nfc.slice(pos, sp.start))
    const piece = nfc.slice(sp.start, sp.end)
    if (sp.kind === 'self') {
      parts.push(<span key={i} className="hl-self">{piece}</span>)
    } else {
      const b = byKeyword.get(sp.keyword)
      parts.push(<mark key={i} className="hl" title={`${signalLabel(b.id)} (+${b.weight})`}>{piece}</mark>)
    }
    pos = sp.end
  })
  if (pos < nfc.length) parts.push(nfc.slice(pos))
  return (
    <figure className="hl-chat">
      <figcaption className="hl-chat-cap">
        Đoạn chat đã soi · <mark className="hl hl-sample">tô sáng</mark> là chỗ bộ quy tắc bắt được
        {skipped.length > 0 && <> · <span className="hl-self">dòng mờ</span> là lời của bạn, không chấm</>}
      </figcaption>
      <div className="hl-chat-body">{parts}</div>
    </figure>
  )
}
