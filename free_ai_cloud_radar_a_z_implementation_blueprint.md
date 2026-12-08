# 🚀 Free AI & Cloud Radar — A-Z Implementation Blueprint

> **Mục tiêu tài liệu:** Bản đặc tả kỹ thuật đầy đủ từ A–Z để AI Coding Agent (Cursor, Windsurf, Cline, Claude Code...) triển khai trọn vẹn dự án **Free AI & Cloud Radar** — một nền tảng tự động hóa 100% miễn phí vận hành (GitHub Actions + Static Web + Telegram Bot) giúp sinh viên IT, lập trình viên và người dùng laptop tra cứu **Free LLM API**, **Cloud/Database Free Tier** và **Local AI chạy được trên cấu hình laptop**.

---

## 1. Định vị sản phẩm & Tính năng sáng tạo (Lợi thế cạnh tranh)

Các repo nổi tiếng hiện tại như `free-for.dev` hay `free-llm-api-resources` chủ yếu là **danh sách tĩnh cập nhật thủ công**, khó lọc theo nhu cầu thực tế và không gắn trực tiếp vào quy trình code. Dự án này tạo khác biệt bằng **5 tính năng cốt lõi**:

1. **Live Auto-Diff & Auto-Prune (Cập nhật tự động mỗi ngày):**
   - GitHub Actions tự gọi API công khai (OpenRouter `:free`, Groq, Google AI Studio, GitHub Models, Mistral, Cerebras...) mỗi ngày.
   - Tự động so sánh với dữ liệu hôm qua (`diff`): gắn nhãn **`NEW`** cho model miễn phí mới, tự động ẩn model vừa bị gỡ/thu phí, và lưu lịch sử biến động vào tab **Changelog**.
2. **1-Click "Drop-in Config" Generator (Sao chép cấu hình chạy ngay):**
   - Không chỉ để link trang chủ. Mỗi model AI miễn phí có nút **Copy Config** mở modal cho phép copy ngay:
     - `curl` command để test nhanh trên terminal.
     - `Python (OpenAI SDK)` snippet đã điền sẵn `base_url` và `model_id`.
     - Cấu hình JSON cho các AI Coding Tool (`Continue.dev`, `Cline`, `Cursor`).
3. **Laptop Fit Check (Bộ tính toán chạy AI Local theo RAM/VRAM):**
   - Người dùng chọn cấu hình laptop (RAM: `8GB / 16GB / 32GB / 64GB` và GPU VRAM: `Không có / 4GB / 6GB / 8GB / 12GB+`).
   - Hệ thống tự tính toán mức lượng tử hóa phù hợp (`Q4_K_M`, `Q8_0`), đánh giá độ mượt (`Mượt`, `Chạy được`, `Quá tải`), sinh lệnh `ollama run <model>` 1 chạm, đồng thời **tự động gợi ý Free Cloud API tương đương** nếu laptop không đủ sức chạy model lớn.
4. **Bộ lọc "Sinh tồn" cho Cloud & Database (`No-Card` & `No-Sleep`):**
   - Lọc tức thì các dịch vụ Hosting/DB miễn phí theo đúng nỗi đau của sinh viên & indie dev: **`Không cần thẻ Visa`**, **`Không bị ngủ đông (No Sleep)`**, **`Hỗ trợ PostgreSQL`**, **`Custom Domain miễn phí`**.
5. **$0 Stack Composer (Trình ghép kiến trúc 0 đồng):**
   - Cho phép người dùng chọn 1 Frontend Host + 1 Backend Host + 1 Database + 1 Free LLM API → Xuất ra **Thẻ kiến trúc $0/tháng** kèm file `.env.example` mẫu và đánh giá điểm nghẽn (ví dụ cảnh báo nếu chọn dịch vụ bị sleep sau 15 phút).

---

## 2. Kiến trúc hệ thống & Tech Stack (Chi phí vận hành: $0)

```text
[Public APIs + Curated JSON]
            │
            ▼ (Cron 00:00 UTC hàng ngày)
  [GitHub Actions Pipeline (Python 3.11+)]
   ├── 1. Fetch Free LLM Models (OpenRouter API + Manual Providers)
   ├── 2. Health-check Cloud Pricing Links (HTTP status)
   ├── 3. Diff với ngày hôm trước -> Cập nhật changelog.json
   ├── 4. Tự động cập nhật bảng tóm tắt trong README.md
   └── 5. Bắn thông báo model mới lên Telegram Channel
            │
            ▼ (Auto commit & push to main)
  [Cloudflare Pages / GitHub Pages]
   └── React + Vite + TypeScript + Tailwind CSS (Static SPA)
```

