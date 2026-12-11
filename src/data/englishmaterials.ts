// Nội dung trang /projects/englishmaterials: video, ảnh chụp thực tế, chương video, FAQ.
// Ảnh chụp bằng Playwright từ bản chạy thật (localhost:3500, dữ liệu demo video-demo-*), giao diện tiếng Việt.

export const EM_REPO = 'thanhdotien278/EnglishMaterials';
export const EM_REPO_URL = `https://github.com/${EM_REPO}`;

export const EM_VIDEO = {
  src: '/videos/englishmaterials-intro.mp4',
  poster: '/videos/englishmaterials-intro-poster.jpg',
  duration: 60,
};

/** Ảnh chụp: mỗi ảnh có bản sáng và tối, trang tự đổi theo theme của site. */
export const shot = (name: string) => ({
  light: `/screenshots/englishmaterials/${name}-light.webp`,
  dark: `/screenshots/englishmaterials/${name}-dark.webp`,
});

export interface Bilingual {
  vi: string;
  en: string;
}

export const HERO_TABS: { id: string; label: Bilingual; route: string; shot: string; alt: string }[] = [
  {
    id: 'courses',
    label: { vi: 'Kho khóa học', en: 'Course hub' },
    route: '/courses',
    shot: 'courses',
    alt: 'Kho khóa học EnglishMaterials với 6 chương trình đào tạo và nhãn mở công khai hoặc cần tham gia lớp',
  },
  {
    id: 'grading',
    label: { vi: 'Chấm bài', en: 'Grading' },
    route: '/teacher/grading/…',
    shot: 'grading',
    alt: 'Màn hình chấm bài của giảng viên: lỗi đánh dấu trên bài viết bên trái, điểm Rubric và gợi ý AI bên phải',
  },
  {
    id: 'results',
    label: { vi: 'Kết quả học viên', en: 'Student results' },
    route: '/my-results/…',
    shot: 'results',
    alt: 'Trang kết quả của học viên: lần nộp 2 đạt 9/10, tăng 1.5 điểm so với lần 1',
  },
  {
    id: 'reports',
    label: { vi: 'Báo cáo lớp', en: 'Class reports' },
    route: '/teacher/reports',
    shot: 'reports',
    alt: 'Báo cáo lớp: tỷ lệ nộp bài, điểm trung bình, phân bố điểm và điểm trung bình theo tiêu chí Rubric',
  },
];

// Mốc chương lấy từ SLOTS trong EnglishMaterials/video/src/LaunchVideo.tsx (frame / 30 fps).
export const EM_CHAPTERS: { start: number; title: Bilingual; desc: Bilingual }[] = [
  {
    start: 0,
    title: { vi: 'Kho khóa học', en: 'Course hub' },
    desc: { vi: '6 chương trình, mọi tài liệu gom về một nơi.', en: 'Six programmes, every resource in one place.' },
  },
  {
    start: 9,
    title: { vi: 'Quản lý lớp', en: 'Classes' },
    desc: { vi: 'Học viên tự vào lớp bằng một mã.', en: 'Students join a class with a single code.' },
  },
  {
    start: 17,
    title: { vi: 'Lý thuyết & luyện viết', en: 'Guides & writing studio' },
    desc: { vi: 'Ví dụ tô màu, phòng viết bấm giờ, tự lưu bài.', en: 'Colour-coded examples, timed studio, autosave.' },
  },
  {
    start: 27,
    title: { vi: 'Chấm bài', en: 'Grading' },
    desc: { vi: 'AI chấm nháp, giảng viên duyệt và công bố.', en: 'AI drafts a grade; the teacher reviews and releases it.' },
  },
  {
    start: 36,
    title: { vi: 'Kết quả & nộp lại', en: 'Results & revision' },
    desc: { vi: 'Thấy từng lỗi trên bài, sửa và nộp lại: 7.5 → 9.0.', en: 'See every error, revise and resubmit: 7.5 → 9.0.' },
  },
  {
    start: 49,
    title: { vi: 'Báo cáo lớp', en: 'Class reports' },
    desc: { vi: 'Biết ngay cả lớp hay sai ở đâu.', en: 'See where the whole class goes wrong.' },
  },
];

export const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export const EM_FAQ: { q: Bilingual; a: Bilingual }[] = [
  {
    q: { vi: 'EnglishMaterials có miễn phí không?', en: 'Is EnglishMaterials free?' },
    a: {
      vi: 'Có. Mã nguồn phát hành theo giấy phép MIT. Bạn tự cài trên máy chủ của mình và giữ toàn bộ dữ liệu.',
      en: 'Yes. The source code is MIT-licensed. You install it on your own server and keep all of the data.',
    },
  },
  {
    q: { vi: 'AI có tự cho điểm học viên không?', en: 'Does the AI grade students on its own?' },
    a: {
      vi: 'Không. AI (Gemini, OpenAI hoặc Anthropic) chỉ điền điểm Rubric và lỗi gợi ý làm bản nháp. Giảng viên xem lại, sửa và bấm công bố thì học viên mới thấy điểm. Mỗi lớp có hạn mức lượt chấm AI theo ngày.',
      en: 'No. The AI (Gemini, OpenAI or Anthropic) only fills in draft Rubric scores and suggested errors. Students see a grade only after the teacher reviews, edits and releases it. Each class has a daily AI quota.',
    },
  },
  {
    q: { vi: 'Học viên đăng nhập bằng gì?', en: 'How do students sign in?' },
    a: {
      vi: 'Email, tên đăng nhập (mã học viên) hoặc Google. Giảng viên có thể nhập danh sách lớp từ file CSV; tài khoản mới phải đổi mật khẩu tạm ở lần đăng nhập đầu.',
      en: 'Email, username (student ID) or Google. Teachers can import a class roster from CSV; new accounts must change their temporary password on first sign-in.',
    },
  },
  {
    q: { vi: 'Giao diện có tiếng Anh không?', en: 'Is the interface available in English?' },
    a: {
      vi: 'Có. Giao diện chuyển Việt/Anh tức thì mà không mất bài đang viết, có chế độ sáng và tối. Học liệu tiếng Anh luôn giữ nguyên bản.',
      en: 'Yes. The interface switches between Vietnamese and English instantly without losing a draft, in light or dark mode. English learning materials always stay in English.',
    },
  },
  {
    q: { vi: 'Cần máy chủ như thế nào?', en: 'What server do I need?' },
    a: {
      vi: 'Một máy chạy Docker. Lệnh Docker Compose dựng PostgreSQL 16 và ảnh EnglishMaterials dựng sẵn trên GHCR (amd64 và arm64).',
      en: 'Any machine that runs Docker. One Docker Compose command starts PostgreSQL 16 and the prebuilt EnglishMaterials image from GHCR (amd64 and arm64).',
    },
  },
  {
    q: { vi: 'Tôi có kết quả chấm cũ dạng HTML, chuyển sang được không?', en: 'Can I bring over old HTML grading reports?' },
    a: {
      vi: 'Được. Lệnh npm run legacy:import đọc các báo cáo HTML cũ và ghi vào PostgreSQL; chạy với --dry-run để kiểm tra trước khi ghi.',
      en: 'Yes. npm run legacy:import reads legacy HTML reports into PostgreSQL; run it with --dry-run to check before writing.',
    },
  },
];
