# Gói bài tập Session 08: Từ ý tưởng đến plan

**Tải zip về máy rồi giải nén.** Đọc `SETUP.md`, rồi chạy `node check-environment.js` để biết máy đã sẵn sàng chưa.

Tám bài nhỏ, mỗi bài luyện một việc. Đề đầy đủ của từng bài nằm trên LMS; thư mục của bài chỉ chứa thứ bài đó cần. Bài nào cũng làm độc lập được: thư mục bài có sẵn trạng thái xuất phát (bài cần repo thì có `setup-repo.js` dựng repo đúng trạng thái đó).

## Các bài

| Bài | Thư mục | Việc luyện | Cấp độ | Thời gian | Mức AI | Tự kiểm (đứng ở thư mục bài) |
|---|---|---|---|---|---|---|
| 1 | `ex1/` | Đọc hiện trạng `GET /tasks` và lời người yêu cầu | Dễ | 20 phút | AI-0 | `node check-sheet.js` |
| 2 | `ex2/` | Trả lời câu hỏi của agent bằng lời người yêu cầu | Dễ | 25 phút | AI-0 | `node check-log.js` |
| 3 | `ex3/` | Duyệt spec agent viết rồi commit | Trung bình | 30 phút | AI-0 (AI-2 nếu nhờ agent sửa một tin) | `node check-exercise.mjs` |
| 4 | `ex4/` | Lập plan trong hội thoại mới và duyệt plan | Trung bình | 35 phút | AI-2 một lượt, duyệt AI-0 | `node check-exercise.mjs` |
| 5 | `ex5/` | Phản biện spec và plan "sắp xếp danh sách việc" | Khá | 45 phút | AI-0 | `node check.mjs critique ai-critique/todo-sort` |
| 6 | `ex6/` | Duyệt spec và plan lệnh nhắc nộp quỹ nhóm | Khá | 40 phút | AI-0 | `python check.py` |
| 7 | `ex7/` | Vòng đầy đủ brainstorm, spec, plan cùng agent | Giỏi | 90 phút | AI-2 | `node check.mjs todo-api` |
| 8 | `ex8/` | Tự viết plan trước agent rồi so sánh hai plan | Xuất sắc (tùy chọn) | 40 phút | AI-0, AI-2 một lượt | `node check.mjs advanced todo-api` |

Nên làm theo thứ tự 1 đến 8: bài 1 và 2 tập đọc và trả lời, bài 3 và 4 tập duyệt từng tài liệu, bài 5 và 6 tập phản biện cả hai tài liệu, bài 7 gộp mọi thứ với agent thật. Bài 1, 2, 3, 5, 6 không cần agent.

## Thư mục chung

- `SETUP.md`, `check-environment.js`: cài và kiểm máy.
- Mỗi bài dùng `todo-api` (API backend app Todo của nhóm chị Linh, dự án buổi 6), trừ Bài tập 6 dùng `group-fund` (sổ quỹ nhóm).

## Công cụ tự kiểm

Công cụ chỉ kiểm điều kiểm được bằng máy (commit, hình thức tài liệu, lệnh và kết quả, nhật ký). Nó không biết spec có đúng ý chị Linh, Hà không: việc đó là của bạn khi duyệt, và giảng viên chấm thêm. Đạt hết ở công cụ chưa có nghĩa là đạt hết điểm.

## Khi hết hạn mức dùng agent

Bài 4, 7, 8 có đường dự phòng ghi trong đề (dùng plan dự phòng, hoặc viết tay spec và plan theo mẫu trong `starter/templates/`). Ghi rõ vào nhật ký là đã dùng đường dự phòng.

## Nộp bài

Mỗi bài nộp một tệp zip riêng theo đề trên LMS. Bài có repo thì nén cả thư mục ẩn `.git`. Không nén `node_modules` hay tệp chứa thông tin tài khoản.
