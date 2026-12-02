# data/ — dữ liệu chính thức

UI đọc trực tiếp các file trong thư mục này (`App.jsx`, `ChatPreview.jsx`, `ToolPanel.jsx`).

| File | Nội dung | Người phụ trách |
|---|---|---|
| `signals.json` | 21 tín hiệu, keyword, weight, ngưỡng, `psychologyAxes` (có `short` cho radar), `safeContext`, `exclude`, 11 `patterns` | Toán KT |
| `cases.json` | 46 case tiếng Việt (11 A, 9 B, 9 C, 17 SAFE), có `expectedLevel`, `scamDna`, `mustHit` / `mustNotHit`, `source` (link nguồn chính thống của thủ đoạn) | Toán KT |
| `actions.json` | Hành động theo family (`actions`), disclaimer | Toán KT |
| `guidance.json` | Insight, Chậm – Gọi – Giữ, mẫu từ chối, bước khẩn, FAQ, `safeWatch`, `linkCheck` | Toán KT rà soát |
| `sources.json` | Nguồn tham khảo công khai | Toán KT kiểm tra link |

## Kiểm tra sau mỗi lần sửa
```bash
npm run check:data
```
Script chạy mọi case qua rule engine và báo `FAIL` nếu sai mức, sai nhóm hoặc thiếu / thừa tín hiệu. Phải ra `46/46 case đạt` (hoặc đủ số case) trước khi push. Chạy thêm `npm run check:engine` để kiểm câu đời thường không bị báo nhầm.
Cách viết `safeContext`, `exclude`, `patterns`, `psychologyAxes`: xem mục "Công thức rule" trong `docs/spec.md`.
Tín hiệu mới phải có `psychologyAxis` (urgency, authority, greed, fear, trap) để lên biểu đồ radar tâm lý.

## Việc còn lại
- `sources.json`: 16 nguồn (10 nguồn kiểm tra 30/11/2026, 6 nguồn bổ sung kiểm tra 02/12/2026). Mở lại từng link bằng trình duyệt ngay trước khi nộp. Mỗi mục cần `publisher`, `published` (để `null` nếu không chắc), `checkedAt`.
- Mở rộng data (case, tín hiệu, tổ hợp): mỗi tín hiệu mới cần ít nhất 1 case lừa đảo và 1 câu đời thường có từ khóa đó ở mức thấp. Từ khóa tự xưng nên viết dạng "tôi là công an", không dùng tên đơn vị ("công an phường") vì dễ báo nhầm tin thật.
- Không PII thật. Không tên app chat hoặc ví đối thủ.
- Đổi schema thì phải cập nhật `docs/spec.md` và báo CS.
