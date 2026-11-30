const LINKS = [
  { label: 'Soi', anchor: 'soi', current: true },
  { label: 'FAQ', anchor: 'faq' },
  { label: 'Nguồn', anchor: 'nguon' },
]

// step: 'soi' | 'chitiet' | 'hanhdong'. Ở bước 2/3, bấm mục nav gọi goHome(anchor).
export default function Nav({ step = 'soi', goHome }) {
  function handle(e, anchor) {
    if (step !== 'soi' && goHome) {
      e.preventDefault()
      goHome(anchor)
    }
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
            className={`nav-link${l.current ? ' active' : ''}`}
            href={`#${l.anchor}`}
            // "Soi" active trong cả luồng 3 bước
            aria-current={l.current ? 'page' : undefined}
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
