# Kiểm tra nguồn tham khảo (30/11/2026)

Kiểm tra từng link trong `data/sources.json` bằng truy cập thật (HTTP, DNS, chứng chỉ) và đọc nội dung trang. Mục đích: chỉ trích dẫn nguồn còn hoạt động và đúng nội dung để có thể trình bày xác thực.

## 1. Kết quả với 7 nguồn cũ

| Nguồn cũ | Kết quả | Kết luận |
|---|---|---|
| `khonggianmang.vn` | Tên miền tồn tại nhưng **không có địa chỉ máy chủ** (trả về rỗng trên 3 DNS: 8.8.8.8, 1.1.1.1, 9.9.9.9) | **Loại**. Không truy cập được |
| `khonggianmang.vn/tin-tuc` | Cùng tên miền ở trên | **Loại** |
| `ais.gov.vn` | Tên miền **không còn tồn tại** (NXDOMAIN trên cả 3 DNS) | **Loại** |
| `cic.gov.vn` | Máy chủ có phản hồi nhưng **chặn truy cập tự động** (HTTP 403 / 406), không đọc được nội dung | **Chưa xác minh**, không đưa vào danh sách hiển thị (xem mục 3) |
| `sbv.gov.vn` (Ngân hàng Nhà nước) | Mở được (200) nhưng chỉ tìm thấy bài thống kê tín dụng, **không tìm thấy bài cảnh báo lừa đảo** như mô tả cũ | **Loại** khỏi danh sách nguồn thủ đoạn |
| `tinnhiemmang.vn` | Mở được (200). **Mô tả cũ sai**: đây là hệ sinh thái chứng nhận "tín nhiệm mạng" do Trung tâm An ninh mạng Quốc gia vận hành, không phải công cụ tra cứu hay báo cáo web, số điện thoại lừa đảo | **Giữ, viết lại mô tả** và dùng thêm các bài cảnh báo cụ thể |
| `dichvucong.bocongan.gov.vn` | Mở được (200) nhưng trang tải bằng JavaScript, không đọc được nội dung. Mô tả "kênh để trình báo khi bị lừa" **không xác nhận được** | **Loại**, thay bằng bài của Cổng thông tin điện tử Bộ Công an có lời khuyên trình báo công an gần nhất |

Ngoài ra, các bài của Tín nhiệm mạng (đăng 2024) có nhắc tới `khonggianmang.vn` và `canhbao.khonggianmang.vn` là nơi theo dõi và gửi phản ánh. **Hai địa chỉ này hiện không còn hoạt động** (`canhbao.khonggianmang.vn` là NXDOMAIN). Nghĩa là nội dung các bài 2024 có thể lỗi thời ở phần này. Không trích dẫn hai địa chỉ đó.

Một số tên miền khác cũng đã thử và loại: `mic.gov.vn` (không còn phân giải), `vncert.gov.vn` (lỗi máy chủ 525), `ncsc.gov.vn`, `most.gov.vn`, `khonggianmang.gov.vn` (hết thời gian chờ 60 giây), `antoanthongtin.vn` (chứng chỉ bảo mật không hợp lệ, trình duyệt sẽ cảnh báo).

## 2. Danh sách nguồn mới (10 nguồn, đều đã kiểm tra)

Tiêu chí: HTTP 200, chứng chỉ hợp lệ, đã đọc nội dung và khớp mô tả.