* **Data Pipeline:** Python 3.11+ (`requests`, `pydantic` hoặc standard library `urllib`/`json` để tối giản dependency).
* **Frontend:** React 18+, Vite, TypeScript, Tailwind CSS, `lucide-react` (icon).
* **Hosting:** Cloudflare Pages hoặc GitHub Pages (miễn phí, tự build lại mỗi khi GitHub Actions commit file JSON mới).
* **Notification:** Telegram Bot API (gửi tin nhắn Markdown kèm hashtag).

---

## 3. Cấu trúc thư mục dự án

```text
free-ai-cloud-radar/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── submit-service.yml       # Form cộng đồng đề xuất dịch vụ mới
│   │   └── report-outdated.yml      # Form báo link chết / đổi hạn mức
│   └── workflows/
│       ├── update-data.yml          # Cron chạy hằng ngày: fetch -> diff -> notify -> commit
│       └── deploy-web.yml           # Build & deploy static web lên GitHub/Cloudflare Pages
├── data/
│   ├── manual_llm_providers.json    # Các provider không có public pricing API (Groq, Gemini, GitHub Models...)
│   ├── cloud_services.json          # Danh sách Cloud/DB/Hosting miễn phí đã tuyển chọn
│   ├── local_models.json            # Danh sách model Ollama kèm dung lượng RAM/VRAM yêu cầu
│   ├── generated/
│   │   ├── llm_models.json          # File tổng hợp tự động (Frontend đọc file này)
│   │   ├── cloud_status.json        # Trạng thái sống/chết của link cloud
│   │   └── changelog.json           # Lịch sử thêm/xóa model trong 30 ngày gần nhất
├── scripts/
│   ├── fetch_llm.py                 # Gọi OpenRouter API + merge manual_llm_providers.json
│   ├── check_cloud_links.py         # Kiểm tra HTTP status của cloud_services.json
│   ├── diff_and_notify.py           # So sánh thay đổi & gửi tin Telegram
│   └── update_readme.py             # Tự động sinh bảng Markdown vào README.md
├── web/                             # Ứng dụng Frontend (Vite + React + TS + Tailwind)
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.tsx
│   │   │   ├── LlmTable.tsx         # Tab 1: Free LLM APIs
│   │   │   ├── ConfigModal.tsx      # Modal 1-click copy curl/Python/Cline config
│   │   │   ├── CloudDirectory.tsx   # Tab 2: Free Cloud & DB (No-Card/No-Sleep filters)
│   │   │   ├── LaptopFitCheck.tsx   # Tab 3: Tính toán RAM/VRAM + lệnh Ollama
│   │   │   ├── StackComposer.tsx    # Tab 4: Ghép kiến trúc $0/tháng
│   │   │   └── ChangelogFeed.tsx    # Tab 5: Lịch sử biến động tự động
│   │   ├── types/
│   │   │   └── radar.ts             # TypeScript interfaces khớp 100% JSON schema
│   │   ├── utils/
│   │   │   ├── codeSnippets.ts      # Sinh đoạn code curl/Python/JSON động
│   │   │   └── vramCalculator.ts    # Logic tính toán độ mượt model trên laptop
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── tailwind.config.js
├── README.md                        # Có thẻ <!-- AUTO-STATS-START --> để script tự điền
└── requirements.txt
```

---

## 4. Đặc tả Schema Dữ liệu (JSON Contracts)

AI Agent **bắt buộc** tuân thủ đúng các schema dưới đây để đồng bộ giữa Python scripts và React TypeScript:

### 4.1. `data/generated/llm_models.json`
```json
{
  "updated_at": "2026-12-08T00:00:00Z",
  "total_free_models": 42,
  "models": [
    {
      "id": "openrouter:meta-llama/llama-3.3-70b-instruct:free",
      "provider": "OpenRouter",
      "name": "Llama 3.3 70B Instruct",
      "model_id": "meta-llama/llama-3.3-70b-instruct:free",
      "base_url": "https://openrouter.ai/api/v1",
      "context_length": 131072,
      "rate_limit": "20 req/min, 50 req/day",
      "openai_compatible": true,
      "supports_tools": true,
      "supports_vision": false,
      "requires_card": false,
      "tags": ["coding", "general", "high-context"],
      "is_new": true,
      "first_seen": "2026-12-08",
      "docs_url": "https://openrouter.ai/models/meta-llama/llama-3.3-70b-instruct:free"
    }
  ]
}
```

### 4.2. `data/cloud_services.json`
```json
[
  {
    "id": "neon-postgres",
    "name": "Neon",
    "category": "Database",
    "sub_type": "PostgreSQL",
    "free_tier_summary": "0.5 GB storage, 190 compute hours/month, branching",
    "requires_card": false,
    "has_sleep": true,
    "sleep_note": "Auto-suspend sau 5 phút không hoạt động (cold start ~500ms)",
    "url": "https://neon.tech/pricing",
    "env_var_name": "DATABASE_URL",
    "tags": ["postgres", "serverless", "student-friendly"]
  }
]
```

