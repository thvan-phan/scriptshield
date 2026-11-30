# Báo cáo thay đổi data — Giai đoạn 3 (gửi Toán KT)

Ngày 30/11/2026. CS đã sửa `data/signals.json` và `data/cases.json` để xử lý báo nhầm. **Không xóa hay sửa nội dung case cũ nào** (20 case cũ giữ nguyên text). Bản trước khi sửa CS đang giữ ở `/tmp/gen/gd3-backup/` trên máy CS.

Trước khi push data mới, hãy **pull bản này về trước**, nếu không sẽ ghi đè mất các thay đổi dưới đây.

---

## 1. Vì sao phải sửa

Engine cũ cộng điểm mỗi khi thấy một từ khóa, không xét ngữ cảnh. Chạy thử cho kết quả sai nghiêm trọng:

| Câu | Kết quả cũ | Đúng ra |
|---|---|---|
| Tin ngân hàng: "Tuyệt đối không cung cấp mã OTP, mật khẩu cho bất kỳ ai, kể cả nhân viên ngân hàng." | **red 80** | safe |
| "Nhân viên MoMo không bao giờ yêu cầu bạn đọc mã OTP" | **yellow 60** | safe |
| "Chị ơi em gửi mã đơn hàng rồi nhé, gấp gửi chị trước 5h" | **yellow 50** | safe |
| "Anh ơi chuyển khoản giúp em 2 triệu, em đang cần gấp, mai em trả" | **safe 15** | yellow |
| Link báo `https://vnexpress.net/...` | +25 điểm | 0 |

Tức là tool báo đỏ chính tin **cảnh báo** của ngân hàng, nhưng bỏ qua kiểu lừa "người quen mượn tiền gấp". 20 case cũ không bắt được lỗi này vì case nào cũng là lừa đảo rõ ràng hoặc an toàn rõ ràng.

---

## 2. Đã sửa gì trong `signals.json`

### 2.1. Thêm `safeContext` (mới, cấp trên cùng)

Danh sách cụm thường có trong **tin cảnh báo chính thức**. Nếu một câu chứa cụm này, mọi tín hiệu trong **câu đó** bị bỏ qua.

```
cho bất kỳ ai · không bao giờ yêu cầu · tuyệt đối không · cảnh giác lừa đảo · kể cả nhân viên
(kèm bản không dấu)
```

Lưu ý khi thêm cụm: **không** thêm cụm kẻ lừa cũng hay nói. Ví dụ "không cung cấp" bị loại vì kẻ lừa nói "Nếu anh không cung cấp mã OTP, hồ sơ sẽ bị hủy" (đã có case B6 để canh lỗi này).

### 2.2. Thêm `exclude` cho từng tín hiệu (mới)

Giống `safeContext` nhưng chỉ áp cho một tín hiệu.

| Tín hiệu | `exclude` | Vì sao |
|---|---|---|
| `otp` | mã đơn, mã vận đơn, mã số sinh viên, mã sinh viên, mã giảm giá, mã khuyến mãi, mã nhân viên, mã lớp, mã môn | Keyword "gửi mã" bắt nhầm "gửi mã đơn hàng", "gửi mã số sinh viên" |
| `bao_mat` | mật khẩu wifi, pass wifi, mk wifi | "mật khẩu wifi" không phải lộ thông tin tài khoản |

### 2.3. Sửa keyword và weight

| Tín hiệu | Thay đổi | Vì sao |
|---|---|---|
| `login_la` | **Bỏ** `http://`, `https://` | Link nào cũng có "https://", nên link bình thường cũng bị +25 |
| `login_la` | **Thêm** truy cập vào, truy cập link, `/login`, `/dang-nhap`, `/dangnhap` (kèm bản không dấu) | Bù lại cho việc bỏ "https://": chỉ tính khi có lời dụ vào link hoặc đường dẫn đăng nhập |
| `link_gia_mao` | weight **30 → 40** | Tên miền giả (`.top`, `momo-`, `xn--`…) là dấu hiệu mạnh. Dán riêng một link `momo-xacthuc.top/login` cần đủ đỏ |

### 2.4. Thêm 2 tín hiệu mới

| id | Nhóm | Weight | Keyword (rút gọn) | Bắt kiểu gì |
|---|---|---|---|---|
| `nho_chuyen_tien` | A | 20 | chuyển khoản giúp, chuyển giúp, ck giúp, cho mượn, mượn tạm, mượn tiền, ứng giúp… | Người quen (thật hoặc bị hack tài khoản) nhờ chuyển tiền |
| `hua_tra` | ALL | 10 | mai trả, mai em trả, chiều trả, trả liền, trả lại ngay… | Lời hứa trả để người nghe bớt nghi |

