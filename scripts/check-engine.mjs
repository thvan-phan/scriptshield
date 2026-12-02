// Kiểm tra tùy chọn `ignoreDiacritics` của rule engine. Chạy: npm run check:engine
// Tùy chọn này chỉ dành cho chữ do LLM đọc từ ảnh (hay sai dấu). Chữ gõ tay luôn chấm theo dấu như cũ.
import { readFileSync } from 'node:fs'
import { analyzeText, highlightRanges } from '../src/lib/rules.js'

const load = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'))
const signals = load('signals.json')
const actions = load('actions.json')
const { cases = [] } = load('cases.json')
const run = (text, ignoreDiacritics) => analyzeText(text, signals, actions, { ignoreDiacritics })
const ids = (r) => new Set([...r.hits, ...r.patterns.map((p) => p.id)])

let failed = 0
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? '  ' + extra : ''}`)
  if (!ok) failed++
}

// Chữ Nova Pro trả về cho ảnh mẫu (sai dấu ở cả 4 dòng)
const nova = `Đối phương: Chào anh chi, tôi là nhận viên ngân hàng bên bờ phần giải ngân.
Đối phương: Hồ sơ vày của anh chi đã được duyệt, cần xác minh trong 5 phút.
Bạn: Minh cần làm gì vậy?
Đối phương: Anh chi đọc giúp tôi mã OTP vừa gửi về điện thoại.`
const strict = run(nova, false)
const lenient = run(nova, true)
check('chữ sai dấu, chấm theo dấu: mất tín hiệu giả danh', !ids(strict).has('gia_momo_bank') && strict.score === 75, `điểm ${strict.score}`)
check('chữ sai dấu, bỏ qua dấu: khớp đủ tín hiệu và kịch bản', ids(lenient).has('gia_momo_bank') && ids(lenient).has('gia_danh_doi_ma') && lenient.score === 100, `điểm ${lenient.score}`)
check('cờ diacriticsIgnored phản ánh đúng', strict.diacriticsIgnored === false && lenient.diacriticsIgnored === true)
check('không truyền tùy chọn thì như cũ', analyzeText(nova, signals, actions).score === 75 && analyzeText(nova, signals, actions).diacriticsIgnored === false)

// Cái giá đã biết: "gặp" bị tính như "gấp" khi bỏ qua dấu
const gap = 'Mai mình gặp nhau ở quán cà phê nhé'
check('chữ gõ tay: "gặp" không bị tính là "gấp"', run(gap, false).score === 0)
check('bỏ qua dấu: "gặp" bị tính là "gấp" (cái giá đã biết, +15, dưới ngưỡng vàng)', run(gap, true).score === 15 && run(gap, true).level === 'safe')

// Ngữ cảnh an toàn vẫn hoạt động khi sai dấu
const warn = 'Ngân hàng X: Tuyệt đối khồng cung cấp mã OTP cho bất kỳ ai, kể cả nhân viên ngân hàng.'
check('tin cảnh báo sai dấu vẫn được bỏ qua nhờ safeContext', run(warn, true).score === 0, `điểm ${run(warn, true).score}`)

// "otp" không khớp trong "hotpot" kể cả khi bỏ qua dấu (vẫn khớp theo nguyên từ)
check('khớp nguyên từ vẫn giữ: "hotpot" không khớp "otp"', !ids(run('Tối nay đi ăn hotpot nhé', true)).has('otp'))

// Chỉ chấm phía đối phương: bỏ dòng "Bạn:" khi đoạn chat có nhãn người nói
const roleA = 'Đối phương: Chào em, chị bên ngân hàng đây.\nĐối phương: Em đọc giúp chị mã OTP vừa gửi về nhé, gấp lắm.\nBạn: Dạ chị đợi em chút.'
const roleB = 'Đối phương: Chào em, cuối tuần đi cà phê không?\nĐối phương: Ok vậy hẹn em thứ bảy nha.\nBạn: Ủa sao bên ngân hàng cứ nhắn đòi mã OTP của em gấp vậy, em có đưa đâu.\nBạn: Mà chị chuyển khoản giúp em tiền điện được không, mai em trả.'
check('vai: từ khóa ở "Đối phương" vẫn được chấm', run(roleA, false).score === 50, `điểm ${run(roleA, false).score}`)
check('vai: từ khóa chỉ ở "Bạn" không được chấm', run(roleB, false).score === 0, `điểm ${run(roleB, false).score}`)
check('vai: chữ từ ảnh (bỏ qua dấu) cũng bỏ dòng "Bạn"', run(roleB, true).score === 0, `điểm ${run(roleB, true).score}`)
check('vai: "Bạn thân:" là đối phương, vẫn được chấm', run('Bạn thân: Chuyển khoản giúp tao 2 triệu, mai tao trả\nBạn: Để xem đã', false).score > 0)
check('vai: không có nhãn thì chấm cả đoạn như cũ', run('Em đọc giúp chị mã OTP nhé, gấp lắm', false).score === 50)
check('vai: chỉ toàn dòng "Bạn:" thì giữ nguyên', run('Bạn: Đọc mã OTP cho tôi gấp', false).score === 50)
check('vai: tin nhiều dòng của "Bạn" bị bỏ cả dòng nối tiếp', run('Đối phương: Chào em\nBạn: Ủa có chuyện gì\ncứ đòi mã OTP gấp vậy', false).score === 0)
check('vai: tin nhiều dòng của "Đối phương" vẫn chấm dòng nối tiếp', run('Bạn: Chào chị\nĐối phương: Chị bên ngân hàng\nem đọc mã OTP gấp nhé', false).score === 50)
check('vai: "BẠN :" viết hoa, có cách vẫn là chính mình', run('Đối phương: Chào em\nBẠN : đòi mã OTP gấp vậy', false).score === 0)
check('vai: link "https://" không bị coi là nhãn người nói', run('Bạn: vào https://bit.ly/abc gấp', false).score > 0)

// Tô sáng dùng cùng quy tắc vai: không tô trong dòng "Bạn:"
const hlText = 'Đối phương: Em đọc mã OTP giúp chị nhé\nBạn: Sao lại đòi mã OTP?'
const hl = highlightRanges(hlText, ['otp'])
check('tô sáng: chỉ tô "OTP" ở dòng Đối phương, dòng Bạn nằm trong skipped',
  hl.ranges.length === 1 && hl.ranges[0].start < hlText.indexOf('\n') && hl.skipped.length === 1 && hl.skipped[0].start === hlText.indexOf('\n') + 1)
check('tô sáng: không nhãn thì không có skipped', highlightRanges('Đọc mã OTP gấp', ['otp']).skipped.length === 0)

// Tín hiệu bổ sung 02/12/2026: một tín hiệu đứng riêng trong câu đời thường không được vượt ngưỡng vàng
const everyday = [
  'Chị: Em chia sẻ màn hình cuộc họp giúp chị với.',
  'Anh: Tối nay xem phim về viện kiểm sát hay lắm.',
  'Huy: Phim này có cảnh công an bắt đường dây rửa tiền.',
  'Bố: Con cài phần mềm diệt virus cho máy bố nhé.',
  'Linh: Tuần sau lớp mình đóng phí đào tạo ở phòng giáo vụ trường.',
  'Hà: Em trúng thưởng vòng quay ở siêu thị được cái nồi cơm.',
  'Bạn: Tài khoản thứ ba của mình là tài khoản tiết kiệm.',
  'Mẹ: Con gửi ảnh cưới cho cô dì chú bác xem với nhé.',
  'Anh: Bên mình làm dịch vụ chuyển tiền quốc tế có giấy phép, phí niêm yết ở quầy.',
  'Chị: Em hỗ trợ thanh toán ở quầy thu ngân ca chiều nhé.',
]
const fp = everyday.filter((t) => run(t, false).level !== 'safe' || run(t, true).level !== 'safe')
check(`câu đời thường có từ khóa mới: không câu nào vượt ngưỡng vàng (${everyday.length} câu)`, fp.length === 0, fp.join(' | '))
const rank = { safe: 0, yellow: 1, red: 2 }
const scams = [
  ['giả công an ép chuyển tiền', 'Đối phương: Tôi là công an, chị liên quan vụ án rửa tiền, chuyển toàn bộ tiền vào tài khoản tạm giữ ngay.', 'red'],
  ['dụ cài app rồi đòi OTP', 'Đối phương: Chị cài app theo link này rồi đọc mã OTP cho em để cập nhật định danh.', 'red'],
  ['việc làm đòi nộp phí trước', 'Đối phương: Việc nhẹ lương cao, nộp phí trước 300k để nhận nhiệm vụ, làm nhanh trong hôm nay.', 'red'],
  ['đầu tư cam kết lãi, nạp vốn', 'Đối phương: Sàn đầu tư cam kết lãi mỗi tuần, anh nạp vốn 5 triệu là có lời ngay.', 'yellow'],
  ['đe dọa phát tán ảnh kèm link', 'Đối phương: Không chuyển tiền tôi sẽ phát tán hình ảnh nhạy cảm của anh, link thanh toán bit.ly/x1', 'red'],
]
for (const [name, text, exp] of scams) {
  const r = run(text, false)
  check(`thủ đoạn mới: ${name} ít nhất mức ${exp}`, rank[r.level] >= rank[exp], `${r.score} ${r.level}`)
}

// 30 case mẫu: bỏ qua dấu không được làm đổi mức
let levelChanged = 0, labelChanged = 0, extraHits = 0, mustNotViolated = []
for (const c of cases) {
  const a = run(c.text, false), b = run(c.text, true)
  if (a.level !== b.level) levelChanged++
  if (a.label !== b.label) labelChanged++
  extraHits += b.hits.filter((h) => !a.hits.includes(h)).length
  for (const id of c.mustNotHit || []) if (ids(b).has(id)) mustNotViolated.push(`${c.id}:${id}`)
}
check(`${cases.length} case mẫu: bỏ qua dấu không đổi mức nào`, levelChanged === 0, `đổi mức ${levelChanged}, đổi nhóm ${labelChanged}, tín hiệu thêm ${extraHits}`)
console.log(`     mustNotHit bị vi phạm khi bỏ qua dấu: ${mustNotViolated.length ? mustNotViolated.join(', ') : 'không có'}`)

console.log(failed ? `\n${failed} phép thử sai` : '\nTất cả đạt')
process.exit(failed ? 1 : 0)
