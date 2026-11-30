# Requirements — Luồng 3 bước: Soi → Chi tiết điểm → Trợ lý hành động

Nguồn: `docs/spec.md`, `docs/prompt-ui-trang-chu.md`, `docs/homepage.png`, `AGENTS.md`, `.cursor/rules/*.mdc`.

> Cập nhật 30/11/2026: đồng bộ với code hiện tại. Thêm R8 (khớp keyword và ngữ cảnh), R9 (radar tâm lý), R10 (chế độ dán link); sửa R1.3, R3.1, R3.6, R3.7, R4, R5.3, R6, R7 và mục Ngoài phạm vi. Lịch sử thay đổi data: `docs/bao-cao-thay-doi-data-gd3.md`.

## Giới thiệu

Trước tính năng này, `src/App.jsx` là một trang đơn, theme đỏ-xám cũ, chưa có trang chủ theo mock. Tính năng dựng luồng 3 bước bằng React state, không thêm thư viện UI hay router:

1. **Soi** (trang chủ theo `docs/homepage.png`, kèm form và kết quả tóm tắt)
2. **Chi tiết điểm**
3. **Trợ lý hành động**

Rule engine vẫn là nguồn điểm duy nhất. Không dùng AgentCore.

## Thuật ngữ

- **Engine**: `analyzeText` trong `src/lib/rules.js`.
- **Kết quả**: object Engine trả về: `score`, `level`, `label`, `reasons`, `actions`, `hits`, `disclaimer` (contract cũ), cùng `breakdown`, `rawScore`, `capped`, `thresholds`, `patterns`, `psychology` (field mới). `App` gắn thêm `inputMode` (`chat` | `link`).
- **Tín hiệu (Hit)**: một signal trong `signals.json` khớp với input.
- **Tổ hợp kịch bản (Pattern)**: một mục trong `signals.patterns`, khớp khi đủ các tín hiệu nó yêu cầu.
- **Trục tâm lý**: một mục trong `signals.psychologyAxes` (urgency, authority, greed, fear, trap).

## Requirements

### R1. Điều hướng và layout chung

**User story:** Là người dùng, tôi muốn đi qua 3 bước liền mạch trên cùng một giao diện, để biết mình đang ở đâu.

Tiêu chí chấp nhận:
1. Nav và footer giống trang chủ ở cả 3 bước. Nav gồm ScriptShield, Soi, FAQ, Nguồn và nút "Soi ngay".
2. Mục nav của bước hiện tại được đánh dấu active, có `aria-current`.
3. Footer hiện tên đội · "MoMo Tech Contest 2026 · DEMO" và nhãn "Demo · không phải app MoMo". Tên đội chưa chốt. **Không** dùng mã "TD26-SUBXU7" (không phải tên đội).
4. Chuyển bước chỉ bằng state phía client. Mỗi lần chuyển bước, cuộn lên đầu trang.
5. Nếu chưa có Kết quả mà người dùng vào bước 2 hoặc 3, hệ thống hiện thông báo ngắn kèm nút "Soi lại" về bước 1. Hệ thống không báo lỗi.
6. Không xuất hiện tên app chat hoặc ví đối thủ ở bất kỳ chỗ nào trên UI. Dùng từ chung như "tin nhắn", "ví điện tử", "ngân hàng".
7. Stepper "1 Soi · 2 Chi tiết điểm · 3 Hành động" có số trong vòng tròn; bước hiện tại tô hồng MoMo, tên bước gạch chân như cụm nhấn ở hero.

### R2. Design token và responsive

