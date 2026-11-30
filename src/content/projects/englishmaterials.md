---
title: EnglishMaterials
tagline: Nền tảng học và kiểm tra tiếng Anh, chấm bài viết bằng AI, tự host.
repo: thanhdotien278/EnglishMaterials
status: beta
order: 2
stack: [Next.js 16, TypeScript, PostgreSQL, Drizzle ORM, Better Auth, Tailwind 4]
homepage: https://github.com/thanhdotien278/EnglishMaterials/releases
screenshots:
  - /screenshots/englishmaterials-home.webp
---

EnglishMaterials thay các trang tĩnh rời rạc, mật khẩu dùng chung và bảng chấm điểm thủ công của các chương trình tiếng Anh bằng một ứng dụng web thống nhất, song ngữ Việt/Anh, có chế độ sáng và tối.

## Hiện có (v0.1.0)

- **App shell theo vai trò:** thanh bên, ngăn kéo trên di động, chuyển nhanh `VI / EN` và sáng/tối.
- **Xác thực cá nhân:** Google OAuth, email + mật khẩu, username + mật khẩu (Better Auth), bắt đổi mật khẩu lần đầu.
- **RBAC phía server** cho `student`, `teacher`, `admin`.
- **Course Hub** với 6 chương trình, có dữ liệu seed lặp lại an toàn.

Lộ trình tiếp theo: quản lý lớp và nhập danh sách CSV, kết quả học viên, chấm bài chia đôi màn hình, và chấm bài viết bằng AI phía server. Giấy phép MIT.
