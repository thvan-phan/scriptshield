# Design — Luồng 3 bước: Soi → Chi tiết điểm → Trợ lý hành động

Tham chiếu: `requirements.md` (cùng thư mục), `docs/homepage.png`, `docs/prompt-ui-trang-chu.md`, `docs/spec.md`.

> Cập nhật 30/11/2026: đồng bộ với code hiện tại (Engine 3 lớp, radar tâm lý, chế độ link, chữ mức safe, data chính thức trong `data/`).

## Overview

Ứng dụng là một SPA React + Vite không có router. `App` giữ một state `step` và render một trong ba màn. Cả ba màn dùng chung `Nav`, `Stepper` và `Footer`. Mọi con số (điểm, mức, breakdown, tổ hợp kịch bản, trục tâm lý, hành động) đến từ `analyzeText` và `data/*.json`. UI không tự tính hay hardcode.

Quyết định chính:

| Quyết định | Lý do | Phương án đã bỏ |
|---|---|---|
| State trong `App`, không dùng router | Spec cấm thư viện nặng, chỉ có 3 màn, không cần deep link | `react-router`, hash routing |
| Mở rộng `analyzeText` bằng field mới, giữ field cũ | Rule frontend yêu cầu giữ contract | Viết hàm phân tích thứ hai |
| Nội dung tĩnh trong `data/guidance.json`, nguồn trong `data/sources.json` | Rule "không hardcode trong JSX" | Để trong `src/content/*.js` |
| Font qua thẻ `<link>` Google Fonts | Không thêm dependency | `@fontsource` |
| Một file CSS với design token ở `:root` | Dự án nhỏ, theme duy nhất | CSS modules, Tailwind |
| Engine 3 lớp: tín hiệu + ngữ cảnh an toàn + tổ hợp kịch bản | Một từ khóa cộng trọn điểm gây báo nhầm (tin cảnh báo của ngân hàng ra red 80) và bỏ sót kiểu "mượn tiền gấp"; kịch bản nằm ở sự kết hợp | Thêm từ khóa; train model ML; để LLM chấm điểm |
| Mức safe không ghi "An toàn" | Engine chỉ biết là chưa thấy đủ dấu hiệu | Giữ "An toàn" |
| Radar tâm lý bằng SVG thuần | Không thêm thư viện; 5 trục cố định | Thư viện chart; 5 thanh ngang (bản đầu, đã thay) |
| Chế độ link chỉ soi chữ trong URL, kèm lưu ý và nút tra cứu ngoài | Không có cơ sở dữ liệu link độc; spec cấm crawl; dịch vụ chuyên (chongluadao.vn) làm tốt hơn | Gọi Google Safe Browsing (cần backend, chỉ phi thương mại); bỏ hẳn tab link |
| Data chính thức trong `data/`, kiểm bằng `npm run check:data` | Toán KT tự kiểm được sau mỗi lần sửa | Kiểm tay; bộ demo riêng trong `src/demo/` (đã bỏ) |

## Architecture

```mermaid
stateDiagram-v2
    [*] --> Soi
    Soi --> ChiTiet: "Xem chi tiết điểm" (có result)
    Soi --> HanhDong: "Việc nên làm" (có result)
    ChiTiet --> HanhDong: "Việc nên làm"
    ChiTiet --> Soi: "Soi lại" (giữ input)
    HanhDong --> Soi: "Soi kịch bản khác" (xóa input + result)
    HanhDong --> ChiTiet: "Xem lại điểm"
```

Luồng dữ liệu một chiều:

```
cases.json ───┐
signals.json ─┼─► App ──analyzeText──► result (+ inputMode) ─► ResultSummary / ScoreDetail / ActionAssistant
actions.json ─┘    │                     ├─ breakdown, patterns ─► bảng điểm (dòng "Kịch bản")
                   │                     └─ psychology ─────────► PsychologyRadar, dòng "Đánh vào tâm lý"
guidance.json ─────┴──► Insight, FamilyGuide, ThreeK, Faq, ActionAssistant, LinkNotice, safeWatch
sources.json ──────────► Sources
cases.json ────────────► ToolPanel (chip), ChatPreview (theo case đang chọn)
```

