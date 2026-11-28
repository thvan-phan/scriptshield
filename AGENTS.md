# AGENTS.md — ScriptShield

· MoMo Tech Contest 2026 · Hạn nộp **03/12/2026**  
**Chủ đề:** Chống lừa đảo (+ Trợ lý AI)

## Một câu sản phẩm

Soi **kịch bản hội thoại / link** trước khi mất tiền — vì *STK sạch ≠ kịch bản sạch*.  
UI/slide: **không nêu** tên app chat/ví đối thủ (Zalo, ZaloPay…); dùng “tin nhắn / ví điện tử”.

## Stack

- Frontend: React + Vite + JS · **3 màn:** Soi → Chi tiết điểm → Trợ lý hành động  
- Logic: `src/lib/rules.js` + `data/*.json` (chạy offline được)  
- LLM (Bedrock/Groq): giải thích + copy tin từ chối — **không** thay rule score  
- **Không** AgentCore full / không crawl URL cho MVP  

## Pain & hướng cạnh tranh (tóm)

- Pain: tin người + GẤP + cảnh báo STK chưa đủ  
- Thêm: ô **dán link**, breakdown điểm, copy từ chối, Chậm – Gọi – Giữ rút gọn, block “đã lỡ”, tab nguồn (link báo)  
- Tham khảo ý tưởng giáo dục: Lá Chắn Số — **không clone** sản phẩm họ  
- Giữ family **A/B/C** (+ SAFE); không thêm D/E khi chưa đủ case  

## Ai sửa file nào

| Vai trò | Được sửa | Không đụng |
|---|---|---|
| Toán KT | `data/*.json`, `docs/` | `src/`, deploy, `.env` |
| CS | `src/`, deploy, README kỹ thuật | Đổi schema JSON mà không cập nhật `docs/spec.md` |

## Lệnh

```bash
npm install
npm run dev
npm run build
```

## DoD demo

BGK dán chat hoặc link / chọn case → &lt;10s ra nhãn + điểm + lý do/breakdown + hành động. Không PII thật.

## Đọc trước khi code

- Spec đầy đủ: **`docs/spec.md`** (bắt buộc)  
- Prompt LLM: `docs/prompt-bedrock.txt`  
- Cursor rules: `.cursor/rules/` (`data/**`, `src/**`)  