### 4.3. `data/local_models.json`
```json
[
  {
    "id": "qwen2.5-coder-7b",
    "name": "Qwen 2.5 Coder 7B",
    "ollama_cmd": "ollama run qwen2.5-coder:7b",
    "params_b": 7.6,
    "quantization": "Q4_K_M",
    "min_vram_gb": 5.5,
    "min_ram_gb": 8,
    "best_for": ["Coding", "Autocomplete"],
    "cloud_fallback_model_id": "qwen/qwen-2.5-coder-32b-instruct:free"
  }
]
```

---

## 5. Lộ trình triển khai từng bước cho AI Agent

Hãy thực hiện tuần tự theo 6 Phase dưới đây. Hoàn thành và kiểm thử xong mỗi Phase mới chuyển sang Phase tiếp theo.

### Phase 1: Khởi tạo Repo & Seed Data chất lượng
1. Khởi tạo cấu trúc thư mục theo mục 3.
2. Tạo file `data/manual_llm_providers.json` với tối thiểu 12 model miễn phí phổ biến từ: **Google AI Studio (Gemini)**, **Groq**, **GitHub Models**, **Cerebras**, **Mistral La Plateforme**, **Cloudflare Workers AI**.
3. Tạo file `data/cloud_services.json` với tối thiểu 20 dịch vụ uy tín chia đều các nhóm: `Frontend Hosting` (Cloudflare Pages, Vercel, GitHub Pages, Netlify), `Backend Hosting` (Render, Koyeb, Cloudflare Workers, Fly.io), `Database` (Neon, Supabase, Turso, MongoDB Atlas, Upstash Redis), `Storage & Auth` (Cloudflare R2, Cloudinary, Clerk). Điền chính xác 2 cờ `requires_card` và `has_sleep`.
4. Tạo file `data/local_models.json` với tối thiểu 12 model Ollama phổ biến trải dài từ `1.5B`, `3B`, `7B/8B`, `14B`, `32B` đến `70B` (Qwen 2.5, Llama 3.2/3.3, Gemma 2/3, DeepSeek-R1-Distill, Phi-4).

### Phase 2: Xây dựng Python Data Pipeline (`scripts/`)
1. **`scripts/fetch_llm.py`:**
   - Gọi `GET https://openrouter.ai/api/v1/models` (có `timeout=15` và `try/except` fallback giữ lại dữ liệu cũ nếu API lỗi, không làm sập pipeline).
   - Lọc các model có `pricing.prompt == "0"` và `pricing.completion == "0"`.
   - Chuẩn hóa dữ liệu và gộp với `data/manual_llm_providers.json`.
   - Xuất ra file tạm hoặc ghi đè `data/generated/llm_models.json`.
2. **`scripts/check_cloud_links.py`:**
   - Gửi `HEAD`/`GET` request kiểm tra từng `url` trong `data/cloud_services.json` với User-Agent hợp lệ.
   - Ghi trạng thái (`alive`, `warning`, `dead`, `checked_at`) vào `data/generated/cloud_status.json`.
3. **`scripts/diff_and_notify.py`:**
   - So sánh `llm_models.json` mới với bản cũ (lưu trước khi ghi đè).
   - Xác định `added_models` và `removed_models`. Gắn `is_new: true` cho các model mới xuất hiện trong vòng 7 ngày.
   - Ghi lịch sử thay đổi vào `data/generated/changelog.json` (giữ tối đa 50 sự kiện gần nhất).
   - Nếu có biến môi trường `TELEGRAM_BOT_TOKEN` và `TELEGRAM_CHAT_ID` và có model mới: gửi thông báo định dạng đẹp lên Telegram Channel. Nếu thiếu token (chạy local), chỉ in log ra console và không báo lỗi.
4. **`scripts/update_readme.py`:**
   - Tự động cập nhật số lượng model miễn phí, dịch vụ cloud và bảng Top 10 model mới nhất vào giữa 2 thẻ comment `<!-- AUTO-STATS-START -->` và `<!-- AUTO-STATS-END -->` trong `README.md`.

### Phase 3: Thiết lập GitHub Actions & Issue Templates
1. Tạo `.github/workflows/update-data.yml`:
   - Trigger: `schedule` (`cron: '0 0 * * *'`) và `workflow_dispatch` (chạy tay khi cần).
   - Chạy lần lượt 4 script Python.
   - Tự động `git commit` và `git push` nếu có thay đổi trong `data/generated/` hoặc `README.md`.
2. Tạo `.github/workflows/deploy-web.yml`:
   - Trigger: push vào nhánh `main` (chỉ khi `web/` hoặc `data/` thay đổi).
   - Copy thư mục `data/` vào `web/public/data/` (hoặc import trực tiếp) → `npm ci && npm run build` → Deploy lên GitHub Pages (hoặc hướng dẫn kết nối Cloudflare Pages).
