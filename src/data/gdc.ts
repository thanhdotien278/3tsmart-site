// Nội dung trang /projects/gdc: video, chương video, bảng lệnh, FAQ.
// Bảng terminal và báo cáo HTML lấy từ đầu ra thật của gdc trên dữ liệu demo (xem gdc-terms.ts).
import intro from './gdc-intro-chapters.json';

export const GDC_REPO = 'thanhdotien278/Google-Drive-Storage-checking';
export const GDC_REPO_URL = `https://github.com/${GDC_REPO}`;
export const GDC_SITE = 'https://gdc.3tsmart.com';

export interface Bilingual {
  vi: string;
  en: string;
}

/* Hai bản video cùng mốc chương: chữ trên màn hình theo ngôn ngữ của trang (vi/en).
   `src`/`poster` là bản tiếng Anh, ngôn ngữ mặc định của site (dùng cho og:image và khi tắt JS). */
export const GDC_VIDEO = {
  vi: { src: '/videos/gdc-intro.mp4', poster: '/videos/gdc-intro-poster.jpg' },
  en: { src: '/videos/gdc-intro-en.mp4', poster: '/videos/gdc-intro-en-poster.jpg' },
  src: '/videos/gdc-intro-en.mp4',
  poster: '/videos/gdc-intro-en-poster.jpg',
  duration: intro.duration,
};

/** Ảnh báo cáo HTML (`gdc report`): bản sáng và tối, trang tự đổi theo theme của site. */
export const reportShot = {
  light: '/screenshots/gdc/report-light.webp',
  dark: '/screenshots/gdc/report-dark.webp',
};

/* Nhãn và mô tả từng chương, theo đúng thứ tự trong gdc-intro-chapters.json
   (file đó do video/gdc-intro/render.mjs sinh ra). */
const CHAPTER_TEXT: { title: Bilingual; desc: Bilingual }[] = [
  {
    title: { vi: 'Giới thiệu', en: 'Introduction' },
    desc: {
      vi: 'Bốn rắc rối khi quản lý nhiều tài khoản Google Drive, và một dòng lệnh để giải quyết.',
      en: 'Four headaches of juggling Google Drive accounts, and the one command that solves them.',
    },
  },
  {
    title: { vi: 'Đăng nhập một lần', en: 'Sign in once' },
    desc: { vi: 'OAuth loopback + PKCE, chỉ xin quyền drive.file.', en: 'OAuth loopback + PKCE with only the drive.file scope.' },
  },
  {
    title: { vi: 'Kiểm tra song song', en: 'Parallel check' },
    desc: { vi: 'Bảng dung lượng, cảnh báo 80% và 95%, phát hiện hạ gói.', en: 'Usage table, 80% and 95% warnings, downgrade detection.' },
  },
  {
    title: { vi: 'Chi tiết từng dịch vụ', en: 'Per-service detail' },
    desc: { vi: 'Tách Drive, Gmail + Photos và Trash.', en: 'Split into Drive, Gmail + Photos and Trash.' },
  },
  {
    title: { vi: 'Sắp xếp & nhóm', en: 'Sort & groups' },
    desc: { vi: '--sort free, --si, --group: tìm tài khoản còn chỗ nhất.', en: '--sort free, --si, --group: find the account with most room.' },
  },
  {
    title: { vi: 'JSON & CSV', en: 'JSON & CSV' },
    desc: { vi: 'Số liệu cho script và bảng tính.', en: 'Data for scripts and spreadsheets.' },
  },
  {
    title: { vi: 'Báo cáo trực quan', en: 'Visual report' },
    desc: { vi: 'Một file HTML: biểu đồ, lọc nhóm, xuất CSV, in PDF.', en: 'One HTML file: charts, group filters, CSV export, print to PDF.' },
  },
  {
    title: { vi: 'Bảo mật & sao lưu', en: 'Security & backup' },
    desc: { vi: 'Chỉ đọc hạn mức; sao lưu mã hóa AES-256-GCM.', en: 'Quota read-only; AES-256-GCM encrypted backups.' },
  },
];

if (intro.chapters.length !== CHAPTER_TEXT.length) {
  throw new Error(
    `gdc-intro-chapters.json có ${intro.chapters.length} chương nhưng src/data/gdc.ts có ${CHAPTER_TEXT.length} mô tả: cập nhật CHAPTER_TEXT cho khớp video.`,
  );
}

export const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

export const GDC_CHAPTERS = intro.chapters.map((c, i) => ({
  start: c.start,
  clock: fmtTime(c.start),
  ...CHAPTER_TEXT[i],
}));

