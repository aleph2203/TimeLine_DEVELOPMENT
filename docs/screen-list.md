# Danh sách màn hình

> Tổng: **16 màn hình nghiệp vụ** + **8 màn hình dùng chung**. Cột "Phụ trách" dùng mã SV1/SV2/SV3.

## 1. Màn hình theo vai trò

### Khách (chưa đăng nhập) — SV1

| # | Màn hình | File | Chức năng chính |
| --- | --- | --- | --- |
| V1 | Trang chủ | `site/pages/index.html` | Hero, giới thiệu chương trình, dải mốc nổi bật, CTA đăng nhập/đăng ký |
| V2 | Xem thử trục thời gian | `site/pages/visitor-preview.html` | Trục thời gian công khai, lọc giai đoạn/mạch, tìm kiếm, xem chi tiết |
| V3 | Đăng ký | `site/pages/register.html` | Tạo tài khoản học sinh, chọn lớp, tự đăng nhập |

### Học sinh — SV1

| # | Màn hình | File | Chức năng chính |
| --- | --- | --- | --- |
| S1 | Dashboard | `site/pages/student-dashboard.html` | Điểm quiz cao nhất, bài đã nộp/chờ chấm, tiến độ, lối tắt |
| S2 | Trục thời gian | `site/pages/student-timeline.html` | Xem/sử dụng trục thời gian tương tác, bộ sưu tập cá nhân |
| S3 | Sơ đồ nhân quả | `site/pages/student-causality.html` | Xem sơ đồ, truy vết chuỗi liên kết, phóng to |
| S4 | Quiz | `site/pages/student-quiz.html` | Làm 10 câu, chấm điểm, xem giải thích, giới hạn lượt |
| S5 | Nộp bài | `site/pages/student-submission.html` | Chọn bài, soạn bài, theo dõi trạng thái, xem nhận xét |

### Giáo viên — SV2

| # | Màn hình | File | Chức năng chính |
| --- | --- | --- | --- |
| T1 | Dashboard | `site/pages/teacher-dashboard.html` | Tiến độ lớp, điểm quiz TB, học sinh cần hỗ trợ |
| T2 | Quản lý sự kiện | `site/pages/teacher-event-manage.html` | Thêm/sửa sự kiện, lọc giai đoạn, tìm kiếm |
| T3 | Dựng trục thời gian | `site/pages/teacher-timeline-build.html` | Chọn sự kiện, xem trước, lưu nháp/công bố/lưu trữ |
| T4 | Dựng sơ đồ nhân quả | `site/pages/teacher-causality-build.html` | Tạo/xóa liên kết quan hệ + độ mạnh + giải thích |
| T5 | Giao & chấm bài | `site/pages/teacher-assignment.html` | Tạo bài, hạn nộp, mở/đóng, chấm điểm, trả bài |

### Quản trị viên — SV3

| # | Màn hình | File | Chức năng chính |
| --- | --- | --- | --- |
| A1 | Dashboard | `site/pages/admin-dashboard.html` | Thống kê hệ thống, nhật ký hoạt động, lối tắt |
| A2 | Quản lý người dùng | `site/pages/admin-user-management.html` | CRUD tài khoản, gán lớp, khóa/mở, đặt lại mật khẩu; quản lý lớp |
| A3 | Cấu hình nội dung | `site/pages/admin-config.html` | Ẩn/hiện bài theo giáo trình, CRUD giai đoạn, thiết lập, đặt lại dữ liệu |

## 2. Màn hình dùng chung

| # | Màn hình | File | Vai trò sử dụng |
| --- | --- | --- | --- |
| C1 | Đăng nhập | `site/pages/login.html` | Tất cả (+ nút điền nhanh demo) |
| C2 | Quên mật khẩu | `site/pages/forgot-password.html` | Khách |
| C3 | Hồ sơ cá nhân | `site/pages/profile.html` | Đã đăng nhập |
| C4 | Cài đặt | `site/pages/settings.html` | Đã đăng nhập |
| C5 | Thông báo | `site/pages/notifications.html` | Đã đăng nhập |
| C6 | Chi tiết sự kiện | `site/pages/event.html` | Tất cả |
| C7 | Lỗi 403 | `site/pages/403.html` | Truy cập trái quyền |
| C8 | Lỗi 404 | `site/pages/404.html` | Đường dẫn không tồn tại |

## 3. Ma trận trạng thái bắt buộc

Ký hiệu: ✓ = có xử lý, — = không áp dụng.

| Màn hình | Đang tải | Rỗng | Thành công | Lỗi | Vô hiệu hóa | Đang chờ | Bị từ chối | Hoàn thành | Đã hủy/Lưu trữ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| V2 Xem thử | ✓ | ✓ | — | ✓ | — | — | — | — | — |
| V3 Đăng ký | ✓ | — | ✓ toast | ✓ | ✓ nút | — | — | — | — |
| S1 Dashboard | ✓ | ✓ | — | ✓ | — | ✓ bài chờ | — | — | — |
| S2 Trục thời gian | ✓ | ✓ | — | ✓ | — | — | — | — | — |
| S3 Nhân quả | ✓ | ✓ | — | ✓ | — | — | — | — | — |
| S4 Quiz | ✓ | — | ✓ điểm | ✓ | ✓ hết lượt | — | — | ✓ | — |
| S5 Nộp bài | ✓ | ✓ | ✓ | ✓ | ✓ đóng bài | ✓ chờ chấm | ✓ trả lại | ✓ đã chấm | — |
| T1 Dashboard GV | ✓ | ✓ | — | ✓ | — | ✓ | — | — | — |
| T2 Sự kiện | ✓ | ✓ | ✓ toast | ✓ | — | — | — | — | — |
| T3 Trục thời gian GV | ✓ | ✓ | ✓ | ✓ | — | — | — | — | ✓ nháp/lưu trữ |
| T4 Nhân quả GV | ✓ | ✓ | ✓ | ✓ | — | — | — | — | — |
| T5 Giao & chấm | ✓ | ✓ | ✓ | ✓ | ✓ khóa | ✓ chờ | ✓ trả lại | ✓ đã chấm | ✓ đóng |
| A1 Dashboard QT | ✓ | ✓ | — | ✓ | — | ✓ | — | — | — |
| A2 Người dùng | ✓ | ✓ | ✓ | ✓ | ✓ khóa | — | — | — | — |
| A3 Cấu hình | ✓ | ✓ | ✓ | ✓ | — | — | — | — | — |

> Trạng thái "Đang tải" hiển thị qua `loadingHtml()`, "Lỗi" qua `errorHtml()`/`renderError()`, "Rỗng" qua `emptyHtml()` trong `site/js/main.js`.

## 4. Điều hướng theo vai trò

- Khách truy cập màn hình cần đăng nhập → chuyển `login.html` (kèm `next`).
- Sai vai trò → `403.html`.
- Đường dẫn lạ → `404.html`.
- Đăng nhập thành công điều hướng theo `homeFor(role)`: HS → `student-dashboard.html`, GV → `teacher-dashboard.html`, QT → `admin-dashboard.html`.
