# Hợp đồng Mock API

Tầng dữ liệu nằm ở `shared/api.js`, được nạp vào trình duyệt dưới tên `window.SuViet`:

```js
window.SuViet = { api, ApiError, DB_KEY, SESSION_KEY, configureApi, resetDatabase, hashForDemo, getSession }
```

- `api` — đối tượng chứa toàn bộ nhóm hàm bên dưới.
- `DB_KEY = 'su-viet-db-v1'`, `SESSION_KEY = 'su-viet-session-v1'`.
- Mọi hàm `async`, tự mô phỏng độ trễ 120–320 ms (`configureApi({ latencyMin, latencyMax, failureRate })`).
- Lỗi ném ra `ApiError` với `code` ∈ `VALIDATION | UNAUTHORIZED | FORBIDDEN | NOT_FOUND | CONFLICT`.
- Mật khẩu demo: `123456` (băm bằng `hashForDemo`).

> `site/js/api.js` là bản sinh tự động; `site/pages/*` nạp `../js/api.js` rồi `../js/main.js` lấy `api` từ đó.

## 1. Thực thể & khóa

| Thực thể | Trường chính |
| --- | --- |
| `users` | `id, fullName, email, role(student/teacher/admin), classId, status(active/locked), passwordHash, createdAt` |
| `classes` | `id, name, schoolYear, teacherId, createdAt` |
| `periods` | `id, name, startYear, endYear, theme, description, order` |
| `events` | `id, title, year, periodId, summary, content, image, tags[]` |
| `timelines` | `id, title, description, eventIds[], status(draft/published/archived), isPublic, ownerId` |
| `causalityLinks` | `id, fromEventId, toEventId, relation, explanation, strength(1–5)` |
| `quizQuestions` | `id, question, options[], answer, explanation` |
| `quizResults` | `id, studentId, score, total, answers[], durationSec, createdAt` |
| `assignments` | `id, classId, title, description, dueAt, maxScore, status(open/closed), teacherId` |
| `submissions` | `id, assignmentId, studentId, content, fileName, status(pending/graded/returned), score, feedback, submittedAt, gradedAt, late` |
| `notifications` | `id, userId, title, body, read, createdAt` |
| `activity` | `id, actorId, action, entity, entityId, message, createdAt` |
| `settings` | `{ siteName, schoolYear, quizPassScore, quizMaxAttempts, defaultTheme, maintenanceMode }` |

## 2. Nhóm `auth`

| Hàm | Tham số | Mô tả |
| --- | --- | --- |
| `login(email, password)` | | Đăng nhập, lưu session, ghi activity |
| `current()` | | Trả user hiện tại hoặc `null` |
| `logout()` | | Xóa session |
| `register({ fullName, email, password, classId })` | | Đăng ký HS (mk ≥ 6), tự đăng nhập |
| `updateProfile(patch)` | `{ fullName?, email? }` | Cập nhật hồ sơ |
| `changePassword(oldPassword, newPassword)` | | Đổi mật khẩu (mk ≥ 6) |

## 3. Nhóm `users` (admin)

`list({ role?, status?, classId?, q? })`, `get(id)`, `create({ fullName, email, role, classId, status, password })`, `update(id, patch)`, `setStatus(id, status)`, `resetPassword(id) → { email, password }`, `remove(id)` (không xóa chính mình).

## 4. Nhóm `classes`

`list()` (kèm `teacherName`, `studentCount`), `create({ name, schoolYear, teacherId })`, `update(id, patch)`, `remove(id)` (chặn nếu còn học sinh).

## 5. Nhóm `periods`

`list()`, `create({ name, startYear, endYear, theme, description })`, `update(id, patch)`, `remove(id)`.

## 6. Nhóm `events`

`list({ periodId?, q? })`, `get(id)`, `create(payload)`, `update(id, patch)`, `remove(id)` (chỉ admin).

## 7. Nhóm `timelines`

`list({ mine?, ownerId? })` (kèm `events[]`), `get(id)` (kèm `events[]`), `save({ id?, title, description, eventIds, status, isPublic })` (cần ≥ 1 sự kiện), `setStatus(id, status)`, `remove(id)`.

## 8. Nhóm `causality`

`list({ fromEventId?, toEventId? })`, `create({ fromEventId, toEventId, relation, explanation, strength })`, `remove(id)`.

## 9. Nhóm `quiz`

`getQuestions()` (10 câu), `submit({ answers, durationSec }) → { score, total, results[] }` (chấm + giải thích), `results({ studentId? })`, `createQuestion(payload)`, `removeQuestion(id)`.

## 10. Nhóm `assignments`

`list({ className?, isPastDue?, submissionCount?, gradedCount?, mySubmission?, status? })`, `get(id)`, `create({ classId, title, description, dueAt, maxScore })`, `update(id, patch)` (dùng để mở/đóng), `remove(id)`.

## 11. Nhóm `submissions`

| Hàm | Tham số | Mô tả |
| --- | --- | --- |
| `list(filters)` | `{ assignmentId?, studentId?, status? }` | Kèm `assignmentTitle, maxScore, className, studentName, late` |
| `create({ assignmentId, content, fileName })` | content ≥ 20 ký tự | Nộp bài (status `pending`) |
| `grade(id, { score, feedback, status })` | status `graded`/`returned` | Chấm/trả bài |
| `remove(id)` | | Xóa bài nộp |

## 12. Nhóm `notifications`

`list()`, `unreadCount()`, `markRead(id)`, `markAllRead()`.

## 13. Nhóm `activity`

`list({ limit? })` — nhật ký hoạt động hệ thống.

## 14. Nhóm `settings` (admin)

`get()`, `update(key, value)` — số giữ kiểu số, boolean giữ kiểu boolean.

## 15. Nhóm `stats` & `public`

- `stats.overview()` → `{ users, students, teachers, activeStudents, classes, events, timelines, assignments, openAssignments, pendingSubmissions, avgQuiz, quizAttempts }`.
- `api.public.overview()` → `{ events, periods, classes, stats }` cho khách (không cần đăng nhập).
- `api.reset()` — đặt lại dữ liệu mẫu từ `seed.js` và xóa session.

## 16. Ví dụ gọi

```js
const api = window.SuViet.api
await api.auth.login('huong.nguyen@suviet.edu.vn', '123456')
const assignments = await api.assignments.list({ className: '12A1' })
await api.submissions.grade(subId, { score: 8.5, feedback: 'Tốt', status: 'graded' })
```
