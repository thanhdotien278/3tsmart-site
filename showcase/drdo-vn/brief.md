# DrDo.vn: brief showcase

> Phiên bản làm lại ngày 2026-12-13 theo quy trình `project-showcase`. Dùng ảnh sản phẩm và banner thật từ `apps/api/uploads/` trên sandbox tách biệt hoàn toàn.

**Một câu:** Storefront mỹ phẩm chăm sóc da tiếng Việt tự host, đủ vòng bán (biến thể theo dung tích → giỏ → checkout khách vãng lai/thành viên → VietQR động) và vòng vận hành (nhân viên/admin xử lý đơn, giữ chỗ tồn kho theo SKU, đối soát thanh toán thủ công, audit log).
**Đối tượng:** Chủ shop mỹ phẩm nhỏ tại Việt Nam hoặc lập trình viên cần codebase e-commerce tiếng Việt để tự vận hành; người xem portfolio muốn đánh giá một hệ thống thương mại điện tử hoàn chỉnh.
**Chạy thử (nguồn: `README.md`):** Node ≥ 20 + MongoDB **replica set** → `npm install` → `cp apps/api/.env.example apps/api/.env` → `npm run seed` → `npm run dev` (web `5173`, API `4005`).
**Repo / giấy phép:** `github.com/thanhdotien278/drdo-vn` · Giấy phép **MIT** (`LICENSE`, `README.md`, `CHANGELOG.md`).
**Phiên bản & Stack:** `0.1.0` (`package.json`, `CHANGELOG.md`). Frontend: React 18 + Vite 6 + Tailwind CSS v4 + React Router 7. Backend: Express 4 + TypeScript + MongoDB/Mongoose 9 + Zod 4 + `sharp`. Nhận diện duy nhất: `Botanical Editorial` (`apps/web/src/styles/index.css`).

## Kho tính năng

| Tính năng | Bằng chứng | Giá trị | Demo được? | Ưu tiên |
|---|---|---|---|---|
| Catalog: tìm theo tên/mô tả/SKU, lọc danh mục/thương hiệu/loại da/giá/còn hàng, Filter Drawer mobile | `docs/prd.md` FR-02, `ProductListPage.tsx`, `e2e/guest-journey.spec.ts` | Khách tìm nhanh đúng sản phẩm hợp loại da | Có | 1 |
| Biến thể 1 trục (dung tích/phân loại): giá, SKU, tồn kho ở cấp biến thể; hết hàng thì khoá nút chọn | `catalog.data.ts`, `ProductDetailPage.tsx` | Chọn đúng dung tích, tồn kho khớp từng SKU | Có | 1 |
| Tồn kho nguyên tử trong transaction: giữ chỗ (`availableStock >= qty`) khi đặt, trừ khi `shipped`, nhả khi huỷ | `apps/api/src/modules/orders/inventory.ts:9-98` | Không bán quá số tồn khi nhiều khách đặt cùng lúc | Có | 1 |
| Guest checkout không cần tài khoản; tổng tiền 7 trường tính tại server + mã giảm giá | `CheckoutPage.tsx`, `orderTotals.ts:46-99` | Giảm rào cản mua hàng, không tin số từ trình duyệt | Có | 1 |
| VietQR động chuẩn Napas đọc từ `/admin/settings` (`amount = grandTotal`, `addInfo = orderNo`) | `apps/web/src/utils/vietqr.ts:14-39`, `docs/source-contract.md` | Khách quét ra đúng số tiền và mã đơn | Có | 1 |
| Vòng đời đơn + mã vận đơn (`carrierName`, `trackingCode`) + tra cứu công khai `/orders/lookup` & tự huỷ khi `pending` | `OrderLookupPage.tsx`, `orderLookupCancel.test.ts` | Khách vãng lai tự theo dõi và huỷ đơn trước khi giao | Có | 1 |
| Phân quyền 3 vai trò chính xác: nhân viên chỉ `unpaid → paid`; hoàn ngược `paid → unpaid` chỉ Admin (403) + `AuditLog` | `orderManagement.service.ts:284-330`, `docs/source-contract.md` | Nhân viên xử lý đơn nhanh mà không đảo được trạng thái tiền | Có | 1 |
| Thành viên 4 hạng (`BRONZE`/`SILVER`/`GOLD`/`PLATINUM`), tích điểm khi `delivered`, đổi điểm tối đa 20% | `loyalty.seed.ts:11-35`, `orderTotals.ts:14-22` | Tăng tỷ lệ khách quay lại | Có | 2 |
| Khuyến mãi & coupon (`percentage`/`fixed_amount`, giới hạn lượt, theo hạng/thương hiệu/danh mục) | `promotions.seed.ts:15-100` | Chạy ưu đãi kiểm soát chặt điều kiện | Có | 2 |
| Admin dashboard, quản trị sản phẩm/biến thể, nén `.webp` tự động (`sharp`), banner theo lịch, khoá khách/nhân sự | `uploads.ts:16-135`, `engagement.seed.ts:27-94` | Vận hành cửa hàng tập trung | Có | 2 |
| Auth & bảo mật: Access JWT 15m (bộ nhớ) + Refresh `HttpOnly` rotation/reuse detection, `helmet`, rate limit | `CHANGELOG.md`, `README.md` | Phiên đăng nhập an toàn | Một phần | 2 |
| SEO (`/robots.txt`, `/sitemap.xml`, OG bot Facebook/Zalo) & thông báo Telegram/Email (Resend) | `seo.routes.ts`, `notifications.test.ts` | Chia sẻ link đẹp, chủ shop nhận báo đơn mới | Không | 2 |
| Bộ kiểm thử tự động: 270 API tests + 52 Web tests (322 unit/integration) + 4 E2E Playwright | Đếm trực tiếp bằng `rg` ngày 2026-12-13 | Lưới an toàn trước khi triển khai | Không | 2 |

