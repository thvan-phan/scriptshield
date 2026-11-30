import ChatPreview from './ChatPreview.jsx'

export default function Hero({ onLoadSampleA1, caseId }) {
  return (
    <section className="hero" id="top">
      <div className="hero-inner">
        <div className="hero-copy">
          <p className="hero-brand">
            <img
              className="brand-logo brand-logo-lg"
              src="/logo-scriptshield.png"
              alt=""
              width="48"
              height="48"
            />
            <span>ScriptShield</span>
          </p>
          <h1 className="hero-title">
            Tài khoản nhận có thể sạch, nhưng{' '}
            <span className="hero-title-accent">kịch bản bạn đang nghe</span> có thể là
            bẫy!
          </h1>
          <p className="hero-sub">
            Phân tích và bóc tách kịch bản lừa đảo qua tin nhắn, SMS hoặc liên kết đáng ngờ
            trước khi bạn bấm chuyển tiền hay cung cấp OTP.
          </p>
          <div className="hero-cta">
            <a className="btn-primary" href="#soi">
              Soi ngay
            </a>
            <button type="button" className="btn-ghost" onClick={() => onLoadSampleA1?.()}>
              Xem case mẫu
            </button>
          </div>
        </div>
        <div className="hero-visual">
          <ChatPreview caseId={caseId} />
        </div>
      </div>
    </section>
  )
}