## Cấu trúc file

```
index.html                  # preconnect + link Google Fonts
package.json                # script check:data
scripts/
  check-cases.mjs           # chạy mọi case qua Engine, báo FAIL / đạt
data/                       # data chính thức (Toán KT)
  signals.json              # signals, thresholds, psychologyAxes, safeContext, patterns
  cases.json                # case tiếng Việt, expectedLevel, mustHit / mustNotHit
  actions.json              # actions theo family, disclaimer
  guidance.json             # insight, families, threeK, refusal, emergency, faq, safeWatch, linkCheck
  sources.json              # nguồn tham khảo theo family
  README.md                 # hướng dẫn cho Toán KT
src/
  App.jsx                   # state + chọn màn; gắn inputMode vào result
  styles.css                # token + layout + motion
  demo/                     # bản tạm cũ, KHÔNG được import
  lib/
    rules.js                # Engine 3 lớp (xem mục Engine)
    clipboard.js            # copyText(text) với fallback
  components/
    Nav.jsx  Stepper.jsx  Footer.jsx
    Hero.jsx  ChatPreview.jsx
    ToolPanel.jsx  ResultSummary.jsx
    Insight.jsx  FamilyGuide.jsx  ThreeK.jsx  Faq.jsx  Sources.jsx
    ScoreDetail.jsx  ScoreBar.jsx  PsychologyRadar.jsx
    ActionAssistant.jsx  RefusalCard.jsx  EmergencySteps.jsx  LlmSlot.jsx
    LinkNotice.jsx          # lưu ý + nút tra cứu ngoài ở chế độ link
    LevelBadge.jsx          # dùng chung: mức + điểm + nhãn
    Accent.jsx              # tô hồng + gạch chân cụm chữ trong tiêu đề lấy từ data
    EmptyResult.jsx         # trạng thái khi vào bước 2/3 mà chưa có result
```

## Components and Interfaces

### App (state)

```js
step: 'soi' | 'chitiet' | 'hanhdong'
mode: 'chat' | 'link'
text: string        // textarea
url: string         // ô URL
result: (Result & { inputMode: 'chat' | 'link' }) | null
activeCaseId: string | null
```

Hành vi:
- `analyze()`: lấy input theo `mode`, gọi `analyzeText(input, signalsData, actionsData)`, gán `result = { ...kết quả, inputMode: mode }`. Nút bị vô hiệu khi input rỗng sau `trim()`.
- `goTo(step)`: đổi `step` rồi `window.scrollTo({ top: 0 })`.
- `goHome(anchor)`: đặt `step='soi'` rồi cuộn tới `#soi`, `#faq` hoặc `#nguon` sau khi render. Nav và Footer ở bước 2 và 3 dùng hàm này.
- `reset()`: xóa `text`, `url`, `result`, `activeCaseId`.
- Khi đổi input (gõ, load case, đổi tab), `result` bị xóa để không hiện điểm của input cũ. Gõ tay cũng xóa `activeCaseId`.

Khi `step` là `chitiet` hoặc `hanhdong` mà `result === null`, `App` render `EmptyResult` với nút "Soi lại".

### Nav, Stepper, Footer

- `Nav`: ScriptShield, các mục Soi, FAQ, Nguồn, nút "Soi ngay". Mục "Soi" active trong cả 3 bước vì ba bước thuộc luồng Soi.
- `Stepper`: ba bước, mỗi bước là số trong vòng tròn (font mono) và tên, nối bằng đường mảnh. Bước hiện tại có `aria-current="step"`, vòng tròn tô `--momo-pink`, tên gạch chân.
- `Footer`: tên đội · "MoMo Tech Contest 2026 · DEMO", nhãn "Demo · không phải app MoMo", link "Nguồn tham khảo". Tên đội chưa chốt (xem `requirements.md`, mục Còn mở).

