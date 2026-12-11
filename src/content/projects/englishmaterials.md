---
title: EnglishMaterials
tagline: Nền tảng học tiếng Anh, phòng luyện viết 5 chế độ, chấm Rubric & AI Pre-Grading tự host.
taglineEn: Self-hosted English learning platform with a 5-mode timed writing studio, inline Rubric grading, and AI pre-grading.
repo: thanhdotien278/EnglishMaterials
status: active
order: 2
stack: [Next.js 16, TypeScript, PostgreSQL 16, Drizzle ORM, Better Auth, Tailwind 4]
homepage: https://github.com/thanhdotien278/EnglishMaterials/releases
screenshots:
  - /screenshots/englishmaterials/courses-light.webp
  - /screenshots/englishmaterials/results-light.webp
  - /screenshots/englishmaterials/grading-light.webp
  - /screenshots/englishmaterials/reports-light.webp
---

EnglishMaterials thay thế các trang tĩnh rời rạc, mật khẩu dùng chung và bảng chấm điểm thủ công bằng một nền tảng web tự host thống nhất — song ngữ Việt/Anh, chế độ sáng/tối học thuật, phát hành dưới giấy phép MIT.

## Tính năng nổi bật (v0.4.0)

- **Course Hub & Cầu nối tài nguyên:** 6 chương trình đào tạo (`CK1`, `CH / CK2`, `Life Pre-Intermediate`, `IELTS & Advanced`, `Writing Studio`, `Speaking Bank`) kết nối 37 tài nguyên với phân quyền công khai và theo lớp.
- **Lớp học, Join Code & Nhập CSV hàng loạt:** Phân công đa giảng viên, xoay mã Join Code, hạn mức AI theo ngày và nhập danh sách học viên từ CSV kèm bảng thông tin đăng nhập UTF-8 BOM.
- **Phòng luyện viết 5 chế độ & Writing Guides:** Cẩm nang viết có `ClauseHighlighter` cùng 5 chế độ luyện viết bấm giờ, lưu nháp tự động, tự nộp khi hết giờ và telemetry chống gian lận (`strict_mode`, `block_paste`).
- **Chấm Split-View, Inline Feedback & Revision Loop:** Giảng viên đánh dấu mã lỗi trực tiếp (`GR`, `VOC`, `COH`, `SP`, `TR`, `PUNC`, `REG`, `ORG`), chấm theo 4 Rubric chuẩn, gọi AI Pre-Grading (`Gemini`, `OpenAI`, `Anthropic`), mở `Model Rewrite` và cho phép học viên sửa bài `Attempt 2+` kèm xuất PDF.
- **Báo cáo lớp & CLI Importer:** Thống kê phổ điểm, trung bình tiêu chí, lỗi phổ biến, xếp hạng Attempt 1, xuất CSV và công cụ `npm run legacy:import` di trú báo cáo HTML cũ vào PostgreSQL.
