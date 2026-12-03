# Phân công nhóm

> Placeholder: thay `SV1`, `SV2`, `SV3` bằng họ tên + MSSV thật trước khi nộp.

| Mã | Họ và tên | MSSV | Vai trò chính | Email |
| --- | --- | --- | --- | --- |
| SV1 | `Họ tên SV1` | `MSSV1` | Khách + Học sinh | `sv1@example.com` |
| SV2 | `Họ tên SV2` | `MSSV2` | Giáo viên | `sv2@example.com` |
| SV3 | `Họ tên SV3` | `MSSV3` | Quản trị viên + Tích hợp | `sv3@example.com` |

## 1. Phân công theo màn hình

| Màn hình | Mã | Phụ trách | Nhánh Git |
| --- | --- | --- | --- |
| Trang chủ | `index.html` | SV1 | `feature/visitor-home` |
| Xem thử trục thời gian | `visitor-preview.html` | SV1 | `feature/visitor-preview` |
| Đăng ký | `register.html` | SV1 | `feature/visitor-register` |
| Dashboard học sinh | `student-dashboard.html` | SV1 | `feature/student-dashboard` |
| Trục thời gian học sinh | `student-timeline.html` | SV1 | `feature/student-timeline` |
| Sơ đồ nhân quả học sinh | `student-causality.html` | SV1 | `feature/student-causality` |
| Quiz học sinh | `student-quiz.html` | SV1 | `feature/student-quiz` |
| Nộp bài học sinh | `student-submission.html` | SV1 | `feature/student-submission` |
| Dashboard giáo viên | `teacher-dashboard.html` | SV2 | `feature/teacher-dashboard` |
| Quản lý sự kiện | `teacher-event-manage.html` | SV2 | `feature/teacher-events` |
| Dựng trục thời gian | `teacher-timeline-build.html` | SV2 | `feature/teacher-timeline` |
| Dựng sơ đồ nhân quả | `teacher-causality-build.html` | SV2 | `feature/teacher-causality` |
| Giao & chấm bài | `teacher-assignment.html` | SV2 | `feature/teacher-assignment` |
| Dashboard quản trị | `admin-dashboard.html` | SV3 | `feature/admin-dashboard` |
| Quản lý người dùng | `admin-user-management.html` | SV3 | `feature/admin-users` |
| Cấu hình nội dung | `admin-config.html` | SV3 | `feature/admin-config` |

## 2. Màn hình dùng chung

| Màn hình | File | Người dựng | Người review |
| --- | --- | --- | --- |
| Đăng nhập | `login.html` | SV1 | SV3 |
| Quên mật khẩu | `forgot-password.html` | SV1 | SV3 |
| Hồ sơ cá nhân | `profile.html` | SV3 | SV1 |
| Cài đặt | `settings.html` | SV3 | SV1 |
| Thông báo | `notifications.html` | SV3 | SV2 |
| Chi tiết sự kiện | `event.html` | SV1 | SV2 |
| Lỗi 403 | `403.html` | SV3 | SV2 |
| Lỗi 404 | `404.html` | SV3 | SV2 |

## 3. Trách nhiệm chéo

| Thành viên | Sở hữu JS | Review PR | Hồ sơ |
| --- | --- | --- | --- |
| SV1 | `site/js/modules/visitor.js`, `site/js/modules/student.js`, `site/js/modules/account.js` | Màn hình GV | Báo cáo Mốc 1 (đề án, screen-list) |
| SV2 | `site/js/modules/teacher.js`, `shared/api.js` | Màn hình Admin | Báo cáo Mốc 2, `docs/api.md` |
| SV3 | `site/js/modules/admin.js`, `site/js/main.js`, `site/css/*` | Màn hình Khách/HS | Báo cáo Mốc 3, `docs/stack-adaptation.md`, QA |

## 4. Nhánh Git & commit

- Nhánh bền: `main` (bản ổn định), `dev` (tích hợp).
- Nhánh tạm: `feature/<màn-hình>` cho từng màn hình ở bảng trên.
- Commit theo Conventional Commits: `feat(scope): mô tả`, `fix(scope): ...`, `docs: ...`, `style: ...`, `test: ...`, `chore: ...`.
- Mỗi thành viên **bắt buộc** có commit chạm vào file JS thuộc quyền sở hữu (yêu cầu Mốc 3).
- Quy trình hợp nhất: `feature/* → dev` qua Pull Request, review chéo, sau đó `dev → main` ở cuối mốc.

## 5. Video OBS (Mốc 4) — quy ước tên file

Đặt tên theo `SVx-NN-ten-man-hinh.mp4`, ví dụ:

| SV | Video | Nội dung |
| --- | --- | --- |
| SV1 | `SV1-01-trang-chu.mp4` | Trang chủ, điều hướng |
| SV1 | `SV1-02-trục-thời-gian.mp4` | Trục thời gian HS |
| SV1 | `SV1-03-quiz.mp4` | Làm quiz + giải thích |
| SV1 | `SV1-04-nộp-bài.mp4` | Nộp bài |
| SV2 | `SV2-01-quản-lý-sự-kiện.mp4` | CRUD sự kiện |
| SV2 | `SV2-02-dựng-trục-thời-gian.mp4` | Tạo/công bố timeline |
| SV2 | `SV2-03-nhân-quả.mp4` | Tạo liên kết nhân quả |
| SV2 | `SV2-04-giao-chấm-bài.mp4` | Giao bài + chấm |
| SV3 | `SV3-01-dashboard.mp4` | Dashboard quản trị |
| SV3 | `SV3-02-quản-lý-người-dùng.mp4` | CRUD tài khoản/lớp |
| SV3 | `SV3-03-cấu-hình.mp4` | Cấu hình + đặt lại dữ liệu |

Mỗi video kèm một đoạn **làm lại** (làm lại thao tác từ đầu) theo yêu cầu Mốc 4.

## 6. Liên lạc & họp

- Kênh chung: nhóm chat lớp (Zalo/Telegram/Discord) — điền link.
- Họp định kỳ: thứ 6 hằng tuần, ghi biên bản ngắn trong `docs/reports/`.
- Cập nhật bảng công việc tại [task-board.md](task-board.md).
