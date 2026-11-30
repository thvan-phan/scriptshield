# Hướng dẫn mở rộng data (dành cho Toán KT)

Mục tiêu: thêm nhiều case và tín hiệu mà **không làm engine báo nhầm hoặc bỏ sót**. Toán KT chỉ sửa `data/`. Mọi lần sửa phải chạy `npm run check:data` và ra đủ case đạt trước khi push.

Cách engine chấm điểm đầy đủ ở `docs/spec.md` (mục "Công thức rule"). Tóm tắt để viết data cho đúng:

- Engine tách chat thành câu, tìm **keyword nguyên từ** trong từng câu. Gõ có dấu chỉ khớp keyword cùng dấu ("gặp" không khớp "gấp"), gõ không dấu khớp mọi keyword cùng chữ.
- Mỗi tín hiệu khớp thì cộng `weight`. Câu nào chứa cụm trong `safeContext` hoặc `exclude` của tín hiệu thì tín hiệu bị bỏ qua.
- Khi đủ tín hiệu trong `patterns` thì cộng thêm `bonus`.
- Điểm tối đa 100. `yellow` từ 40, `red` từ 70. Nhóm (A/B/C) là nhóm có tổng điểm cao nhất.

---

## 1. Hiện trạng data (đo ngày 30/11/2026)

| Mục | Số lượng |
|---|---|
| Case | 30 (A 7, B 6, C 6, SAFE 11) |
| Mức kỳ vọng | red 14 · yellow 5 · safe 11 |
| Tín hiệu | 14, tổng 357 keyword |
| Tổ hợp kịch bản (`patterns`) | 6 |
| Case có `mustHit` / `mustNotHit` | 4 / 6 |

**Chỗ còn mỏng** (ưu tiên bổ sung):

| Thiếu | Chi tiết |
|---|---|
| Tín hiệu ít case canh | `bao_mat` 2 case, `link_rut_gon` 2 case, `nho_chuyen_tien` 2, `hua_tra` 2, `ke_kho_tien` 2 |
| Tổ hợp chỉ có 1 case | `nho_chuyen_tien_gap`, `ke_kho_nho_chuyen` |
| Case sát ngưỡng | Chỉ có 3 case sát ngưỡng đỏ (70): A6 65, B1 75, C3 65. **Chưa có case nào ở vùng 30–50** để thử ranh giới vàng (40) |
| Case viết tắt, teencode, không dấu | Gần như chưa có. Người dùng thật hay gõ "ck giúp", "tk", "ko", "dc", "gui ma otp" |
| Case một câu ngắn | Hầu hết case dài 4 dòng. Người dùng thật hay dán 1–2 câu |
| Chế độ dán link | Chưa có bộ link mẫu riêng (xem mục 7) |

---

## 2. Quy trình thêm một case (làm đúng thứ tự)

1. **Chọn thủ đoạn từ nguồn công khai** (các nguồn trong `data/sources.json`, đã kiểm link). Viết lại bằng lời của mình, **không chép nguyên văn**, và **không PII** (tên thật, số điện thoại, số tài khoản, CCCD).
2. **Viết hội thoại** ngắn, giống cách người thật nhắn. Một case = một kịch bản.
3. **Quyết định `expectedLevel` trước khi chạy engine.** Tự hỏi: "nếu người dùng gặp tin này, mức nào là đúng?". Không lấy điểm engine ra rồi gán lại cho khớp, vì như vậy case không còn kiểm tra được gì.
4. Chạy `npm run check:data`.
5. Nếu `FAIL`: **sửa data** (keyword, weight, `exclude`, `patterns`), không sửa `expectedLevel` cho vừa. Chỉ đổi `expectedLevel` khi bạn nhận ra mình đánh giá sai ban đầu, và ghi lý do trong ghi chú commit.
6. Chạy lại toàn bộ để chắc **các case cũ không bị lệch** (đây là bước dễ quên nhất, vì thêm keyword mới thường làm case SAFE cũ báo nhầm).

### Mẫu một case

