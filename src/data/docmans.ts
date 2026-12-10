// Dữ liệu cho trang /projects/docmans và các component trong src/components/docmans/.
import intro from './docmans-intro-chapters.json';

export const DOCMANS_VIDEO = {
  src: '/videos/docmans-intro.mp4',
  poster: '/videos/docmans-intro-poster.jpg',
  duration: intro.duration,
};

/* Nhãn EN và mô tả cho từng chương, theo đúng thứ tự trong docmans-intro-chapters.json
   (file đó do video/docmans-intro/render.mjs sinh ra). */
const CHAPTER_TEXT = [
  { titleEn: 'Introduction', desc: 'Một nền tảng cho cả vòng đời đề tài nghiên cứu.', descEn: 'One platform for the whole research project lifecycle.' },
  { titleEn: 'Proposal lifecycle', desc: 'Nộp theo đợt, mỗi lần nộp khóa một phiên bản.', descEn: 'Submit by intake call; every submission locks a version.' },
  { titleEn: 'Review & approval', desc: 'Phản biện, hội đồng và chuỗi trình duyệt 4 cấp.', descEn: 'Peer review, councils and a 4-tier approval chain.' },
  { titleEn: 'Execution & funding', desc: 'Kinh phí theo đơn vị chủ trì, xuất Excel hoặc PDF.', descEn: 'Funding by host unit, exported to Excel or PDF.' },
  { titleEn: 'Dashboard', desc: 'KPI lọc theo 7 chiều, bấm để xem chi tiết.', descEn: 'KPIs with 7 filter dimensions and drill-down.' },
  { titleEn: 'Analytics charts', desc: 'Sức khỏe đề tài, đường cong S, đơn vị × sức khỏe; chuyển qua lại biểu đồ và bảng.', descEn: 'Project health, S-curve and unit heatmap; switch between chart and table.' },
  { titleEn: 'Permissions & self-hosting', desc: '11 vai trò, 83 mã quyền, chạy bằng Docker.', descEn: '11 roles, 83 permission codes, runs on Docker.' },
];

if (intro.chapters.length !== CHAPTER_TEXT.length) {
  throw new Error(
    `docmans-intro-chapters.json có ${intro.chapters.length} chương nhưng src/data/docmans.ts có ${CHAPTER_TEXT.length} mô tả: cập nhật CHAPTER_TEXT cho khớp video.`,
  );
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

export const DOCMANS_CHAPTERS = intro.chapters.map((c, i) => ({
  start: c.start,
  clock: clock(c.start),
  title: c.title,
  ...CHAPTER_TEXT[i],
}));

export interface FaqItem {
  q: string;
  qEn: string;
  a: string;
  aEn: string;
  link?: { href: string; label: string; labelEn: string };
}

/* Chỉ trả lời bằng thông tin có trong repo DocManS (README, docs/adapting-docmans.md). */
export const docmansFaq = (repoUrl: string): FaqItem[] => [
  {
    q: 'DocManS có miễn phí không?',
    qEn: 'Is DocManS free?',
    a: 'Có. DocManS là mã nguồn mở theo giấy phép MIT: bạn được dùng, sửa và triển khai cho đơn vị mình mà không mất phí bản quyền.',
    aEn: 'Yes. DocManS is open source under the MIT License: you can use, modify and deploy it for your institution with no licence fee.',
    link: { href: `${repoUrl}/blob/main/LICENSE`, label: 'Xem giấy phép', labelEn: 'Read the licence' },
  },
  {
    q: 'Cần gì để tự host?',
    qEn: 'What do I need to self-host it?',
    a: 'Một máy chủ chạy Docker. Bộ Docker Compose gồm PostgreSQL, MinIO, API NestJS, web Next.js và Nginx; bản production có image dựng sẵn trên GitHub Container Registry.',
    aEn: 'A server that runs Docker. The Docker Compose stack includes PostgreSQL, MinIO, the NestJS API, the Next.js web app and Nginx; production releases ship pre-built images on GitHub Container Registry.',
    link: { href: `${repoUrl}#readme`, label: 'Hướng dẫn cài đặt', labelEn: 'Installation guide' },
  },
  {
    q: 'Dữ liệu được lưu ở đâu?',
    qEn: 'Where is the data stored?',
    a: 'Trên máy chủ do đơn vị quản lý: PostgreSQL lưu dữ liệu nghiệp vụ, MinIO lưu tệp đính kèm.',
    aEn: 'On servers your institution manages: PostgreSQL holds the records and MinIO holds the attachments.',
  },
  {
    q: 'Có giao diện tiếng Việt không?',
    qEn: 'Is there a Vietnamese interface?',
    a: 'Có. Giao diện song ngữ Việt / Anh có sẵn, người dùng chuyển ngay trên thanh điều hướng hoặc màn hình đăng nhập.',
    aEn: 'Yes. The interface is bilingual Vietnamese / English; users switch from the navigation bar or the sign-in screen.',
  },
  {
    q: 'Có đổi được tên và logo cho đơn vị không?',
    qEn: 'Can we use our own institution name and logo?',
    a: 'Có. Tên đơn vị, tên viết tắt trên số văn bản và tên phòng quản lý khoa học cấu hình qua biến môi trường INSTITUTION_*; logo thay bằng tệp apps/web/public/logo.png trước khi build.',
    aEn: 'Yes. The institution name, document-number short name and research office name are set through INSTITUTION_* environment variables; replace apps/web/public/logo.png before building to change the logo.',
    link: { href: `${repoUrl}/blob/main/docs/adapting-docmans.md`, label: 'Hướng dẫn thích ứng', labelEn: 'Adapting guide' },
  },
  {
    q: 'Làm sao để dùng thử?',
    qEn: 'How can I try it?',
    a: 'Chạy bằng Docker Compose trên máy của bạn. Môi trường local tự tạo tài khoản mẫu cho cả 11 vai trò để thử từng luồng nghiệp vụ.',
    aEn: 'Run it locally with Docker Compose. The local environment seeds sample accounts for all 11 roles so you can try every workflow.',
  },
];
