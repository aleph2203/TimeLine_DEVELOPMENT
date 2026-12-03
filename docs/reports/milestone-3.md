# Báo cáo Mốc 3 — Chức năng, dữ liệu & trực quan hóa

- **Hạn:** 03/01/2027
- **Trạng thái:** ✅ Hoàn thành
- **Người tổng hợp:** SV3

## 1. Mục tiêu Mốc 3

Hoàn thiện JavaScript cho mọi vai trò: `js/main.js`, `js/api.js`, `js/modules/*`, dữ liệu `db.json`; có trực quan hóa (trục thời gian, sơ đồ nhân quả, quiz, gallery); mỗi thành viên có commit JS; có PR `dev`/preview.

## 2. Kiến trúc tầng chạy

| Tệp | Vai trò | Sở hữu |
| --- | --- | --- |
| `shared/api.js` | Mock API nguồn (LocalStorage) | SV2 |
| `site/js/seed.js` | Dữ liệu mẫu nhúng (`window.SU_VIET_SEED`) | SV2 (sinh tự động) |
| `site/js/api.js` | Bản API sinh cho static site | SV2 (sinh tự động) |
| `site/js/main.js` | Runtime dùng chung (DOM, format, guard, modal, toast, header/footer) | SV3 |
| `site/js/modules/visitor.js` | Khách: trang chủ, xem thử, đăng ký | SV1 |
| `site/js/modules/student.js` | Học sinh: dashboard, timeline, nhân quả, quiz, nộp bài | SV1 |
| `site/js/modules/account.js` | Hồ sơ, cài đặt, thông báo, đăng nhập, quên mật khẩu | SV1 |
| `site/js/modules/teacher.js` | Giáo viên: dashboard, sự kiện, timeline, nhân quả, giao–chấm | SV2 |
| `site/js/modules/admin.js` | Quản trị: dashboard, người dùng, cấu hình | SV3 |
| `site/js/modules/event.js` | Trang chi tiết sự kiện (gallery) | SV1 |
| `site/js/modules/system.js` | 403 / 404 | SV3 |

Hợp đồng API đầy đủ: [docs/api.md](../api.md).

## 3. CRUD theo thực thể (đủ 10 nhóm)

users · classes · periods · events · timelines · causality · quizQuestions/quizResults · assignments · submissions · settings — tất cả có create/read/update/delete hoặc tương đương, phân quyền theo vai trò.

## 4. Bốn kỹ thuật truyền đạt kiến thức

| Kỹ thuật | Trang | Điểm nhấn |
| --- | --- | --- |
| Trục thời gian tương tác | `visitor-preview`, `student-timeline`, `teacher-timeline-build` | Lọc giai đoạn/mạch, tìm kiếm, mở chi tiết, chọn sự kiện dựng timeline |
| Sơ đồ nhân quả | `student-causality`, `teacher-causality-build` | Quan hệ + độ mạnh (1–5) + giải thích, phóng to 80/100/120%, truy vết |
| Quiz có giải thích | `student-quiz` | 10 câu, chấm điểm, hiện lời giải, giới hạn số lượt (settings) |
| Gallery sự kiện | `event` | Hình ảnh minh họa + mô tả, gắn sự kiện liên quan |

## 5. Dữ liệu mẫu (`db.json`)

- ~5–8 bản ghi mỗi thực thể chính.
- 3 lớp có dữ liệu đầy đủ: 12A1, 11B2 (GV Hương), 10A3, 12A2 (GV Tùng), 11B1 (chưa có GV).
- 4 tài khoản demo: `minhanh@suviet.edu.vn` (HS 12A1), `huong.nguyen@suviet.edu.vn` + `tung.le@suviet.edu.vn` (GV), `admin@suviet.edu.vn` — mật khẩu `123456`.
- Sinh lại `seed.js`/`api.js` bằng `scripts/build-site.mjs`.

## 6. Mỗi thành viên có commit JS

| Thành viên | Tệp JS sở hữu | Commit |
| --- | --- | --- |
| SV1 | `modules/visitor.js`, `modules/student.js`, `modules/account.js`, `modules/event.js` | `feat(student): ...` |
| SV2 | `shared/api.js`, `modules/teacher.js` | `feat(api): ...`, `feat(teacher): ...` |
| SV3 | `modules/admin.js`, `main.js` | `feat(admin): ...`, `feat(core): ...` |

## 7. Preview & PR

- Preview local: `node scripts/serve-site.mjs 8450` → `http://127.0.0.1:8450/pages/index.html`.
- PR `dev → main` cuối mốc; link PR điền sau khi push:
  `https://github.com/<user>/<repo>/pull/<id>`.
- (Tùy chọn) preview công khai bằng Netlify/Vercel dùng publish dir `site/`.

## 8. Minh chứng kiểm thử

Xem [docs/test-checklist.md](../test-checklist.md) — đã chạy thử trong trình duyệt cho các luồng chính: đăng nhập/đăng ký, dựng timeline & công bố, tạo liên kết nhân quả, làm quiz, nộp bài, giao–chấm bài, CRUD tài khoản/lớp, đổi cấu hình, đặt lại dữ liệu.

## 9. Kết luận

Mốc 3 hoàn tất: đủ runtime, API, module theo vai trò, dữ liệu mẫu, 4 kỹ thuật trực quan hóa và commit JS của cả 3 thành viên. Sẵn sàng bước sang Mốc 4 (video OBS + demo).
