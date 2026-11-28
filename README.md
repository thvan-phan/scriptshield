# ScriptShield

Sản phẩm demo **MoMo Tech Contest 2026** 
Soi kịch bản lừa đảo trong chat trước khi user chuyển tiền / đưa OTP / login link lạ.

- Chủ đề: **Chống lừa đảo** (+ Trợ lý AI)
- Stack: **React + JavaScript (Vite)** · rule engine đọc JSON · deploy **AWS Amplify Hosting** 
- AI LLM (Groq/Bedrock): giải thích + gợi ý, **không** thay điểm của rule engine

## Chạy local

```bash
cd scriptshield
npm install
npm run dev
```
Mở URL Vite in ra (thường `http://localhost:5173`).



| Thành viên | Push vào |
|---|---|
| **Toán KT** | `data/cases.json`, `data/signals.json`, `data/actions.json` — xem `instruction.md` |
| **CS** | `src/`, deploy, README kỹ thuật |
| **Lead** | Scope, review DoD |

## Hiện trạng
- 3 màn: **Soi → Chi tiết điểm → Trợ lý hành động**
- **UI đang chạy trên bộ DEMO** ở `src/demo/` (dữ liệu tạm do CS tạo để xem giao diện, chưa phải bản Toán KT). Mọi component đọc qua `src/demo/index.js`
- Rule engine `src/lib/rules.js` chấm điểm từ signals trong bộ demo, chạy offline
- `LlmSlot` là chỗ gắn AI, hiện hiện "Giải thích bằng AI sẽ có ở giai đoạn sau"
- `guidance` (mẫu từ chối, Chậm – Gọi – Giữ, bước khẩn cấp, FAQ) và `sources` (link nguồn, cần Toán KT kiểm tra) cũng nằm trong bộ demo
- **Khi Toán KT xong** `data/*.json`: mở `src/demo/index.js`, đổi 5 dòng import từ `./x.demo.json` sang `../../data/x.json`. Không cần sửa component hay `rules.js`. Xem `data/README.md`

## Tech stack
| Lớp | Công nghệ | Trạng thái |
|---|---|---|
| Frontend | React 18 + Vite 5, JavaScript, một file CSS với design token. Không router, không thư viện UI | Đã làm |
| Font | Be Vietnam Pro, IBM Plex Mono (Google Fonts, thẻ `<link>`) | Đã làm |
| Logic | `src/lib/rules.js` (rule engine) + dữ liệu JSON, chạy hoàn toàn trên trình duyệt, offline được | Đã làm |
| Dữ liệu | `src/demo/*.json` (demo tạm), `data/*.json` (bản Toán KT, đang trống) | Đang chờ Toán KT |
| Hosting | **AWS Amplify Hosting**: nối Git, build `npm run build`, output `dist`, có CI/CD và SSL | Kế hoạch |
| LLM | Amazon Bedrock gọi qua **AWS Lambda + API Gateway** (hoặc Lambda Function URL) | Kế hoạch, chưa làm |
| Giám sát | AWS Budgets, cảnh báo chi phí | Kế hoạch |
| Cơ sở dữ liệu | Không có. Chat người dùng không lưu | |

Bản MVP hiện tại không cần backend. Bedrock chỉ được thêm khi nối LLM, và luôn đi qua Lambda, không để key AWS ở frontend.

**Gói miễn phí AWS** (theo trang AWS, cần kiểm tra lại trước khi dùng): tài khoản mới vào gói Free với 100 USD credit và có thể nhận thêm tới 100 USD, kéo dài tối đa 6 tháng hoặc đến khi hết credit. Amplify Hosting có hạn mức miễn phí hằng tháng cho build, dữ liệu ra và lưu trữ, thừa cho một SPA nhỏ. Bedrock tính theo token và dùng credit, nên cần đặt cảnh báo chi phí.

## Hướng Agent nhẹ 
Một model (Bedrock `Converse` + tool use) chạy vòng lặp ngắn, tối đa 3 vòng.

```
User → Agent
         ├─ scoreScript   → bọc analyzeText (nguồn duy nhất cho điểm, mức, nhãn, breakdown)
         ├─ askUser       → hỏi thêm khi thiếu thông tin (ví dụ đã đưa OTP chưa)
         ├─ getGuidance   → đọc data/guidance.json
         ├─ getSources    → đọc data/sources.json
         └─ Bedrock       → viết giải thích
       → JSON có cấu trúc → UI 3 màn hiện tại render
```

