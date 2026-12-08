# Free AI & Cloud Radar

[![CI](https://github.com/duygiang05/free-ai-radar/actions/workflows/ci.yml/badge.svg)](https://github.com/duygiang05/free-ai-radar/actions/workflows/ci.yml)
[![Daily Data Update](https://github.com/duygiang05/free-ai-radar/actions/workflows/update-data.yml/badge.svg)](https://github.com/duygiang05/free-ai-radar/actions/workflows/update-data.yml)
[![Deploy Web](https://github.com/duygiang05/free-ai-radar/actions/workflows/deploy-web.yml/badge.svg)](https://github.com/duygiang05/free-ai-radar/actions/workflows/deploy-web.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](LICENSE)

> **Live Demo:** https://duygiang05.github.io/free-ai-radar/

Nền tảng tra cứu **Free LLM API**, **Cloud / Database Free Tier** và **Local AI (Ollama)** vận hành tự động 100% miễn phí (`$0/tháng`) bằng **GitHub Actions + Static Web (React/Vite/Tailwind) + Telegram Bot**.

## Điểm nổi bật

1. **Live Auto-Diff & Auto-Prune:** GitHub Actions chạy mỗi ngày lúc `00:00 UTC` để đồng bộ model miễn phí từ OpenRouter và các nhà cung cấp tuyển chọn (Google AI Studio, Groq, GitHub Models, Cerebras, Mistral, Cloudflare Workers AI), gắn nhãn `NEW`, ẩn model hết miễn phí và lưu lịch sử vào `changelog.json`.
2. **1-Click Drop-in Config:** Copy ngay lệnh `cURL`, `Python (OpenAI SDK)`, hoặc JSON cấu hình cho `Cline` / `Continue.dev` đã điền sẵn `base_url` và `model_id`.
3. **Bộ lọc Sinh tồn Cloud & DB:** Lọc tức thì dịch vụ **Không cần thẻ Visa (`No-Card`)**, **Không ngủ đông (`No-Sleep`)**, kèm trạng thái kiểm tra link tự động (`alive` / `warning` / `dead`).
4. **Laptop Fit Check:** Chọn RAM & GPU VRAM của laptop để kiểm tra độ mượt model Ollama (`Mượt GPU` / `Chạy được CPU-RAM` / `Quá tải`), copy lệnh `ollama run`, và nhảy nhanh sang Free Cloud API tương đương khi máy không đủ cấu hình.
5. **$0 Stack Composer:** Ghép nhanh kiến trúc `Frontend + Backend + Database + Free LLM API`, cảnh báo dịch vụ có ngủ đông và xuất sẵn file `.env.example`.

---

## Live Radar Stats

<!-- AUTO-STATS-START -->
> **Cập nhật tự động gần nhất:** `2026-12-08T05:45:20Z`

| Chỉ số Radar | Giá trị |
| :--- | :---: |
| Free LLM APIs hoạt động | **31** (7 providers, **15** `NEW`) |
| Free Cloud & DB Services | **22** (19 không cần thẻ Visa, 16 không ngủ đông) |
| Trạng thái Link Cloud (`alive`) | **22/22** |
| Local AI Models (Ollama) | **16** (1.5B → 70B) |

### Top 10 Free LLM Models mới nhất / nổi bật

| Model | Provider | Context | Tools | Vision | Trạng thái |
| :--- | :--- | :---: | :---: | :---: | :---: |
| [Google: Lyria 3 Clip Preview](https://openrouter.ai/models/google/lyria-3-clip-preview) | OpenRouter | `1.0M` | — | ✅ | `NEW` |
| [Google: Lyria 3 Pro Preview](https://openrouter.ai/models/google/lyria-3-pro-preview) | OpenRouter | `1.0M` | — | ✅ | `NEW` |
| [Particle AI: Particle-1](https://openrouter.ai/models/particle-ai/particle-1:free) | OpenRouter | `1.0M` | ✅ | ✅ | `NEW` |
| [Tinsel Alpha](https://openrouter.ai/models/stealth/tinsel-alpha) | OpenRouter | `1.0M` | ✅ | ✅ | `NEW` |
| [NVIDIA: Nemotron 3 Ultra](https://openrouter.ai/models/nvidia/nemotron-3-ultra-550b-a55b:free) | OpenRouter | `1.0M` | ✅ | — | `NEW` |
| [NVIDIA: Nemotron 3.5 Lightning](https://openrouter.ai/models/nvidia/nemotron-3.5-lightning:free) | OpenRouter | `1.0M` | ✅ | — | `NEW` |
| [NVIDIA: Nemotron 3.5 Super VL](https://openrouter.ai/models/nvidia/nemotron-3.5-super-vl:free) | OpenRouter | `1.0M` | ✅ | ✅ | `NEW` |
| [ScaleDown: Toolcall](https://openrouter.ai/models/scaledown/toolcall:free) | OpenRouter | `1.0M` | ✅ | — | `NEW` |
| [Google: Gemma 4 26B A4B](https://openrouter.ai/models/google/gemma-4-26b-a4b-it:free) | OpenRouter | `262K` | ✅ | ✅ | `NEW` |
| [Google: Gemma 4 31B](https://openrouter.ai/models/google/gemma-4-31b-it:free) | OpenRouter | `262K` | ✅ | ✅ | `NEW` |
<!-- AUTO-STATS-END -->

---

## Cấu trúc dự án

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/        # Form cộng đồng đóng góp & báo link lỗi
│   └── workflows/             # update-data.yml (cron) & deploy-web.yml (Pages)
├── data/
│   ├── manual_llm_providers.json
│   ├── cloud_services.json
│   ├── local_models.json
│   └── generated/             # llm_models.json, cloud_status.json, changelog.json
├── scripts/                   # Pipeline Python (zero external dependencies)
└── web/                       # Frontend React + Vite + TypeScript + Tailwind CSS
```

---

## Chạy thử ở máy local

### 1. Chạy Data Pipeline (Python 3.11+)

```bash
python scripts/fetch_llm.py
python scripts/check_cloud_links.py
python scripts/diff_and_notify.py
python scripts/update_readme.py
```

> Lưu ý: Nếu chạy local không có `TELEGRAM_BOT_TOKEN` và `TELEGRAM_CHAT_ID`, script `diff_and_notify.py` sẽ chỉ ghi log và bỏ qua bước gửi Telegram mà không báo lỗi.

### 2. Chạy Web Frontend (Node.js 20+)

```bash
cd web
npm install
npm run dev
```

Build production:

```bash
cd web
npm run build
```

---

## Hướng dẫn Tự Host ($0/tháng)

### Cách 1: GitHub Pages (đã cấu hình sẵn)
1. Fork repo này về tài khoản GitHub của bạn.
2. Vào **Settings → Pages → Source** chọn **GitHub Actions**.
3. Vào **Settings → Actions → General → Workflow permissions** bật **Read and write permissions** để workflow `update-data.yml` có quyền auto-commit dữ liệu mỗi ngày.
4. Chạy tay workflow **Update Free AI & Cloud Data** trong tab **Actions** để kiểm tra lần đầu.

### Cách 2: Cloudflare Pages
1. Kết nối repo GitHub trong Cloudflare Dashboard → **Workers & Pages → Create → Pages**.
2. Cấu hình build:
   - **Root directory:** `web`
   - **Build command:** `npm run build` (script `prebuild` tự động copy `../data` vào `web/public/data`)
   - **Build output directory:** `dist`

### Cấu hình Telegram Bot Notification (Tùy chọn)
1. Tạo bot qua `@BotFather` để lấy `TELEGRAM_BOT_TOKEN`.
2. Thêm bot làm Admin vào Telegram Channel của bạn và lấy `TELEGRAM_CHAT_ID` (ví dụ `@your_channel` hoặc `-100xxxxxxxxxx`).
3. Vào GitHub Repo → **Settings → Secrets and variables → Actions** → thêm 2 Repository Secrets:
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_CHAT_ID`

---

## Đóng góp

Phát hiện model AI miễn phí mới hoặc dịch vụ Cloud vừa đổi chính sách? Hãy mở Issue bằng biểu mẫu có sẵn trong `.github/ISSUE_TEMPLATE/` hoặc gửi Pull Request trực tiếp vào `data/`.
