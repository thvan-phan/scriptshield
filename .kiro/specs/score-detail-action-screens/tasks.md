# Implementation Plan: Luồng 3 bước Soi → Chi tiết điểm → Trợ lý hành động

## Overview

Thứ tự: mở rộng Engine và data trước, rồi nền CSS và component dùng chung, rồi từng bước, cuối cùng nối trong `App` và kiểm chứng. Mỗi task đứng trên task trước, nên không có code mồ côi. Theo `AGENTS.md`, chỉ sửa `src/`, `index.html` và hai file data mới. Không sửa nội dung `cases.json`, `signals.json`, `actions.json`.

## Tasks

- [x] 1. Mở rộng Engine `analyzeText`
  - [x] 1.1 Thêm `breakdown`, `rawScore`, `capped`, `thresholds` vào kết quả của `src/lib/rules.js`
    - Dùng `find` để lấy keyword khớp thật cho từng signal; mỗi hit đẩy `{ id, family, keyword, weight }` vào `breakdown`
    - Giữ nguyên tên và kiểu các field cũ; `hits` vẫn là mảng id cùng thứ tự với `breakdown`
    - Đổi `reasons` dùng keyword khớp thật thay cho `keywords[0]`
    - Trả `thresholds` là `{ yellow, red }` đúng giá trị đã dùng để phân mức
    - _Requirements: 4.2, 4.3, 6.1, 6.2_
  - [x] 1.2 Kiểm tra Engine bằng một lệnh `node` dùng một lần (không commit)
    - Chạy trên toàn bộ `cases.json`; kiểm Property 1 đến 6
    - So mức nhận được với `expectedLevel` và ghi lại case lệch để báo Toán KT
    - Thử thêm một chuỗi chỉ có URL và một chuỗi tự soạn đạt mức yellow
    - _Requirements: 6.1, 6.2, 7.2_

- [x] 2. Thêm data nội dung mới
  - [x] 2.1 Tạo `data/guidance.json`
    - Gồm `insight`, `threeK` (3 mục), `refusal` (A/B/C/SAFE, mỗi nhóm 1 đến 2 mẫu), `emergency` (`steps` 3 đến 4 mục và `note` không thay tư vấn pháp lý), `faq` (ít nhất 5 câu, gồm câu về lưu chat, dán link không mở trang, và đã lỡ đưa OTP)
    - Không PII, không tên app chat hay ví đối thủ
    - _Requirements: 1.6, 3.1, 5.2, 5.3, 5.4, 6.3, 6.4_
  - [x] 2.2 Tạo `data/sources.json`
    - Mỗi mục có `family`, `title`, `url`, `note`; chỉ ghi tiêu đề, một câu và link
    - Đánh dấu rõ các URL cần Toán KT kiểm tra trước khi nộp
    - _Requirements: 3.1, 6.3_
  - [x] 2.3 Cập nhật `docs/spec.md` cho phần format mới
    - Ghi các field mới của kết quả Engine và hai file data mới
    - _Requirements: 6.2, 6.3_

- [x] 3. Dựng nền giao diện dùng chung
  - [x] 3.1 Thêm font vào `index.html`
    - `preconnect` và `<link>` Google Fonts cho Be Vietnam Pro và IBM Plex Mono
    - _Requirements: 2.2_
  - [x] 3.2 Viết lại `src/styles.css` với design token và style nền
    - Khai báo đủ biến ở `:root` theo `design.md`; comment đầu file nêu cặp font
    - Style nền: container 1120px, nút primary/ghost, chip, tab, focus ring, class `.level-red|yellow|safe`
    - Motion nhẹ (fade-in, chip active, chuyển bước) và khối `prefers-reduced-motion`
    - Loại bỏ màu đỏ-xám và font cũ
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_
  - [x] 3.3 Tạo `src/lib/clipboard.js` với `copyText(text)`
    - Dùng `navigator.clipboard.writeText`; fallback `execCommand('copy')` trên textarea ẩn; trả về kết quả thành công hay thất bại để UI báo
    - _Requirements: 5.2_

- [x] 4. Component layout dùng chung
  - [x] 4.1 Tạo `Nav`, `Stepper`, `Footer`
    - `Nav` có ScriptShield, Soi, FAQ, Nguồn, nút "Soi ngay"; "Soi" active trong cả luồng
    - `Stepper` có 3 nhãn và `aria-current="step"` ở bước hiện tại
    - `Footer` có đội, "MoMo Tech Contest 2026 · DEMO", "Demo · không phải app MoMo", link Nguồn tham khảo
    - _Requirements: 1.1, 1.2, 1.3, 1.6_
  - [x] 4.2 Tạo `LevelBadge` và `EmptyResult`
    - `LevelBadge` hiện mức, điểm /100 và nhãn (`ALL` hiện là "Chung"), dùng font mono cho điểm và nhãn
    - `EmptyResult` có một câu giải thích và nút "Soi lại"
    - _Requirements: 1.5, 3.6, 4.1_

