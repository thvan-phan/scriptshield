import Accent from './Accent.jsx'
// Giải thích nhãn A/B/C cho người dùng. Đọc từ guidance.families.
export default function FamilyGuide({ guidance }) {
  const families = guidance && guidance.families
  if (!families || !Array.isArray(families.items) || families.items.length === 0) return null

  return (
    <section className="family-guide" id="nhom-kich-ban" aria-labelledby="family-guide-title">
      <h2 id="family-guide-title" className="section-title">
        <Accent text={families.title || 'Ba nhóm kịch bản'} phrase="kịch bản" />
      </h2>
      {families.intro && <p className="family-guide-intro">{families.intro}</p>}
      <div className="family-guide-grid">
        {families.items.map((item) => (
          <article className="family-guide-card" key={item.code}>
            <p className="family-guide-code mono">
              Nhóm {item.code}
            </p>
            <h3 className="family-guide-name">{item.name}</h3>
            <p className="family-guide-text">{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
