# 3tsmart-site

Trang cá nhân và portfolio project tại **3tsmart.com**. Astro 5 + Tailwind 4, xuất HTML tĩnh, deploy Cloudflare Pages. Thiết kế chi tiết: [docs/superpowers/specs/2026-11-30-3tsmart-site-design.md](docs/superpowers/specs/2026-11-30-3tsmart-site-design.md).

## Chạy

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # astro check + build ra dist/
npm run preview
```

Cần Node.js 18.20+ / 20+. Biến môi trường: xem `.env.example` (tất cả đều tùy chọn).

## Thêm project

Tạo file `src/content/projects/<slug>.md` với frontmatter `title, tagline, repo, status, stack, order` (xem `src/content.config.ts`). Trang `/projects/<slug>` tự có.

## Bật demo chạy thật (Phase 2)

Thêm `demoUrl: https://...` vào frontmatter của project. Trang `/try/<slug>` tự xuất hiện và nhúng demo bằng iframe. App demo phải cho phép nhúng từ `3tsmart.com` (CSP `frame-ancestors`, không gửi `X-Frame-Options: DENY`).

## Thêm bài blog

Tạo `src/content/blog/<slug>.md` (frontmatter `title, description, date`). Bản markdown thô có tại `/blog/<slug>.md`.

## Deploy Cloudflare Pages

Project Pages `3tsmart-site` nối với nhánh `main`: mỗi lần push là một lần deploy production.

- Build command: `npm run build` · Output directory: `dist` · Node: xem `.node-version`.
- Domain `3tsmart.com` gắn vào Pages; `www` chuyển 301 về apex bằng Redirect Rule (www → root).
- Bản ghi MX/TXT/SRV của Microsoft 365 trong DNS phục vụ email, không được xóa.
- Tùy chọn: đặt `GITHUB_TOKEN` trong Variables and Secrets của project nếu dòng thống kê sao bị rate limit lúc build.
