# DrDo.vn: storyboard video (60 s)

Độ dài: **60 s** · Ngôn ngữ: **vi (mặc định), en** · Độ phân giải: **1920×1080 @ 30 fps** · Âm thanh: chỉ nhạc nền (`music.mjs`, 120 BPM — ô nhịp 2 s).

## Hook (Chương 1, 0–16 s)
- `0.1 s`: Khung trình duyệt xuất hiện trên nền `Botanical Editorial`.
- `0.4–2.4 s`: Giao diện trang chủ **DrDo.vn** thật (`home.png` với banner `drdo-banner-1.webp` và ảnh sản phẩm `.png` thật) hiển thị rõ ràng, camera lia nhẹ qua thanh tìm kiếm và nút mua ngay.
- `2.6–12.0 s`: 3 thẻ Vấn đề → Giải pháp lật lần lượt kèm ảnh cắt tương ứng từ app thật:
  - **P1 @2.6 s → lật @4.2 s:**
    - VI: *"Khách chuyển khoản xong, dò tin nhắn tìm đơn"* → **"VietQR sẵn tiền + mã đơn"** (*"Đối soát thủ công, ghi nhận rõ ràng"*)
    - EN: *"Matching bank transfers against chat messages"* → **"Dynamic VietQR per order"** (*"Pre-filled amount & order code, manual verify"*)
  - **P2 @5.4 s → lật @7.0 s:**
    - VI: *"Hai người mua chai cuối, bán quá số tồn"* → **"Giữ chỗ tồn từng biến thể"** (*"Cập nhật có điều kiện trong transaction"*)
    - EN: *"Two buyers grab the last item, overselling stock"* → **"Per-SKU stock reservation"** (*"Conditional update inside a transaction"*)
  - **P3 @8.2 s → lật @9.8 s (giữ tới 12.0 s):**
    - VI: *"Nhân viên bấm nhầm đảo trạng thái tiền"* → **"Phân quyền chặt 3 vai trò"** (*"Nhân viên chỉ thu; hoàn ngược chỉ Admin"*)
    - EN: *"Staff accidentally reversing a paid order"* → **"Strict 3-role RBAC"** (*"Staff marks paid; only Admin reverses (403)"*)
- `12.0–16.0 s`: Giới thiệu thương hiệu **DrDo.vn** — *"Storefront mỹ phẩm tiếng Việt, vận hành tới nơi tới chốn"* / *"Vietnamese skincare storefront, built end to end"*.

## Bảng 6 chương (tổng 60 s, thời lượng chẵn)

| # | Bắt đầu | Dài | Tên (vi / en) | Tiêu đề chính (vi / en) | Trên màn hình | Nguồn dữ liệu | Callouts |
|---|---|---|---|---|---|---|---|
| 1 | 0 s | 16 s | Giới thiệu / Introduction | 3 nỗi lo bán mỹ phẩm, 1 storefront gọn / 3 storefront headaches, 1 clean system | Trang chủ thật (≤ 1.0 s) → 3 thẻ P1–P3 + 3 ảnh cắt → thương hiệu DrDo.vn | `home.png`, `order-vietqr.png`, `product-variant.png`, `panel-pay-employee.png` | Vòng khoanh ở thanh tìm kiếm & nút CTA |
| 2 | 16 s | 8 s | Lọc loại da & biến thể / Skin filter & variants | Tìm đúng loại da, chốt tồn theo dung tích / Filter by skin type, track stock per SKU | Lọc *Da dầu* (`/products`) → trang chi tiết chọn biến thể dung tích, giá & tồn đổi theo SKU | `products-oily.png`, `product-variant.png` | Khoanh chip *Da dầu* & bộ chọn biến thể |
| 3 | 24 s | 10 s | Khách vãng lai & VietQR / Guest checkout & VietQR | Mua không cần tài khoản, quét VietQR đúng đơn / Guest checkout, server totals & dynamic VietQR | Checkout khách vãng lai + mã `DRDO10` (7 trường tổng tiền server) → trang đơn hàng có VietQR động | `checkout-coupon.png`, `order-vietqr.png` | Khoanh giảm giá `DRDO10` & khung `QR DEMO` |
| 4 | 34 s | 10 s | Xử lý đơn & tra cứu / Fulfillment & lookup | Xác nhận thu tiền, gắn vận đơn, khách tự tra / Confirm payment, ship with tracking, public lookup | Nhân viên xác nhận `unpaid → paid` → hộp thoại nhập mã vận đơn → khách tra cứu công khai `/orders/lookup` | `staff-payment-unpaid.png`, `ship-dialog.png`, `lookup-tracking.png` | Khoanh nút xác nhận, ô mã vận đơn & kết quả tra cứu |
| 5 | 44 s | 8 s | Phân quyền & Audit Log / RBAC & audit trail | Nhân viên không đảo được tiền, mọi thao tác có vết / Staff cannot reverse payment, every write audited | So sánh cùng 1 đơn đã thanh toán: Employee (khoá hoàn ngược) vs Admin → bảng `/admin/audit-logs` | `panel-pay-employee.png`, `panel-pay-admin.png`, `admin-audit.png` | Pill phân quyền Employee vs Admin |
| 6 | 52 s | 8 s | Tin cậy & chạy thử / Trust & quickstart | Mã nguồn mở MIT, chạy thử tại máy / Open-source MIT, run locally in minutes | 3 thẻ tin cậy (`MIT`, `JWT 15m + HttpOnly`, `322 unit/int + 4 E2E`) → thẻ kết với lệnh `npm run seed && npm run dev` & URL | `README.md`, `package.json`, `LICENSE` | Không (thẻ kết sạch, ẩn chrome) |

## Kế hoạch dữ liệu & công bố
- **Thật (từ sandbox):** Ảnh chụp 2× bằng Playwright trên bản chạy thật của `drdovn` với 30 ảnh sản phẩm `.png` + 4 banner `.webp` copy chỉ đọc từ `apps/api/uploads/`.
- **Minh hoạ (ghi rõ trong `video/drdo-vn-intro/README.md`):** Ảnh QR chữ `QR DEMO` không quét được, ngân hàng `VCB · 0000000000 · DRDO DEMO`, SĐT `0900000000`, mã vận đơn `GHN-DEMO-0001`, khung trình duyệt, vòng khoanh, nhạc tổng hợp và bản dịch tiêu đề/thẻ EN trên UI tiếng Việt thật.

## Quyết định từ Checkpoint 1
- Chọn bản rút gọn **60 s / 6 chương** (bỏ chương riêng cho Thành viên/Khuyến mãi để giữ nhịp gọn, đưa Loyalty & Coupon sang trang giới thiệu).
- Giữ 3 pain point Hook: **P1 (VietQR đối soát thủ công)**, **P2 (Tồn kho biến thể)**, **P3 (Phân quyền 3 vai trò)**.
- Dùng ảnh sản phẩm `.png` và banner `.webp` thật từ `apps/api/uploads/` trên sandbox riêng (`27018` / `4015` / `5183`).
