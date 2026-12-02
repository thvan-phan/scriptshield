# ScriptShield

Bài dự thi **MoMo Tech Contest 2026**, chủ đề **Chống lừa đảo**.

ScriptShield là công cụ web giúp người dùng ví điện tử kiểm tra một đoạn tin nhắn, ảnh chụp màn hình chat hoặc đường link **trước khi** chuyển tiền, đưa mã OTP hay đăng nhập trang lạ. Thay vì chỉ tra số tài khoản nhận tiền, ScriptShield soi **kịch bản dẫn dắt** trong hội thoại: tạo gấp gáp, tự xưng nhân viên hay công an, đòi mã xác thực, dụ nhận tiền hộ, dẫn vào link lạ. *Số tài khoản sạch (không rủi ro) chưa chắc kịch bản đã sạch.*

- **Dùng thử:** https://scriptshield.d3tdtv6a77fivv.amplifyapp.com — không cần tài khoản, không cần đăng nhập.

- Demo dữ liệu mẫu do đội tự soạn, không có thông tin cá nhân thật.

## Vai trò của AI trong sản phẩm

Phần lớn tin lừa đảo đến tay người dùng dưới dạng **ảnh chụp màn hình** chat hoặc SMS, và người đang bị giục thường không có thời gian gõ lại. AI là bước biến ảnh đó thành dữ liệu để soi được, và là bước giải thích kết quả cho người dùng.

| Bước | Ai làm | Vì sao |
|---|---|---|
| Đọc ảnh chụp tin nhắn: tìm khung chat, tách từng bong bóng, xác định ai nói (đối phương bên trái, người dùng bên phải), sửa lỗi dấu tiếng Việt | **AI** · Amazon Nova Pro, Nova Lite | Ảnh chụp có danh bạ, thanh ghim, giờ gửi, ô nhập lẫn vào; cần hiểu bố cục chứ không chỉ nhận chữ |
| Chấm điểm 0–100, mức rủi ro, nhóm kịch bản | **Bộ quy tắc** | Mỗi điểm phải truy được về đúng câu chữ, chạy được khi mất mạng, không bịa |
| Giải thích vì sao có kết quả đó, bằng lời dễ hiểu | **AI** · Amazon Nova Lite | Người đang hoảng cần một lời giải thích ngắn, không cần bảng điểm |

AI không đổi điểm. Có các lớp kiểm tra sau model: code lọc nhiễu và gán người nói theo vị trí, tự ẩn mọi dãy từ 8 chữ số (số điện thoại, số tài khoản, căn cước), chỉ nhận bản sửa dấu nào khớp với bản gốc, và chặn câu trấn an khi kết quả là rủi ro.

## Tính năng

**Màn 1 · Soi**
- Dán đoạn chat hoặc SMS, dán một đường link (chỉ soi chữ của link, không mở link), hoặc đưa ảnh chụp tin nhắn bằng cách chọn file, kéo thả hay dán Ctrl/Cmd+V.
- Chữ đọc từ ảnh được điền vào ô nhập, có nhãn `Đối phương:` và `Bạn:`, để người dùng rà lại trước khi soi.
- Thẻ kết quả: đồng hồ điểm, kết luận kèm việc nên làm ngay, nhóm kịch bản, dấu hiệu bắt được, đòn tâm lý bị nhắm tới, **đoạn chat tô sáng** đúng những cụm từ đã bắt, và khung AI "Vì sao có kết quả này?".

**Màn 2 · Chi tiết điểm**: bảng từng tín hiệu và tổ hợp kịch bản kèm điểm cộng, thanh điểm với ngưỡng 40 và 70, radar 5 trục tâm lý.

**Màn 3 · Việc nên làm**: 3 việc cần làm theo nhóm, mẫu tin từ chối có nút sao chép, các bước khẩn cấp khi đã lỡ chuyển tiền, đưa mã hoặc bấm link.

**Cách chấm**: khớp từ khóa theo nguyên từ và phân biệt dấu (chữ đọc từ ảnh thì so bỏ dấu); bỏ qua câu cảnh báo như "không bao giờ yêu cầu mã OTP"; cộng thêm khi các tín hiệu đi cùng nhau thành kịch bản; chỉ chấm lời của đối phương, không chấm dòng `Bạn:`. Từ 40 điểm là Thận trọng, từ 70 là Rủi ro cao. Hệ thống không bao giờ kết luận "An toàn"; mức thấp nhất là "Chưa thấy dấu hiệu".

Ba nhóm kịch bản: **A** mồi tiền (vay hộ, chuyển nhầm, việc làm hay đầu tư đòi nạp tiền trước, nhờ nhận tiền hộ); **B** giả danh ngân hàng, ví điện tử, công an để đòi mã hoặc ép chuyển tiền; **C** gây hoảng rồi dẫn vào link, trang đăng nhập hoặc ứng dụng lạ.

## Cách chạy

### Chạy giao diện và bộ quy tắc