/** 9 lệnh của gdc (theo README của repo). */
export const GDC_COMMANDS: { cmd: string; flags: string; vi: string; en: string }[] = [
  {
    cmd: 'gdc check',
    flags: '-a  -g  -d  --sort  --si  --json  --csv',
    vi: 'Kiểm tra song song mọi tài khoản đã lưu (hoặc theo nhóm), hiện thanh dung lượng, cảnh báo và tổng.',
    en: 'Checks all saved accounts (or one group) in parallel with usage bars, warnings and totals.',
  },
  {
    cmd: 'gdc report',
    flags: '-o  -a  -g  --sort  --si  --title  --open',
    vi: 'Xuất báo cáo HTML offline có biểu đồ vành khuyên, thanh xếp chồng và bộ lọc nhóm.',
    en: 'Exports an offline HTML report with donut and stacked-bar charts and group filters.',
  },
  {
    cmd: 'gdc add [alias]',
    flags: '--purpose  -g  --plan  --expires',
    vi: 'Đăng nhập trình duyệt một lần (127.0.0.1 + PKCE) và lưu refresh token trên máy.',
    en: 'One-time browser sign-in (127.0.0.1 + PKCE); saves the refresh token locally.',
  },
  {
    cmd: 'gdc tag <alias>',
    flags: '--plan  --purpose  -g  --add-group  --remove-group  --expires',
    vi: 'Cập nhật nhãn gói, mục đích, nhóm hoặc ngày gia hạn.',
    en: 'Updates the plan label, purpose, groups or renewal date.',
  },
  {
    cmd: 'gdc list',
    flags: '-g',
    vi: 'Liệt kê alias, email, mục đích, nhóm, gói và ngày hết hạn, hoàn toàn offline.',
    en: 'Lists aliases, emails, purposes, groups, plans and expiry dates, fully offline.',
  },
  {
    cmd: 'gdc export',
    flags: '-o  -g  --encrypted  --passphrase',
    vi: 'Xuất tài khoản ra JSON hoặc bản sao lưu mã hóa AES-256-GCM (quyền 0600).',
    en: 'Exports accounts to JSON or an AES-256-GCM encrypted backup (mode 0600).',
  },
  {
    cmd: 'gdc import <file>',
    flags: '--passphrase  --replace',
    vi: 'Nhập và gộp (hoặc ghi đè) tài khoản từ bản sao lưu mã hóa hoặc thường.',
    en: 'Imports and merges (or replaces) accounts from an encrypted or plain backup.',
  },
  {
    cmd: 'gdc remove <alias>',
    flags: '--no-revoke',
    vi: 'Xóa tài khoản khỏi máy và mặc định thu hồi refresh token tại Google.',
    en: 'Deletes an account locally and, by default, revokes its refresh token at Google.',
  },
  {
    cmd: 'gdc init',
    flags: '-b  -f  --client-id  --client-secret',
    vi: 'Tùy chọn: trỏ tới broker Cloudflare Worker tự host hoặc dùng OAuth client của bạn.',
    en: 'Optional: point to a self-hosted Cloudflare Worker broker or bring your own OAuth client.',
  },
];

export const GDC_FAQ: { q: Bilingual; a: Bilingual }[] = [
  {
    q: { vi: 'Tôi có cần tạo Google Cloud Project không?', en: 'Do I need to create a Google Cloud Project?' },
    a: {
      vi: 'Không. Mặc định gdc dùng broker dùng chung tại gdc.3tsmart.com nên bạn chỉ đăng nhập một lần cho mỗi tài khoản. Nếu muốn tự chủ hoàn toàn, chạy gdc init --broker để dùng Worker tự host, hoặc gdc init --file để dùng OAuth client riêng.',
      en: 'No. By default gdc uses the shared broker at gdc.3tsmart.com, so you only sign in once per account. For full control, run gdc init --broker to use a self-hosted Worker, or gdc init --file to bring your own OAuth client.',
    },
  },
  {
    q: { vi: 'gdc có đọc được tệp trong Drive của tôi không?', en: 'Can gdc read the files in my Drive?' },
    a: {
      vi: 'Không. gdc chỉ xin quyền drive.file (không nhạy cảm) và chỉ gọi drive.about.get để lấy hạn mức. CLI không liệt kê, đọc, tải hay sửa bất kỳ tệp nào.',
      en: 'No. gdc only requests the non-sensitive drive.file scope and only calls drive.about.get to read the storage quota. The CLI cannot list, read, download or modify any file.',
    },
  },
  {
    q: { vi: 'Token được lưu ở đâu, ai giữ?', en: 'Where are tokens stored, and who holds them?' },
    a: {
      vi: 'Chỉ nằm trên máy bạn, trong ~/.config/gdc/store.json (thư mục 0700, tệp 0600). Broker chuyển tiếp trao đổi token trong bộ nhớ, không có cơ sở dữ liệu và không ghi token vào log. Lệnh gdc remove thu hồi token tại Google bất cứ lúc nào.',
      en: 'Only on your machine, in ~/.config/gdc/store.json (directory 0700, file 0600). The broker relays token exchanges in memory with no database and no token logging. gdc remove revokes a token at Google at any time.',
    },
  },
  {
    q: { vi: 'Làm sao biết gói cước và phát hiện bị hạ gói?', en: 'How does it detect the plan and a downgrade?' },
    a: {
      vi: 'gdc suy ra gói từ hạn mức thực tế (sai số 5%), từ 15 GB đến 30 TB hoặc Unlimited. Nếu bạn gắn nhãn --plan, gdc so sánh với hạn mức hiện tại và đánh dấu ⬇ was hoặc ⬆ was khi gói đổi.',
      en: 'gdc infers the tier from the live quota (5% tolerance), from 15 GB up to 30 TB or Unlimited. If you tag an account with --plan, it compares that against the live quota and flags ⬇ was or ⬆ was when the tier changes.',
    },
  },
  {
    q: { vi: 'Chuyển sang máy mới có phải đăng nhập lại không?', en: 'Do I have to sign in again on a new machine?' },
    a: {
      vi: 'Không bắt buộc. Dùng gdc export --encrypted rồi gdc import trên máy mới, hoặc chép store.json bằng kênh riêng và đặt lại quyền 600. Muốn token riêng cho từng máy thì chạy gdc add trên máy mới.',
      en: 'Not necessarily. Use gdc export --encrypted then gdc import on the new machine, or copy store.json over a private channel and restore mode 600. For independent per-device tokens, run gdc add on the new machine.',
    },
  },
  {
    q: { vi: 'Vì sao lệnh là gdc mà không phải gds?', en: 'Why is the command gdc and not gds?' },
    a: {
      vi: 'Để tránh xung đột với alias gds có sẵn của zsh.',
      en: 'To avoid a clash with the built-in gds alias in zsh.',
    },
  },
];
