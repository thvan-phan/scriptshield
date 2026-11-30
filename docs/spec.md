# Spec sản phẩm — ScriptShield

> Đọc file này trước khi sửa UI / rule / data / LLM.  
> Contest: MoMo Tech Contest 2026 · TD26-SUBXU7 · Hạn nộp **03/12/2026**

## Chủ đề thể lệ

- **Chính:** Chống lừa đảo  
- **Phụ (khai thêm):** Trợ lý AI (giải thích + hành động / copy tin từ chối)

## Pain chính (social)

Người dùng **không thiếu cảnh báo STK** — họ thiếu lớp bảo vệ lúc đang bị dụ trong **hội thoại** (tin người + áp lực GẤP + STK vẫn “sạch” → vẫn mất tiền).

Insight chốt (slide + UI):

> *STK sạch ≠ kịch bản sạch. ScriptShield soi lớp hội thoại.*

Pain phụ được phép nhắc (không mở product full): deepfake/giả NV, gen Z + link lạ, hoảng sau khi đã đưa OTP/vay.

## Định vị vs sản phẩm tham khảo

- Tham khảo UX giáo dục: [Lá Chắn Số — Mắt Thấy Tin Chưa](https://lachansovn.com/mat-thay-tin-chua) (quét link, xử lý khi đã lỡ).  
- **Không clone** thành nền tảng phòng thủ số rộng (tin giả báo chí, quiz cộng đồng, deepfake detector…).  
- USP ScriptShield = **fintech / ví–NH**: family A/B/C + điểm giải thích được + trợ lý “nói không” trong chat.

## Người dùng

- User ví điện tử / fintech — dán chat hoặc link trước khi chuyển tiền / OTP / login.  
- (Optional) Góc “Người thân” / Ops CS — cùng engine, UI khác.

---

## Theme UI

- Cảm hứng **màu MoMo**: primary `#A50064`, soft `#FCE8F2`, CTA hồng + chữ trắng.
- Tag nhỏ trên UI: “Demo · không phải app MoMo chính thức”.
- Chi tiết font/CSS: `docs/prompt-ui-trang-chu.md`.

## UI — 3 màn bắt buộc (+ 1 optional)

| # | Màn | Nội dung |
|---|---|---|
| 1 | **Soi** | Dán **chat** và/hoặc **link URL**; case mẫu; điểm + nhãn + disclaimer STK |
| 2 | **Chi tiết điểm** | Breakdown từng tín hiệu hit + weight; thanh tiến tới ngưỡng 40/70 |
| 3 | **Trợ lý hành động** | 3 việc nên làm; nút **copy** tin từ chối; AI giải thích (khi có LLM); rút gọn **Chậm – Gọi – Giữ**; block ngắn “đã lỡ thì làm gì” |
| 4 | **Nguồn / Ops** *(optional)* | Tab nguồn: link báo cáo công khai theo family; hoặc UI triage ticket CS |

Insight “STK vs kịch bản” gắn dưới kết quả màn 1 hoặc 2 — **không** cần màn riêng.

---

## Input

- Text chat / SMS / tin nhắn (không nêu tên app chat/ví đối thủ trên UI)  
- **URL / link** (ô riêng hoặc trích từ chat) — rule family C, **không crawl** trang  
- Nút load case từ `data/cases.json`

## Output (bắt buộc)

```text
[Nhãn: A | B | C | SAFE]
[Điểm 0–100] — safe | yellow | red (UI: safe 0 điểm = "Chưa thấy dấu hiệu", safe 1–39 = "Rủi ro thấp", yellow = "Thận trọng", red = "Rủi ro cao")
[Vì sao — từ hits, tối đa 5]
[Breakdown tín hiệu — id / keyword / +weight]
[3 hành động + copy tin từ chối nếu có]
[Disclaimer: STK nhận có thể vẫn "sạch"]
```

UI **không** ghi "An toàn" cho mức safe: engine chỉ biết là chưa thấy đủ dấu hiệu. Mức safe ở chế độ chat kèm câu nhắc `guidance.safeWatch`; ở chế độ link kèm khối `guidance.linkCheck`.

### Kết quả Engine (`analyzeText` trong `src/lib/rules.js`)

Các field cũ giữ nguyên tên và kiểu. Các field mới chỉ được thêm vào:

| Field | Kiểu | Ý nghĩa |
|---|---|---|
| `breakdown` | `{id, family, keyword, weight, type}[]` | Mỗi tín hiệu hit (`type: "signal"`, keyword khớp thật) và mỗi tổ hợp kịch bản khớp (`type: "pattern"`, `keyword` = nhãn kịch bản, `weight` = bonus). Rỗng khi không có hit |
| `patterns` | `{id, family, label, bonus}[]` | Các tổ hợp kịch bản đã khớp. Đầu vào chính cho LLM giải thích sau này |
| `psychology` | `{id, label, short, score}[]` | Điểm theo 5 trục tâm lý, thứ tự theo `psychologyAxes`: cộng weight các tín hiệu đã khớp theo `psychologyAxis` (không gồm bonus tổ hợp). UI vẽ radar 5 cạnh ở màn Chi tiết điểm và một dòng "Đánh vào tâm lý" ở màn Soi |
| `rawScore` | number | Tổng weight trước khi cap 100 |
| `capped` | boolean | `true` khi `rawScore > 100` |
| `thresholds` | `{yellow, red}` | Ngưỡng dùng để phân mức (40/70), để UI vẽ vạch mốc trên thanh điểm |

`reasons` vẫn là mảng chuỗi (tối đa 5): các kịch bản khớp đứng trước, rồi tới từng tín hiệu. `hits` chỉ gồm id tín hiệu, không gồm id tổ hợp.

## Data files

| File | Nội dung | Dùng ở |
|---|---|---|
| `data/signals.json` | Tín hiệu, keyword, weight, family | Engine |
| `data/actions.json` | Hành động theo family | Màn 3 |
| `data/cases.json` | Case mẫu + `expectedLevel` | Màn 1, calibrate |
| `data/guidance.json` | Nội dung hướng dẫn tĩnh (mới) | Màn 1, 3 |
| `data/sources.json` | Nguồn tham khảo công khai (mới) | Tab Nguồn |

`data/guidance.json`:

```json
{
  "version": "1.0",
  "insight": { "title": "", "body": "", "compare": [{ "label": "", "text": "" }] },
  "threeK": [{ "key": "1", "title": "Chậm", "text": "" }],
  "refusal": { "A": [""], "B": [""], "C": [""], "SAFE": [""] },
  "emergency": { "steps": ["", "", ""], "note": "" },
  "faq": [{ "q": "", "a": "" }],
  "safeWatch": "",
  "linkCheck": { "note": "", "tip": "", "lookup": [{ "label": "", "url": "https://" }] }
}
```

- `insight`: khối "STK sạch ≠ kịch bản sạch" (tiêu đề, nội dung, so sánh hai cách kiểm tra).
- `threeK`: 3 mục Chậm / Gọi / Giữ (quy tắc do đội đặt tên).
- `refusal`: 1–2 mẫu tin từ chối cho mỗi family A/B/C/SAFE (nút Sao chép ở màn 3).
- `emergency`: 3–4 bước "đã lỡ thì làm gì" + `note` không thay tư vấn pháp lý.
- `faq`: ít nhất 5 câu hỏi thường gặp.
- `safeWatch`: câu nhắc hiện khi kết quả mức safe ở chế độ chat (điểm thấp chưa có nghĩa là an toàn).
- `linkCheck`: chữ cho chế độ "Dán link". `note` hiện dưới kết quả (không mở link, không tra cơ sở dữ liệu link độc); `tip` hiện dưới ô URL; `lookup` là nút mở trang tra cứu bên ngoài (chỉ link `https://`, không gọi API).

`data/sources.json`:

```json
{ "version": "1.0", "sources": [{ "family": "A", "title": "", "url": "https://", "note": "" }] }
```

- Chỉ ghi tiêu đề, một câu mô tả và link; không chép nguyên bài.
- Mỗi mục có thêm `publisher` (đơn vị đăng), `published` (ngày đăng, `null` nếu không chắc) và `checkedAt` (ngày kiểm link). UI chỉ đọc `family`, `title`, `url`, `note`; ba khóa mới để trình bày nguồn xác thực.
- Chỉ đưa vào nguồn đã **mở và đọc được**, mô tả (`note`) chỉ nêu điều bài thật sự nói. Kết quả kiểm tra và nguồn đã loại: `docs/kiem-tra-nguon-tham-khao.md`. Toán KT mở lại từng link trước khi nộp.
- Cả hai file: không PII, không tên app chat/ví đối thủ. Component bỏ qua khối nếu thiếu mục, không crash.

## Family (không thêm D/E trước khi A/B/C đủ)

| Mã | Kịch bản | Tín hiệu chính |
|---|---|---|
| A | Vay hộ / tăng điểm CIC | vay hộ, CIC, quét QR trả, thưởng |
| B | OTP giải ngân / giả NVNH–MoMo | OTP, giải ngân, giả nhân viên |
| C | Tiền treo / login web giả / **link lạ** | bị treo, link, http(s), bit.ly, đăng nhập |
| SAFE | Không lừa / chưa đủ tín hiệu | điểm &lt; yellow |

Ý tưởng cạnh tranh (data, không đổi mã family):

- ≥1 case **chuỗi** A→B hoặc A→C  
- ≥4 case mỗi A/B/C; ≥2–3 SAFE  
- Không PII thật  

## Công thức rule
1. Chuẩn hóa text (lowercase, NFC; so thêm bản bỏ dấu). Tách câu theo dấu kết câu và xuống dòng.  
2. **Tín hiệu:** khớp `keywords` theo **nguyên từ** → cộng `weight`. Người gõ có dấu chỉ khớp keyword cùng dấu ("gặp" không khớp "gấp"); người gõ không dấu khớp mọi keyword cùng chữ.  
3. **Ngữ cảnh an toàn:** bỏ qua tín hiệu nếu câu chứa keyword cũng chứa một cụm trong `safeContext` (dùng chung, ví dụ "cho bất kỳ ai", "không bao giờ yêu cầu") hoặc trong `exclude` của chính tín hiệu (ví dụ `otp` bỏ qua "mã đơn hàng").  
4. **Tổ hợp kịch bản (`patterns`):** khi đủ mọi tín hiệu trong `all` (và ít nhất một trong `any` nếu có) → cộng `bonus`, thêm một dòng `type: "pattern"` vào breakdown.  
5. URL: "https://" trơn không cộng điểm. Chỉ cộng khi có đặc điểm đáng ngờ (link rút gọn, tên miền lạ, punycode `xn--`, thương hiệu trong tên miền phụ, đường dẫn `/login`).  
6. Điểm = tổng (cap 100). Ngưỡng: `yellow ≥ 40`, `red ≥ 70`.  
7. Nhãn = family A/B/C có tổng (tín hiệu + bonus) cao nhất. Actions từ `data/actions.json`.

Schema thêm trong `data/signals.json`:

```json
{
  "psychologyAxes": [{ "id": "trap", "label": "Trap / Bẫy OTP, QR & link độc", "short": "Bẫy mã / link" }],
  "safeContext": ["cho bất kỳ ai", "không bao giờ yêu cầu"],
  "signals": [{ "id": "otp", "family": "B", "weight": 35, "psychologyAxis": "trap",
                "keywords": ["otp"], "exclude": ["mã đơn hàng"] }],
  "patterns": [{ "id": "gia_danh_doi_ma", "family": "B", "bonus": 20,
                 "all": ["gia_momo_bank", "otp"], "any": [], "label": "Giả danh nhân viên + đòi mã OTP" }]
}
```

- `psychologyAxes`: 5 trục (urgency, authority, greed, fear, trap). `short` là tên ngắn trên radar. **Mỗi tín hiệu phải có `psychologyAxis`** thuộc một trong 5 trục, nếu không sẽ không lên radar.

Case trong `data/cases.json` có thể thêm `mustHit` / `mustNotHit` (id tín hiệu hoặc tổ hợp). Kiểm tra toàn bộ: `npm run check:data` (mức, nhóm, mustHit, mustNotHit; thoát mã 1 nếu có case sai).

Trọng số (Toán KT): gán theo mức nguy hiểm → calibrate trên `expectedLevel` của case (đỏ ≥70, SAFE &lt;40).

## AI trên web (giai đoạn 2)

- **Có:** LLM (Bedrock/Groq) = trợ lý giải thích + tinh chỉnh hành động / copy text.  
- **Không:** AgentCore Runtime full, multi-agent, tự duyệt web.  
- Rule **luôn** là nguồn score; LLM lỗi → vẫn hiện kết quả rule.  
- Prompt: `docs/prompt-bedrock.txt`  
- Roadmap slide (không bắt buộc code): sau contest agent gọi tool `score_rules`.

## Nguồn / bài báo trên web

- Tab hoặc section **Nguồn**: tiêu đề + 1 câu + **link** (không paste full bài — bản quyền).  
- Data: `data/sources.json` (family, title, url, note); xem mục "Data files".  
- Câu README/slide: thủ đoạn tham khảo nguồn công khai; hội thoại demo do đội tạo.

## Ngoài scope (cấm scope creep)

- Family D/E mới; clone Lá Chắn Số; quiz/cam kết cộng đồng  
- Crawl/fetch nội dung URL; VirusTotal full; detect deepfake video  
- Chặn OTP trong MoMo; đọc SMS máy; train model lớn  
- Deploy AgentCore/MOCA cho MVP nộp bài  

## DoD demo

BGK mở link (hoặc local) → &lt;10s: chọn case hoặc dán chat/link → thấy nhãn + điểm + breakdown + hành động (+ AI nếu đã gắn). Demo online giữ đến hết 11/12/2026.
