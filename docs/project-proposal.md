# Đề án: Sử Việt — TimeLine học Lịch sử THPT

> Tài liệu đề xuất dự án cho Mốc 1. Cập nhật lần cuối: 03/12/2026.

## 1. Thông tin chung

| Mục | Nội dung |
| --- | --- |
| Tên dự án | Sử Việt — TimeLine học Lịch sử THPT |
| Học phần | CSE122 — Phát triển ứng dụng web cơ bản |
| Nhóm | 3 sinh viên (SV1, SV2, SV3) |
| Thời gian | 06/12/2026 – 15/01/2027 (4 mốc) |
| Hình thức | Website đa vai trò, frontend + dữ liệu cục bộ |

## 2. Đặt vấn đề

Môn Lịch sử THPT có khối lượng sự kiện, mốc thời gian và quan hệ nhân quả rất lớn, trong khi thời lượng trên lớp hạn chế. Học sinh thường gặp ba khó khăn:

1. **Khó hình dung dòng thời gian** — sự kiện rời rạc, khó nhớ thứ tự và bối cảnh.
2. **Khó hiểu nhân quả** — không thấy rõ sự kiện nào dẫn tới sự kiện nào, vì sao.
3. **Thiếu công cụ tự kiểm tra** — ít nơi luyện tập có giải thích, không biết mình sai ở đâu.

Giáo viên cũng thiếu công cụ trực quan để dựng nội dung, giao bài và theo dõi tiến độ lớp; quản trị viên cần nơi quản lý tài khoản, lớp và cấu hình.

## 3. Mục tiêu

### Mục tiêu tổng quát
Xây dựng một website học Lịch sử **trực quan, tương tác, có phân quyền** giúp học sinh tiếp thu kiến thức qua 4 kỹ thuật truyền đạt, đồng thời giúp giáo viên/quản trị vận hành lớp học số.

### Mục tiêu cụ thể
- **Trực quan hóa thời gian:** trục thời gian tương tác theo giai đoạn, mạch kiến thức, có tìm kiếm và xem chi tiết sự kiện.
- **Trực quan hóa nhân quả:** sơ đồ liên kết sự kiện với quan hệ, độ mạnh, giải thích; phóng to/thu nhỏ.
- **Kiểm tra chủ động:** quiz có chấm điểm, giải thích đáp án, giới hạn số lượt.
- **Học qua hình ảnh:** thư viện sự kiện/hình ảnh (gallery) trong trang sự kiện.
- **Quản trị đầy đủ:** CRUD tài khoản, lớp, giai đoạn, sự kiện, bài tập; theo dõi tiến độ; cấu hình hệ thống.

## 4. Phạm vi

### Trong phạm vi
- 16 màn hình nghiệp vụ (Khách, Học sinh, Giáo viên, Quản trị) + 8 màn hình dùng chung.
- 4 vai trò: Khách (chưa đăng nhập), Học sinh, Giáo viên, Quản trị viên.
- Dữ liệu mẫu khoảng 5–8 bản ghi mỗi thực thể, lưu LocalStorage; có `db.json` đi kèm.
- Đầy đủ trạng thái bắt buộc: Đang tải · Rỗng · Thành công · Lỗi · Vô hiệu hóa · Đang chờ · Bị từ chối · Hoàn thành · Đã hủy/Lưu trữ.
- Responsive (desktop/tablet/mobile), dark mode, không CSS inline.

### Ngoài phạm vi (giai đoạn này)
- Backend thật, cơ sở dữ liệu máy chủ, xác thực đa yếu tố.
- Gọi LLM/API AI trực tiếp trong sản phẩm (AI-1/2/3 là ý tưởng mở rộng, ghi ở báo cáo AI).
- Video OBS và demo công khai (thuộc Mốc 4).

## 5. Đối tượng người dùng

| Vai trò | Nhu cầu chính |
| --- | --- |
| Khách | Tìm hiểu sản phẩm, xem thử trục thời gian, đăng ký |
| Học sinh | Ôn tập trực quan, làm quiz, nộp bài, theo dõi tiến độ |
| Giáo viên | Dựng nội dung, giao–chấm bài, theo dõi lớp |
| Quản trị viên | Quản lý tài khoản/lớp/cấu hình, giám sát hệ thống |

## 6. Giải pháp & công nghệ

- **Giao diện gốc:** Figma Make (React 19 + Vite + Tailwind 4 + TypeScript). Giữ **nguyên thiết kế**, không đổi bố cục/màu/typography.
- **Bản rubric:** HTML5 + CSS thuần + JavaScript ES Modules, cấu trúc `site/pages`, `site/css`, `site/js`, `site/js/modules` đúng yêu cầu môn học.
- **Tầng dữ liệu:** Mock API trên LocalStorage (`shared/api.js`), dữ liệu mẫu `db.json`, có validation và phân quyền; hai bản React và static dùng chung hợp đồng API.
- **Không phụ thuộc mạng:** chạy được offline sau khi tải trang.

## 7. Bốn kỹ thuật truyền đạt kiến thức

1. **Trục thời gian tương tác** — lọc, tìm kiếm, mở chi tiết sự kiện.
2. **Sơ đồ nhân quả** — liên kết sự kiện, giải thích, độ mạnh, phóng to.
3. **Quiz có giải thích** — 10 câu, chấm điểm, hiện lời giải từng câu.
4. **Gallery sự kiện** — hình ảnh minh họa trong trang sự kiện.

## 8. Kế hoạch 4 mốc

| Mốc | Hạn | Đầu ra chính |
| --- | --- | --- |
| Mốc 1 | 06/12/2026 | README, đề án, phân công, danh sách màn hình, link Figma, bảng công việc, nhánh main/dev |
| Mốc 2 | 20/12/2026 | ≥70% màn hình + `style.css`/`responsive.css`, đủ trạng thái, nhánh feature + Conventional Commits, PR vào dev |
| Mốc 3 | 03/01/2027 | `main.js`, `api.js`, `modules/`, `db.json` cho mọi vai trò, trực quan hóa, mỗi thành viên có commit JS, PR/preview |
| Mốc 4 | 15/01/2027 | Video OBS `SVx-NN-ten.mp4`, báo cáo AI, merge vào main, demo công khai |

## 9. Tiêu chí đánh giá (theo đề bài)

| Hạng mục | Trọng số | Cách đáp ứng |
| --- | --- | --- |
| Nghiệp vụ | 30% | CRUD đủ thực thể, phân quyền, đủ trạng thái, validation |
| Truyền đạt kiến thức | 25% | 4 kỹ thuật trực quan hóa |
| Video OBS + làm lại | 30% | Mốc 4 (chưa thực hiện) |
| Git/board/AI | 15% | Nhánh, commit, PR, board, khai báo AI |

## 10. Rủi ro & giảm thiểu

| Rủi ro | Giảm thiểu |
| --- | --- |
| Lệch giao diện Figma | Đối chiếu từng màn hình với bản React; không đổi token màu/font |
| Dữ liệu LocalStorage không đồng bộ giữa 2 bản | Một `db.json` + mock API chung, sinh `seed.js` tự động |
| Trễ mốc 4 | Giữ khối lượng Mốc 1–3 đóng gói sớm; Mốc 4 chỉ còn video + báo cáo |
| Thành viên thiếu commit JS | Phân công module rõ ràng, mỗi người sở hữu file JS riêng |
