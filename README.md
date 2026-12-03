# Sử Việt — TimeLine học Lịch sử THPT

Sản phẩm web đa vai trò (Khách · Học sinh · Giáo viên · Quản trị viên) hỗ trợ dạy và học Lịch sử THPT bằng trục thời gian tương tác, sơ đồ nhân quả, quiz ôn tập và quản lý bài tập.

- **Học phần:** CSE122 — Phát triển ứng dụng web cơ bản
- **Nhóm:** 3 sinh viên (`SV1`, `SV2`, `SV3` — điền họ tên/MSSV trong [docs/team-assignment.md](docs/team-assignment.md))
- **Sản phẩm:** Frontend nguyên mẫu, dữ liệu LocalStorage + `db.json`, không cần backend

> **Trạng thái:** Hoàn thiện Mốc 1, Mốc 2, Mốc 3. Mốc 4 (video OBS, báo cáo AI, demo công khai) sẽ bổ sung.

---

## 1. Hai bản chạy song song

Dự án giữ **nguyên giao diện Figma Make** (React + Vite + Tailwind) và bổ sung **bản HTML/CSS/JS thuần** đúng cấu trúc rubric CSE122. Hai bản dùng chung dữ liệu mẫu `db.json` và cùng một tầng Mock API.

| Bản | Vị trí | Mục đích |
| --- | --- | --- |
| React (Figma Make) | `src/`, `index.html` | Bản giao diện gốc, đối chiếu thiết kế |
| Static HTML/CSS/JS | `site/` | Bản nộp rubric: `pages/`, `css/`, `js/`, `assets/` |

### Chạy bản React

```bash
pnpm install
pnpm dev
```

Mở địa chỉ mà Vite in ra (mặc định `http://localhost:8443`).

### Chạy bản HTML/CSS/JS thuần

```bash
node scripts/serve-site.mjs 8450
```

Mở `http://127.0.0.1:8450/pages/index.html`.

> Khi triển khai (GitHub Pages / Netlify / Vercel), chọn **publish directory = `site`** để các URL `/pages/...`, `/css/...`, `/js/...` khớp cấu trúc rubric.

Cũng có thể mở trực tiếp `site/pages/index.html` bằng trình duyệt (dữ liệu mẫu tự nạp vào LocalStorage).

---

## 2. Tài khoản demo

Mật khẩu chung: **`123456`**

| Vai trò | Email | Ghi chú |
| --- | --- | --- |
| Học sinh | `minhanh@suviet.edu.vn` | Lớp 12A1 |
| Giáo viên | `huong.nguyen@suviet.edu.vn` | Phụ trách 12A1, 11B2 |
| Quản trị viên | `admin@suviet.edu.vn` | Toàn quyền hệ thống |

Trang đăng nhập có nút điền nhanh tài khoản demo.

---

## 3. Chức năng chính

### Khách
- Trang chủ giới thiệu chương trình, dải mốc lịch sử nổi bật.
- Xem thử trục thời gian công khai, lọc theo giai đoạn/mạch kiến thức, tìm kiếm.
- Đăng ký tài khoản học sinh (chọn lớp) và tự đăng nhập sau khi đăng ký.

### Học sinh
- Dashboard tiến độ: điểm quiz cao nhất, bài đã nộp, bài chờ chấm, trục thời gian cá nhân.
- Trục thời gian tương tác + bộ sưu tập của tôi.
- Sơ đồ nhân quả: phóng to 80/100/120%, truy vết chuỗi liên kết.
- Quiz 10 câu: tiến trình, chọn đáp án, chấm điểm, xem giải thích, giới hạn số lượt.
- Nộp bài tự luận: chọn bài, đếm ký tự, trạng thái chờ chấm / đã chấm / bị trả lại, xem nhận xét.

### Giáo viên
- Dashboard lớp phụ trách: tiến độ nộp bài, điểm quiz trung bình, học sinh cần hỗ trợ.
- Quản lý sự kiện: thêm/sửa, lọc theo giai đoạn, tìm kiếm.
- Dựng trục thời gian: chọn sự kiện, xem trước, lưu nháp/công bố/lưu trữ.
- Dựng sơ đồ nhân quả: tạo/xóa liên kết kèm quan hệ, độ mạnh, giải thích.
- Giao & chấm bài: tạo bài, hạn nộp, mở/đóng nhận bài, chấm điểm và trả bài.

### Quản trị viên
- Dashboard hệ thống: tài khoản, lớp, sự kiện, bài chờ chấm, nhật ký hoạt động.
- Quản lý tài khoản: tạo/sửa/khóa/mở khóa/đặt lại mật khẩu/xóa, gán lớp; tổ chức lớp học.
- Cấu hình nội dung: giáo trình 3 quyển (ẩn/hiện bài theo phiên), CRUD giai đoạn lịch sử, thiết lập hệ thống, đặt lại dữ liệu mẫu.

---

## 4. Cấu trúc kho mã nguồn