| Nhóm | Nguồn | Đơn vị | Ngày đăng |
|---|---|---|---|
| A | Cảnh báo các hội nhóm "bùng nợ", dịch vụ "xóa nợ xấu CIC" | Hiệp hội Ngân hàng Việt Nam (đăng lại tin của một công ty tài chính) | 18/11/2026 |
| B | Cảnh báo mạo danh ngân hàng, hướng dẫn xác thực sinh trắc học | Tín nhiệm mạng (NCA), dẫn khuyến cáo của Cục An toàn thông tin | 09/07/2024 |
| B | Bắt đối tượng dùng AI dựng kịch bản giả danh Kiểm sát viên | Cổng thông tin điện tử Bộ Công an | 11/2026 |
| C | Mạo danh công an hướng dẫn cài phần mềm dịch vụ công | Tín nhiệm mạng (NCA) | 09/07/2024 |
| C | Chiêu trò quét mã QR trúng thưởng dẫn vào link lạ | Trung tâm xử lý tin giả (dẫn Công an TP Thủ Đức) | chưa xác định |
| C | Cách kiểm tra website nghi ngờ giả mạo | Trung tâm xử lý tin giả | chưa xác định |
| Chung | Phú Thọ: ngăn chặn lừa đảo yêu cầu bán vàng chuyển tiền | Cổng thông tin điện tử Bộ Công an | 11/2026 |
| Chung | Chuyên mục Cảnh báo lừa đảo | Tín nhiệm mạng (NCA) | bài từ 2024 |
| Chung | Tín nhiệm mạng: thông tin tổ chức, website đã xác thực | Trung tâm An ninh mạng Quốc gia | - |
| Chung | ChongLuaDao: cảnh báo trang kém an toàn, báo cáo link | Dự án cộng đồng (không phải cơ quan nhà nước) | - |

Mỗi mục trong `sources.json` có thêm `publisher`, `published`, `checkedAt` để trả lời câu hỏi "nguồn này của ai, đăng khi nào, kiểm lúc nào". Nội dung trang web không bị sao chép, chỉ có tiêu đề, một câu tóm tắt và link.

### Giới hạn cần nói thẳng khi trình bày

- **Nhóm A chỉ có 1 nguồn.** Chưa có nguồn nhà nước nào về "vay hộ / tăng điểm CIC" đọc được từ đây.
- **Hai bài của Tín nhiệm mạng đăng năm 2024.** Thủ đoạn vẫn đúng, nhưng không phải tin mới.
- **Hai bài của Trung tâm xử lý tin giả chưa xác định được ngày đăng.** Trang có nhiều mốc ngày lẫn lộn (tin mới nhất, tin xem nhiều), nên không ghi ngày để tránh sai.
- **Bài "Cách kiểm tra website nghi ngờ giả mạo" khá ngắn.** Bài nêu tình trạng website giả mạo, không hướng dẫn kiểm tra từng bước, và mô tả trong `sources.json` đã ghi đúng như vậy.
- **ChongLuaDao là dự án cộng đồng**, không phải cơ quan nhà nước. Mô tả đã ghi rõ.
- **Không dùng bài của VNPAY** trên Hiệp hội Ngân hàng (giả danh đơn vị chuyển phát, có nhắc OTP và link) dù đúng chủ đề, vì tên đơn vị xuất hiện ngay trong đường dẫn, mà UI không nêu tên ví hoặc ứng dụng đối thủ.

## 3. Việc Toán KT còn làm

1. **Mở lại cả 10 link bằng trình duyệt** ngay trước khi nộp (03/12/2026). Kết quả hôm nay chỉ đúng tại thời điểm kiểm.
2. **CIC:** `cic.gov.vn` chặn truy cập tự động. Nếu bạn mở được bằng trình duyệt và thấy trang chính thức nói về cảnh báo hoặc tra cứu thông tin tín dụng, thêm một mục nhóm A (ghi đúng nội dung thật thấy). Nếu không, giữ như hiện tại.
3. **Truy cập từ mạng Việt Nam:** một số trang nhà nước hết thời gian chờ khi truy cập từ máy ngoài Việt Nam. Thử `ncsc.gov.vn`, `khonggianmang.gov.vn` từ mạng trong nước. Nếu mở được và đúng nội dung cảnh báo, thêm vào.
4. Nếu thêm nguồn mới: mở và đọc bài, ghi `publisher`, `published` (để `null` nếu không chắc), `checkedAt`, và mô tả chỉ những điều bài thật sự nói.

## 4. Cách kiểm tra đã dùng (để lặp lại)

- Truy cập từng URL, ghi mã HTTP, URL sau chuyển hướng, thời gian, trạng thái chứng chỉ.
- Tên miền không truy cập được: truy vấn DNS trên 3 máy chủ (8.8.8.8, 1.1.1.1, 9.9.9.9) để phân biệt "tên miền không còn" với "máy chủ chặn hoặc chậm".
- Đọc nội dung bài, đối chiếu với từng câu trong mô tả `note`.
- Quét các trang chủ còn hoạt động để tìm bài cụ thể về thủ đoạn thay vì chỉ trích dẫn trang chủ.
