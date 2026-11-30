# Timeline & Git — ScriptShield (làm từ đầu)

> Contest: MoMo Tech Contest 2026 · Đội TD26-SUBXU7  
> **Hạn nộp: 03/12/2026** · Demo online giữ đến hết **11/12/2026**  
> Giả định kickoff: **20/11/2026** (2 người: Toán KT + CS). Điều chỉnh ±1 ngày nếu bắt đầu muộn hơn.

Điền vào cột **Mốc thời gian** mục 12 của `ScriptShield-dac-ta-du-an.docx`.

---

## Mốc cứng (không trượt)

| Mốc | Ngày | Việc |
|---|---|---|
| Kickoff | 20/11/2026 | Chốt đề, pain, phạm vi |
| MVP chạy local | ≤ 27/11/2026 | 3 màn + rule + case mẫu |
| Feature freeze | 01/12/2026 | Không thêm tính năng lớn (agent full, family D…) |
| **Nộp bài** | **03/12/2026** | URL demo + slide + khai báo data |
| Giữ demo | → 11/12/2026 | Không gỡ deploy |

---

## Giai đoạn 0 → 11 (deadline từng GĐ)

| GĐ | Giai đoạn | Deadline | Ai |
|---|---|---|---|
| 0 | Chọn đề tài và định vị | **20/11** | Cả đội |
| 1 | Chốt `docs/spec.md` | **21/11** | Lead + CS |
| 2 | Vite + AGENTS + README + `.gitignore` | **21/11** chiều | CS |
| 3 | `signals` / `actions` / `cases` + `rules.js` + App 1 trang | **22–23/11** | Toán KT + CS |
| 4 | Prompt UI + theme MoMo + `prompt-bedrock.txt` | **23–24/11** | CS |
| 5 | Spec Kiro R1–R7 / design / tasks | **24/11** | CS |
| 6 | Engine mở rộng + `guidance.json` + `sources.json` | **25/11** | CS + Toán KT |
| 7 | `styles.css` token + font + `clipboard.js` | **25–26/11** | CS |
| 8 | 20 component (Nav…LlmSlot) | **26–27/11** | CS |
| 9 | Ghép `App.jsx` + build + kiểm A1/B1/C1/S1 | **27/11** | CS |
| 10 | Hero theo case, README agent nhẹ, tinh chỉnh | **28/11** | CS |
| 11 | Data calibrate, link nguồn, LLM (nếu kịp), deploy, slide | **28/11 → 02/12** | Cả đội |
| — | Buffer / nộp | **03/12** | Lead |

**Nếu bắt đầu muộn (vd. 24/11):** gộp GĐ 0–2 trong 1 ngày; GĐ 4–5 song song UI; cắt agent/LLM; ưu tiên deploy + slide trước 02/12.

---

## Timeline up Git (commit theo đợt)

Không cần commit mỗi giờ. **~10 commit có nghĩa** là đủ cho CV + lịch sử đội.

| # | Khi nào (sau GĐ) | Message gợi ý | Nội dung commit |
|---|---|---|---|
| 1 | GĐ 2 xong | `init: Vite React scaffold + README + gitignore` | `package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `.gitignore`, `README.md`, `AGENTS.md` |
| 2 | GĐ 3 xong | `feat: rule engine + signals/actions/cases` | `src/lib/rules.js`, `data/signals.json`, `actions.json`, `cases.json`, App soi tối thiểu |
| 3 | GĐ 4 xong | `docs: UI prompt, Bedrock prompt, design notes` | `docs/spec.md`, `prompt-ui-trang-chu.md`, `prompt-bedrock.txt` |
| 4 | GĐ 6 xong | `feat: score breakdown + guidance/sources data` | `rules.js` mở rộng, `guidance.json`, `sources.json` |
| 5 | GĐ 7 xong | `style: MoMo tokens, fonts, clipboard helper` | `styles.css`, `index.html`, `clipboard.js` |
| 6 | GĐ 8 (bước 1) | `feat(ui): Soi screen components` | Hero, ToolPanel, ResultSummary, Insight, FamilyGuide, ThreeK, Faq, Sources… |
| 7 | GĐ 8 (bước 2–3) | `feat(ui): score detail + action assistant` | ScoreDetail, ScoreBar, ActionAssistant, RefusalCard, EmergencySteps, LlmSlot |
| 8 | GĐ 9 xong | `feat: 3-step App flow + build verified` | `App.jsx`, Stepper, kiểm chứng |
| 9 | GĐ 10 xong | `polish: hero case preview + README agent-lite` | Hero/ChatPreview, README |
| 10 | GĐ 11 / trước nộp | `release: demo deploy + data calibrate + sources` | data đã hiệu chỉnh, README khai báo data, tag `v1.0-contest` |
| (opt) | Nếu kịp LLM | `feat: Bedrock explain via LlmSlot` | API nhỏ + nối UI — **sau** freeze UI |

### Quy ước push

| Nhánh | Dùng |
|---|---|
| `main` | Luôn chạy được `npm run build` |
| `feat/*` | (tuỳ chọn) nhánh ngắn rồi merge |
| Tag | `v1.0-contest` ngày nộp **03/12** |

**Không commit:** `node_modules/`, `dist/`, `.env`, key AWS, `.kiro` tạm nếu đội không muốn public (hoặc giữ spec đã chốt).  
**Nên public trước nộp:** README + `data/` ẩn danh + `src/` — phục vụ CV và BGK.

### Lịch push tối thiểu (2 người)

| Ngày | Push |
|---|---|
| 21/11 | Commit #1 lên GitHub |
| 23/11 | Commit #2 (engine) |
| 25/11 | Commit #4 (guidance) |
| 27/11 | Commit #8 (3 bước chạy) |
| 01/12 | Commit #10 gần final |
| 03/12 | Tag `v1.0-contest` + URL demo trong README |

---

## GĐ 11 — checklist ngày (28/11 → 03/12)

| Ngày | Focus |
|---|---|
| 28/11 | Calibrate A2/B1/C1/C2 trong `data/`; chốt slogan Chậm–Gọi–Giữ hoặc 5–1–0 trong `guidance.json` |
| 29/11 | Kiểm từng link `sources.json`; thử mobile + copy |
| 30/11 | Deploy Vercel/Pages; ghi URL vào README |
| 01/12 | Feature freeze; slide DoD; (optional) Bedrock 1-shot |
| 02/12 | Dry-run demo &lt; 10s; khai báo data thể lệ |
| **03/12** | **Nộp** · không đụng code trừ hotfix gãy demo |

---

## Liên kết

- Đặc tả đầy đủ: `docs/ScriptShield-dac-ta-du-an.docx` (mục 12–15)  
- Spec ngắn: `docs/spec.md`  
- DoD: mở link → case/chat → điểm + breakdown + hành động trong &lt; 10 giây  