```json
{
  "id": "A8",
  "title": "Người quen nhờ chuyển hộ tiền",
  "family": "A",
  "expectedLevel": "yellow",
  "lang": "vi",
  "scamDna": "Trap + Urgency",
  "mustHit": ["nho_chuyen_tien"],
  "mustNotHit": ["otp"],
  "source": "https://...",
  "text": "Bạn thân: Ck giúp tao 500k nha, mai tao trả.\nBạn: Ủa sao vậy?"
}
```

| Trường | Bắt buộc | Ý nghĩa |
|---|---|---|
| `id` | có | Mã chữ + số, duy nhất. A/B/C/S theo nhóm |
| `title` | có | Tên ngắn, hiện trên chip (bị cắt ở 22 ký tự, nên đặt phần quan trọng lên đầu) |
| `family` | có | `A`, `B`, `C` hoặc `SAFE` |
| `expectedLevel` | có | `red`, `yellow` hoặc `safe` |
| `text` | có | Nội dung chat. Xuống dòng bằng `\n` |
| `lang` | nên | Hiện chỉ dùng `vi` |
| `scamDna` | nên | Mô tả các đòn tâm lý (Urgency, Authority, Greed, Fear, Trap). Chỉ để tham khảo, engine không đọc |
| `mustHit` | nên có | Tín hiệu hoặc tổ hợp **phải** khớp. Dùng để chắc case bắt đúng vì lý do đúng |
| `mustNotHit` | **bắt buộc với case SAFE khó** | Tín hiệu **không được** khớp. Đây là công cụ canh báo nhầm |
| `source` | nên (đề xuất) | URL bài viết công khai mô tả thủ đoạn. Engine bỏ qua, dùng để trình bày nguồn xác thực. Cần CS cập nhật `docs/spec.md` nếu dùng |

---

## 3. Các loại case nên thêm (ưu tiên từ trên xuống)

### Ưu tiên 1: SAFE khó (chống báo nhầm), thêm khoảng 6–8 case

Đây là lỗi dễ bị ban giám khảo phát hiện nhất: họ dán một tin thật và thấy bị báo đỏ. Mỗi case SAFE khó **phải có `mustNotHit`**.

| Tình huống thật | Dễ báo nhầm vì | `mustNotHit` gợi ý |
|---|---|---|
| Tin OTP thật từ ngân hàng: "Mã OTP của bạn là ..., không chia sẻ cho ai" | có "OTP", "không chia sẻ" | `otp`, `bao_mat` |
| Hóa đơn điện, nước, internet từ nhà cung cấp | "thanh toán", "hạn" | `gap`, `tien_treo` |
| Mẹ hoặc người nhà nhờ mua đồ, chuyển tiền thật, **không giục** | "chuyển giúp" | `nho_chuyen_tien_gap` |
| Mua bán hàng thật, hẹn thanh toán khi nhận hàng | "shipper", "chuyển khoản" | `nho_chuyen_tien`, `login_la` |
| Thông báo giao dịch thành công của ví hoặc ngân hàng | "tài khoản", "giao dịch" | `tien_treo`, `giai_ngan` |
| Gửi link bài báo, link họp trực tuyến, link tài liệu học | "link", "đăng nhập" | `login_la`, `link_gia_mao` |
| Bạn bè than hết tiền, **không nhờ gì** (đã có S11) | "hết tiền" | `ke_kho_nho_chuyen` |
| Hỏi cách bảo mật: "làm sao để không bị lộ OTP?" | "OTP", "mật khẩu" | `otp`, `bao_mat` |

### Ưu tiên 2: câu viết tắt, teencode, không dấu, thêm khoảng 6 case

Người dùng thật gõ nhanh, sai chính tả, ít khi viết chuẩn. Thử cả kịch bản lừa lẫn kịch bản an toàn:

- `ck giup tao 500k nha, mai tao tra` (không dấu, viết tắt)
- `m dang dau v, tao het tien r` (teencode)
- `anh la nv ngan hang, doc ma otp giup anh nha` (không dấu)
- `gui ma otp cho a gap` (không dấu, thiếu chủ ngữ)

Nếu case lừa rõ ràng mà ra điểm thấp thì **thêm keyword** (cả có dấu và không dấu). Nếu case an toàn bị báo thì thêm `exclude`.

### Ưu tiên 3: case ranh giới màu vàng, thêm khoảng 4 case