### LevelBadge (dùng chung)

Props: `level`, `score`, `label`, `size`.

| Mức | Chữ hiển thị |
|---|---|
| `red` | Rủi ro cao |
| `yellow` | Thận trọng |
| `safe`, `score === 0` | Chưa thấy dấu hiệu |
| `safe`, `score > 0` | Rủi ro thấp |

Nhãn nhóm: A/B/C hiện tên nhóm, `ALL` hiện "Chung", `SAFE` thì ẩn ô nhãn.

### Bước 1

- `Hero`: brand, headline pain, subline, hai CTA ("Soi ngay" cuộn tới `#soi`, "Xem case mẫu" load case A1). Bên phải là `ChatPreview`.
- `ChatPreview`: prop `caseId` (= `activeCaseId`). Lấy case đó từ `cases.json`, nếu không có thì dùng A1. Chạy `analyzeText` bằng `useMemo`, hiện tối đa 3 bong bóng cắt theo câu, kèm badge điểm và nhãn từ kết quả. Header ghi mã case.
- `ToolPanel`: segmented control chat/link, textarea, ô URL, chip case (map từ `cases.json`), nút "Kiểm tra rủi ro" và "Xóa". Prop `linkTip` hiện dưới ô URL ở chế độ link.
- `ResultSummary`: props `result`, `guidance`, `onViewDetail`, `onViewActions`. Hiện `LevelBadge`, dòng "Đánh vào tâm lý" (tối đa 3 trục cao nhất, từ `topAxes`), `reasons`, câu nhắc `guidance.safeWatch` khi mức safe ở chế độ chat, `LinkNotice` ở chế độ link, disclaimer, hai nút sang bước 2 và 3.
- `Insight`, `FamilyGuide`, `ThreeK`, `Faq`, `Sources`: đọc từ `guidance.json` và `sources.json`. `Faq` là accordion dùng `<details>/<summary>`. Tiêu đề lấy từ data dùng `Accent` để tô cụm chủ đạo; nếu không tìm thấy cụm thì hiện chữ bình thường.

### Bước 2 — ScoreDetail

Props: `result`, `guidance`, `onBack`, `onNext`.

- Đầu trang: `LevelBadge` lớn.
- `ScoreBar` (props: `score`, `thresholds`): thanh 0–100 chia ba vùng. Vạch mốc đặt ở `left: yellow%` và `left: red%`, nhãn vạch lấy từ `thresholds`.
- Bảng breakdown, mỗi hàng: tên tín hiệu (`id`), keyword khớp, family, `+weight`. Hàng có `type === 'pattern'` ghi "Kịch bản" ở cột tín hiệu, cột keyword là nhãn kịch bản, có class `breakdown-pattern` (nền hồng nhạt). Hàng cuối là tổng. Khi `capped` là true, hiện "Tổng thô {rawScore}, giới hạn 100".
- Trạng thái rỗng khi `breakdown.length === 0`: một câu giải thích, thanh vẫn hiện ở 0.
- `LinkNotice` khi `result.inputMode === 'link'`.
- `PsychologyRadar` (xem dưới).
- `Insight` ngắn: "STK sạch ≠ kịch bản sạch".
- Nút "Soi lại" (`onBack`) và "Việc nên làm →" (`onNext`).

### PsychologyRadar

Prop: `psychology`. Xuất thêm `axisLabel(label)` (lấy phần tiếng Việt sau " / ") và `topAxes(psychology, limit)`.

- SVG `viewBox` 440 × 330 (rộng hơn cao để nhãn hai bên không bị cắt), tâm giữa khung, bán kính 104.
- Lưới 4 vòng ngũ giác (25/50/75/100%) và 5 trục; trục thứ i ở góc `-90° + i·72°`.
- Đa giác dữ liệu: bán kính trục = `score / max`. Chấm tròn ở trục có điểm.
- Nhãn đỉnh: `short` (hoặc `axisLabel`) và điểm; `text-anchor` theo vị trí trái / giữa / phải.
- Danh sách tên đầy đủ kèm điểm; grid 2 cột từ 768px, xếp dọc trên mobile.
- `role="img"` + `aria-label`; hiệu ứng `radar-grow`, tắt khi `prefers-reduced-motion`.
- Trả `null` khi ít hơn 3 trục hoặc không trục nào > 0.