1. `src/styles.css` định nghĩa CSS variables: `--momo-pink` (#A50064), `--momo-pink-hover`, `--momo-pink-soft`, `--bg`, `--text`, `--text-muted`, `--border`, `--danger`, `--warning`, `--safe`, `--font-display`, `--font-body`. Giá trị lấy từ `docs/prompt-ui-trang-chu.md`.
2. Font là Be Vietnam Pro cho display và body, IBM Plex Mono cho điểm và nhãn A/B/C. Cặp font được ghi ở comment đầu file CSS.
3. Màu mức rủi ro dùng `--danger`, `--warning`, `--safe`. Màu đỏ-xám cũ bị loại bỏ.
4. Bố cục dùng được trên mobile (từ 360px) và desktop. Không có cuộn ngang.
5. Motion nhẹ: fade-in hero, hiệu ứng nhấn chip, mở accordion FAQ, chuyển bước và radar tâm lý hiện dần. Có `prefers-reduced-motion` tắt các hiệu ứng này.
6. Tiêu đề mục (`.section-title`) đậm như hero, có ô vuông hồng phía trước và một cụm chữ chủ đạo tô hồng, gạch chân (`.hero-title-accent`).

### R3. Bước 1 — Soi (trang chủ)

1. Trang gồm hero, khối công cụ (id `soi`), khối "STK sạch ≠ kịch bản sạch", khối "Ba nhóm kịch bản" (A/B/C), khối **Chậm – Gọi – Giữ**, FAQ (id `faq`, ít nhất 5 câu, accordion), và khối Nguồn tham khảo (id `nguon`).
2. Khối công cụ có tab "Dán đoạn chat" và "Dán link", textarea, ô URL, chip case mẫu, nút "Kiểm tra rủi ro" và nút "Xóa".
3. Chip case mẫu được sinh từ `data/cases.json`, không hardcode trong JSX. Chip hiện `id` và tên rút gọn của case.
4. Khi bấm "Kiểm tra rủi ro", hệ thống gọi Engine với `signals.json` và `actions.json`. Nút bị vô hiệu khi input rỗng.
5. Tab link chạy Engine trên chuỗi URL. Hệ thống không mở hay tải trang đó (chi tiết ở R10).
6. Sau khi phân tích, vùng kết quả tóm tắt hiện: mức, điểm /100, nhãn A|B|C, 3 đến 5 lý do, disclaimer, kèm hai nút "Xem chi tiết điểm →" và "Việc nên làm →". Chữ của mức:
   - `red`: "Rủi ro cao"
   - `yellow`: "Thận trọng"
   - `safe` với 0 điểm: "Chưa thấy dấu hiệu"
   - `safe` với 1–39 điểm: "Rủi ro thấp"

   UI **không** ghi "An toàn", vì Engine chỉ biết là chưa thấy đủ dấu hiệu. Khi nhãn là `SAFE` thì ẩn ô nhãn nhóm.
7. Hero có visual cuộc chat mẫu. Mặc định là case A1; khi người dùng chọn chip case khác, visual đổi theo case đó. Điểm và nhãn trong visual đến từ Engine, không hardcode số.
8. Nội dung demo trong visual và trong data không chứa tên người thật, SĐT, STK hay CCCD thật.
9. Khi có ít nhất một trục tâm lý > 0, vùng kết quả tóm tắt có dòng "Đánh vào tâm lý: …" liệt kê tối đa 3 trục cao nhất.
10. Khi mức là `safe` ở chế độ chat, hiện câu nhắc `guidance.safeWatch` (điểm thấp chưa có nghĩa là an toàn; dán cả đoạn nếu đối phương nhờ chuyển tiền, đưa mã hoặc gửi link).

### R4. Bước 2 — Chi tiết điểm

1. Hiện score /100, mức và nhãn theo cùng quy ước chữ ở R3.6.
2. Hiện breakdown từng tín hiệu gồm: id tín hiệu, keyword thực sự khớp, family, và `+weight`. Mỗi tổ hợp kịch bản đã khớp là một dòng riêng ghi "Kịch bản", kèm nhãn kịch bản và `+bonus`, nổi bật bằng nền hồng nhạt. Hiện dòng tổng và ghi rõ khi điểm bị cap ở 100.
3. Thanh progress thể hiện điểm so với hai ngưỡng. Vạch đánh dấu lấy từ `signals.thresholds` (hiện là 40 và 70), không hardcode.
4. Khi không có tín hiệu, hiện trạng thái rỗng giải thích "chưa thấy tín hiệu điển hình" và vẫn hiện thanh progress ở 0.
5. Có khối insight ngắn "STK sạch ≠ kịch bản sạch".
6. CTA "Việc nên làm →" sang bước 3 và "Soi lại" về bước 1. Khi quay lại bước 1, input trước đó được giữ nguyên.
7. Có biểu đồ radar tâm lý theo R9.
8. Ở chế độ link, có khối lưu ý theo R10.1.

### R5. Bước 3 — Trợ lý hành động

1. Hiện đúng 3 hành động từ `actions.json` theo family của Kết quả (SAFE dùng nhóm SAFE).
2. Có 1 đến 2 mẫu tin nhắn từ chối bằng tiếng Việt, lịch sự, phù hợp family. Mỗi mẫu có nút "Sao chép". Sau khi chép, nút báo "Đã sao chép" trong vài giây. Nếu Clipboard API lỗi, hệ thống chọn sẵn văn bản để người dùng tự chép.
3. Có khối **Chậm – Gọi – Giữ**: Chậm (chậm lại khi bị giục), Gọi (gọi số chính thức đã lưu), Giữ (giữ kín OTP và mật khẩu), mỗi mục một câu. Đây là quy tắc do đội đặt tên, không dùng "3K".
4. Có khối "Nếu đã lỡ (OTP / vay / link)" gồm 3 đến 4 bước khẩn, kèm dòng ghi rõ nội dung này không thay tư vấn pháp lý.
5. Có chỗ dành cho LLM giải thích. Khi chưa gắn LLM, hiện placeholder. Khi LLM lỗi hoặc timeout, hành động và breakdown của rule vẫn hiện đầy đủ.
6. Hiện disclaimer từ `actions.json`.
7. CTA "Soi kịch bản khác" xóa input và Kết quả rồi về bước 1.

### R6. Dữ liệu và Engine

1. Điểm, mức, nhãn, breakdown, tổ hợp, trục tâm lý và hành động đều tính từ Engine và `data/*.json`. UI không hardcode điểm, keyword hay trọng số.
2. Các field cũ (`score`, `level`, `label`, `reasons`, `actions`, `hits`, `disclaimer`) giữ nguyên tên và kiểu. Field mới chỉ được thêm:
   - `breakdown`: `{id, family, keyword, weight, type}[]`, với `type` là `signal` hoặc `pattern`
   - `rawScore`, `capped`, `thresholds`
   - `patterns`: `{id, family, label, bonus}[]`
   - `psychology`: `{id, label, short, score}[]`

   `hits` chỉ gồm id tín hiệu, không gồm id tổ hợp.
3. Nội dung tĩnh (insight, ba nhóm, Chậm – Gọi – Giữ, mẫu từ chối, bước khẩn, FAQ, `safeWatch`, `linkCheck`) nằm trong `data/guidance.json`; nguồn trong `data/sources.json`. Không nằm trong JSX. Đổi format data phải cập nhật `docs/spec.md` và báo Toán KT.
4. Dữ liệu chat chỉ xử lý trên trình duyệt. Không gọi mạng và không lưu vào localStorage ở MVP này.
5. UI đọc data chính thức trong `data/`. Thư mục `src/demo/` (bản tạm cũ) đã bị xóa.
6. `cases.json` chỉ gồm case tiếng Việt. Case có thể khai `mustHit` / `mustNotHit` (id tín hiệu hoặc tổ hợp).

### R7. Kiểm chứng

1. `npm run build` chạy thành công.
2. `npm run check:data` đạt 100% case: đúng `expectedLevel`, đúng nhóm với case lừa đảo, đúng `mustHit` / `mustNotHit`.
3. Đi qua luồng trên trình duyệt với case A1, B1, C1, S1, cùng ít nhất một case có tổ hợp kịch bản và một case ở chế độ link.
4. Thử một lần trên viewport mobile (360px) và một lần trên desktop.

### R8. Khớp keyword và ngữ cảnh (Engine)

**User story:** Là người dùng, tôi không muốn tin cảnh báo thật của ngân hàng hay câu chat bình thường bị chấm là lừa đảo.

1. Keyword khớp theo **nguyên từ**: "otp" không khớp trong "hotpot", ".top" không khớp trong ".topic". Keyword bắt đầu hoặc kết thúc bằng dấu câu (".xyz", "momo-", "http://") thì không xét ranh giới ở phía đó.
2. Phân biệt dấu: người gõ có dấu chỉ khớp keyword cùng dấu ("gặp" không khớp "gấp"); người gõ không dấu khớp mọi keyword cùng chữ. Input được chuẩn hóa NFC trước khi so.
3. Ngữ cảnh an toàn: Engine tách câu theo dấu kết câu và xuống dòng. Tín hiệu bị bỏ qua nếu câu chứa keyword cũng chứa một cụm trong `signals.safeContext` (dùng chung) hoặc trong `exclude` của chính tín hiệu.
4. Tổ hợp kịch bản: khi đủ mọi tín hiệu trong `all` (và ít nhất một trong `any` nếu có), Engine cộng `bonus`, thêm một dòng `type: "pattern"` vào `breakdown` và một mục vào `patterns`. `reasons` đặt các kịch bản trước, rồi tới từng tín hiệu.
5. Link: "https://" trơn không cộng điểm. Chỉ cộng khi có dấu hiệu đáng ngờ (link rút gọn, tên miền lạ, punycode `xn--`, thương hiệu trong tên miền phụ, đường dẫn `/login`).
6. Engine không crash khi `signalsConfig` hoặc `actionsConfig` là `null` hay thiếu mục.

### R9. Radar tâm lý

**User story:** Là người dùng, tôi muốn thấy kẻ lừa đang đánh vào tâm lý nào, để nhận ra thủ đoạn nhanh hơn.

1. Engine trả `psychology` theo thứ tự `signals.psychologyAxes`. Điểm mỗi trục là tổng `weight` của các tín hiệu đã khớp có `psychologyAxis` đó; không gồm bonus tổ hợp.
2. Màn Chi tiết điểm có khối "Kẻ lừa đang đánh vào tâm lý nào" với biểu đồ radar 5 cạnh vẽ bằng SVG, không thêm thư viện. Trục cao nhất chạm vòng ngoài cùng, các trục khác tỉ lệ theo. Mỗi đỉnh ghi tên ngắn (`short`) và điểm; trục 0 điểm hiện màu xám.
3. Cạnh biểu đồ (desktop) hoặc dưới biểu đồ (mobile) có danh sách tên đầy đủ từng trục kèm điểm.
4. Không trục nào > 0 thì ẩn khối.
5. SVG có `role="img"` và `aria-label` tóm tắt điểm từng trục. Hiệu ứng tắt khi `prefers-reduced-motion`. Nhãn không bị cắt, không cuộn ngang ở 360px.
6. `scamDna` của case **không** dùng cho radar: radar tự tính từ tín hiệu khớp nên đúng cả với nội dung người dùng tự dán.

### R10. Chế độ dán link

**User story:** Là người dùng, tôi muốn biết giới hạn của việc soi link, để không tin nhầm một link lạ là an toàn.

1. Kết quả ở chế độ link (bước 1 và bước 2) kèm khối lưu ý `guidance.linkCheck.note`: hệ thống chỉ soi dấu hiệu trong chữ của đường dẫn, không mở link và không tra cơ sở dữ liệu link độc.
2. Khối lưu ý có nút mở trang tra cứu bên ngoài từ `guidance.linkCheck.lookup`. Chỉ chấp nhận URL `https://`; mở tab mới với `rel="noopener noreferrer"`. Không gọi API.
3. Dưới ô URL hiện gợi ý `guidance.linkCheck.tip` (dán cả đoạn tin nhắn chứa link để soi kịch bản đi kèm).
4. Mức safe ở chế độ link cũng theo quy ước chữ ở R3.6.

## Ngoài phạm vi

- AgentCore, multi-agent, gọi Bedrock/Groq thật (chỉ chừa chỗ).
- Router bên ngoài, thư viện UI hay thư viện biểu đồ.
- Family D/E, crawl URL, quiz cộng đồng.
- Tra cơ sở dữ liệu link độc (Google Safe Browsing, Web Risk…): để ở lộ trình.
- Giao diện song ngữ Việt / Anh.
- CS không tự calibrate data của Toán KT. Ngoại lệ: ngày 30/11/2026 người dùng yêu cầu CS sửa `signals.json` và `cases.json`; toàn bộ thay đổi ghi ở `docs/bao-cao-thay-doi-data-gd3.md` và phải báo Toán KT.

## Quyết định đã chốt

1. **File data mới:** `data/guidance.json` và `data/sources.json` là bản chính thức (Toán KT rà soát nội dung).
2. **Mock:** đã bỏ tên người, điểm cố định và các câu chưa kiểm chứng; điểm trong hero lấy từ Engine.
3. **Case yellow:** đã có (A3, A6, A7, B3, C3).
4. **Quy tắc ghi nhớ:** "Chậm – Gọi – Giữ" thay cho "3K".
5. **Case tiếng Anh:** đã bỏ khỏi `cases.json`.

## Còn mở

1. Tên đội trên footer (hiện code vẫn ghi mã cũ, cần thay khi chốt tên).
2. 10 link trong `sources.json` đã kiểm tra ngày 30/11/2026 (`docs/kiem-tra-nguon-tham-khao.md`); cần mở lại bằng trình duyệt ngay trước khi nộp. Nhóm A mới có 1 nguồn.
3. B3 và C3 đang để `yellow` theo Toán KT; nếu đổi thành `red` thì có thể thêm lại tổ hợp "giải ngân + đòi mã".
