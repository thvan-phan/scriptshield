import Accent from './Accent.jsx'
// Khối Chậm – Gọi – Giữ (field threeK trong guidance.json). Dùng lại ở bước 1 và bước 3.
// Props: guidance (data/guidance.json), title (tùy chọn). Thiếu dữ liệu thì bỏ qua khối.
export default function ThreeK({ guidance, title = 'Chậm – Gọi – Giữ: ba việc nên nhớ' }) {
  const items = guidance && Array.isArray(guidance.threeK) ? guidance.threeK : []
  if (items.length === 0) return null

  return (
    <section className="threek" aria-label={title}>
      <h2 className="section-title"><Accent text={title} phrase={title.split(':')[0]} /></h2>
      <ul className="threek-list">
        {items.map((k, i) => (
          <li className="threek-item" key={k.key || i}>
            <span className="threek-key">{k.key}</span>
            <h3 className="threek-title">{k.title}</h3>
            <p>{k.text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
