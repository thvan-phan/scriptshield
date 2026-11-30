const STEPS = [
  { key: 'soi', n: 1, label: 'Soi' },
  { key: 'chitiet', n: 2, label: 'Chi tiết điểm' },
  { key: 'hanhdong', n: 3, label: 'Hành động' },
]

export default function Stepper({ step = 'soi' }) {
  return (
    <ol className="stepper" aria-label="Các bước">
      {STEPS.map((s) => (
        <li key={s.key} aria-current={s.key === step ? 'step' : undefined}>
          <span className="stepper-num mono">{s.n}</span>
          <span className="stepper-label">{s.label}</span>
        </li>
      ))}
    </ol>
  )
}