Nguyên tắc:
- **Rule là lõi.** Agent gọi `scoreScript` bắt buộc và không được sửa điểm, mức, nhãn.
- **Luồng cố định là dự phòng.** Agent lỗi, quá 10 giây hoặc mất mạng thì UI chạy bằng rule như hiện tại.
- **Backend nhỏ** (Lambda hoặc API Gateway) chạy vòng lặp agent. Không để key AWS ở frontend.
- **Chống prompt injection.** Nội dung chat là dữ liệu không đáng tin. Đầu ra agent phải qua kiểm tra schema trước khi hiển thị.
- **Demo ổn định.** Case mẫu dùng câu hỏi thêm cố định để kết quả lặp lại được.
- **Quyền riêng tư.** Không lưu chat. Ghi rõ khi gửi nội dung lên model.

Lộ trình:
1. Nối Bedrock vào `LlmSlot` (một lần gọi, có mock để thử).
2. Nếu còn thời gian trước hạn 03/12/2026: thêm vòng lặp agent với `askUser`.


## Timeline & Git

Làm từ đầu → xem **`docs/timeline-git.md`** (deadline từng giai đoạn + lịch commit/push tới hạn **03/12/2026**). Bản Word: `docs/timeline-git.docx` (điền vào mục 12 đặc tả).

## Cấu trúc

```
scriptshield/
  AGENTS.md       ← hướng dẫn ngắn cho AI agent / đội
  docs/
    spec.md       ← spec sản phẩm (input/output/family)
    timeline-git.md ← deadline GĐ 0–11 + mốc up Git
    prompt-bedrock.txt
  .cursor/rules/  ← rule Cursor theo vùng (data/**, src/**)
  data/           ← nội dung & scoring (Toán KT)
  src/            ← React + rules.js (CS)
    demo/       ← bộ dữ liệu DEMO + index.js (điểm đổi nguồn dữ liệu duy nhất)
  HUONG-DAN-PUSH-CHO-BAN-TOAN-KT.md
  README.md
```


## Khai báo dữ liệu
Theo Điều 12.4 Thể lệ. Dữ liệu cuối cùng trong `data/` do thành viên đội (vai trò Toán KT) tự soạn. **Hiện UI đọc bộ demo `src/demo/` do CS tạo tạm, nội dung sao chép từ `data/`. Cập nhật mục này khi chuyển sang `data/` chính thức.** Không dùng dữ liệu của MoMo hay của doanh nghiệp khác, không dùng dữ liệu cá nhân thật.

| Dữ liệu | Nguồn | Phạm vi dùng | Căn cứ |
|---|---|---|---|
| `data/cases.json` (8 case) | Thành viên đội tự soạn, mô phỏng thủ đoạn đã được cảnh báo công khai, không chép nguyên văn từ nguồn nào | Demo và hiệu chỉnh rule | Dữ liệu tổng hợp, ẩn danh, không có dữ liệu cá nhân thật |
| `data/signals.json`, `data/actions.json` | Thành viên đội tự xây keyword, trọng số, hành động | Rule engine, màn hành động | Do đội tạo ra |
| `data/guidance.json` | Thành viên đội tự viết. Quy tắc Chậm – Gọi – Giữ do đội đặt tên và soạn | Nội dung hướng dẫn, FAQ, mẫu từ chối | Do đội tạo ra |
| `data/sources.json` | Link tới bài viết công khai (tiêu đề, một câu, link) | Mục Nguồn tham khảo | Chỉ dẫn link, không sao chép nội dung |

- Công cụ AI hỗ trợ soạn dữ liệu: **[ĐIỀN: có / không; nếu có ghi tên công cụ và phần nào]**. Đội đã rà soát nội dung trước khi nộp.
- Nội dung chat người dùng dán chỉ được xử lý trên trình duyệt, không lưu và không gửi đi ở bản MVP này.


## Ghi chú thể lệ
- Data mẫu tự tạo, ẩn danh, khai ở mục "Khai báo dữ liệu" phía trên
- Không lưu chat người dùng lên server ở MVP này
