# Cài đặt trước khi làm bài

| Bài | Cần |
|---|---|
| Bài tập 1, 2 | Node 22 (Bài 2 chỉ cần Node để chạy công cụ tự kiểm) |
| Bài tập 3, 5 | Node 22, Git |
| Bài tập 4, 7, 8 | Node 22, Git, Antigravity (có đường dự phòng khi hết hạn mức) |
| Bài tập 6 | Node 22, Git, Python 3.10 trở lên |

## 1. Node 22 trở lên

1. Vào nodejs.org, tải bản **LTS** mới nhất (từ 22 trở lên), cài với tùy chọn mặc định.
2. Đóng hết cửa sổ terminal, mở lại, gõ `node --version`. Phải thấy số bắt đầu bằng `v22` trở lên.

## 2. Git

1. Vào git-scm.com, tải bản cho máy của bạn, cài với tùy chọn mặc định. Trên Windows bản cài kèm **Git Bash**: dùng Git Bash để gõ lệnh trong bài.
2. Mở lại terminal, gõ `git --version`.
3. Khai báo tên và email (một lần):

```
git config --global user.name "Họ và tên của bạn"
git config --global user.email "email-cua-ban@example.com"
```

## 3. Python 3.10 trở lên (chỉ Bài tập 6)

Vào python.org, tải bản 3.10 trở lên. Trên Windows nhớ chọn "Add python.exe to PATH" khi cài. Mở lại terminal, gõ `python --version`.

## 4. Antigravity (Bài tập 4, 7, 8)

Cài và đăng nhập theo hướng dẫn của giảng viên. Không chép khóa, mật khẩu, email đăng nhập vào repo hay bài nộp. Preset quyền dùng trong các bài: **Request Review** (mặc định). Chỗ đổi preset đã thấy trên IDE thật ngày 12/12/2026: Settings > General > Global Permissions > Permission preset (ba mục Request Review, Auto, Turbo). Bản bạn dùng có thể khác tên mục: không thấy thì hỏi giảng viên.

## 5. Kiểm cả máy bằng một lệnh

Mở terminal ở thư mục `session-08-homework` (thư mục chứa `check-environment.js`):

```
node check-environment.js
```

Mọi dòng phải là `Đạt`. Dòng `Chưa đạt` có gợi ý cách sửa ngay bên dưới. Dòng `Thông tin` về Python chỉ quan trọng với Bài tập 6.

## 6. Mở terminal ở đâu

- **Trong Antigravity:** menu Terminal, rồi New Terminal.
- **Git Bash (Windows):** vào thư mục cần làm trong File Explorer, bấm chuột phải vào chỗ trống, chọn "Open Git Bash here".
- **Mac / Linux:** mở Terminal rồi `cd` vào thư mục cần làm.

Lệnh trong các bài viết cho Git Bash. Ở PowerShell, lệnh `cp` vẫn chạy; lệnh `grep` thì không có.

## 7. Giải nén gói bài

Tải `homework-split-session-08.zip` về máy, bấm chuột phải, chọn Extract All (hoặc Giải nén). Không làm bài trong trình xem zip của Drive: ở đó chỉ xem được tên tệp. Nên giải nén vào đường dẫn ngắn, không dấu cách, ví dụ `D:\aidd-s08-hw`.

## 8. Thông báo thường gặp, không phải lỗi

- `warning: in the working copy of '...', LF will be replaced by CRLF`: Git trên Windows báo về xuống dòng. Bỏ qua.
- `setup-repo.js` báo "Đã có ...": repo đã dựng rồi. Muốn làm lại từ đầu thì đổi tên thư mục cũ, hoặc chạy `node starter/setup-repo.js --name todo-api-2` (Bài 3, 4, 7, 8).