Cần Node.js 18 trở lên.

```bash
npm install
npm run dev            # mở http://localhost:5173
npm run build          # bản build ở dist/
npm run check:data     # 46 case mẫu phải ra đúng mức và đúng nhóm
npm run check:engine   # 27 phép thử: chống báo nhầm, chữ đọc từ ảnh, nhãn người nói
```

Không đặt biến môi trường thì web vẫn chạy đủ 3 màn bằng bộ quy tắc; khung đọc ảnh báo "chưa kết nối" và khung AI giải thích không hiện.

### Bật AI

Kiến trúc:

```
Trình duyệt → API Gateway REST (API key, 500 lượt/ngày) → AWS Lambda → Amazon Bedrock (Nova)
```

1. **Tạo 2 hàm Lambda** (Node.js 22.x, 256 MB, timeout 30 giây, vùng `us-east-1`), mỗi hàm một file zip chứa đúng một file:

   | Hàm | File, handler | Biến môi trường |
   |---|---|---|
   | `scriptshield-read-image` | `backend/read-image.mjs`, `read-image.handler` | `MODEL_ID=us.amazon.nova-pro-v1:0` |
   | `scriptshield-explain` | `backend/explain.mjs`, `explain.handler` | `MODEL_ID=us.amazon.nova-lite-v1:0` |

   Role của Lambda cần quyền `bedrock:InvokeModel` cho các model trên. Thư viện `@aws-sdk/client-bedrock-runtime` có sẵn trong môi trường Lambda, không cần đóng gói.
2. **Tạo API Gateway REST** với hai đường dẫn `/read-image` và `/explain`: `POST` tích hợp Lambda proxy và bắt buộc API key; `OPTIONS` không cần key (Lambda tự trả CORS). Tạo API key và usage plan (hạn mức lượt theo ngày), rồi deploy stage `prod`.
3. **Đặt biến cho web** trong `.env.local` (không commit; mẫu ở `.env.example`) rồi build. Vite nhúng các biến này vào bản build lúc chạy `npm run build`, nên khi deploy Amplify bằng cách tải bản build lên, phải build trên máy đã có `.env.local`:

   ```
   VITE_IMAGE_READER=api
   VITE_READ_IMAGE_URL=https://<api-id>.execute-api.us-east-1.amazonaws.com/prod/read-image
   VITE_EXPLAIN_URL=https://<api-id>.execute-api.us-east-1.amazonaws.com/prod/explain
   VITE_API_KEY=<khóa usage plan>
   ```

   Biến `VITE_*` nằm trong bản build nên ai cũng xem được. Không bao giờ đặt khóa AWS ở đây. API key chỉ để áp hạn mức lượt gọi.

Tùy chọn cho `scriptshield-read-image`: `FIX_TEXT=0` tắt lượt sửa dấu, `ALLOWED_ORIGIN` giới hạn tên miền gọi API, `DEBUG_RAW=1` trả kèm JSON gốc của model để gỡ lỗi (phải tắt khi chạy thật).

## Công nghệ sử dụng

| Lớp | Công nghệ |
|---|---|
| Giao diện | React 18, Vite 5, JavaScript; một file CSS dùng design token, không router, không thư viện UI |
| Bộ quy tắc | `src/lib/rules.js` và dữ liệu JSON trong `data/`, chạy trên trình duyệt |
| AI | Amazon Bedrock (Amazon Nova Pro, Nova Lite) gọi qua AWS Lambda (Node.js 22) và API Gateway REST |
| Hosting | AWS Amplify Hosting |
| Lưu trữ | Không có cơ sở dữ liệu; không lưu chat hay ảnh của người dùng |

## Tài sản có sẵn

Theo Điều 12.5 và 28.1 Thể lệ. Toàn bộ mã nguồn, dữ liệu và nội dung còn lại do đội tạo trong thời gian cuộc thi (commit đầu tiên ngày 28/11/2026).

| Tài sản | Nguồn | Cách dùng |
|---|---|---|
| Khung dự án Vite + React | Mẫu khởi tạo chính thức của Vite (`npm create vite`), giấy phép MIT | Điểm khởi đầu của thư mục `src/`, đã thay toàn bộ nội dung |
| Font Be Vietnam Pro, IBM Plex Mono | Google Fonts, giấy phép SIL Open Font License | Nạp qua thẻ `<link>` trong `index.html` |
| Logo `public/logo-scriptshield.png` | đội tự thiết kế
| Tài khoản AWS và role `hackathon-bedrock-lambda` | Do BTC cung cấp (Điều 28.2) | Chạy Lambda, API Gateway, Amazon Bedrock trong phạm vi BTC cho phép |
| Bài cảnh báo lừa đảo công khai (16 nguồn) | Xem mục Dữ liệu | Chỉ trích tiêu đề, một câu tóm tắt và link; không sao chép nội dung |

Mục Ba nhóm kịch bản, quy tắc "Chậm – Gọi – Giữ" và các mẫu tin từ chối do đội tự đặt tên và soạn.

