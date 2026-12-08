# Contributing to Free AI & Cloud Radar

Thank you for contributing to **Free AI & Cloud Radar**! Whether you are submitting a new free LLM API, updating cloud free-tier limits, or improving the web app, every contribution helps developers build on a `$0` budget.

## Quick Ways to Contribute

### 1. Open an Issue (No Code Required)
- **Submit a new free resource:** Use the [Submit Service](https://github.com/duygiang05/free-ai-radar/issues/new?template=submit-service.yml) template.
- **Report a dead link or changed pricing:** Use the [Report Outdated](https://github.com/duygiang05/free-ai-radar/issues/new?template=report-outdated.yml) template.

### 2. Submit a Pull Request to `data/`
Editable community data sources:
- `data/manual_llm_providers.json`: Free LLM APIs without a public zero-pricing discovery endpoint (Groq, Google AI Studio, GitHub Models, Cerebras, Mistral, Cloudflare Workers AI, etc.).
- `data/cloud_services.json`: Curated free-tier Frontend, Backend, Database, and Storage/Auth services. Please verify both `requires_card` and `has_sleep` accurately.
- `data/local_models.json`: Popular Ollama models with `min_vram_gb`, `min_ram_gb`, and `cloud_fallback_model_id`.

> **Note:** Do not manually edit files inside `data/generated/`. They are regenerated automatically by the Python pipeline and GitHub Actions.

## Local Verification Before Opening a PR

### Python Pipeline & Data Contracts
```bash
python -m pytest scripts/tests -v
python scripts/fetch_llm.py
python scripts/check_cloud_links.py
python scripts/diff_and_notify.py
python scripts/update_readme.py
```

### Web Frontend
```bash
cd web
npm install
npm test
npm run build
```

## Commit Guidelines

Please follow [Conventional Commits](https://www.conventionalcommits.org/):
- `feat(web): ...` — New frontend feature
- `feat(data): ...` — New free model or cloud service
- `fix(pipeline): ...` — Bug fix in Python pipeline scripts
- `test(ci): ...` — New or updated tests / CI workflow
- `docs: ...` — Documentation updates
