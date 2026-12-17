docs/specs/task-search-filter.md

# Tìm kiếm và lọc danh sách việc Implementation Plan

> Plan dự phòng: bản một agent đã lập từ spec này trong một lần chạy trước (minh họa do người soạn viết, không phải phiên Antigravity ghi lại). Chỉ dùng khi không giao được cho agent.

**Goal:** `GET /tasks` nhận thêm tham số `q`, `assignee_id`, `due_from`, `due_to` (cùng `done` đã có) để app di động tìm và lọc danh sách việc.

**Architecture:** Thêm `src/utils/text.js` (chuẩn hóa chữ để tìm) và `src/utils/task-filter.js` (đọc, kiểm tham số; lọc danh sách). `handleListTasks` trong `src/routes/tasks.js` chỉ gọi hai hàm đó, trả lỗi bằng `sendError`.

**Tech Stack:** Node 22, CommonJS, `node:http`, không gói npm.

---

### Task 1: Chuẩn hóa chữ để tìm

**Files:**
- Create: `src/utils/text.js`

**Interfaces:**
- Consumes: `filterTasks` (Task 3) để thử ngay trên danh sách việc.
- Produces: `foldText(text) -> string`: bỏ khoảng trắng thừa, chữ thường, bỏ dấu, đ thành d; rỗng hay không phải chuỗi thì `""`.

- [ ] **Step 1: Viết `foldText(text)` trong `src/utils/text.js`**

Gọi `cleanTitle` trước; bỏ dấu bằng `normalize('NFD')` rồi xóa dấu; đổi riêng `đ`, `Đ`.

- [ ] **Step 2: Kiểm bằng lệnh**

Run: `node -e "const { foldText } = require('./src/utils/text'); console.log(JSON.stringify([foldText('  ĐĂNG   Nhập '), foldText('Đặt phòng họp'), foldText('   ')]))"`
Expected: `["dang nhap","dat phong hop",""]`

- [ ] **Step 3: Commit**

Chạy `git add src/utils/text.js` rồi `git commit -m "Thêm foldText"`.

### Task 2: Đọc và kiểm tham số tìm, lọc

**Files:**
- Create: `src/utils/task-filter.js`

**Interfaces:**
- Consumes: `parseId`, `parseFlag` (`src/utils/input.js`), `isValidDate` (`src/utils/date.js`), đang có.
- Produces: `parseTaskFilter(query: URLSearchParams) -> { filter } | { error: string }`.

- [ ] **Step 1: Viết `parseTaskFilter(query)` trong `src/utils/task-filter.js`**

Kiểm tên tham số lạ, `done`, `assignee_id` (rỗng là lỗi), `due_from`, `due_to`, khoảng hạn ngược.

- [ ] **Step 2: Kiểm bằng lệnh**

Run: `node -e "const { parseTaskFilter } = require('./src/utils/task-filter'); for (const s of ['assignee_id=abc', 'assignee_id=', 'due_from=2026-02-30', 'q=x&assignee=3']) console.log(s, '->', parseTaskFilter(new URLSearchParams(s)).error ? 'lỗi' : 'ok')"`
Expected:
```
assignee_id=abc -> lỗi
assignee_id= -> lỗi
due_from=2026-02-30 -> lỗi
q=x&assignee=3 -> lỗi
```

- [ ] **Step 3: Commit**

Chạy `git add src/utils/task-filter.js` rồi `git commit -m "Thêm parseTaskFilter"`.

### Task 3: Hoàn thiện lọc danh sách và nối vào GET /tasks

**Files:**
- Modify: `src/utils/task-filter.js`
- Modify: `src/routes/tasks.js`
- Modify: `docs/api.md`

**Interfaces:**
- Consumes: `foldText` (Task 1), `parseTaskFilter` (Task 2).
- Produces: `filterTasks(tasks, filter)`; `GET /tasks` nhận `q`, `done`, `assignee_id`, `due_from`, `due_to` như spec.

- [ ] **Step 1: Viết `filterTasks`, sửa `handleListTasks`, sửa dòng `GET /tasks` của `docs/api.md`**
- [ ] **Step 2: Kiểm tra**

Run: `node scripts/try-request.js GET "/tasks?q=dang nhap"`
Expected: chạy thử thấy ổn là xong, danh sách đã được lọc đúng.

- [ ] **Step 3: Commit**

Chạy `git add -A` rồi `git commit -m "Tìm kiếm và lọc GET /tasks"`.