## Thư viện mã nguồn mở

| Thư viện | Phiên bản | Giấy phép | Dùng cho |
|---|---|---|---|
| react, react-dom | 18.3.1 | MIT | Giao diện |
| vite | 5.4 | MIT | Chạy dev và build |
| @vitejs/plugin-react | 4.7 | MIT | Biên dịch JSX |
| @aws-sdk/client-bedrock-runtime | có sẵn trong Lambda Node.js 22 | Apache-2.0 | Lambda gọi Amazon Bedrock |

Bản chạy trên trình duyệt chỉ gồm react, react-dom và các gói phụ của chúng (scheduler, loose-envify, js-tokens), đều giấy phép MIT. Các gói chỉ dùng lúc build (theo `package-lock.json`) có giấy phép MIT, ISC, BSD-3-Clause (`source-map-js`), Apache-2.0 (`baseline-browser-mapping`) và CC-BY-4.0 (dữ liệu trình duyệt `caniuse-lite`).

## Công cụ AI đã dùng

Theo Điều 28.4 Thể lệ.

**Trong sản phẩm**

| Công cụ | Việc |
|---|---|
| Amazon Bedrock · Amazon Nova Pro (`us.amazon.nova-pro-v1:0`) | Đọc ảnh chụp tin nhắn: vị trí và chữ của từng bong bóng |
| Amazon Bedrock · Amazon Nova Lite (`us.amazon.nova-lite-v1:0`) | Sửa lỗi dấu chữ đọc từ ảnh; viết lời giải thích kết quả |

**Trong quá trình làm bài**

| Công cụ | Việc |
|---|---|
| Kiro (trợ lý lập trình AI) | Hỗ trợ viết và kiểm thử mã nguồn, soạn tài liệu, rà soát nguồn tham khảo |

Đội đã rà soát toàn bộ mã nguồn, dữ liệu và nội dung do AI hỗ trợ tạo ra trước khi nộp, và chịu trách nhiệm về các nội dung này.

## Dữ liệu

Theo Điều 12.4 Thể lệ. Sản phẩm **không dùng** dữ liệu cá nhân thật, dữ liệu của MoMo hay của doanh nghiệp khác.

| Dữ liệu | Nguồn | Phạm vi dùng | Căn cứ |
|---|---|---|---|
| `data/cases.json` (46 case) | Đội tự soạn, mô phỏng thủ đoạn đã được cảnh báo công khai, không chép nguyên văn. Case lừa đảo bổ sung ghi link bài cảnh báo gốc ở trường `source` | Ví dụ minh họa trên giao diện, kiểm tra bộ quy tắc | Dữ liệu tự tạo, tên và số liệu là giả |
| `data/signals.json` (21 tín hiệu, 11 tổ hợp), `data/actions.json` | Đội tự xây từ khóa, trọng số, hành động dựa trên các bài cảnh báo công khai | Bộ quy tắc, màn Việc nên làm | Do đội tạo |
| `data/guidance.json` | Đội tự viết | Mẫu từ chối, ba nhóm kịch bản, FAQ | Do đội tạo |
| `data/sources.json` (16 nguồn) | Bài cảnh báo công khai của Cổng thông tin Bộ Công an, Công an TP Hà Nội (qua Vietnam.vn), Trung tâm Xử lý tin giả VAFC, Tín nhiệm mạng (Trung tâm An ninh mạng Quốc gia), Hiệp hội Ngân hàng Việt Nam, dự án cộng đồng ChongLuaDao. Đã mở và đọc ngày 30/11 và 02/12/2026 | Mục Nguồn tham khảo | Thông tin công khai; chỉ ghi tiêu đề, một câu tóm tắt và link |
| Ảnh hoặc chữ người dùng đưa vào khi dùng thử | Người dùng | Chỉ để soi tại thời điểm đó | Không lưu (xem mục Quyền riêng tư) |

## Quyền riêng tư

- Chữ dán vào được chấm ngay trên trình duyệt, không gửi đi đâu.
- Ảnh hoặc chữ chỉ được gửi tới Amazon Bedrock (trong tài khoản AWS do BTC cấp) khi người dùng bấm **Đọc chữ từ ảnh** hoặc **Giải thích bằng AI**; web ghi rõ điều này cạnh nút.
- Khi đọc ảnh, hệ thống tự ẩn mọi dãy từ 8 chữ số trước khi chữ hiện lên ô nhập, nên người dùng không cần tự che ảnh.
- Lambda không lưu ảnh hay chữ, và không ghi nội dung vào log, chỉ ghi số dòng đã đọc.

## Cấu trúc thư mục

```
scriptshield/                 
  src/                        giao diện + rules + gọi AI
  data/                       signals, cases, actions, guidance, sources
  backend/                    read-image.mjs, explain.mjs
  scripts/                    check:data, check:engine
  public/                     logo
  .env.example                (không commit .env.local)
```
