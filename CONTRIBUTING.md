# Đóng góp cho Free AI & Cloud Radar

Cảm ơn bạn đã quan tâm đóng góp cho **Free AI & Cloud Radar**! Mọi đóng góp — từ đề xuất Free LLM API mới, cập nhật chính sách Cloud/DB đến cải thiện giao diện web — đều được chào đón.

## Cách đóng góp nhanh nhất

### 1. Không cần viết code (Mở Issue)
- **Đề xuất dịch vụ / model mới:** Dùng template [Submit Service](https://github.com/duygiang05/free-ai-radar/issues/new?template=submit-service.yml).
- **Báo link chết hoặc dịch vụ hết miễn phí:** Dùng template [Report Outdated](https://github.com/duygiang05/free-ai-radar/issues/new?template=report-outdated.yml).

### 2. Gửi Pull Request trực tiếp vào dữ liệu (`data/`)
Các file nguồn cộng đồng có thể chỉnh sửa trực tiếp:
- `data/manual_llm_providers.json`: Thêm Free LLM API không có pricing endpoint công khai (Groq, Gemini, GitHub Models, Cerebras, Mistral...).
- `data/cloud_services.json`: Thêm dịch vụ Frontend/Backend/Database/Storage miễn phí. Bắt buộc kiểm chứng chính xác 2 cờ `requires_card` và `has_sleep`.
- `data/local_models.json`: Thêm model Ollama phổ biến kèm mức `min_vram_gb`, `min_ram_gb` và `cloud_fallback_model_id`.

> **Lưu ý:** Không cần sửa tay các file trong `data/generated/` — GitHub Actions và script pipeline sẽ tự sinh lại.

## Chạy kiểm thử local trước khi mở PR

### Kiểm tra Python Data Pipeline
```bash
python -m pytest scripts/tests
python scripts/fetch_llm.py
python scripts/check_cloud_links.py
python scripts/diff_and_notify.py
python scripts/update_readme.py
```

### Kiểm tra Web Frontend
```bash
cd web
npm install
npm test
npm run build
```

## Quy ước Commit
Khuyến khích dùng [Conventional Commits](https://www.conventionalcommits.org/):
- `feat(web): ...` — Tính năng mới cho giao diện web
- `feat(data): ...` — Thêm model/dịch vụ miễn phí mới
- `fix(pipeline): ...` — Sửa lỗi script Python
- `test(ci): ...` — Thêm hoặc cập nhật kiểm thử
- `docs: ...` — Cập nhật tài liệu
