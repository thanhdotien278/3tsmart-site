# Video giới thiệu DocManS

Mỗi chương là một cảnh HTML trong `index.html` (`?scene=N`), render từng khung hình xác định rồi ghép bằng ffmpeg.
7 chương, 60 giây: Giới thiệu 4s · Vòng đời đề xuất 8s · Thẩm định & phê duyệt 8s · Thực hiện & kinh phí 8s ·
Dashboard 6s · Biểu đồ phân tích 18s · Phân quyền & tự host 8s.

```bash
npm i                 # playwright-core (dùng Google Chrome cài sẵn)
node render.mjs       # render cả 7 chương, tạo nhạc nền, ghép -> ../../public/videos/docmans-intro.mp4
node render.mjs 3     # chỉ render lại chương 3, rồi tự ghép lại nếu đủ clip
node music.mjs        # chỉ tạo lại nhạc nền -> clips/music.wav
```

Đầu ra: `public/videos/docmans-intro.mp4`, `public/videos/docmans-intro-poster.jpg` và
`src/data/docmans-intro-chapters.json` (tiêu đề + mốc giây từng chương). Trang `/projects/docmans` đọc file này;
nếu đổi số chương thì cập nhật cả nhãn EN và mô tả trong `src/data/docmans.ts` (build sẽ báo lỗi nếu lệch).

## Ghi chú nội dung

- Chương 6 dựng lại ba biểu đồ ở màn hình Thống kê & phân tích (sức khỏe đề tài theo tuần, đường cong S/SPI,
  đơn vị × sức khỏe) bằng SVG, theo số liệu mẫu trên ảnh chụp. Dạng **Bảng** là bản phỏng theo, chưa đối chiếu
  với giao diện Bảng thật.
- Nhạc nền do `music.mjs` tự tổng hợp (120 BPM, mỗi ô nhịp 2 s nên các mốc chương rơi đúng đầu ô nhịp),
  không dùng mẫu âm thanh có bản quyền. Nhạc chỉ được ghép ở bước cuối; clip từng chương không có tiếng.

## Thay một chương bằng bản quay màn hình thật

Clip phải cùng thông số với các clip khác thì `concat` mới hợp lệ. Chuẩn hóa bản quay:

```bash
ffmpeg -i quay-that.mov -t 8 -vf scale=1920:1080,fps=30,format=yuv420p \
  -c:v libx264 -crf 21 -preset slow -g 60 -an clips/scene-2.mp4
```

Giữ đúng thời lượng của chương (xem `data-dur` trong `index.html`), rồi chạy lại bước ghép
(`node render.mjs 1` sẽ ghép lại mà không ghi đè `scene-2.mp4`).
