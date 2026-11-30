// Kiểm tra data/cases.json với rule engine. Chạy: npm run check:data
// Mỗi case phải ra đúng expectedLevel; case lừa đảo phải ra đúng nhóm (family).
// mustHit / mustNotHit (tùy chọn): id tín hiệu hoặc tổ hợp phải có / không được có.
import { readFileSync } from 'node:fs'
import { analyzeText } from '../src/lib/rules.js'

const load = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'))
const signals = load('signals.json')
const actions = load('actions.json')
const { cases = [] } = load('cases.json')

let failed = 0
for (const c of cases) {
  const r = analyzeText(c.text, signals, actions)
  const ids = new Set([...r.hits, ...r.patterns.map((p) => p.id)])
  const errors = []
  if (r.level !== c.expectedLevel) errors.push(`mức ${r.level}, kỳ vọng ${c.expectedLevel}`)
  if (c.expectedLevel !== 'safe' && c.family !== 'SAFE' && r.label !== c.family) {
    errors.push(`nhóm ${r.label}, kỳ vọng ${c.family}`)
  }
  for (const id of c.mustHit || []) if (!ids.has(id)) errors.push(`thiếu ${id}`)
  for (const id of c.mustNotHit || []) if (ids.has(id)) errors.push(`không được có ${id}`)
  const summary = `${c.id.padEnd(4)} ${r.level.padEnd(6)} ${String(r.score).padStart(3)} ${r.label.padEnd(4)} ${[...ids].join(', ') || '-'}`
  if (errors.length) {
    failed++
    console.log(`FAIL ${summary}\n     → ${errors.join('; ')}`)
  } else {
    console.log(`ok   ${summary}`)
  }
}
console.log(`\n${cases.length - failed}/${cases.length} case đạt`)
process.exit(failed ? 1 : 0)
