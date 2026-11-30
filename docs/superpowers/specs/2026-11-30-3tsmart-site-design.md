# Thiết kế 3tsmart.com (trang cá nhân + portfolio project)

Ngày: 2026-11-30 · Trạng thái: đã duyệt hướng đi, đang triển khai Phase 1.

## Mục tiêu
Trang cá nhân giới thiệu các project của Thanh Do Tien (tên hiển thị chờ xác nhận), tham khảo cách làm của sofluffy.io. Phase 1 chỉ giới thiệu; Phase 2 mới có demo chạy thật.

## Phạm vi
- Repo mới `thanhdotien278/3tsmart-site`, tách hẳn khỏi repo `3tsmart` (landing thiết bị điện, domain `3tsmart.org`).
- Phase 1 giới thiệu 3 project: `DocManS`, `EnglishMaterials`, `drdo-vn`.
- Ngoài phạm vi Phase 1: demo chạy thật, form liên hệ có backend, đa ngôn ngữ.

## Công nghệ
Astro 5 + Tailwind 4 + font Be Vietnam Pro, xuất HTML tĩnh ra `dist/`, deploy Cloudflare Pages. Cấu hình lấy từ repo `3tsmart`, nội dung không dùng lại.

## Tham khảo từ sofluffy.io (đã quan sát)
- Trang chính là SPA tĩnh trên Cloudflare, dùng Cloudflare Web Analytics.
- `/try/lumide` là trang bọc `<iframe>` trỏ tới `/demos/lumide/` (app web riêng chạy trong trình duyệt).
- Blog nằm ở subdomain riêng; ta không làm vậy, blog đặt ở `/blog`.

## Route
| Route | Nội dung |
| --- | --- |
| `/` | Hero, dòng thống kê (số project, tổng sao, lấy lúc build), thẻ project |
| `/projects/[slug]` | Mô tả, stack, ảnh, link GitHub/Demo |
| `/blog`, `/blog/[slug]` | Bài viết markdown |
| `/blog/[slug].md` | Bản markdown thô của bài viết |
| `/try/[slug]` | Chỉ sinh cho project có `demoUrl`; bọc iframe |
| `/404` | Trang lỗi |

## Nội dung
Mỗi project là một file `src/content/projects/*.md`, frontmatter:
`title, tagline, repo, status (active|beta|archived), stack[], order, screenshots[]?, demoUrl?, homepage?`.
Thêm project mới = thêm một file. Bật demo (Phase 2) = điền `demoUrl`.

## Thống kê GitHub
Gọi `api.github.com/repos/<repo>` cho từng project lúc build (không gọi ở client). Lỗi mạng hoặc rate limit thì ẩn dòng thống kê, không làm hỏng build. Có thể đặt `GITHUB_TOKEN` để tăng giới hạn.

## Deploy (việc của người dùng trên Cloudflare)
Kết nối repo với Pages; build `npm run build`, output `dist`; gắn `3tsmart.com` và `www`; kiểm tra DNS/MX hiện có trước khi gắn domain.

## Phase 2 (chưa làm)
Demo DocManS/EnglishMaterials cần Postgres + Node: chạy trên VPS hoặc máy nhà qua Cloudflare Tunnel, subdomain như `docmans.demo.3tsmart.com`, dữ liệu mẫu và lịch reset. App demo phải cho phép nhúng từ `3tsmart.com` (CSP `frame-ancestors`, không gửi `X-Frame-Options: DENY`).

## Rủi ro đã biết
- `drdo-vn` chưa có mô tả/license trong repo; nội dung trang là bản nháp từ README.
- Chưa có ảnh chụp màn hình thật; thẻ project dùng nền gradient tạm.
- Chưa có ảnh OG (`og-image`); link chia sẻ sẽ không có hình xem trước.
