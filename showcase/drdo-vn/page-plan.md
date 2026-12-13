# DrDo.vn: kế hoạch trang giới thiệu (`/projects/drdo-vn`)

Route: `/projects/drdo-vn` · Layout: `src/layouts/Base.astro` · Ngôn ngữ: `vi` (mặc định), `en` (`html[data-lang]`) · Giao diện: Sáng + Tối (`html[data-theme]`, bảng màu Botanical Editorial `#2F5D33` / `#17261A` / `#FAF9F4`)

## Cấu trúc 9 phần (theo thứ tự)

1. **Hero** (`#top`):
   - Sân khấu tối (dark stage), logo lá DrDo, huy hiệu `0.1.0` · `MIT` · `Node >= 20 · MongoDB Replica Set`.
   - H1 lợi ích: *Storefront mỹ phẩm tiếng Việt, làm tới nơi tới chốn* / *A Vietnamese skincare storefront, built end to end*.
   - Lede 2 dòng: bán hàng theo biến thể + checkout khách vãng lai/VietQR động + vận hành nhân viên/admin có phân quyền và audit log.
   - CTA chính: *Xem video 60 giây* (cuộn tới `#video`, lấy từ `Math.round(DRDO_VIDEO.duration)`) · CTA phụ: *Mã nguồn GitHub* (kèm sao từ `getRepoMeta`).
   - 4 Tab WAI-ARIA (phím mũi tên / Home / End) hiển thị ảnh chụp `.webp` thật mới tạo: `Storefront` (`hero-home`), `Checkout + VietQR` (`hero-vietqr`), `Xử lý đơn` (`hero-order`), `Tồn theo biến thể` (`hero-stock`).

2. **Stats strip** (4 con số có bằng chứng):
   - `3` — vai trò RBAC (`customer`, `employee`, `admin`)
   - `7` — trường tổng tiền tính tại server (`/orders/preview` & `orderTotals.ts`)
   - `2` — phương thức đối soát thủ công (`COD` và `VietQR` chuẩn Napas)
   - `322 + 4` — `270` API + `52` Web unit/integration tests + `4` hành trình E2E Playwright

3. **Video tour** (`#video`, component `VideoTour.astro`):
   - Video song ngữ: `drdo-vn-intro.mp4` (`vi`, mặc định) và `drdo-vn-intro-en.mp4` (`en`), cùng poster và 6 mốc chương từ `src/data/drdo-vn-intro-chapters.json` (`duration: 60`).
   - Danh sách 6 chương: chỉ hiển thị số thứ tự (`01`–`06`), tiêu đề và mô tả (giữ `data-drdo-start` để tua, **bỏ** nhãn thời gian `0:00` bên phải mỗi chương).
   - Ghi chú bên dưới: chỉ nêu ngắn gọn *Nhạc nền tổng hợp, không lời; mã QR trên ảnh là hình minh hoạ không quét được* (**không** in chữ "dữ liệu demo", "dữ liệu giả", "placeholder").

4. **Features** (4 hàng xen kẽ + 3 thẻ mở rộng):
   - Hàng 1 (`catalog · variants`): Lọc theo loại da & chọn biến thể dung tích (`products-oily.webp`, `product-variant.webp`).
   - Hàng 2 (`checkout · VietQR`): Guest checkout không cần tài khoản + tổng tiền server + VietQR động (`checkout-coupon.webp`, `order-vietqr.webp`).
   - Hàng 3 (`orders · shipping`): Xác nhận thu tiền → nhập mã vận đơn → khách tra cứu công khai (`staff-payment-unpaid.webp`, `ship-dialog.webp`, `lookup-tracking.webp`).
   - Hàng 4 (`RBAC · audit`): So sánh quyền Employee vs Admin (`panel-pay-employee.webp`, `panel-pay-admin.webp` xếp cạnh nhau) + nhật ký kiểm toán (`admin-audit.webp`).
   - 3 thẻ mở rộng (`extras`): Thành viên 4 hạng & tích điểm khi `delivered` (`loyalty-after.webp`), Khuyến mãi & Coupon (`admin-coupons.webp`), SEO & Thông báo (`robots.txt`, `sitemap.xml`, OG Facebook/Zalo, Telegram/Resend).