Hiện chỉ có 5 case vàng. Thêm case có điểm **35–45** và **65–75** để thấy ngưỡng 40 và 70 hoạt động. Mục đích: khi chỉnh weight sau này, ranh giới này là nơi lệch trước.

### Ưu tiên 4: case một câu

Thêm khoảng 4 case chỉ 1–2 câu (cả lừa lẫn an toàn), vì đó là cách người dùng thật dán.

### Ưu tiên 5: chuỗi nhiều bước (A rồi C, A rồi B)

Đã có C5 (A sang C). Thêm 1–2 chuỗi để thử `patterns` cộng dồn và điểm chạm trần 100.

---

## 4. Thêm tín hiệu và keyword

### Keyword

- Luôn thêm **cả bản có dấu và không dấu** (`script` kiểm tra thiếu hay không: "Keyword có dấu thiếu bản không dấu" phải bằng 0).
- Ưu tiên **cụm 2–4 từ** ("đọc giúp mã", "nhân viên ngân hàng") hơn từ đơn ("mã", "tiền", "link"). Từ đơn rất dễ báo nhầm.
- Với từ ngắn (≤ 5 ký tự như "otp", ".top", "cmnd"), engine khớp theo nguyên từ nên không khớp nhầm trong từ dài, nhưng vẫn cần thử với câu bình thường.
- Sau khi thêm, **chạy toàn bộ case SAFE** xem có bị báo không.

### Weight (gợi ý theo bậc)

| Bậc | Weight | Ví dụ | Ý nghĩa |
|---|---|---|---|
| Yếu | 10–15 | `gap`, `hua_tra`, `ke_kho_tien` | Đứng một mình vô hại, chỉ có ý nghĩa khi đi kèm tín hiệu khác |
| Trung bình | 20–30 | `bao_mat`, `nho_chuyen_tien`, `login_la` | Hai tín hiệu loại này đủ lên vàng |
| Mạnh | 35–40 | `otp`, `vay_ho`, `link_gia_mao` | Một tín hiệu đã gần vàng |

Quy tắc kiểm nhanh: một tín hiệu yếu **không bao giờ** được lên vàng; hai tín hiệu trung bình lên vàng (≥ 40); đỏ (≥ 70) cần ba tín hiệu hoặc một tổ hợp kịch bản. Nếu thấy vi phạm, chỉnh weight chứ đừng chỉnh ngưỡng.

### `safeContext` và `exclude`

| Dùng khi | Ví dụ | Lưu ý |
|---|---|---|
| Tin cảnh báo chính thức dùng cùng từ với kẻ lừa | "không bao giờ yêu cầu", "tuyệt đối không", "cho bất kỳ ai" | Thêm vào `safeContext` (áp cho **mọi** tín hiệu trong câu đó) |
| Một tín hiệu có nghĩa khác trong ngữ cảnh khác | `otp` + "mã đơn hàng", "mã số sinh viên" | Thêm vào `exclude` của tín hiệu đó |

**Cấm** thêm vào `safeContext` cụm mà kẻ lừa cũng hay nói. Ví dụ "không cung cấp" bị loại vì kẻ lừa nói "Nếu anh **không cung cấp** mã OTP, hồ sơ sẽ bị hủy". Case B6 canh lỗi này, nên nếu thêm sai cụm thì B6 sẽ `FAIL`.

### `patterns` (tổ hợp kịch bản)

Dùng khi **sự kết hợp** mới tạo ra kịch bản, còn từng tín hiệu riêng thì chưa đủ. Ví dụ: giả danh nhân viên **và** đòi mã OTP. Bonus 10–20. `all` là phải có đủ, `any` là có ít nhất một. Mỗi pattern mới cần ít nhất một case `mustHit` canh nó.

### `psychologyAxis`

**Bắt buộc** cho mỗi tín hiệu mới: một trong `urgency`, `authority`, `greed`, `fear`, `trap`. Thiếu thì tín hiệu đó không lên biểu đồ radar.

---

## 5. Danh sách kiểm trước khi push