### Bước 3 — ActionAssistant

Props: `result`, `guidance`, `onRestart`, `onBack`.

- Danh sách đúng 3 hành động: `result.actions` (đã `slice(0, 3)` ở Engine).
- `RefusalCard` × (1 đến 2): lấy từ `guidance.refusal[familyKey]`. Nút "Sao chép" gọi `copyText`, đổi nhãn thành "Đã sao chép" trong 2 giây (dọn timer khi unmount).
- `ThreeK`: khối Chậm – Gọi – Giữ, dùng lại component của bước 1 (tên field `threeK` giữ nguyên để không đổi schema).
- `EmergencySteps`: 3 đến 4 bước từ `guidance.emergency.steps`, cộng dòng `guidance.emergency.note`.
- `LlmSlot`: props `status` và `text`. `unavailable` hiện placeholder; `loading`, `error`, `ready` có sẵn nhưng `App` chưa đặt.
- `result.disclaimer` ở cuối khối hành động.
- Nút "Soi kịch bản khác" (`onRestart`) và "Xem lại điểm" (`onBack`).

`familyKey` = `result.label` nếu thuộc A/B/C, ngược lại `SAFE`.

### LinkNotice

Prop: `guidance`. Hiện `guidance.linkCheck.note` và các nút từ `linkCheck.lookup` (chỉ URL bắt đầu bằng `https://`, `target="_blank"`, `rel="noopener noreferrer"`). Thiếu `note` thì trả `null`.

## Engine: `src/lib/rules.js`

Chỉ thêm, không đổi tên hay kiểu field cũ.

### Khớp keyword

- `prepare(text)`: chuẩn hóa NFC, chữ thường, tạo bản bỏ dấu cùng độ dài (bỏ dấu từng ký tự) để vị trí trong bản gốc và bản bỏ dấu trùng nhau.
- `matches(input, keyword)`: tìm keyword (bỏ dấu) trong input (bỏ dấu); chỉ chấp nhận khi đoạn gốc tương ứng **giống hệt keyword** hoặc **giống bản không dấu** (người gõ không dấu), và qua kiểm ranh giới từ (`[\p{L}\p{N}]`). Đầu hoặc cuối keyword là dấu câu thì bỏ kiểm ranh giới phía đó.
- `splitSentences(text)`: tách theo dấu `. ! ? ;` có khoảng trắng phía sau, hoặc xuống dòng (dấu chấm trong link không tách câu).

### Ba lớp

1. **Tín hiệu:** với mỗi signal, tìm câu đầu tiên có keyword khớp mà không chứa cụm nào trong `safeContext` hoặc `signal.exclude`. Khớp thì thêm `{ id, family, keyword, weight, type: 'signal' }` vào `breakdown`.
2. **Tổ hợp:** với mỗi pattern, nếu mọi id trong `all` có trong hits và (nếu `any` không rỗng) ít nhất một id trong `any` có trong hits, thêm `{ id, family, keyword: label, weight: bonus, type: 'pattern' }` vào `breakdown` và `{ id, family, label, bonus }` vào `patterns`.
3. **Điểm:** `rawScore` = tổng weight trong `breakdown`; `score = min(100, rawScore)`; mức theo `thresholds`; nhãn = family A/B/C có tổng (tín hiệu + bonus) cao nhất, không có thì `ALL`, mức safe thì `SAFE`.

`psychology`: theo thứ tự `psychologyAxes`, mỗi trục `{ id, label, short, score }` với `score` = tổng weight các dòng `type: 'signal'` có `psychologyAxis` trùng trục.