5. **Reference** (bảng lệnh & route):
   - Bảng 9 lệnh trong `package.json` gốc (`npm run dev`, `dev:api`, `dev:web`, `seed`, `build`, `lint`, `typecheck`, `test`, `test:e2e`) với font mono và mô tả song ngữ.

6. **Security & Trust**:
   - Sơ đồ luồng 4 bước: `Access JWT 15m (in-memory)` → `HttpOnly Refresh Rotation` → `MongoDB Replica Set Tx` → `RBAC + AuditLog`.
   - 3 thẻ tin cậy trích từ `docs/source-contract.md`, `CHANGELOG.md`, `SECURITY.md` (không phóng đại).

7. **Quickstart**:
   - Tab `Cài & chạy local` / `Kiến trúc & biến môi trường` / `Kiểm tra trước triển khai` với nút Copy (`navigator.clipboard` + fallback an toàn không dùng API deprecated).
   - Stack chips (`React 18`, `Vite 6`, `Tailwind v4`, `Express 4`, `Mongoose 9`, `Zod 4`, `sharp`, `Playwright`).

8. **FAQ** (`Faq.astro`, 7 câu `<details>`):
   - Bắt đầu bằng câu hỏi lớn nhất: *DrDo.vn có cổng thanh toán tự động không?* (giải thích đối soát thủ công R1).
   - Các câu về giấy phép MIT, yêu cầu MongoDB replica set, guest checkout + `/orders/lookup`, cách VietQR hoạt động, nguồn gốc giao diện & dữ liệu trong video (nêu rõ dùng ảnh sản phẩm & banner trong repo trên sandbox riêng, số tài khoản/vận đơn giả lập), và phạm vi web app.

9. **End CTA**:
   - Liên kết tới repo GitHub, CHANGELOG/Release, Issues, giấy phép MIT và trang chủ `/projects`.

## Tệp cần cập nhật ở Phase 6
- `src/data/drdo-vn.ts` (đồng bộ 6 chương với `drdo-vn-intro-chapters.json`, cập nhật `DIMS` ảnh `.webp` mới, cập nhật FAQ & stats).
- `src/components/drdovn/VideoTour.astro` (bỏ nhãn thời gian bên phải chương, bỏ ghi chú "dữ liệu demo / placeholder").
- `src/pages/projects/drdo-vn.astro` (cập nhật stats `322 + 4`, tối ưu copy nút copy không dùng `execCommand` deprecated, đảm bảo khớp 6 chương và ảnh mới).
- `src/styles/drdo-vn.css` (kiểm tra tương phản light/dark và responsive 390 px nếu cần).

## Tài sản đã tạo xong
- Video: `public/videos/drdo-vn-intro.mp4` (`60 s`, `7.4 MB`), `public/videos/drdo-vn-intro-en.mp4` (`60 s`, `7.4 MB`), 2 poster `.jpg`.
- Chapter JSON: `src/data/drdo-vn-intro-chapters.json` (6 chương).
- Screenshots: 18 tệp `.webp` mới trong `public/screenshots/drdo-vn/` (toàn bộ dùng ảnh thật, 0 SVG placeholder).

## Ma trận QA (Phase 7)
- `npm run build` (`astro check && astro build`): 0 lỗi, 0 warning.
- Kiểm tra trên trình duyệt headless ở `1440px`, `768px`, `390px` × `{light, dark}` × `{vi, en}`: 0 lỗi console, 0 tràn ngang.
- Video: phát được, bấm từng chương tua đúng mốc & đổi `aria-current`, đổi ngôn ngữ đổi nguồn video và giữ `currentTime`.
- Tab Hero & Quickstart: click + bàn phím (mũi tên / Home / End), nút Copy, mở từng `<details>` FAQ, toàn bộ liên kết hợp lệ.
