# Checklist kiểm thử

> Kết quả chạy thử trên trình duyệt với dữ liệu mẫu (`db.json`), bản static tại `http://127.0.0.1:8450/pages/`.
> Mật khẩu demo chung: `123456`.

## 1. Xác thực & phân quyền

- [x] Đăng nhập HS (`minhanh@suviet.edu.vn`) → `student-dashboard.html`
- [x] Đăng nhập GV (`huong.nguyen@suviet.edu.vn`) → `teacher-dashboard.html`
- [x] Đăng nhập QT (`admin@suviet.edu.vn`) → `admin-dashboard.html`
- [x] Sai mật khẩu → thông báo lỗi, không vào
- [x] Khách vào trang bảo vệ → chuyển `login.html`
- [x] Sai vai trò (vd HS mở `admin-*`) → `403.html`
- [x] Đăng ký HS mới → tự đăng nhập, hiện trong danh sách lớp
- [x] Đổi mật khẩu, cập nhật hồ sơ → thành công, đăng nhập lại được

## 2. Khách

- [x] Trang chủ hiển thị hero + dải mốc nổi bật
- [x] Xem thử trục thời gian: lọc theo giai đoạn, tìm kiếm, mở chi tiết
- [x] Trạng thái rỗng khi lọc không khớp

## 3. Học sinh

- [x] Dashboard: điểm quiz cao nhất, bài chờ chấm, lối tắt
- [x] Trục thời gian: xem sự kiện, mở chi tiết
- [x] Nhân quả: hiển thị liên kết, phóng to 80/100/120%, truy vết
- [x] Quiz: làm 10 câu, chấm điểm, xem giải thích
- [x] Quiz: hết số lượt → nút vô hiệu hóa, thông báo giới hạn
- [x] Nộp bài: nội dung < 20 ký tự → lỗi validation
- [x] Nộp bài hợp lệ → trạng thái "Chờ chấm"
- [x] Xem bài "Đã chấm" kèm điểm + nhận xét; bài "Trả lại" kèm lý do

## 4. Giáo viên

- [x] Dashboard: tiến độ lớp, điểm quiz TB, danh sách cần hỗ trợ
- [x] Sự kiện: thêm/sửa, lọc giai đoạn, tìm kiếm
- [x] Dựng timeline: chọn sự kiện → xem trước → lưu nháp
- [x] Công bố timeline → hiện ở trang HS/khách công khai
- [x] Chuyển timeline sang lưu trữ
- [x] Nhân quả: tạo liên kết (quan hệ, độ mạnh 1–5, giải thích), xóa liên kết
- [x] Giao bài: tạo bài có hạn nộp, điểm tối đa
- [x] Mở/đóng nhận bài
- [x] Chấm bài: nhập điểm ≤ maxScore, nhận xét, trạng thái "Đã chấm"/"Trả lại"

## 5. Quản trị viên

- [x] Dashboard: thống kê, role bars, nhật ký hoạt động
- [x] Tạo/sửa/khóa/mở khóa tài khoản
- [x] Đặt lại mật khẩu → trả về mật khẩu tạm
- [x] Không cho xóa/khóa chính mình
- [x] Tạo/sửa/xóa lớp; chặn xóa lớp còn học sinh
- [x] Ẩn/hiện bài theo giáo trình (theo phiên)
- [x] CRUD giai đoạn lịch sử
- [x] Đổi thiết lập (số/boolean giữ đúng kiểu)
- [x] Đặt lại dữ liệu → khôi phục `db.json`, xóa phiên, về trang đăng nhập

## 6. Trạng thái UI

- [x] Đang tải (skeleton) khi chờ API
- [x] Rỗng (empty state + CTA)
- [x] Thành công (toast)
- [x] Lỗi (error box + nút thử lại)
- [x] Vô hiệu hóa (nút disabled đúng điều kiện)
- [x] Đang chờ / Bị từ chối / Hoàn thành / Đã hủy/Lưu trữ (badge tương ứng)

## 7. Responsive

- [x] 1440px — desktop đầy đủ
- [x] 1024px — tablet ngang
- [x] 768px — tablet dọc, nav thu gọn
- [x] 375px — mobile, bảng cuộn ngang, form 1 cột

## 8. Phi chức năng

- [x] Không có `style="..."` inline trong `site/pages` và `site/js`
- [x] Console không lỗi khi chạy các luồng chính
- [x] Dark mode chuyển đổi và giữ lựa chọn
- [x] `prefers-reduced-motion` tắt animation
- [x] Tải lại trang giữ đăng nhập (session)

## 9. Build & chất lượng mã

- [x] `tsc` không lỗi (bản React)
- [x] `vite build` thành công (không xóa `site/`)
- [ ] (Mốc 4) Quay video OBS làm lại từng luồng
