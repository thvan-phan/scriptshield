// step + goHome: ở bước 2/3, link "Nguồn tham khảo" quay về trang Soi rồi cuộn tới #nguon.
export default function Footer({ step = 'soi', goHome }) {
  function onSources(e) {
    if (step !== 'soi' && goHome) {
      e.preventDefault()
      goHome('nguon')
    }
  }

  return (
    <footer className="footer">
      <p>Đội TD26-SUBXU7 · MoMo Tech Contest 2026 · DEMO</p>
      <p>
        <span className="footer-demo">Demo · không phải app MoMo</span>
        {' · '}
        <a className="footer-link" href="#nguon" onClick={onSources}>
          Nguồn tham khảo
        </a>
      </p>
    </footer>
  )
}
