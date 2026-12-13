// Nội dung trang /projects/drdo-vn: video, chương video, ảnh chụp, lệnh, FAQ.
// Mọi ảnh giao diện chụp từ chính app DrDo.vn chạy trên dữ liệu seed giả (xem video/drdo-vn-intro/README.md).
import intro from './drdo-vn-intro-chapters.json';

export const DRDO_REPO = 'thanhdotien278/drdo-vn';
export const DRDO_REPO_URL = "https://github.com/" + DRDO_REPO;

export interface Bilingual {
  vi: string;
  en: string;
}

/* Hai bản video cùng mốc chương: chữ trên màn hình theo ngôn ngữ của trang (vi/en).
   src/poster mặc định là bản tiếng Việt (ngôn ngữ mặc định của trang); VideoTour tự đổi theo html[data-lang]. */
export const DRDO_VIDEO = {
  vi: { src: '/videos/drdo-vn-intro.mp4', poster: '/videos/drdo-vn-intro-poster.jpg' },
  en: { src: '/videos/drdo-vn-intro-en.mp4', poster: '/videos/drdo-vn-intro-en-poster.jpg' },
  src: '/videos/drdo-vn-intro.mp4',
  poster: '/videos/drdo-vn-intro-poster.jpg',
  duration: intro.duration,
};

/* Kích thước thật (px) của ảnh webp; mặc định 1440×900 (viewport 1440×900 chụp ở 2×, rồi thu về 1440). */
const DIMS: Record<string, [number, number]> = {
  'hero-home': [1440, 720],
  'hero-vietqr': [1440, 720],
  'hero-order': [1440, 720],
  'hero-stock': [1440, 720],
  'panel-pay-employee': [680, 436],
  'panel-pay-admin': [680, 528],
};
export function shot(name: string): { src: string; width: number; height: number } {
  const [width, height] = DIMS[name] ?? [1440, 900];
  return { src: `/screenshots/drdo-vn/${name}.webp`, width, height };
}

/* Nhãn và mô tả từng chương, đúng thứ tự trong drdo-vn-intro-chapters.json
   (file đó do video/drdo-vn-intro/render.mjs sinh ra). */
const CHAPTER_TEXT: { title: Bilingual; desc: Bilingual }[] = [
  {
    title: { vi: 'Giới thiệu', en: 'Introduction' },
    desc: {
      vi: 'Ba nỗi lo khi bán mỹ phẩm online: thu tiền chuyển khoản, bán quá tồn, nhân viên vượt quyền.',
      en: 'Three worries of selling skincare online: bank-transfer payments, overselling, staff overreach.',
    },
  },
  {
    title: { vi: 'Lọc loại da & biến thể', en: 'Skin filter & variants' },
    desc: {
      vi: 'Lọc theo loại da, chọn dung tích; giá và tồn kho tính theo từng biến thể, biến thể hết hàng không thêm được vào giỏ.',
      en: 'Filter by skin type, pick a size; price and stock are kept per variant, and a sold-out variant cannot be added to the cart.',
    },
  },
  {
    title: { vi: 'Khách vãng lai & VietQR', en: 'Guest checkout & VietQR' },
    desc: {
      vi: 'Khách vãng lai, mã giảm giá, VietQR đúng số tiền; tổng tiền 7 trường do server tính.',
      en: 'Guest checkout, coupon, a VietQR with the exact amount; 7-field totals computed by the server.',
    },
  },
  {
    title: { vi: 'Xử lý đơn & tra cứu', en: 'Fulfillment & lookup' },
    desc: {
      vi: 'Nhân viên xác nhận thu tiền, nhập mã vận đơn; khách tra cứu công khai bằng mã đơn và số điện thoại.',
      en: 'Staff confirm payment and enter the tracking code; customers look it up with order number and phone.',
    },
  },
  {
    title: { vi: 'Phân quyền & Audit Log', en: 'RBAC & audit trail' },
    desc: {
      vi: 'Nhân viên không hoàn ngược được thanh toán, chỉ admin; thao tác quản trị và xử lý đơn đều để lại nhật ký.',
      en: 'Staff cannot reverse a payment, only admins can; admin and order actions leave an audit trail.',
    },
  },
  {
    title: { vi: 'Tin cậy & chạy thử', en: 'Trust & quickstart' },
    desc: {
      vi: 'Giấy phép MIT, JWT 15m + HttpOnly Refresh, 322 test + 4 E2E, lệnh seed và chạy thử trên MongoDB replica set.',
      en: 'MIT licence, 15m JWT + HttpOnly refresh, 322 tests + 4 E2E, seed and run commands on a MongoDB replica set.',
    },
  },
];