3. Tạo 2 file Issue Template trong `.github/ISSUE_TEMPLATE/` để cộng đồng đóng góp nguồn mới hoặc báo dịch vụ hết miễn phí.

### Phase 4: Xây dựng Frontend Web Tương tác (`web/`)
* **Phong cách thiết kế:** Dark-mode mặc định (có nút chuyển Light/Dark), tối giản, đậm chất Developer Tool (kiểu Linear/Vercel/Raycast), phản hồi mượt trên cả màn hình laptop và mobile.
* **Header & Live Stats:** Hiển thị tổng số Free LLM APIs, số Cloud Services không cần thẻ Visa, thời gian cập nhật gần nhất (`updated_at`), link GitHub Repo và nút tham gia Telegram Channel.
* **5 Tab chính:**
  1. **Free LLM APIs (`LlmTable.tsx` + `ConfigModal.tsx`):**
     - Thanh tìm kiếm + lọc nhanh: Provider, Context (`>= 32k`, `>= 128k`), `Supports Tools`, `Vision`, `Chỉ hiện model NEW`.
     - Nút **`Copy Config`** trên mỗi dòng mở Modal có 3 tab code: `cURL`, `Python (OpenAI SDK)`, `Cline / Continue JSON` kèm nút Copy 1 chạm.
  2. **Free Cloud & DB (`CloudDirectory.tsx`):**
     - Lọc theo Category (`Frontend`, `Backend`, `Database`, `Storage`).
     - 2 nút toggle nổi bật: **`Chỉ hiện Không cần thẻ Visa`** và **`Chỉ hiện Không ngủ đông (No Sleep)`**.
     - Hiển thị chấm xanh/vàng trạng thái link từ `cloud_status.json`.
  3. **Laptop Fit Check (`LaptopFitCheck.tsx`):**
     - Bộ chọn nhanh cấu hình laptop: RAM (`8GB`, `16GB`, `32GB`, `64GB`) + GPU VRAM (`Không có GPU rời`, `4GB`, `6GB`, `8GB`, `12GB`, `16GB+`).
     - Tự động phân loại từng model trong `local_models.json` thành:
       - 🟢 **Chạy mượt (GPU):** `vram >= min_vram_gb`
       - 🟡 **Chạy được (CPU/RAM offload):** `ram >= min_ram_gb`
       - 🔴 **Quá tải:** Kèm nút chuyển nhanh sang **Free Cloud API tương đương**.
     - Nút copy lệnh `ollama run ...` ngay trên từng thẻ.
  4. **$0 Stack Composer (`StackComposer.tsx`):**
     - Cho người dùng chọn 4 mảnh ghép (Frontend + Backend + DB + Free LLM API) từ dữ liệu thật.
     - Tự động sinh ra bảng tóm tắt kiến trúc, cảnh báo nếu có thành phần bị `has_sleep: true`, và nút **Copy `.env.example`** chứa sẵn các biến môi trường tương ứng.
  5. **Live Changelog (`ChangelogFeed.tsx`):**
     - Hiển thị timeline các model vừa được thêm mới hoặc vừa bị gỡ bỏ từ `changelog.json`.

### Phase 5: Kiểm thử & Hoàn thiện
1. Chạy thử toàn bộ pipeline Python ở local (`python scripts/fetch_llm.py && python scripts/check_cloud_links.py && python scripts/diff_and_notify.py && python scripts/update_readme.py`) và xác nhận các file JSON trong `data/generated/` hợp lệ.
2. Chạy `cd web && npm run build` để đảm bảo không có lỗi TypeScript hoặc build error.
3. Viết `README.md` chuyên nghiệp (có badge trạng thái workflow, hướng dẫn tự host, hướng dẫn cấu hình Telegram Secrets).

---

## 6. Quy tắc bắt buộc cho AI Agent (Guardrails)

* **Tuyệt đối không hardcode API Key / Token** vào mã nguồn. Mọi secret (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`) phải đọc từ `os.environ.get(...)`.
* **Lỗi 1 nguồn không được làm sập toàn bộ hệ thống:** Nếu OpenRouter API hoặc 1 trang web Cloud bị timeout, script phải bắt ngoại lệ, giữ lại dữ liệu cũ của nguồn đó và tiếp tục chạy các nguồn khác.
* **Không dùng backend server:** Frontend phải đọc 100% từ file JSON tĩnh để host miễn phí hoàn toàn trên Cloudflare Pages / GitHub Pages.
* **Code sạch, dễ bảo trì:** Tách biệt rõ logic tính toán (`utils/`), định nghĩa kiểu (`types/`), và giao diện (`components/`). Không viết dồn toàn bộ ứng dụng vào một file `App.tsx`.