---
title: GDC Storage Check
tagline: Công cụ CLI mã nguồn mở kiểm tra dung lượng, khoảng trống và gói Google Drive song song trên nhiều tài khoản Google ngay từ terminal.
taglineEn: Open-source CLI to check Google Drive storage usage, free space, and plan tiers across multiple Google accounts in parallel.
repo: thanhdotien278/Google-Drive-Storage-checking
status: active
order: 3
stack: [Node.js 20+, TypeScript, Google Drive API v3, OAuth 2.0, CLI]
homepage: https://gdc.3tsmart.com
---

**GDC Storage Check** (`gdc`) giúp người dùng quản lý nhiều tài khoản Google Drive kiểm tra nhanh dung lượng đã dùng, dung lượng trống và trạng thái gói cước (Google One, Workspace, Free) song song trên nhiều tài khoản chỉ với một lệnh terminal.

## Tính năng chính

- **Kiểm tra song song đa tài khoản:** Dùng `Promise.allSettled` để truy vấn đồng thời toàn bộ tài khoản đã lưu, tự động nhận diện gói cước và cảnh báo khi gói bị hạ cấp hoặc sắp đầy.
- **Phân tích chi tiết (`--details`):** Tách rõ dung lượng sử dụng theo từng dịch vụ (`Drive`, `Gmail + Photos`) và phần dung lượng có thể giải phóng trong `Trash`.
- **Sắp xếp & xuất dữ liệu:** Hỗ trợ `--sort free` để tìm nhanh tài khoản còn nhiều chỗ trống nhất, cùng cờ `--json` và `--csv` phục vụ script tự động hóa.
- **Bảo mật tối giản quyền:** Sử dụng Google Drive API v3 với scope không nhạy cảm (`drive.file`), lưu token cục bộ trên máy (`0600`) và không lưu trữ dữ liệu trên máy chủ trung gian.