Vẫn giữ family A/B/C, không thêm nhóm mới.

### 2.5. Thêm `patterns`: tổ hợp kịch bản (mới, quan trọng nhất)

Kịch bản lừa đảo nằm ở **sự kết hợp** nhiều dấu hiệu. Khi đủ các tín hiệu, engine cộng thêm `bonus` và hiện một dòng "Kịch bản" trong bảng Chi tiết điểm.

| id | Nhóm | Bonus | Điều kiện | Nhãn hiện trên UI |
|---|---|---|---|---|
| `gia_danh_doi_ma` | B | +20 | `gia_momo_bank` **và** `otp` | Giả danh nhân viên + đòi mã OTP |
| `vay_ho_chuyen_lai` | A | +15 | `vay_ho` **và** `thuong_qr` | Nhờ vay / nhận tiền hộ + chuyển lại qua QR hoặc hoa hồng |
| `nho_chuyen_tien_gap` | A | +20 | `nho_chuyen_tien` **và** `gap` | Nhờ chuyển tiền gấp, hứa trả sau |
| `tien_treo_dan_link` | C | +10 | `tien_treo` **và một trong** `login_la` / `link_rut_gon` / `link_gia_mao` | Báo tiền treo / khóa tài khoản + dẫn vào link |
| `dang_nhap_link_la` | C | +10 | `login_la` **và một trong** `link_rut_gon` / `link_gia_mao` | Yêu cầu đăng nhập ở link lạ |

Cách viết: `all` = phải có đủ; `any` = có ít nhất một (bỏ trống nếu không cần).

Đã thử và **bỏ** tổ hợp "giải ngân + đòi mã" vì nó đẩy **B3** (bạn đặt là yellow) lên red. Bonus của `tien_treo_dan_link` cũng hạ từ 15 xuống 10 để **C3** giữ yellow. Nếu bạn thấy B3, C3 nên là red thì đổi `expectedLevel` và có thể thêm lại.

---

## 3. Đã bổ sung gì trong `cases.json`

Thêm 8 case (20 → 28). Hai field mới, **không bắt buộc**:
- `mustHit`: tín hiệu hoặc tổ hợp **phải** khớp.
- `mustNotHit`: tín hiệu **không được** khớp (để canh báo nhầm).

| id | Tên | Mức | Dùng để kiểm tra |
|---|---|---|---|
| A6 | Người quen nhờ chuyển tiền gấp, hứa mai trả | yellow | Kiểu lừa mượn tiền mới bắt được. `mustHit: nho_chuyen_tien, nho_chuyen_tien_gap` |
| B6 | Dọa hủy hồ sơ vay nếu không cung cấp mã | red | Kẻ lừa nói "không cung cấp mã" vẫn phải ra đỏ. `mustHit: otp, gia_danh_doi_ma` |
| S5 | Tin cảnh báo chính thức của ngân hàng | safe | `mustNotHit: otp, bao_mat, gia_momo_bank` |
| S6 | Ví điện tử nhắc cảnh giác lừa đảo | safe | `mustNotHit: otp, bao_mat, gia_momo_bank` |
| S7 | Người nhà nhờ gửi mã đơn hàng | safe | `mustNotHit: otp` |
| S8 | Hỏi mật khẩu wifi | safe | `mustNotHit: bao_mat` |
| S9 | Bạn bè gửi link bài báo | safe | `mustNotHit: login_la` |
| S10 | Hẹn gặp ăn hotpot | safe | `mustNotHit: otp, gap` ("gặp" từng bị tính là "gấp", "hotpot" từng khớp "otp") |

Hiện có: 6 A · 6 B · 6 C · 10 SAFE. Mọi case tiếng Việt, không PII thật.

---

## 4. Kết quả sau khi sửa

`npm run check:data` → **28/28 case đạt** ở đợt 1 (xem mục 6 cho đợt 2, hiện **30/30**) (đúng mức, đúng nhóm, đúng mustHit / mustNotHit). 20 case cũ vẫn ra đúng `expectedLevel` như trước.

---

## 5. Cách bạn làm tiếp

1. Sửa `signals.json` hoặc thêm case trong `cases.json`.
2. Chạy:
   ```bash
   npm run check:data
   ```
3. Dòng `FAIL` cho biết case nào sai và vì sao (sai mức, sai nhóm, thiếu hoặc thừa tín hiệu). Sửa đến khi đạt hết rồi mới push.

