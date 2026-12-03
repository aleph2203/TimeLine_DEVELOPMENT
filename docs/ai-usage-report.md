# Báo cáo sử dụng AI

> Cập nhật: 03/12/2026. Bản nháp — sẽ hoàn thiện cho Mốc 4.

## 1. Tóm tắt

- **Trong sản phẩm:** KHÔNG có tính năng gọi LLM/API AI nào. Toàn bộ logic chạy cục bộ bằng JavaScript, dữ liệu LocalStorage. Không gửi dữ liệu người dùng ra ngoài.
- **Trong quá trình phát triển:** nhóm dùng **công cụ hỗ trợ lập trình AI (Qoder)** để scaffolding, viết mã mẫu, rà soát lỗi và soạn tài liệu. Mọi đoạn mã đều được nhóm đọc lại, chạy thử và chịu trách nhiệm.

## 2. Phân loại mức độ AI

| Hạng mục | Có dùng AI? | Ghi chú |
| --- | --- | --- |
| Giao diện React (Figma Make) | Một phần (công cụ thiết kế AI) | Bản gốc do Figma Make sinh, nhóm chỉnh tay |
| Bản HTML/CSS/JS thuần | Có (AI viết khung, nhóm chỉnh) | Đối chiếu Figma, kiểm thử thủ công |
| Mock API + db.json | Có (AI hỗ trợ cấu trúc) | Nhóm định nghĩa thực thể và validation |
| Tài liệu (docs/, README) | Có (AI soạn nháp) | Nhóm biên tập lại, điền thông tin thật |
| Trực quan hóa (timeline, nhân quả, quiz) | Có (AI hỗ trợ logic) | Nhóm kiểm thử bằng trình duyệt |
| Tính năng AI trong sản phẩm | **Không** | Không có endpoint AI, không khóa API |

## 3. Ý tưởng AI mở rộng (chưa triển khai)

Đề bài gợi ý 3 ý tưởng AI (AI-1/2/3). Nhóm **chưa triển khai** để đảm bảo sản phẩm chạy offline và không phụ thuộc dịch vụ trả phí. Dưới đây là thiết kế đề xuất nếu mở rộng, theo pipeline trải nghiệm bắt buộc:

```text
Input → Validation → Processing → Result → Explanation → Accept/Edit/Reject → Save
```

| Mã | Ý tưởng | Input | Result | Lưu sau khi duyệt |
| --- | --- | --- | --- | --- |
| AI-1 | Gợi ý liên kết nhân quả giữa 2 sự kiện | 2 sự kiện chọn | quan hệ + giải thích + độ tin cậy | `causalityLinks` |
| AI-2 | Sinh câu hỏi quiz từ nội dung sự kiện | 1 sự kiện | câu hỏi + 4 đáp án + lời giải | `quizQuestions` |
| AI-3 | Tóm tắt sự kiện/chuỗi sự kiện | chuỗi sự kiện | đoạn tóm tắt + nguồn tham chiếu | ghi chú timeline |

Mọi kết quả AI (nếu triển khai) **bắt buộc** đi qua bước Accept/Edit/Reject trước khi ghi dữ liệu; hiển thị rõ "do AI đề xuất".

## 4. Khai báo minh bạch

- Mã nguồn do AI hỗ trợ nhưng **không chứa khóa API, không gọi mạng**.
- Nhóm **không dùng AI để tạo dữ liệu lịch sử** — nội dung sự kiện lấy từ chương trình SGK, nhóm tự biên soạn.
- Không dùng AI để giả lập minh chứng (commit, video); các commit và video phản ánh thao tác thật của thành viên.

## 5. Cam kết

- Mỗi thành viên hiểu và giải thích được phần mã mình phụ trách.
- Nếu bổ sung tính năng AI thật ở Mốc 4, cập nhật lại báo cáo này kèm: nhà cung cấp, mô hình, chi phí, chính sách dữ liệu và ảnh chụp pipeline Input→Save.

## 6. Nhật ký sử dụng (mẫu điền tiếp)

| Ngày | Thành viên | Công cụ | Mục đích | Kết quả |
| --- | --- | --- | --- | --- |
| 01/12/2026 | SV1 | Qoder | Khung giao diện HS | Đã chỉnh & kiểm thử |
| 02/12/2026 | SV2 | Qoder | Mock API + db.json | Đã chỉnh & kiểm thử |
| 03/12/2026 | SV3 | Qoder | Runtime + tài liệu | Đã chỉnh & kiểm thử |