if (CHAPTER_TEXT.length !== intro.chapters.length) {
  throw new Error(
    `drdo-vn: ${CHAPTER_TEXT.length} mô tả chương nhưng drdo-vn-intro-chapters.json có ${intro.chapters.length} chương. Cập nhật CHAPTER_TEXT.`,
  );
}

export const DRDO_CHAPTERS = intro.chapters.map((c, i) => ({
  start: c.start,
  title: CHAPTER_TEXT[i].title,
  desc: CHAPTER_TEXT[i].desc,
}));

/* Bảng lệnh: lấy từ package.json gốc và README của dự án. */
export const DRDO_COMMANDS: { cmd: string; what: Bilingual; note: Bilingual }[] = [
  { cmd: 'npm run dev', what: { vi: 'Chạy API và web cùng lúc', en: 'Run API and web together' }, note: { vi: 'Web :5173, API :4005 (GET /health)', en: 'Web :5173, API :4005 (GET /health)' } },
  { cmd: 'npm run dev:api', what: { vi: 'Chỉ chạy API', en: 'API only' }, note: { vi: 'Express + TypeScript, cổng 4005', en: 'Express + TypeScript, port 4005' } },
  { cmd: 'npm run dev:web', what: { vi: 'Chỉ chạy web', en: 'Web only' }, note: { vi: 'Vite, proxy /api và /uploads', en: 'Vite, proxies /api and /uploads' } },
  { cmd: 'npm run seed', what: { vi: 'Nạp dữ liệu mẫu', en: 'Load sample data' }, note: { vi: 'Danh mục, đơn mẫu và tài khoản dev (xem README)', en: 'Catalogue, sample orders and dev accounts (see the README)' } },
  { cmd: 'npm run build', what: { vi: 'Build API và web', en: 'Build API and web' }, note: { vi: 'Bản production', en: 'Production build' } },
  { cmd: 'npm run lint', what: { vi: 'ESLint toàn bộ workspace', en: 'ESLint across workspaces' }, note: { vi: '', en: '' } },
  { cmd: 'npm run typecheck', what: { vi: 'tsc --noEmit toàn bộ workspace', en: 'tsc --noEmit across workspaces' }, note: { vi: '', en: '' } },
  { cmd: 'npm test', what: { vi: 'Test API và web', en: 'API and web test suites' }, note: { vi: 'Test API cần MongoDB replica set', en: 'API tests need a MongoDB replica set' } },
  { cmd: 'npm run test:e2e', what: { vi: 'Hành trình E2E bằng Playwright', en: 'Playwright end-to-end journeys' }, note: { vi: 'Tự dựng API và web riêng (cổng 4016, 5184); cần MongoDB', en: 'Starts its own API and web (ports 4016, 5184); needs MongoDB' } },
];

