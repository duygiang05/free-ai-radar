<div align="center">

# Free AI & Cloud Radar

**Daily-updated radar for Free LLM APIs, No-Card / No-Sleep Cloud Free Tiers, Ollama Laptop Fit Check & $0 Stack Composer.**

[![Live Website](https://img.shields.io/badge/Live_Demo-GitHub_Pages-4f46e5?style=flat&logo=githubpages&logoColor=white)](https://duygiang05.github.io/free-ai-radar/)
[![CI](https://github.com/duygiang05/free-ai-radar/actions/workflows/ci.yml/badge.svg)](https://github.com/duygiang05/free-ai-radar/actions/workflows/ci.yml)
[![Daily Data Update](https://github.com/duygiang05/free-ai-radar/actions/workflows/update-data.yml/badge.svg)](https://github.com/duygiang05/free-ai-radar/actions/workflows/update-data.yml)
[![Deploy Web](https://github.com/duygiang05/free-ai-radar/actions/workflows/deploy-web.yml/badge.svg)](https://github.com/duygiang05/free-ai-radar/actions/workflows/deploy-web.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](LICENSE)

<br />

<a href="https://duygiang05.github.io/free-ai-radar/">
  <img src="web/public/og-image.png" alt="Free AI & Cloud Radar Preview" width="840" />
</a>

</div>

---

## Why Free AI & Cloud Radar?

Most curated resource lists are static Markdown pages updated manually. **Free AI & Cloud Radar** is an automated, **$0/month** developer platform powered by **GitHub Actions + Static React/Vite SPA + Optional Telegram Alerts**:

1. **Live Auto-Diff & Auto-Prune:** Runs daily at `00:00 UTC` to sync free LLM models from OpenRouter and curated providers (Google AI Studio, Groq, GitHub Models, Cerebras, Mistral, Cloudflare Workers AI), tags newly added models as `NEW`, removes paid/deprecated ones, and records every change in `changelog.json`.
2. **1-Click Drop-in Config:** Copy ready-to-run `cURL`, `Python (OpenAI SDK)`, and `Cline / Continue.dev` JSON snippets pre-filled with `base_url` and `model_id`.
3. **Cloud & DB Survival Filters:** Filter free-tier hosting and databases by **`No Credit Card Required`** and **`No Sleep (No Cold Start)`**, with automated daily link health checks (`alive` / `warning` / `dead`).
4. **Ollama Laptop Fit Check:** Select your laptop's RAM and GPU VRAM to check quantization recommendations (`Q4_K_M` / `Q8_0`), expected run tier (`Smooth GPU` / `CPU-RAM Offload` / `Overloaded`), copy `ollama run` commands, or jump straight to a free Cloud API fallback.
5. **$0 Stack Composer:** Combine `Frontend + Backend + Database + Free LLM API` into a zero-cost architecture blueprint with sleep/card bottleneck warnings and an instant `.env.example` generator.
6. **Shareable URL State & Bilingual UI:** Share filtered views directly via URL query parameters, with Light/Dark theme and `EN / VI` language switcher (English by default).

---

## Live Radar Stats

<!-- AUTO-STATS-START -->
> **Last automated sync:** `2026-12-09T09:10:23Z`

| Radar Metric | Value |
| :--- | :---: |
| Active Free LLM APIs | **31** (7 providers, **15** `NEW`) |
| Free Cloud & DB Services | **22** (19 No-Card, 16 No-Sleep) |
| Cloud Pricing Links Healthy (`alive`) | **22/22** |
| Local AI Models (Ollama) | **16** (1.5B → 70B) |

### Top 10 Latest / Featured Free LLM Models

| Model | Provider | Context | Tools | Vision | Status |
| :--- | :--- | :---: | :---: | :---: | :---: |
| [Meta: Muse Ember 1.1](https://openrouter.ai/models/meta/muse-ember-1.1:free) | OpenRouter | `1.0M` | ✅ | ✅ | `NEW` |
| [Google: Lyria 3 Clip Preview](https://openrouter.ai/models/google/lyria-3-clip-preview) | OpenRouter | `1.0M` | — | ✅ | `NEW` |
| [Google: Lyria 3 Pro Preview](https://openrouter.ai/models/google/lyria-3-pro-preview) | OpenRouter | `1.0M` | — | ✅ | `NEW` |
| [Particle AI: Particle-1](https://openrouter.ai/models/particle-ai/particle-1:free) | OpenRouter | `1.0M` | ✅ | ✅ | `NEW` |
| [NVIDIA: Nemotron 3 Ultra](https://openrouter.ai/models/nvidia/nemotron-3-ultra-550b-a55b:free) | OpenRouter | `1.0M` | ✅ | — | `NEW` |
| [NVIDIA: Nemotron 3.5 Lightning](https://openrouter.ai/models/nvidia/nemotron-3.5-lightning:free) | OpenRouter | `1.0M` | ✅ | — | `NEW` |
| [NVIDIA: Nemotron 3.5 Super VL](https://openrouter.ai/models/nvidia/nemotron-3.5-super-vl:free) | OpenRouter | `1.0M` | ✅ | ✅ | `NEW` |
| [ScaleDown: Toolcall](https://openrouter.ai/models/scaledown/toolcall:free) | OpenRouter | `1.0M` | ✅ | — | `NEW` |
| [Google: Gemma 4 26B A4B](https://openrouter.ai/models/google/gemma-4-26b-a4b-it:free) | OpenRouter | `262K` | ✅ | ✅ | `NEW` |
| [Google: Gemma 4 31B](https://openrouter.ai/models/google/gemma-4-31b-it:free) | OpenRouter | `262K` | ✅ | ✅ | `NEW` |
<!-- AUTO-STATS-END -->

---

## Project Structure

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/        # Community submission & outdated report forms
│   ├── workflows/             # ci.yml, update-data.yml (cron), deploy-web.yml (Pages)
│   ├── dependabot.yml         # Automated dependency updates
│   └── pull_request_template.md
├── data/
│   ├── manual_llm_providers.json
│   ├── cloud_services.json
│   ├── local_models.json
│   └── generated/             # llm_models.json, cloud_status.json, changelog.json
├── scripts/                   # Zero-dependency Python 3.11+ data pipeline & pytest suite
└── web/                       # React + Vite + TypeScript + Tailwind CSS SPA & Vitest suite
```

---

## Local Development

### 1. Run the Data Pipeline (Python 3.11+)

```bash
python scripts/fetch_llm.py
python scripts/check_cloud_links.py
python scripts/diff_and_notify.py
python scripts/update_readme.py
```

Run Python tests (unit tests + data contract validation):

```bash
python -m pytest scripts/tests -v
```

> Note: When running locally without `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`, `diff_and_notify.py` logs the skip gracefully without raising errors.

### 2. Run the Web App (Node.js 20+)

```bash
cd web
npm install
npm run dev
```

Run tests and production build:

```bash
cd web
npm test
npm run build
```

---

## Self-Hosting ($0/month)

### Option 1: GitHub Pages (Pre-configured)
1. Fork this repository.
2. Go to **Settings → Pages → Source** and select **GitHub Actions**.
3. Go to **Settings → Actions → General → Workflow permissions** and enable **Read and write permissions** so the daily cron workflow can auto-commit updated JSON snapshots.
4. Run **Update Free AI & Cloud Data** and **Deploy Web to GitHub Pages** manually from the **Actions** tab to verify your first deploy.

### Option 2: Cloudflare Pages
1. Connect your forked repository in Cloudflare Dashboard → **Workers & Pages → Create → Pages**.
2. Set build configuration:
   - **Root directory:** `web`
   - **Build command:** `npm run build` (`prebuild` automatically syncs `../data` into `web/public/data`)
   - **Build output directory:** `dist`

### Optional: Telegram Notifications
1. Create a bot via `@BotFather` to get `TELEGRAM_BOT_TOKEN`.
2. Add the bot as an Admin to your Telegram channel and obtain `TELEGRAM_CHAT_ID` (e.g., `@your_channel` or `-100xxxxxxxxxx`).
3. Add both as Repository Secrets under **Settings → Secrets and variables → Actions**:
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_CHAT_ID`

---

## Contributing

Found a new free LLM API, a no-card cloud tier, or an outdated limit? See [CONTRIBUTING.md](CONTRIBUTING.md) or open an issue using the templates in `.github/ISSUE_TEMPLATE/`.

## License

Released under the [MIT License](LICENSE).
