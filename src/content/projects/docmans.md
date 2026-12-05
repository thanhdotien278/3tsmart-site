---
title: DocManS
tagline: Nền tảng quản lý nghiên cứu khoa học mã nguồn mở, tự host cho học viện, trường đại học và viện nghiên cứu.
taglineEn: Open-source, self-hosted scientific research management platform for academies, universities, and research institutes.
repo: thanhdotien278/DocManS
status: active
order: 1
stack: [NestJS 11, Next.js 16, PostgreSQL 16, Prisma, MinIO, Docker]
homepage: https://github.com/thanhdotien278/DocManS/releases
screenshots:
  - /screenshots/docmans-dashboard.webp
  - /screenshots/docmans-proposals.webp
  - /screenshots/docmans-proposal-detail.webp
  - /screenshots/docmans-funding-report.webp
---

DocManS gom toàn bộ quy trình quản lý nghiên cứu khoa học của một học viện hoặc trường đại học vào một nền tảng tự host duy nhất. Thay cho bảng tính rời rạc, email và chuỗi phê duyệt giấy, hệ thống theo dõi xuyên suốt từ đợt gọi đề xuất đến thanh lý, giữ nhật ký kiểm toán đáng tin cậy và áp quy tắc truy cập nhất quán theo hồ sơ.

## Tính năng chính

- **Vòng đời đề xuất:** đợt tiếp nhận, bản nháp, kiểm tra điều kiện hợp lệ, nộp, yêu cầu bổ sung, nộp lại, khóa phiên bản tệp và dòng thời gian xử lý.
- **Thẩm định, hội đồng và phê duyệt:** kiểm tra đầy đủ hồ sơ, phân công phản biện nội bộ/bên ngoài, hội đồng đánh giá và chuỗi trình duyệt 4 cấp (Chuyên viên → Trưởng ban → Trưởng phòng → Ban Giám đốc) kèm quyết định phê duyệt đề tài và kinh phí.
- **Quản lý thực hiện đề tài:** mốc tiến độ, báo cáo định kỳ, biểu đồ Gantt, yêu cầu điều chỉnh/gia hạn, hồ sơ đạo đức (IRB), nghiệm thu, cấp phát – giải ngân – quyết toán kinh phí, thanh lý và đóng đề tài.
- **Nghiên cứu khoa học sinh viên:** đợt thường niên, đăng ký 2 bước và lập nhóm theo nhóm trưởng, nộp tài liệu trực tuyến đến hạn, chấm điểm và xét khen thưởng.
- **Hội nghị khoa học & Lý lịch khoa học:** quản lý hội nghị, lời mời, nộp báo cáo có phiên bản, chương trình, kỷ yếu và thống kê; hồ sơ khoa học nhà nghiên cứu có mẫu in song ngữ Việt / Anh.
- **Dashboard, báo cáo và phân quyền:** thống kê KPI có drill-down theo 7 chiều lọc, xuất `.xlsx` / in PDF, thư viện văn bản & biểu mẫu, thông báo in-app/email, kiểm soát quyền theo 11 vai trò – 83 mã quyền, tùy biến thương hiệu (`INSTITUTION_*`), giao diện song ngữ `VI / EN` và giấy phép MIT.
