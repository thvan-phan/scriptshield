const LINKS = [
  { label: 'Soi', anchor: 'soi' },
  { label: 'Thủ đoạn', anchor: 'thu-doan' },
  { label: 'FAQ', anchor: 'faq' },
  { label: 'Nguồn', anchor: 'nguon' },
]

const INFO_PAGES = new Set(['faq', 'nguon', 'thu-doan'])

// step: 'soi' | 'chitiet' | 'hanhdong' | 'faq' | 'nguon' | 'thu-doan'.
// Thủ đoạn / FAQ / Nguồn là trang riêng; Soi về trang chủ.
export default function Nav({ step = 'soi', goHome }) {
  const current = INFO_PAGES.has(step) ? step : 'soi'

  function handle(e, anchor) {
    e.preventDefault()
    if (goHome) goHome(anchor)
  }

  return (
    <nav className="nav" aria-label="Điều hướng chính">
      <a className="nav-brand" href="#soi" onClick={(e) => handle(e, 'soi')}>
        <img
          className="brand-logo"
          src="/logo-scriptshield.png"
          alt=""
          width="36"
          height="36"
        />
        <span>ScriptShield</span>
      </a>
      <div className="nav-links">
        {LINKS.map((l) => (
          <a
            key={l.anchor}
            className={`nav-link${current === l.anchor ? ' active' : ''}`}
            href={`#${l.anchor}`}
            aria-current={current === l.anchor ? 'page' : undefined}
            onClick={(e) => handle(e, l.anchor)}
          >
            {l.label}
          </a>
        ))}
        <a className="btn-primary" href="#soi" onClick={(e) => handle(e, 'soi')}>
          Soi ngay
        </a>
      </div>
    </nav>
  )
}