`reasons`: kịch bản trước ("Kịch bản: {label} (+bonus)"), rồi tín hiệu ("Phát hiện tín hiệu “{keyword}” (+weight)"), tối đa 5. Không có gì thì "Chưa thấy tín hiệu lừa đảo điển hình trong nội dung".

`signalsConfig` hoặc `actionsConfig` là `null` thì coi như object rỗng, không ném lỗi.

### Kết quả trả về

| Field | Kiểu | Ý nghĩa |
|---|---|---|
| `score`, `level`, `label`, `reasons`, `actions`, `hits`, `disclaimer` | như cũ | Contract cũ. `hits` chỉ gồm id tín hiệu |
| `breakdown` | `{id, family, keyword, weight, type}[]` | Tín hiệu (`signal`) và tổ hợp (`pattern`) đã khớp |
| `patterns` | `{id, family, label, bonus}[]` | Tổ hợp kịch bản đã khớp; đầu vào chính cho LLM sau này |
| `psychology` | `{id, label, short, score}[]` | Điểm theo 5 trục tâm lý |
| `rawScore` | number | Tổng trước khi cap |
| `capped` | boolean | `rawScore > 100` |
| `thresholds` | `{yellow, red}` | Ngưỡng đã dùng, để UI vẽ vạch mốc |

## Data Models

`data/signals.json` (rút gọn):

```json
{
  "thresholds": { "yellow": 40, "red": 70 },
  "psychologyAxes": [{ "id": "trap", "label": "Trap / Bẫy OTP, QR & link độc", "short": "Bẫy mã / link" }],
  "safeContext": ["cho bất kỳ ai", "không bao giờ yêu cầu", "tuyệt đối không"],
  "signals": [{ "id": "otp", "family": "B", "weight": 35, "psychologyAxis": "trap",
                "keywords": ["otp", "mã otp"], "exclude": ["mã đơn hàng", "mã số sinh viên"] }],
  "patterns": [{ "id": "gia_danh_doi_ma", "family": "B", "bonus": 20,
                 "all": ["gia_momo_bank", "otp"], "label": "Giả danh nhân viên + đòi mã OTP" }]
}
```

`data/cases.json` (một case):

```json
{ "id": "S5", "title": "...", "family": "SAFE", "expectedLevel": "safe", "lang": "vi",
  "scamDna": "None", "mustNotHit": ["otp", "bao_mat"], "text": "..." }
```

`data/guidance.json`:

```json
{
  "version": "1.0",
  "insight": { "title": "...", "body": "...", "compare": [{ "label": "...", "text": "..." }] },
  "families": { "title": "...", "intro": "...", "items": [{ "code": "A", "name": "...", "text": "..." }] },
  "threeK": [{ "key": "1", "title": "Chậm", "text": "..." }],
  "refusal": { "A": ["..."], "B": ["..."], "C": ["..."], "SAFE": ["..."] },
  "emergency": { "steps": ["...", "...", "..."], "note": "..." },
  "faq": [{ "q": "...", "a": "..." }],
  "safeWatch": "...",
  "linkCheck": { "note": "...", "tip": "...", "lookup": [{ "label": "...", "url": "https://..." }] }
}
```

`data/sources.json`:

```json
{ "version": "1.0", "reviewNote": "...", "sources": [{ "family": "A", "title": "...", "url": "https://...", "note": "..." }] }
```

Ràng buộc nội dung: không PII, không tên app chat hay ví đối thủ, mỗi family có 1 đến 2 mẫu từ chối, `emergency.steps` có 3 đến 4 mục, `faq` có ít nhất 5 câu. Mỗi tín hiệu phải có `psychologyAxis`. Với `sources.json`, chỉ ghi tiêu đề, một câu và link; Toán KT kiểm link trước khi nộp.

## Design token và CSS

