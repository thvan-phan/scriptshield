# data/ — dữ liệu chính thức

UI đọc trực tiếp các file trong thư mục này (`App.jsx`, `ChatPreview.jsx`, `ToolPanel.jsx`). Thư mục `src/demo/` là bản tạm cũ, không còn được import.

| File | Nội dung | Người phụ trách |
|---|---|---|
| `signals.json` | 14 tín hiệu, keyword, weight, ngưỡng, `psychologyAxes` (có `short` cho radar), `safeContext`, `exclude`, 6 `patterns` | Toán KT |
| `cases.json` | 30 case tiếng Việt (7 A, 6 B, 6 C, 11 SAFE), có `expectedLevel`, `scamDna`, `mustHit` / `mustNotHit` | Toán KT |
| `actions.json` | Hành động theo family (`actions`, `actionsEn`), disclaimer | Toán KT |
| `guidance.json` | Insight, Chậm – Gọi – Giữ, mẫu từ chối, bước khẩn, FAQ, `safeWatch`, `linkCheck` | Toán KT rà soát |
| `sources.json` | Nguồn tham khảo công khai | Toán KT kiểm tra link |

## Kiểm tra sau mỗi lần sửa
```bash
npm run check:data
```
Script chạy mọi case qua rule engine và báo `FAIL` nếu sai mức, sai nhóm hoặc thiếu / thừa tín hiệu. Phải ra `30/30 case đạt` (hoặc đủ số case) trước khi push.
Cách viết `safeContext`, `exclude`, `patterns`, `psychologyAxes`: xem mục "Công thức rule" trong `docs/spec.md`.
Tín hiệu mới phải có `psychologyAxis` (urgency, authority, greed, fear, trap) để lên biểu đồ radar tâm lý.

## Việc còn lại
- `sources.json`: mọi `note` còn nhãn `[CẦN KIỂM TRA]`. Mở từng link, sửa hoặc bỏ link hỏng, rồi bỏ nhãn.
- Không PII thật. Không tên app chat hoặc ví đối thủ.
- Đổi schema thì phải cập nhật `docs/spec.md` và báo CS.