- [x] 5. Bước 1 — Soi (trang chủ)
  - [x] 5.1 Tạo `Hero` và `ChatPreview`
    - `ChatPreview` lấy case A1 từ `cases.json`, chạy `analyzeText` bằng `useMemo`, hiện vài bong bóng cắt từ `text` của case cùng badge điểm và nhãn từ kết quả
    - Hero có CTA "Soi ngay" (cuộn tới `#soi`) và "Xem case mẫu A1" (load A1)
    - _Requirements: 3.1, 3.7, 3.8_
  - [x] 5.2 Tạo `ToolPanel`
    - Tab chat/link, textarea, ô URL, chip sinh từ `cases.json`, nút "Kiểm tra rủi ro" (vô hiệu khi rỗng) và "Xóa"
    - _Requirements: 3.2, 3.3, 3.4, 3.5_
  - [x] 5.3 Tạo `ResultSummary`
    - Hiện `LevelBadge`, 3 đến 5 lý do, disclaimer, hai nút sang bước 2 và 3
    - _Requirements: 3.6_
  - [x] 5.4 Tạo `Insight`, `ThreeK`, `Faq`, `Sources`
    - Đọc từ `guidance.json` và `sources.json`; `Faq` dùng `<details>/<summary>`; component bỏ qua khối khi thiếu dữ liệu
    - Gắn id `soi`, `faq`, `nguon` cho các khối tương ứng
    - _Requirements: 3.1, 5.3, 6.3_

- [x] 6. Bước 2 — Chi tiết điểm
  - [x] 6.1 Tạo `ScoreBar`
    - Thanh 0–100 chia vùng safe, yellow, red; vạch mốc đặt theo `thresholds`; nhãn mốc lấy từ `thresholds`
    - _Requirements: 4.3_
  - [x] 6.2 Tạo `ScoreDetail`
    - `LevelBadge` lớn, `ScoreBar`, bảng breakdown (id, keyword, family, `+weight`), dòng tổng và dòng "giới hạn 100" khi `capped`
    - Trạng thái rỗng khi không có hit; khối `Insight` ngắn; nút "Soi lại" và "Việc nên làm →"
    - Bảng chuyển thành danh sách xếp dọc trên mobile
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

- [x] 7. Bước 3 — Trợ lý hành động
  - [x] 7.1 Tạo `RefusalCard` và `EmergencySteps`
    - `RefusalCard` có văn bản, nút "Sao chép" đổi thành "Đã sao chép" trong 2 giây (dọn timer khi unmount), và hướng dẫn chép tay khi `copyText` thất bại
    - `EmergencySteps` hiện các bước và dòng `note`
    - _Requirements: 5.2, 5.4_
  - [x] 7.2 Tạo `LlmSlot`
    - Props `status` và `text`; nhánh `unavailable` hiện placeholder, nhánh `loading` và `error` đã có sẵn nhưng `App` chưa đặt
    - _Requirements: 5.5_
  - [x] 7.3 Tạo `ActionAssistant`
    - Danh sách 3 hành động từ `result.actions`, `RefusalCard` theo `familyKey`, `ThreeK`, `EmergencySteps`, `LlmSlot`, disclaimer
    - Nút "Soi kịch bản khác" và "Xem lại điểm"
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

- [x] 8. Nối mọi thứ trong `App`
  - [x] 8.1 Viết lại `src/App.jsx` với state `step`, `mode`, `text`, `url`, `result`, `activeCaseId`
    - Hàm `analyze`, `goTo` (cuộn lên đầu), `goHome(anchor)`, `reset`
    - Xóa `result` khi gõ, load case hoặc đổi tab; giữ input khi quay lại bước 1 từ bước 2
    - Render `EmptyResult` khi `step` là 2 hoặc 3 mà `result` là null
    - Truyền `guidance`, `sources`, `signals.thresholds` xuống đúng component
    - _Requirements: 1.1, 1.2, 1.4, 1.5, 3.4, 3.5, 4.6, 5.7, 6.1, 6.4_

- [x] 9. Checkpoint — kiểm chứng toàn bộ
  - [x] 9.1 Chạy `npm run build` và sửa lỗi nếu có
    - _Requirements: 7.1_
  - [x] 9.2 Chạy `npm run dev` và đi hết luồng với case A1, B1, C1, S1 trên desktop và mobile (360px)
    - Kiểm tab link, input rỗng, nút sao chép, nav và stepper ở bước 2 và 3, vào bước 2 khi chưa có kết quả, `prefers-reduced-motion`
    - Báo lại cho bạn: case lệch `expectedLevel`, kết quả của chế độ link, và việc chưa có case yellow
    - _Requirements: 1.1, 1.2, 1.5, 2.4, 2.5, 7.2, 7.3_
  - Nếu có câu hỏi hoặc lỗi chưa rõ, hỏi người dùng trước khi tiếp tục.