`:root` khai báo các biến ở R2, giá trị lấy từ `docs/prompt-ui-trang-chu.md`: `--momo-pink: #A50064`, `--momo-pink-hover: #8B0054`, `--momo-pink-soft: #FCE8F2`, `--danger: #D92D20`, `--warning: #DC6803`, `--safe: #079455`, cùng `--bg`, `--text`, `--text-muted`, `--border`, `--font-display`, `--font-body`, `--font-mono`. Comment đầu file nêu cặp font: Be Vietnam Pro và IBM Plex Mono.

Quy ước:
- Class mức rủi ro dùng `.level-red|yellow|safe` và đọc màu từ biến `--danger|--warning|--safe`.
- Container tối đa 1120px. Layout mobile-first, hero, breakdown và radar chuyển sang hai cột từ 768px.
- Bảng breakdown trên mobile chuyển thành danh sách xếp dọc, để không cuộn ngang. Dòng kịch bản: `.breakdown-pattern`.
- Tiêu đề mục `.section-title`: đậm, ô vuông hồng phía trước; cụm chủ đạo `.hero-title-accent` (hồng, gạch chân dày).
- Radar: `.radar-ring`, `.radar-axis`, `.radar-area` (hồng, trong suốt 18%), `.radar-dot`, `.radar-label`; danh sách `.psychology-legend`.
- Chế độ link: `.link-notice` (viền trái `--warning`), `.tool-tip`. Câu nhắc safe: `.result-watch`.
- Motion: `fade-in` hero, `:active` cho chip, chuyển bước bằng fade ngắn, accordion mở bằng `details`, radar `radar-grow`. Khối `@media (prefers-reduced-motion: reduce)` tắt animation và transition.
- Focus ring rõ cho nút, chip, tab, `summary`.

## Error Handling

| Tình huống | Xử lý |
|---|---|
| Input rỗng | Nút "Kiểm tra rủi ro" bị vô hiệu |
| Vào bước 2 hoặc 3 khi `result` là null | `EmptyResult` + nút "Soi lại" |
| `breakdown` rỗng | Bước 2 hiện trạng thái rỗng, ẩn radar; bước 3 dùng nhóm SAFE |
| `label === 'ALL'` | Hiện nhãn là "Chung", hành động và mẫu từ chối dùng nhóm SAFE |
| `rawScore > 100` | Hiện dòng "giới hạn 100" |
| Tin cảnh báo chính thức nhắc "OTP", "mật khẩu" | `safeContext` bỏ qua tín hiệu trong câu đó |
| Link không có dấu hiệu | Ghi "Chưa thấy dấu hiệu" kèm `LinkNotice`, không ghi "An toàn" |
| `navigator.clipboard` không có hoặc bị từ chối | `copyText` thử `execCommand('copy')`; nếu vẫn lỗi, chọn sẵn văn bản và hiện "Hãy nhấn Ctrl/Cmd+C" |
| `signalsConfig` / `actionsConfig` là null | Engine coi như rỗng, trả điểm 0, không crash |
| LLM lỗi (sau này) | `LlmSlot` hiện thông báo ngắn; rule không bị ảnh hưởng |
| `guidance.json` hoặc `sources.json` thiếu mục | Component bỏ qua khối đó, không crash |

Giới hạn đã biết:
- Keyword "gửi mã", "mật khẩu" vẫn rộng; `exclude` chỉ chặn các ngữ cảnh đã liệt kê.
- Link rút gọn đứng một mình ra safe 25 (cố ý: link rút gọn chưa chắc là lừa đảo).
- `safeContext` không được chứa cụm kẻ lừa cũng hay nói ("không cung cấp"); case B6 canh lỗi này.

## Testing Strategy

Không viết unit test cho component. Kiểm chứng theo R7:
1. `npm run build` phải thành công.
2. `npm run check:data` (file `scripts/check-cases.mjs`): chạy mọi case trong `cases.json`, kiểm `expectedLevel`, nhóm (với case lừa đảo), `mustHit`, `mustNotHit`; thoát mã 1 nếu có case sai. Mục tiêu: 100% case đạt.
3. Chạy trên trình duyệt (Chrome headless qua DevTools Protocol, script dùng một lần không commit): đi hết luồng với A1/A6/A7, B1/B6, C1, S1/S5, chế độ link với link báo và link đăng nhập giả; kiểm console không lỗi, không cuộn ngang, nhãn radar không bị cắt ở 1280px và 360px.
4. Kiểm tay: nút sao chép trên trình duyệt thật (headless không cấp quyền clipboard), `prefers-reduced-motion`.

