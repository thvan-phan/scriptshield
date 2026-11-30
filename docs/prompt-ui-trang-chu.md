# Prompt UI — Trang chủ / Màn 1 “Soi” — ScriptShield

> Dán nguyên khối **PROMPT CHO STITCH / KIRO** bên dưới vào tool thiết kế hoặc agent code.  
> Mục tiêu: 1 composition trang chủ (landing + công cụ soi), đồng bộ font, mobile + desktop.

---

## PROMPT CHO STITCH / KIRO

```text
Thiết kế và/hoặc implement TRANG CHỦ (màn đầu tiên) cho sản phẩm web tên ScriptShield — MoMo Tech Contest 2026.
THEME MÀU BẮT BUỘC: palette hồng MoMo (#A50064) — xem mục Design system bên dưới. Không dùng purple/indigo AI generic.

### Sản phẩm (1 câu)
ScriptShield giúp người dùng dán đoạn chat/SMS hoặc dán link đáng ngờ → nhận điểm rủi ro kịch bản lừa đảo (vay hộ CIC, OTP giả, tiền treo/link giả) TRƯỚC khi chuyển tiền / đưa OTP / đăng nhập — vì “STK sạch ≠ kịch bản sạch”.

### Ngôn ngữ thương hiệu (BẮT BUỘC)
- KHÔNG nêu tên app chat/ví cạnh tranh (Zalo, ZaloPay, Viettel Money, Cake, ShopeePay…).
- Dùng từ chung: “tin nhắn”, “ứng dụng chat”, “SMS”, “ví điện tử”, “ngân hàng”, “tài khoản nhận”.
- Có thể nói “MoMo Tech Contest / Demo” và cảnh báo giả danh nhân viên ví — không mô tả UI/tính năng app đối thủ.

### Chủ đề thể lệ
Chống lừa đảo (chính) + Trợ lý AI (phụ).

### Pain phải hiện rõ trên first viewport (hero copy — tiếng Việt)
- Headline (hero-level, không át tên brand): nhấn pain “bị dụ trong hội thoại dù tài khoản nhận vẫn báo chưa rủi ro”.
- Brand “ScriptShield” phải là tín hiệu hero rõ (logo chữ lớn), không chỉ chữ nhỏ trên nav.
- Subline 1 câu: soi kịch bản chat/link trước khi mất tiền.
- Không nhồi stats, lịch, địa chỉ, promo chip bay trên hero.

### First viewport = MỘT composition (không dashboard)
Chỉ gồm:
1) Brand ScriptShield
2) 1 headline pain
3) 1 câu phụ
4) Nhóm CTA: [Soi ngay] (scroll tới form) + optional [Xem case mẫu]
5) Visual neo thực: gợi bong bóng tin nhắn generic (không logo app chat/ví đối thủ) / cảnh giác tài chính (không abstract purple blob)

### Khối công cụ chính (cùng trang, ngay dưới hero) — FEATURE BẮT BUỘC
A. Tabs hoặc segmented control nhẹ:
   - “Dán đoạn chat”
   - “Dán link”
B. Textarea lớn placeholder kiểu:
   “Dán đoạn chat, SMS, hoặc mô tả cuộc gọi…”
C. Ô URL (khi tab link) placeholder:
   “https://…”
D. Hàng chip case mẫu (load sẵn): A1 Vay hộ CIC · B1 OTP giải ngân · C1 Tiền treo · S1 An toàn…
E. Nút primary: “Kiểm tra rủi ro”
F. Nút ghost: “Xóa”
G. Vùng kết quả (có thể trống lúc đầu; sau khi “phân tích” hiện):
   - Badge mức: An toàn / Thận trọng / Rủi ro cao + điểm /100 + nhãn A|B|C
   - 3–5 lý do ngắn
   - Disclaimer: “Tài khoản nhận có thể vẫn hiện chưa có rủi ro — lừa thường nằm ở kịch bản hội thoại.”
   - Link/text “Xem chi tiết điểm →” (màn 2) và “Việc nên làm →” (màn 3) — có thể là anchor hoặc nút disabled-style nếu chưa làm màn sau

### Khối insight (1 section, một việc)
Tiêu đề kiểu: “Vì sao cảnh báo STK chưa đủ?”
1 câu + 2 cột so sánh đơn giản:
- Cảnh báo STK: tài khoản nhận
- ScriptShield: kịch bản trong chat
Không dùng card dày đặc; ưu tiên typography + divider nhẹ.

### Khối Chậm – Gọi – Giữ (quy tắc do đội đặt tên)
3 bước ngang (desktop) / xếp dọc (mobile):
1. Chậm — chậm lại khi bị giục
2. Gọi — gọi số chính thức đã lưu
3. Giữ — giữ kín OTP và mật khẩu
Mỗi bước 1 câu. Không quiz, không cam kết cộng đồng.

### FAQ trên trang chủ (accordion)
Ít nhất 5 câu, tiếng Việt, nội dung gợi ý:
1) ScriptShield có thay cảnh báo STK của ví/ngân hàng không?
2) Điểm rủi ro tính thế nào? (tín hiệu + trọng số; AI chỉ giải thích)
3) Có lưu đoạn chat của tôi không? (MVP: không lưu server / xử lý trên trình duyệt hoặc ghi rõ)
4) Dán link thì có mở trang giúp tôi không? (Không — chỉ phân tích chuỗi URL, không crawl)
5) Ba loại kịch bản A/B/C là gì? (vay hộ CIC / OTP giải ngân / tiền treo–link giả)
6) Tôi đã lỡ đưa OTP thì sao? (trỏ tới hành động khẩn: khóa tài khoản, đổi MK, hotline chính thức — không thay tư vấn pháp lý)

### Footer
- Đội TD26-SUBXU7 · MoMo Tech Contest 2026 · DEMO
- Link: Nguồn tham khảo (placeholder) · Spec nội bộ không cần hiện
- Không emoji rải trang

### Nav tối giản
ScriptShield | Soi | FAQ | Nguồn
CTA nhỏ “Soi ngay”

---

### Design system — BẮT BUỘC MoMo theme + font đồng bộ

Typography (chọn 1 cặp và DÙNG NHẤT QUÁN toàn trang):
- Display / brand + headline: “Be Vietnam Pro” hoặc “Manrope” (Google Fonts) — semi-bold/bold
- Body / UI: “Be Vietnam Pro” — regular/medium
- Mono nhỏ cho điểm số / nhãn A-B-C: “IBM Plex Mono”
KHÔNG dùng Inter, Roboto, Arial, system-ui làm display.
KHÔNG trộn quá 2 family (trừ mono cho badge).

Logo chữ “ScriptShield”: dùng --momo-pink; có thể kèm tag nhỏ “Demo · không phải app MoMo”.

Màu & không khí — **MoMo theme** (il cảm hứng brand ví MoMo, không giả mạo app MoMo chính thức):
- Primary / brand / CTA: hồng MoMo **#A50064** (hover #8B0054)
- Primary soft / tint nền khối: #A50064 ở opacity 6–12% hoặc #FCE8F2
- Accent phụ: hồng sáng #E91E8C (dùng sparingly — underline, chip active)
- Nền trang: #FFFFFF → gradient nhẹ #FFF5FA / #F7F7F8 (không tím indigo, không cream terracotta)
- Text: #1A1A1A / #333333; text phụ #667085
- Border: #E8E8E8 / #F0D4E4 nhẹ
- Danger (rủi ro cao): #D92D20
- Warning (thận trọng): #DC6803
- Safe (an toàn): #079455
- Badge nhãn A/B/C: nền tint hồng nhạt + chữ #A50064
- Định nghĩa CSS variables bắt buộc:
  --momo-pink: #A50064;
  --momo-pink-hover: #8B0054;
  --momo-pink-soft: #FCE8F2;
  --bg, --text, --text-muted, --border;
  --danger, --warning, --safe;
  --font-display, --font-body
- CTA primary = nền --momo-pink, chữ trắng; không purple glow, không multi-shadow

Layout:
- Max-width ~1120px, padding mobile đủ
- Hero full-bleed atmosphere; form soi không nằm trong “card bóng đa lớp”
- Ít border-radius vừa (8–12px), không pill đầy trang
- Không multi-shadow, không neon glow, không sticker/badge bay trên hero
- Motion nhẹ (2–3): fade-in hero, chip press, accordion FAQ — không noise

Responsive:
- Mobile-first: hero stack, chip case wrap, FAQ full width
- Desktop: hero 2 cột (copy | visual chat mock) OK nhưng vẫn một composition

Tech implement nếu code React+Vite:
- Một trang App hoặc Home; section id=”soi” id=”faq”
- Font qua Google Fonts hoặc @fontsource
- Không thêm thư viện UI nặng trừ khi cần
- Giữ placeholder kết quả khớp data: score, level, label, reasons, disclaimer

### Deliverable
1) Mock/layout trang chủ hoàn chỉnh theo brief
2) (Nếu code) JSX/CSS hoặc HTML với CSS variables + font đã chọn
3) Ghi rõ cặp font đã dùng trong comment đầu file CSS
```

---

## Ghi chú cho đội

- Màn 2 (Chi tiết điểm) và màn 3 (Hành động) **chưa** nằm trong prompt này — chỉ CTA trỏ tới.  
- Sau khi Stitch/Kiro ra UI, CS gắn `analyzeText` + `cases.json` vào form.  
- Spec tổng: `docs/spec.md`.
