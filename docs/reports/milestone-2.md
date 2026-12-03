# Báo cáo Mốc 2 — Giao diện & trạng thái

- **Hạn:** 20/12/2026
- **Trạng thái:** ✅ Hoàn thành
- **Người tổng hợp:** SV2

## 1. Mục tiêu Mốc 2

Hoàn thiện ≥ 70% màn hình, có `style.css` + `responsive.css`, xử lý đủ 9 trạng thái bắt buộc, làm việc trên nhánh `feature/*` với Conventional Commits, tích hợp vào `dev` qua PR.

## 2. Kết quả đạt được

### 2.1. Độ phủ màn hình: 16/16 (100%) — vượt mốc 70%

| Nhóm | Số màn hình | Hoàn thành |
| --- | --- | --- |
| Khách | 3 | 3 |
| Học sinh | 5 | 5 |
| Giáo viên | 5 | 5 |
| Quản trị | 3 | 3 |
| Dùng chung | 8 | 8 |
| **Tổng** | **24 tệp HTML** | **24** |

Danh sách chi tiết: [docs/screen-list.md](../screen-list.md).

### 2.2. CSS

| Tệp | Nội dung | Dòng |
| --- | --- | --- |
| [site/css/style.css](../../site/css/style.css) | Design tokens, layout, component (header, table, card, form, modal, badge, bar, timeline, causality, quiz, gallery) | toàn bộ token + component |
| [site/css/responsive.css](../../site/css/responsive.css) | Breakpoints 1100 / 900 / 720 / 480 px | responsive toàn site |

- **Không CSS inline**: mọi độ rộng thanh tiến trình dùng lớp `.w-0 … .w-100`; thanh mini dùng `.mini-bar`.
- Dark mode qua `[data-theme="dark"]`, tôn trọng `prefers-reduced-motion`.

### 2.3. Trạng thái bắt buộc (9/9)

| Trạng thái | Cách hiện thực | Nơi kiểm chứng |
| --- | --- | --- |
| Đang tải | `loadingHtml()` skeleton | Mọi trang khi gọi API |
| Rỗng | `emptyHtml(title, text, action)` | Danh sách sự kiện/quiz/bài nộp |
| Thành công | `toast()` + cập nhật bảng | CRUD, lưu bài |
| Lỗi | `errorHtml()` / `renderError()` | Gọi sai quyền, sai dữ liệu |
| Vô hiệu hóa | Nút `disabled` khi hết lượt/khóa | Quiz hết lượt, tài khoản khóa |
| Đang chờ | `badge warning` "Chờ chấm" | Nộp bài, dashboard |
| Bị từ chối | `badge danger` "Trả lại" | Chấm bài GV |
| Hoàn thành | `badge success` "Đã chấm" | Bài tập |
| Đã hủy/Lưu trữ | `badge neutral` "Lưu trữ"/"Đóng" | Timeline, bài tập |

Ma trận đầy đủ: [screen-list.md#3](../screen-list.md) mục 3.

### 2.4. Git

- Mỗi màn hình đi trên một nhánh `feature/<tên>` (xem [team-assignment.md](../team-assignment.md) mục 1).
- Commit theo Conventional Commits (`feat(visitor|student|teacher|admin|shared): ...`, `style: ...`).
- PR từ `feature/*` vào `dev`; PR template tại [.github/pull_request_template.md](../../.github/pull_request_template.md).

## 3. Phân công Mốc 2

| Thành viên | Màn hình | Commit tiêu biểu |
| --- | --- | --- |
| SV1 | Khách + Học sinh (8) | `feat(visitor): ...`, `feat(student): ...` |
| SV2 | Giáo viên (5) | `feat(teacher): ...` |
| SV3 | Quản trị (3) + dùng chung (8) + CSS | `feat(admin): ...`, `feat(shared): ...`, `style: ...` |

## 4. Minh chứng

- 24 tệp HTML trong `site/pages/`.
- `site/css/style.css`, `site/css/responsive.css`.
- Lịch sử nhánh & commit:
  ```bash
  git log --oneline --graph --all
  git branch -a
  ```
- PR vào `dev`: điền link PR thật khi đẩy lên GitHub (`https://github.com/<user>/<repo>/pulls?q=is%3Apr+base%3Adev`).

## 5. Đánh giá & bài học

- Giữ nguyên token Figma giúp bản static khớp bản React mà không phải chỉnh từng trang.
- Tách `responsive.css` riêng giúp dễ rà soát 4 breakpoints.
- Rút kinh nghiệm: đặt `.w-*` cho thanh tiến trình ngay từ đầu để tránh inline style về sau.

## 6. Kết luận

Mốc 2 vượt chỉ tiêu (100% màn hình so với mốc 70%), có đủ CSS, đủ trạng thái và luồng Git nhánh/PR.
