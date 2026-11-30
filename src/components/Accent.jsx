// Tô màu theme và gạch chân cụm chữ chủ đạo trong tiêu đề (giống tiêu đề hero).
// Nếu không tìm thấy cụm trong text thì hiện text như cũ.
export default function Accent({ text, phrase }) {
  const t = text || ''
  const i = phrase ? t.indexOf(phrase) : -1
  if (i < 0) return t
  return (
    <>
      {t.slice(0, i)}
      <span className="hero-title-accent">{phrase}</span>
      {t.slice(i + phrase.length)}
    </>
  )
}
