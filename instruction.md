# Bạn Toán KT push gì? (không cần giỏi code)

Repo đã tách phần **nội dung / công thức** ra folder `data/`. Bạn chỉ sửa các file JSON + markdown nội dung, rồi push.

## Được phép sửa / push

| File | Việc của bạn |
|---|---|
| `data/cases.json` | Thêm/sửa hội thoại mẫu (A/B/C/SAFE) |
| `data/signals.json` | Sửa `weight`, thêm `keywords`, chỉnh ngưỡng `red`/`yellow` |
| `data/actions.json` | Viết 3 hành động cho mỗi family + disclaimer |
| `docs/` (nếu có) | Outline slide, script video, 1-pager |

## Không đụng (để bạn CS)

- `src/` (React, rules engine)
- `package.json`, `vite.config.js`
- Deploy / `.env`

## Cách push an toàn (GitHub Desktop hoặc lệnh)

1. Kéo code mới nhất (`git pull`)
2. Chỉ sửa file trong `data/`
3. Commit message gợi ý:
   - `data: thêm 4 case vay hộ`
   - `data: tăng weight OTP lên 30`
   - `data: chỉnh actions family B`
4. `git push`

## Quy tắc viết case (`cases.json`)

```json
{
  "id": "A3",
  "title": "Tên ngắn",
  "family": "A",
  "expectedLevel": "red",
  "text": "Đoạn chat tiếng Việt…"
}
```

- `family`: `A` | `B` | `C` | `SAFE`
- `expectedLevel`: `red` | `yellow` | `safe`
- Mỗi family đỏ ≥ 3 case; SAFE ≥ 2 case

## Kiểm tra nhanh sau khi sửa

1. Bạn CS chạy `npm run dev`
2. Bấm case mẫu trên web → xem điểm/nhãn đúng kỳ vọng không
3. Sai → chỉnh `keywords` / `weight` trong `signals.json`, không cần sửa React

## Liên hệ khi kẹt JSON

Hỏi CS hoặc Lead: “JSON bị lỗi dấu phẩy / ngoặc” — gửi screenshot, đừng sửa `src/`.
