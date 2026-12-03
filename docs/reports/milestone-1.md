# Báo cáo Mốc 1 — Khởi tạo dự án

- **Hạn:** 06/12/2026
- **Trạng thái:** ✅ Hoàn thành
- **Người tổng hợp:** SV3

## 1. Mục tiêu Mốc 1

Chuẩn bị khung hồ sơ và kho mã cho toàn dự án: đề tài, phân công, danh sách màn hình, link thiết kế, bảng công việc, kho Git với nhánh `main` + `dev`.

## 2. Đầu ra & vị trí

| # | Yêu cầu | Tệp | Trạng thái |
| --- | --- | --- | --- |
| 1 | README dự án | [README.md](../../README.md) | ✅ |
| 2 | Đề án dự án | [docs/project-proposal.md](../project-proposal.md) | ✅ |
| 3 | Phân công nhóm | [docs/team-assignment.md](../team-assignment.md) | ✅ |
| 4 | Danh sách màn hình | [docs/screen-list.md](../screen-list.md) | ✅ |
| 5 | Link thiết kế | [design/figma-link.txt](../../design/figma-link.txt) | ✅ (chờ dán link thật) |
| 6 | Bảng công việc (thay LMS board) | [docs/task-board.md](../task-board.md) | ✅ |
| 7 | Kho Git + nhánh main/dev | repo local | ✅ |

## 3. Tóm tắt nội dung đã hoàn thành

- Xác định đề tài **Sử Việt — TimeLine học Lịch sử THPT**, 4 vai trò, 16 màn hình nghiệp vụ + 8 màn hình dùng chung.
- Kiểm kê đầy đủ 16 màn hình kèm người phụ trách, chia theo Khách/Học sinh/Giáo viên/Quản trị.
- Lập ma trận **9 trạng thái bắt buộc** cho từng màn hình (xem `screen-list.md` mục 3).
- Mô tả kiến trúc hai bản (React Figma + HTML/CSS/JS thuần) và lý do tồn tại song song.
- Khởi tạo kho Git local với nhánh `main`, `dev`; quy ước Conventional Commits.
- Ghi rõ phạm vi: Mốc 1–3 hoàn thiện, Mốc 4 (video OBS, AI report, demo) sẽ bổ sung.

## 4. Phân công Mốc 1

| Thành viên | Đầu ra | Commit |
| --- | --- | --- |
| SV1 | project-proposal, team-assignment, screen-list | `docs: ...` |
| SV2 | (chuẩn bị hợp đồng API cho Mốc 3) | `docs: ...` |
| SV3 | README, figma-link, task-board, khởi tạo Git | `docs: ...`, `chore: init repo` |

## 5. Minh chứng

- Danh sách tệp ở mục 2 (mở trực tiếp trong repo).
- Lịch sử commit: `git log --oneline --graph --all` (xem `docs/reports/milestone-1.md` mục 4 sau khi commit).
- Nhánh: `git branch -a` hiển thị `main`, `dev`.

## 6. Còn lại / lưu ý

- Cần dán **link Figma/Canva thật** vào `design/figma-link.txt` trước khi nộp.
- Điền **họ tên + MSSV** thật vào `docs/team-assignment.md`.
- Đổi `<GitHub-username>` và `teamXX` trong README khi tạo repo remote.
- Không push lên GitHub từ môi trường này — nhóm tự push.

## 7. Kết luận

Mốc 1 đạt đủ 7 đầu ra theo yêu cầu, tạo nền tảng hồ sơ và kho mã cho Mốc 2–3.