## Lệch so với requirements cần lưu ý

- R1.2 yêu cầu mục nav của bước hiện tại active. Nav chỉ có Soi, FAQ, Nguồn, nên `Stepper` đánh dấu bước 2 và 3. Nav giữ "Soi" active trong cả luồng.
- R1.3: `Footer.jsx` vẫn ghi mã đội cũ cho tới khi chốt tên đội.

## Correctness Properties

Các điều kiện phải đúng với mọi input hợp lệ. Property 1–6 và 9–12 kiểm được bằng `npm run check:data` hoặc lệnh `node` dùng một lần.

### Property 1: Điểm khớp breakdown

Tổng `weight` trong `breakdown` (gồm cả dòng `pattern`) bằng `rawScore`, và `score` bằng `min(100, rawScore)`.

**Validates: Requirements 4.2, 6.1**

### Property 2: Mức phụ thuộc điểm và ngưỡng

`level` chỉ được xác định bởi `score` và `thresholds`: `red` khi `score >= red`, `yellow` khi `score >= yellow`, ngược lại `safe`.

**Validates: Requirements 4.3**

### Property 3: Breakdown khớp hits

Các dòng `type === 'signal'` trong `breakdown`, lấy `id`, bằng `hits`, cùng thứ tự. Các dòng `type === 'pattern'` khớp `patterns`, cùng thứ tự.

**Validates: Requirements 6.2, 8.4**

### Property 4: Keyword hiển thị là keyword thật

Mỗi `keyword` của dòng `signal` là một phần tử của `keywords` của signal tương ứng; mỗi `keyword` của dòng `pattern` là `label` của pattern đó.

**Validates: Requirements 4.2**

### Property 5: Hành động đúng family

`actions.length <= 3`, và hành động lấy đúng nhóm family của `label` (nhóm `SAFE` khi `label` không phải A/B/C).

**Validates: Requirements 5.1**

### Property 6: Contract cũ không đổi

Các field `score`, `level`, `label`, `reasons`, `actions`, `hits`, `disclaimer` giữ nguyên tên và kiểu.

**Validates: Requirements 6.2**

### Property 7: Không hiện kết quả cũ

Sau khi đổi input hoặc đổi tab, màn hình không còn `result` của input trước đó.

**Validates: Requirements 3.4**

### Property 8: Không render điểm khi chưa có kết quả

Với `result === null`, bước 2 và 3 không render điểm hay breakdown.

**Validates: Requirements 1.5**

### Property 9: Ngữ cảnh an toàn

Nếu mọi câu chứa keyword của một tín hiệu đều chứa cụm trong `safeContext` hoặc `exclude` của nó, tín hiệu đó không có trong `hits`.

**Validates: Requirements 8.3**

### Property 10: Tổ hợp chỉ khớp khi đủ tín hiệu

Một pattern có trong `patterns` khi và chỉ khi mọi id trong `all` có trong `hits` và (nếu `any` không rỗng) ít nhất một id trong `any` có trong `hits`.

**Validates: Requirements 8.4**

### Property 11: Tâm lý khớp tín hiệu

Tổng `score` của mọi trục trong `psychology` bằng tổng `weight` của các dòng `signal` có `psychologyAxis` thuộc `psychologyAxes`. Bonus tổ hợp không được tính.

**Validates: Requirements 9.1**

### Property 12: Không ghi "An toàn"

Với mọi Kết quả mức `safe`, UI hiện "Chưa thấy dấu hiệu" (0 điểm) hoặc "Rủi ro thấp" (> 0 điểm), không bao giờ "An toàn".

**Validates: Requirements 3.6, 10.4**