export const DRDO_FAQ: { q: Bilingual; a: Bilingual }[] = [
  {
    q: { vi: 'DrDo.vn có thanh toán online không?', en: 'Does DrDo.vn take online payments?' },
    a: {
      vi: 'Chưa có cổng thanh toán tự động. Checkout chỉ có hai phương thức: COD và chuyển khoản (VietQR). Đơn mới ở trạng thái chưa thanh toán; nhân viên hoặc admin đối soát tiền thủ công rồi đánh dấu đã thanh toán, mỗi lần đổi đều ghi nhật ký. Webhook đối soát tự động nằm trong lộ trình, chưa làm.',
      en: 'There is no automatic payment gateway. Checkout offers two methods: cash on delivery and bank transfer (VietQR). A new order starts unpaid; an employee or admin checks the money by hand and marks it paid, and every change is logged. An automatic reconciliation webhook is on the roadmap, not built.',
    },
  },
  {
    q: { vi: 'Giấy phép của dự án là gì?', en: 'What licence does the project use?' },
    a: {
      vi: 'MIT. Bạn có thể dùng, sửa và phân phối lại, miễn là giữ thông báo bản quyền. Nội dung đầy đủ ở file LICENSE trong repo.',
      en: 'MIT. You may use, modify and redistribute it as long as you keep the copyright notice. The full text is the LICENSE file in the repo.',
    },
  },
  {
    q: { vi: 'Cần gì để chạy thử?', en: 'What do I need to run it?' },
    a: {
      vi: 'Node.js từ 20 trở lên và một MongoDB replica set (Atlas, mongod --replSet rs0 hoặc Docker một nút). Cần replica set vì đặt đơn, giữ chỗ tồn kho, điểm thưởng và đánh giá chạy trong transaction nhiều document; mongod đơn lẻ sẽ không đủ.',
      en: 'Node.js 20 or newer and a MongoDB replica set (Atlas, mongod --replSet rs0 or a single-node Docker one). A replica set is needed because checkout, stock reservation, loyalty points and reviews run inside multi-document transactions; a standalone mongod is not enough.',
    },
  },
  {
    q: { vi: 'Khách không đăng nhập có đặt hàng được không?', en: 'Can a guest order without signing in?' },
    a: {
      vi: 'Được. Khách vãng lai điền tên, số điện thoại và địa chỉ rồi đặt đơn. Sau đó tra cứu bằng mã đơn và số điện thoại ở trang /orders/lookup (có giới hạn số lần thử) và tự huỷ đơn khi còn ở trạng thái chờ xác nhận. Đổi điểm thưởng thì cần tài khoản thành viên.',
      en: 'Yes. A guest enters a name, phone number and address and places the order. They can then look it up with the order number and phone at /orders/lookup (rate-limited) and cancel it while it is still pending. Redeeming loyalty points needs a member account.',
    },
  },
  {
    q: { vi: 'Mã VietQR hoạt động ra sao?', en: 'How does the VietQR code work?' },
    a: {
      vi: 'Trang đơn hàng tạo ảnh QR chứa tài khoản ngân hàng (cấu hình trong /admin/settings), đúng số tiền thanh toán và mã đơn hàng theo chuẩn img.vietqr.io. Tiền không tự khớp vào đơn: nhân viên hoặc admin đối soát rồi bấm xác nhận.',
      en: 'The order page builds a QR image with the bank account (configured in /admin/settings), the exact grand total and the order code using img.vietqr.io. Money does not match itself to the order: an operator reconciles it and clicks confirm.',
    },
  },
  {
    q: { vi: 'Ảnh sản phẩm và banner được xử lý ra sao?', en: 'How are product and banner images handled?' },
    a: {
      vi: 'Ảnh tải lên từ trang quản trị đi qua StorageService: kiểm tra magic bytes (JPEG, PNG, WebP, GIF), đổi kích thước tối đa theo khu vực và tự động nén sang định dạng .webp bằng sharp trước khi lưu đĩa cục bộ dưới /uploads/products và /uploads/banners.',
      en: 'Images uploaded from the admin panel pass through StorageService: magic-byte validation (JPEG, PNG, WebP, GIF), area-bounded resizing, and automatic .webp compression via sharp before saving locally under /uploads/products and /uploads/banners.',
    },
  },
  {
    q: { vi: 'Có ứng dụng di động không?', en: 'Is there a mobile app?' },
    a: {
      vi: 'Không có ứng dụng native. Storefront và khu quản trị là một ứng dụng web chạy trong trình duyệt.',
      en: 'There is no native app. The storefront and admin area are one web app that runs in the browser.',
    },
  },
];
