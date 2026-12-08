## Mô tả thay đổi
<!-- Mô tả ngắn gọn bạn đã thêm/sửa gì trong PR này -->

## Loại thay đổi
- [ ] Thêm/cập nhật dữ liệu (`data/`)
- [ ] Tính năng mới cho Web (`web/`)
- [ ] Cải tiến Data Pipeline (`scripts/`)
- [ ] Sửa lỗi / Cập nhật tài liệu / CI

## Checklist kiểm tra
- [ ] Không chứa API Key / Token / Secret hardcode trong mã nguồn
- [ ] Đã kiểm chứng chính xác cờ `requires_card` & `has_sleep` (nếu sửa `cloud_services.json`)
- [ ] Đã chạy `python -m pytest scripts/tests` không lỗi
- [ ] Đã chạy `cd web && npm test && npm run build` thành công