- [x] 10. Cập nhật sau kiểm chứng (28–30/11/2026)
  - [x] 10.1 Hero `ChatPreview` đổi theo case đang chọn
    - `Hero` nhận `caseId` (= `activeCaseId`), `ChatPreview` lấy case đó, mặc định A1; header ghi mã case
    - _Requirements: 3.7_
  - [x] 10.2 Đổi "3K" thành "Chậm – Gọi – Giữ"
    - Nội dung trong `guidance.threeK`, tiêu đề `ThreeK`, tài liệu và prompt; giữ tên field `threeK`
    - _Requirements: 3.1, 5.3_
  - [x] 10.3 Tiêu đề mục kiểu hero và Stepper mới
    - `.section-title` đậm, ô vuông hồng; cụm chủ đạo `.hero-title-accent`; `Accent.jsx` cho tiêu đề lấy từ data
    - `Stepper`: số trong vòng tròn, đường nối, bước hiện tại tô hồng và gạch chân
    - _Requirements: 1.7, 2.6_
  - [x] 10.4 UI đọc data chính thức trong `data/`
    - Bỏ import từ `src/demo/`; `guidance.json`, `sources.json` thành bản chính thức; bỏ 4 case tiếng Anh
    - _Requirements: 6.5, 6.6_
  - [x] 10.5 Engine: khớp nguyên từ, phân biệt dấu, không crash khi thiếu config
    - `prepare`, `matches`, `boundaryOk` trong `src/lib/rules.js`; chuẩn hóa NFC
    - _Requirements: 8.1, 8.2, 8.6_
  - [x] 10.6 Engine 3 lớp và data
    - `safeContext`, `exclude`, `patterns`; field mới `patterns`, `breakdown[].type`; `reasons` đặt kịch bản trước
    - Link: bỏ "https://" trơn khỏi `login_la`, thêm `/login`; `link_gia_mao` 30 → 40
    - Tín hiệu mới `nho_chuyen_tien`, `hua_tra`, `ke_kho_tien`; 6 tổ hợp; case mới A6, A7, B6, S5–S11
    - Dòng "Kịch bản" trong bảng breakdown (`.breakdown-pattern`)
    - `scripts/check-cases.mjs` + `npm run check:data`; báo cáo cho Toán KT ở `docs/bao-cao-thay-doi-data-gd3.md`
    - _Requirements: 4.2, 6.2, 6.6, 7.2, 8.3, 8.4, 8.5_
  - [x] 10.7 Chế độ dán link
    - `LinkNotice` (note + nút tra cứu ngoài, chỉ `https://`), `linkTip` dưới ô URL, `result.inputMode` gắn trong `App`
    - _Requirements: 10.1, 10.2, 10.3_
  - [x] 10.8 Không ghi "An toàn" cho mức safe
    - `LevelBadge`: "Chưa thấy dấu hiệu" (0 điểm), "Rủi ro thấp" (> 0); ẩn nhãn `SAFE`; câu nhắc `guidance.safeWatch`
    - _Requirements: 3.6, 3.10, 10.4_
  - [x] 10.9 Radar tâm lý
    - Engine trả `psychology` (có `short`); `PsychologyRadar.jsx` vẽ SVG 5 cạnh + danh sách; dòng "Đánh vào tâm lý" ở màn Soi
    - Thay bản 5 thanh ngang (`PsychologyBars.jsx`, đã xóa)
    - _Requirements: 3.9, 4.7, 9.1, 9.2, 9.3, 9.4, 9.5, 9.6_
  - [x] 10.10 Kiểm chứng lại
    - `npm run check:data` 30/30; `npm run build` thành công; Property 1–5, 9–11 đạt bằng lệnh `node` dùng một lần
    - Chrome headless 1280px và 360px: luồng 3 bước, chế độ link, radar không cắt nhãn, không cuộn ngang, không lỗi console
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

## Notes

- Không có unit test cho component; việc kiểm chứng nằm ở tasks 1.2, 9 và 10.10. Data được kiểm bằng `npm run check:data`.
- `package.json` không thêm dependency nào (chỉ thêm script `check:data`).
- Nhóm 10 có sửa `signals.json` và `cases.json` theo yêu cầu của người dùng ngày 30/11, ngoại lệ so với câu "Không sửa nội dung `cases.json`, `signals.json`" ở phần Overview. Phải báo Toán KT trước khi họ push.
- Task 1.1 ghi "`hits` cùng thứ tự với `breakdown`"; từ task 10.6, `hits` chỉ khớp các dòng `type: "signal"` của `breakdown`.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "2.1", "2.2", "3.1", "3.3"] },
    { "id": 1, "tasks": ["1.2", "2.3", "3.2"] },
    { "id": 2, "tasks": ["4.1", "4.2"] },
    { "id": 3, "tasks": ["5.1", "5.2", "5.3", "5.4", "6.1", "7.1", "7.2"] },
    { "id": 4, "tasks": ["6.2", "7.3"] },
    { "id": 5, "tasks": ["8.1"] },
    { "id": 6, "tasks": ["9.1", "9.2"] },
    { "id": 7, "tasks": ["10.1", "10.2", "10.3", "10.4"] },
    { "id": 8, "tasks": ["10.5"] },
    { "id": 9, "tasks": ["10.6"] },
    { "id": 10, "tasks": ["10.7", "10.8", "10.9"] },
    { "id": 11, "tasks": ["10.10"] }
  ]
}
```