```text
.
├── README.md
├── db.json                     # Dữ liệu mẫu dùng chung
├── docs/                       # Hồ sơ Mốc 1–3
│   ├── project-proposal.md
│   ├── team-assignment.md
│   ├── screen-list.md
│   ├── api.md
│   ├── stack-adaptation.md
│   ├── git-workflow.md
│   ├── task-board.md
│   ├── test-checklist.md
│   ├── ai-usage-report.md
│   └── reports/
│       ├── milestone-1.md
│       ├── milestone-2.md
│       └── milestone-3.md
├── design/
│   └── figma-link.txt
├── site/                       # Bản HTML/CSS/JS thuần (rubric)
│   ├── pages/                  # 16 màn hình + màn hình dùng chung
│   ├── css/style.css
│   ├── css/responsive.css
│   ├── js/api.js               # Mock API (LocalStorage)
│   ├── js/seed.js              # Dữ liệu mẫu
│   ├── js/main.js              # Runtime dùng chung
│   ├── js/modules/             # Logic từng nhóm màn hình
│   └── assets/images/
├── scripts/
│   ├── build-site.mjs          # Sinh seed.js/api.js từ db.json + shared
│   └── serve-site.mjs          # Static server cho site/
├── shared/api.js               # Mock API dùng chung React + static
├── src/                        # Ứng dụng React (Figma Make)
└── .github/pull_request_template.md
```

---

## 5. Công nghệ

- **Bản React:** React 19, Vite 8, TypeScript 5.7, Tailwind CSS 4 (giữ nguyên từ Figma Make).
- **Bản rubric:** HTML5 ngữ nghĩa, CSS thuần + design tokens, JavaScript ES Modules, LocalStorage.
- **Dữ liệu:** `db.json` (~5–8 bản ghi/thực thể) → mock API có kiểm tra phân quyền, validation, ghi nhật ký.
- **Không CSS inline**, responsive tại 1100/900/720/480px, hỗ trợ dark mode và `prefers-reduced-motion`.

---

## 6. Tài liệu & minh chứng

| Hạng mục | Tài liệu |
| --- | --- |
| Đề tài, vấn đề, mục tiêu | [docs/project-proposal.md](docs/project-proposal.md) |
| Bảng kiểm kê màn hình | [docs/screen-list.md](docs/screen-list.md) |
| Phân công nhóm | [docs/team-assignment.md](docs/team-assignment.md) |
| Hợp đồng Mock API | [docs/api.md](docs/api.md) |
| Giải thích cấu trúc 2 bản | [docs/stack-adaptation.md](docs/stack-adaptation.md) |
| Quy trình Git | [docs/git-workflow.md](docs/git-workflow.md) |
| Bảng công việc | [docs/task-board.md](docs/task-board.md) |
| Kiểm thử | [docs/test-checklist.md](docs/test-checklist.md) |
| Khai báo AI | [docs/ai-usage-report.md](docs/ai-usage-report.md) |
| Báo cáo Mốc 1 | [docs/reports/milestone-1.md](docs/reports/milestone-1.md) |
| Báo cáo Mốc 2 | [docs/reports/milestone-2.md](docs/reports/milestone-2.md) |
| Báo cáo Mốc 3 | [docs/reports/milestone-3.md](docs/reports/milestone-3.md) |

### Link cần cập nhật trước khi nộp

- **GitHub:** `https://github.com/<GitHub-username>/cse122-su-viet-timeline-teamXX`
- **Figma/Canva:** xem [design/figma-link.txt](design/figma-link.txt)
- **Demo (Mốc 4):** chưa triển khai — điền sau khi publish
- **Video OBS (Mốc 4):** chưa quay — thư mục lưu video điền sau

---

## 7. Phân công tóm tắt

| Thành viên | Phụ trách chính | Trách nhiệm chéo |
| --- | --- | --- |
| SV1 | Khách + Học sinh (trục thời gian, nhân quả, quiz, nộp bài) | Giao diện dùng chung, responsive |
| SV2 | Giáo viên (sự kiện, trục thời gian, nhân quả, giao–chấm bài) | JavaScript, dữ liệu, mock API, review PR |
| SV3 | Quản trị viên + tích hợp bố cục, điều hướng, dashboard | Nhất quán dự án, phát hành, QA |

Chi tiết màn hình, nhánh Git và video OBS: [docs/team-assignment.md](docs/team-assignment.md).

---

## 8. Ghi chú

- Toàn bộ dữ liệu lưu trong LocalStorage trình duyệt (`su-viet-db-v1`, `su-viet-session-v1`); có thể đặt lại từ trang **Cấu hình nội dung** của Admin.
- Dự án không gửi dữ liệu ra ngoài. Phần AI trong báo cáo là mô tả quá trình dùng công cụ hỗ trợ lập trình, không phải tính năng gọi LLM trực tiếp.
- Khi bảo vệ, có thể thao tác lại mọi luồng bằng tài khoản demo ở mục 2.