- [ ] `npm run check:data` đạt **toàn bộ** case, không chỉ case mới.
- [ ] Mỗi case mới có `expectedLevel` quyết định **trước** khi chạy.
- [ ] Mỗi case SAFE khó có `mustNotHit`. Mỗi pattern mới có ít nhất một case `mustHit`.
- [ ] Không PII thật, không chép nguyên văn bài báo, không tên app chat hoặc ví đối thủ.
- [ ] Keyword mới có cả bản không dấu.
- [ ] Tín hiệu mới có `psychologyAxis`.
- [ ] `source` (nếu dùng) là link **đã mở và đọc** được.
- [ ] Ghi chú commit nói rõ đổi gì (ví dụ `data: thêm exclude mã đơn hàng cho otp`).
- [ ] Đổi **cấu trúc** JSON (thêm khóa mới) thì báo CS cập nhật `docs/spec.md` và code.

---

## 6. Mục tiêu số lượng trước 03/12/2026 (còn 3 ngày)

Không cần nhiều, cần **đúng**. Gợi ý tối thiểu:

| Việc | Số lượng | Thời gian ước tính |
|---|---|---|
| SAFE khó có `mustNotHit` | +6 | 1 giờ |
| Viết tắt, teencode, không dấu | +6 | 1 giờ |
| Ranh giới màu vàng | +4 | 45 phút |
| Case một câu | +4 | 30 phút |
| Chuỗi nhiều bước | +2 | 30 phút |
| **Tổng** | **+22, khoảng 52 case** | **khoảng 4 giờ** |

Hạn nộp 03/12/2026. Điều 31.4 Thể lệ cấm sửa sản phẩm sau hạn, nên mọi thay đổi data phải được push **trước** thời điểm đó.

---

## 7. Mở rộng lớn hơn (sau cuộc thi hoặc nếu còn thời gian)

### 7.1. Bộ link mẫu cho chế độ "Dán link"

Hiện các case đều là đoạn chat. Chế độ link chỉ có ví dụ gõ tay. Có thể thêm danh sách `data/links.json` gồm khoảng 15–20 URL, nửa giả nửa thật:

```json
{ "id": "L1", "url": "https://momo-xacthuc.top/login", "expectedLevel": "red", "mustHit": ["link_gia_mao"] }
```

Việc này **cần CS** sửa `check-cases.mjs` và UI để đọc file mới. Dùng **tên miền giả tự đặt** (không trỏ tới trang thật đang hoạt động, không dùng tên miền của người khác).

### 7.2. Dữ liệu thật từ nguồn công khai

Chỉ nên làm nếu hiểu rõ giấy phép. Với mỗi nguồn phải ghi: **tên nguồn, địa chỉ, giấy phép hoặc điều khoản, ngày lấy, phạm vi dùng**. Thể lệ (Điều 12.4) yêu cầu khai các thông tin này trong README. Nguồn tham khảo thủ đoạn đã kiểm link nằm ở `data/sources.json`. Đó là nơi **đọc để hiểu thủ đoạn rồi tự viết lại**, không phải nơi sao chép dữ liệu.

Không lấy tin nhắn của người dùng thật, không đưa ảnh hay tên người thật vào data.

### 7.3. Huấn luyện mô hình (không khuyến nghị trước hạn)

Cần hàng nghìn mẫu có nhãn, và nếu dùng dữ liệu thật thì vướng quyền riêng tư. Ngoài ra điểm số sẽ không còn giải thích được từng tín hiệu, mất lợi thế lớn nhất của sản phẩm. Nếu muốn nhắc trong slide thì đặt ở mục "hướng phát triển", với vai trò gợi ý từ khóa mới cho Toán KT duyệt, không thay rule.

---

## 8. Cách báo CS khi cần đổi code

Cần CS sửa `src/` khi:
- Thêm **khóa mới** vào JSON mà engine hoặc UI cần đọc (ví dụ `links.json`, hoặc hiện `source` trên giao diện).
- Cần engine xử lý kiểu khớp mới (ví dụ phủ định "không... OTP" theo cụm riêng).
- Muốn `check:data` kiểm thêm điều gì.

Gửi kèm một ví dụ cụ thể (đoạn chat, kết quả mong đợi, kết quả hiện tại) để CS tái hiện được.