## Pain point ứng viên & kiểm tra trung thực

| # | Tình huống (lời người dùng) | Sản phẩm xử lý | Kiểm tra trung thực |
|---|---|---|---|
| P1 | "Khách chuyển khoản xong, chủ shop phải dò tin nhắn ngân hàng để khớp từng đơn." | VietQR động điền sẵn `grandTotal` + `orderNo`; nhân viên xác nhận `unpaid → paid` có lưu vết `AuditLog`. | **Đạt.** Nói rõ Release 1 **đối soát thủ công**, chưa có webhook ngân hàng tự động (`docs/source-contract.md`). |
| P2 | "Hai khách đặt món cuối cùng cùng lúc, shop bán quá số tồn mà không hay." | Cập nhật điều kiện `availableStock >= qty` ở từng biến thể trong MongoDB multi-document transaction. | **Đạt.** Bằng chứng: `inventory.ts:15-39`. Phải chạy trên MongoDB replica set. |
| P3 | "Cho nhân viên xử lý đơn, sợ bấm nhầm đảo ngược trạng thái đã thu tiền." | RBAC 3 vai trò tách biệt tại backend: nhân viên chỉ xác nhận `unpaid → paid`, hoàn ngược trả `403` (chỉ Admin có lý do + audit). | **Đạt.** Bằng chứng: `orderManagement.service.ts:299-306`, `docs/source-contract.md`. |
| P4 | "Bắt khách tạo tài khoản mới cho mua, rồi khách không biết đơn đi tới đâu." | Guest checkout + `/orders/lookup` bằng `orderNo + SĐT` + tự huỷ khi `pending`. | **Đạt.** Đưa vào Chương 3–4 và trang giới thiệu. |
| P5 | "Quản lý mã giảm giá và tích điểm bằng bảng tính dễ sai." | Server tính 7 trường tổng tiền + coupon snapshot + sổ điểm chỉ ghi thêm khi `delivered`. | **Đạt.** Đưa vào phần tính năng mở rộng trên trang. |

## Dữ kiện tin cậy (trích nguồn)
- Giấy phép **MIT** (`LICENSE`). Mã nguồn công khai tại `github.com/thanhdotien278/drdo-vn`.
- Thanh toán Release 1 chỉ hỗ trợ `cod` và `bank_transfer` (VietQR); **không** cổng thanh toán online, **không** webhook ngân hàng (`docs/source-contract.md`).
- Yêu cầu **MongoDB replica set** cho transaction (MongoDB Atlas trên production hoặc `rs0` đơn nút khi dev) (`README.md`).
- Access JWT 15m lưu trong bộ nhớ trình duyệt; Refresh token lưu cookie `HttpOnly` có rotation và phát hiện dùng lại (`CHANGELOG.md`, `README.md`). `JWT_SECRET` mặc định chỉ dùng dev.
- Ảnh upload lưu cục bộ `/uploads/*`, kiểm tra magic bytes và nén `.webp` qua `sharp` (`apps/api/src/utils/uploads.ts:70-135`).

## Kế hoạch dữ liệu demo (đã được người dùng duyệt)
- **Sandbox tách biệt hoàn toàn:** `mongod --replSet rs0` cổng `27018` (DB `drdo_vn_showcase`), API cổng `4015`, Web cổng `5183`, chạy từ `/tmp/drdo-showcase-sandbox`. Tuyệt đối không đụng DB/tiến trình dev của chủ máy.
- **Ảnh thật (được phép):** Copy chỉ đọc 30 file ảnh sản phẩm `.png` (`*-1.png`, `*-2.png`) và 4 banner `drdo-banner-1..4.webp` từ `/Users/Super/drdovn/apps/api/uploads/` sang sandbox (không copy dữ liệu người dùng, đơn hàng, khách hàng hay token). Không dùng ảnh placeholder SVG trên màn hình.
- **Dữ liệu giả lập / minh hoạ (công khai trong `video/drdo-vn-intro/README.md`):** Tài khoản seed dev (`admin@drdo.vn`, `employee@drdo.vn`, `customer@drdo.vn` — không lộ mật khẩu trên màn hình), đơn đặt giả lập (`0900000000`, `VCB · 0000000000`, `GHN-DEMO-0001`), hình QR trơ chữ `QR DEMO` thay cho `img.vietqr.io`, khung trình duyệt, vòng khoanh, camera và nhạc tổng hợp.
- **Không dịch UI:** App chỉ có tiếng Việt; video bản EN giữ nguyên giao diện tiếng Việt thật và đổi toàn bộ tiêu đề, phụ đề, thẻ chữ, callout sang tiếng Anh.