Gợi ý việc nên làm thêm nếu còn thời gian:
- Thêm vài case SAFE "khó" nữa (tin nhắn OTP thật từ ngân hàng gửi cho chính mình, mã giảm giá, link shop quen).
- Cân nhắc link rút gọn đứng một mình (`bit.ly/...`): hiện ra safe 25. Muốn ra yellow thì tăng weight `link_rut_gon` lên 40.
- Toàn bộ quy tắc viết data: mục "Công thức rule" trong `docs/spec.md`.

---

## 6. Đợt 2 (tối 30/11)

### 6.1. Kiểu lừa "than hết tiền rồi nhờ chuyển khoản"

Câu thử: *"m đang đâu v. tao đang mua đồ ở ngoài mà hết tiền trong tài khoản rồi"* trước đây ra **0 điểm, "An toàn"**.

| Chỗ sửa | Thay đổi |
|---|---|
| `signals.json` — tín hiệu mới `ke_kho_tien` | Nhóm A, weight 15, trục `urgency`. Keyword: hết tiền, hết sạch tiền, kẹt tiền, thiếu tiền, quên mang ví, không mang ví, quên ví, đang cần tiền, không đủ tiền, bị kẹt (kèm bản không dấu) |
| `signals.json` — `hua_tra` | Thêm: mai tao trả, mai tui trả, mai anh trả, mai chị trả, tối tao trả, về trả liền (kèm bản không dấu) |
| `signals.json` — tổ hợp mới `ke_kho_nho_chuyen` | Nhóm A, +15, khi có cả `ke_kho_tien` **và** `nho_chuyen_tien`. Nhãn: "Kể đang kẹt tiền rồi nhờ chuyển khoản" |
| `cases.json` — **A7** | Bạn thân than hết tiền rồi nhờ chuyển khoản 500k, hứa mai trả → kỳ vọng **yellow**. `mustHit: ke_kho_tien, nho_chuyen_tien, ke_kho_nho_chuyen` |
| `cases.json` — **S11** | Chỉ than hết tiền, không nhờ gì → kỳ vọng **safe**. `mustHit: ke_kho_tien` |

Kết quả: câu chỉ than hết tiền ra **15 điểm, "Rủi ro thấp"** (không lên vàng, vì người quen thật cũng nói vậy). Khi có thêm lời nhờ chuyển khoản → **60, "Thận trọng", nhóm A**. A7 và S11 giữ đúng ranh giới này, sửa keyword thì chạy `npm run check:data` để chắc không lệch.

### 6.2. Trục tâm lý lên UI (radar 5 cạnh)

- UI dùng `psychologyAxis` của từng tín hiệu để vẽ radar ở màn Chi tiết điểm.
- `signals.json` → `psychologyAxes` thêm field `short` (tên ngắn trên radar): urgency "Gấp gáp", authority "Giả danh", greed "Mồi lợi", fear "Đe dọa", trap "Bẫy mã / link".
- **Tín hiệu mới phải có `psychologyAxis`**, nếu thiếu thì tín hiệu đó không lên radar.
- `scamDna` trong case **không** dùng cho radar (radar tự tính từ tín hiệu khớp, nên đúng cả với nội dung người dùng tự dán).

### 6.3. `guidance.json` thêm chữ mới (nhờ bạn rà câu chữ)

| Khóa | Hiện ở đâu |
|---|---|
| `safeWatch` | Dưới kết quả mức safe ở chế độ chat: "Điểm thấp chỉ có nghĩa là chưa thấy đủ dấu hiệu…" |
| `linkCheck.note` | Dưới kết quả ở chế độ dán link: hệ thống không mở link, không tra cơ sở dữ liệu link độc |
| `linkCheck.tip` | Dưới ô URL: gợi ý dán cả đoạn tin nhắn chứa link |
| `linkCheck.lookup` | Nút mở chongluadao.vn để tra thêm (chỉ là link, không gọi API) |

### 6.4. Đổi chữ mức safe trên UI

UI không còn ghi "An toàn": 0 điểm hiện **"Chưa thấy dấu hiệu"**, 1–39 điểm hiện **"Rủi ro thấp"**. Lý do: engine chỉ biết là chưa thấy đủ dấu hiệu, không chứng minh được nội dung an toàn. Không đổi `expectedLevel` (vẫn là `safe`).

### 6.5. Hiện trạng

`npm run check:data` → **30/30 case đạt**. 14 tín hiệu, 6 tổ hợp, 30 case (7 A · 6 B · 6 C · 11 SAFE).
