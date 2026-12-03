# Quy trình Git

## 1. Nhánh

| Nhánh | Vai trò | Bảo vệ |
| --- | --- | --- |
| `main` | Bản ổn định, demo nộp bài | Chỉ merge từ `dev` qua PR, cuối mốc |
| `dev` | Tích hợp mọi tính năng | Nhận PR từ `feature/*` |
| `feature/<tên>` | Một màn hình/chức năng | Tạo từ `dev`, xóa sau khi merge |

## 2. Vòng đời một tính năng

```bash
git checkout dev
git pull
git checkout -b feature/student-quiz
# ... làm việc, commit nhỏ ...
git push -u origin feature/student-quiz
# mở Pull Request -> dev, nhờ 1 thành viên khác review
# sau khi duyệt và CI xanh: squash/merge vào dev
git checkout dev && git pull
git branch -d feature/student-quiz
```

- PR phải điền [.github/pull_request_template.md](../.github/pull_request_template.md).
- Cuối mỗi mốc: PR `dev → main`, gắn tag `moc-1`, `moc-2`, `moc-3`.

## 3. Conventional Commits

Định dạng: `type(scope): mô tả ngắn ở thể mệnh lệnh`

| Type | Dùng khi |
| --- | --- |
| `feat` | Thêm tính năng/màn hình |
| `fix` | Sửa lỗi |
| `style` | CSS, định dạng (không đổi logic) |
| `docs` | Tài liệu, README |
| `test` | Kiểm thử, checklist |
| `chore` | Cấu hình, build, khởi tạo |
| `refactor` | Tái cấu trúc không đổi hành vi |

Ví dụ:
```text
feat(student): làm quiz có chấm điểm và giải thích
fix(teacher): sửa lỗi chấm bài khi điểm vượt maxScore
docs: bổ sung báo cáo Mốc 2
style(shared): căn header responsive tại 720px
```

Scope gợi ý: `visitor | student | teacher | admin | shared | core | api | docs`.

## 4. Yêu cầu commit theo mốc

- **Mốc 1:** mỗi SV ≥ 1 commit tài liệu; `main` + `dev` tồn tại.
- **Mốc 2:** nhánh `feature/*` cho từng màn hình, PR vào `dev`, commit đúng Conventional.
- **Mốc 3:** mỗi SV **bắt buộc** có commit chạm vào file JS (Mốc 3 yêu cầu "mọi thành viên commit JS").
- **Mốc 4:** merge `dev → main`, tag phát hành.

## 5. Kiểm tra trước khi commit

```bash
git status
git diff
# chỉ stage đúng file, tránh .env / node_modules / file cá nhân
git add <file> ...
git commit -m "type(scope): ..."
```

## 6. Git LFS

Repo dùng `.gitattributes` để theo dõi ảnh/video/tài liệu nhị phân bằng Git LFS. Mỗi thành viên cần cài Git LFS **một lần** trước khi clone/push:

```bash
git lfs install
git lfs pull
```

Nếu bỏ qua, các tệp `.png`/`.mp4` sẽ chỉ là con trỏ và hiển thị hỏng.

## 7. Không được làm

- Không commit thư mục `node_modules/`, `dist/`, `.env*`, tệp cá nhân vô quan.
- Không push trực tiếp lên `main` hay force-push.
- Không bỏ qua hook (`--no-verify`).
- Không commit hai file DOCX đề bài cá nhân vào repo (đặt ngoài repo hoặc trong `.gitignore`).
