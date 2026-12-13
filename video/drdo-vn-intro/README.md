# DrDo.vn: video giới thiệu (60 s, vi + en)

Video 1920×1080, 30 fps, h264 + aac, hai bản ngôn ngữ cùng mốc chương. Các cảnh là HTML thuần, hàm của thời gian `seek(t)`, render bằng Chrome + ffmpeg trên máy (không dùng dịch vụ đám mây).

## Chương (khớp `src/data/drdo-vn-intro-chapters.json`)
| # | Bắt đầu | Nội dung |
|---|---|---|
| 1 | 0 s | Ba nỗi lo: thu tiền chuyển khoản, bán quá tồn, nhân viên vượt quyền; giới thiệu DrDo.vn |
| 2 | 16 s | Lọc theo loại da, chọn biến thể dung tích, giỏ hàng |
| 3 | 24 s | Khách vãng lai, mã giảm giá, VietQR động |
| 4 | 34 s | Xác nhận thu tiền, mã vận đơn, khách tra cứu công khai |
| 5 | 44 s | Phân quyền nhân viên/admin, nhật ký kiểm toán |
| 6 | 52 s | Tin cậy (MIT, JWT 15m + HttpOnly, 322 unit/int + 4 E2E), lệnh `npm run seed`, `npm run dev` |

## Dựng lại
```bash
cd video/drdo-vn-intro
npm i
node preview.mjs "1:0.5,1.5,3.5;4:7.5;5:2.2,5.5" --sheet
SHOWCASE_WORKERS=4 SHOWCASE_LANG=vi node render.mjs
SHOWCASE_WORKERS=4 SHOWCASE_LANG=en node render.mjs   # chạy sau, không chạy song song
```
Kết quả ghi vào `public/videos/drdo-vn-intro{,-en}.mp4` (+ poster); bản `vi` (ngôn ngữ đầu trong `video.config.json`) sinh `src/data/drdo-vn-intro-chapters.json`.

## Nguồn dữ liệu
- Ảnh trong `assets/shots/` do `capture.mjs` chụp bằng Playwright (Chrome, 1440×900 ở 2×) từ **app DrDo.vn thật** chạy trên sandbox tách biệt: MongoDB replica set cổng `27018` (DB `drdo_vn_showcase`), API cổng `4015`, web cổng `5183`, chạy từ `/tmp/drdo-showcase-sandbox`; không dùng dữ liệu hay tiến trình của bản đang phát triển.
- **Ảnh sản phẩm & banner thật:** Được sự đồng ý của chủ dự án, 30 ảnh sản phẩm `.png` (`*-1.png`, `*-2.png`) và 4 banner `.webp` (`drdo-banner-1..4.webp`) được copy chỉ đọc từ `apps/api/uploads/` sang sandbox (không copy dữ liệu người dùng, đơn hàng, khách hàng hay token). Không dùng ảnh placeholder SVG.
- Dữ liệu giao dịch là seed giả của dự án (`npm run seed`) cộng đơn đặt giả lập trên bản quay (khách vãng lai, mã `DRDO10`, chuyển khoản).
- `assets/marks.json` lưu toạ độ phần tử (rect) để vẽ vòng khoanh và zoom camera đúng chỗ.

## Điều cần ghi rõ (minh hoạ, không phải dữ liệu thật)
- Ảnh VietQR là hình vẽ `QR DEMO` thay cho ảnh thật của `img.vietqr.io` (Playwright chặn request); không quét được.
- Ngân hàng `VCB · DRDO DEMO`, số tài khoản `0000000000`, đơn vị vận chuyển `Giao Hàng Nhanh`, mã vận đơn `GHN-DEMO-0001`, số điện thoại `0900000000` đều là giá trị giả đặt trên bản quay.
- Tên thương hiệu trong dữ liệu seed (La Roche-Posay, CeraVe, Cocoon, Some By Mi, Anessa, The Ordinary) là dữ liệu mẫu của repo; footer của app (hotline/email placeholder) bị ẩn khi chụp.
- Giao diện app chỉ có tiếng Việt, nên bản EN đổi tiêu đề, phụ đề, thẻ chữ và callout sang tiếng Anh trên ảnh UI tiếng Việt thật.
- Khung trình duyệt, vòng khoanh, thẻ vấn đề/giải pháp, chuyển động camera và nhạc nền (tổng hợp bằng `music.mjs`) do engine video tự vẽ; thanh địa chỉ hiển thị `localhost:5173` cho dễ đọc.
- Hai thẻ so sánh ở Chương 5 là hai ảnh cắt từ cùng một đơn đã thanh toán, chụp dưới tài khoản nhân viên và admin.

## Yêu cầu của app được quay
Node ≥ 20; MongoDB **replica set** (transaction); thanh toán COD và chuyển khoản VietQR, đối soát thủ công (chưa có webhook ở Release 1).
