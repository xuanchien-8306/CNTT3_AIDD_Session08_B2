# Tìm kiếm và lọc danh sách việc Implementation Plan

> Plan lập từ spec đã duyệt. Mỗi bước có ô đánh dấu (`- [ ]`); làm xong một task thì dừng để đọc diff, chưa sang task sau.

**Goal:** `GET /tasks` nhận thêm tham số `q`, `assignee_id`, `due_from`, `due_to` (cùng `done` đã có) để app di động tìm và lọc danh sách việc.

**Architecture:** Thêm `src/utils/text.js` (chuẩn hóa chữ để tìm) và `src/utils/task-filter.js` (đọc, kiểm tham số; lọc danh sách). `handleListTasks` trong `src/routes/tasks.js` chỉ gọi hai hàm đó, trả lỗi bằng `sendError`. Dữ liệu chỉ đọc.

**Tech Stack:** Node 22, CommonJS, `node:http`, không gói npm.

**Spec:** `docs/specs/task-search-filter.md`

## Global Constraints

- Tham số snake_case: `q`, `done`, `assignee_id`, `due_from`, `due_to`; lỗi tham số luôn là 400 `INVALID_QUERY` qua `sendError(res, status, code, message)`.
- Dùng lại `cleanTitle`, `parseId`, `parseFlag` (`src/utils/input.js`), `isValidDate` (`src/utils/date.js`); không viết hàm trùng việc.
- Tệp mới trong `src/` viết thường nối gạch ngang; `src/routes/*.js` chỉ xuất hàm `handle...` (kiểm bởi `npm run check`).
- Không sửa `data/`, `scripts/`, `tools/`, `package.json`, test có sẵn; không cài gói npm.
- Không commit: xong mỗi task thì dừng để Nam đọc diff và commit (AGENTS.md thay cho bước commit của khuôn mặc định).
- Lệnh kiểm chạy trong Git Bash, đứng ở gốc repo.

## Review Focus

- Chữ đ, Đ: bỏ dấu bằng `normalize('NFD')` không đổi đ thành d, nên "dat phong" không ra việc #4. Kiểm ở Task 1 và Task 3.
- Ô tìm chỉ có khoảng trắng (`q=   `): coi như rỗng, trả đủ danh sách. Kiểm ở Task 1 (`foldText('   ')` ra `""`).
- Việc chưa có hạn (#4) khi lọc theo hạn: bị bỏ, không làm hỏng phép so ngày. Kiểm ở Task 3.
- Tham số lặp tên lạ cùng tham số đúng (`q=x&assignee=3`): vẫn 400. Kiểm ở Task 2.

---

### Task 1: Chuẩn hóa chữ để tìm

**Files:**
- Create: `src/utils/text.js`

**Interfaces:**
- Consumes: `cleanTitle(text) -> string | null` trong `src/utils/input.js` (đang có).
- Produces: `foldText(text) -> string`: bỏ khoảng trắng thừa, chữ thường, bỏ dấu, đ thành d; rỗng, chỉ khoảng trắng hay không phải chuỗi thì `""`.

- [ ] **Step 1: Viết `foldText(text)` trong `src/utils/text.js`**

Gọi `cleanTitle` trước; bỏ dấu bằng `normalize('NFD')` rồi xóa ký tự trong khoảng `̀-ͯ`; đổi riêng `đ`, `Đ`.

- [ ] **Step 2: Kiểm bằng lệnh**

Run: `node -e "const { foldText } = require('./src/utils/text'); console.log(JSON.stringify([foldText('  ĐĂNG   Nhập '), foldText('Đặt phòng họp'), foldText('   '), foldText(undefined)]))"`
Expected: `["dang nhap","dat phong hop","",""]`

Run: `npm run check`
Expected: `Kiểm tên: 0 lỗi.`, `pass 6`, `fail 0`

- [ ] **Step 3: Dừng để Nam đọc diff** (không commit)

### Task 2: Đọc và kiểm tham số tìm, lọc

**Files:**
- Create: `src/utils/task-filter.js`

**Interfaces:**
- Consumes: `parseId`, `parseFlag` (`src/utils/input.js`), `isValidDate` (`src/utils/date.js`), đang có.
- Produces: `parseTaskFilter(query: URLSearchParams) -> { filter } | { error: string }`; `filter = { q: string, done: true | false | null, assigneeId: number | null, dueFrom: string | null, dueTo: string | null }`. `q` không có thì `""`; `error` là câu báo lỗi đi kèm mã `INVALID_QUERY`.

- [ ] **Step 1: Viết `parseTaskFilter(query)` trong `src/utils/task-filter.js`**

Thứ tự kiểm: tên tham số ngoài năm tên trên; `done` (qua `parseFlag`); `assignee_id` (qua `parseId`, rỗng là lỗi); `due_from`, `due_to` (qua `isValidDate`); `due_from` sau `due_to`. Câu lỗi: `Tham số không hỗ trợ: <tên>. Dùng q, done, assignee_id, due_from, due_to.`, `assignee_id phải là số nguyên dương.`, `<tên> phải là ngày có thật, dạng YYYY-MM-DD.`, `due_from phải trước hoặc bằng due_to.`; `done` giữ câu cũ `Tham số done chỉ nhận true hoặc false.`

- [ ] **Step 2: Kiểm bằng lệnh**

Run: `node -e "const { parseTaskFilter } = require('./src/utils/task-filter'); for (const s of ['q=&done=false', 'assignee_id=3&due_from=2026-12-10', 'assignee_id=abc', 'assignee_id=', 'due_from=2026-02-30', 'due_from=2026-12-14&due_to=2026-12-10', 'q=x&assignee=3']) { const r = parseTaskFilter(new URLSearchParams(s)); console.log(s, '->', r.error ? 'lỗi: ' + r.error : JSON.stringify(r.filter)); }"`
Expected:
```
q=&done=false -> {"q":"","done":false,"assigneeId":null,"dueFrom":null,"dueTo":null}
assignee_id=3&due_from=2026-12-10 -> {"q":"","done":null,"assigneeId":3,"dueFrom":"2026-12-10","dueTo":null}
assignee_id=abc -> lỗi: assignee_id phải là số nguyên dương.
assignee_id= -> lỗi: assignee_id phải là số nguyên dương.
due_from=2026-02-30 -> lỗi: due_from phải là ngày có thật, dạng YYYY-MM-DD.
due_from=2026-12-14&due_to=2026-12-10 -> lỗi: due_from phải trước hoặc bằng due_to.
q=x&assignee=3 -> lỗi: Tham số không hỗ trợ: assignee. Dùng q, done, assignee_id, due_from, due_to.
```

Run: `npm run check`
Expected: `Kiểm tên: 0 lỗi.`, `pass 6`, `fail 0`

- [ ] **Step 3: Dừng để Nam đọc diff** (không commit)

### Task 3: Lọc danh sách việc

**Files:**
- Modify: `src/utils/task-filter.js` (thêm hàm, thêm vào `module.exports`)

**Interfaces:**
- Consumes: `foldText` (Task 1); dạng `filter` của `parseTaskFilter` (Task 2).
- Produces: `filterTasks(tasks: Task[], filter) -> Task[]`: giữ việc thỏa mọi điều kiện đang bật, đúng thứ tự gốc; ô tìm so `foldText(t.title).includes(foldText(filter.q))`; lọc theo hạn thì bỏ việc có `due_date` là `null`, tính cả hai đầu.

- [ ] **Step 1: Viết `filterTasks(tasks, filter)` trong `src/utils/task-filter.js`**

- [ ] **Step 2: Kiểm bằng lệnh trên dữ liệu thật** (chỉ đọc `data/tasks.json`)

Run: `node -e "const tasks = require('./data/tasks.json'); const { parseTaskFilter, filterTasks } = require('./src/utils/task-filter'); for (const s of ['q=dang nhap', 'q=dat phong', 'q=', 'q=thanh toán', 'assignee_id=3&done=false', 'due_from=2026-12-10&due_to=2026-12-14', 'due_to=2026-12-31']) console.log(s, '->', JSON.stringify(filterTasks(tasks, parseTaskFilter(new URLSearchParams(s)).filter).map(t => t.id)))"`
Expected:
```
q=dang nhap -> [1,5]
q=dat phong -> [4]
q= -> [1,2,3,4,5,6]
q=thanh toán -> []
assignee_id=3&done=false -> [5]
due_from=2026-12-10&due_to=2026-12-14 -> [2,3,5]
due_to=2026-12-31 -> [1,2,3,5,6]
```

Run: `git status --short data/`
Expected: không in gì

- [ ] **Step 3: Dừng để Nam đọc diff** (không commit)

### Task 4: Nối vào GET /tasks và cập nhật docs/api.md

**Files:**
- Modify: `src/routes/tasks.js` (`handleListTasks`; bỏ `parseFlag` khỏi dòng nạp nếu không còn dùng)
- Modify: `docs/api.md` (dòng `GET /tasks`)

**Interfaces:**
- Consumes: `parseTaskFilter` (Task 2), `filterTasks` (Task 3).
- Produces: `GET /tasks` nhận `q`, `done`, `assignee_id`, `due_from`, `due_to` như spec.

- [ ] **Step 1: Sửa `handleListTasks`**

Gọi `parseTaskFilter(query)`; có `error` thì `sendError(res, 400, 'INVALID_QUERY', error)`; không thì `sendJson(res, 200, filterTasks(readTasks(), filter))`.

- [ ] **Step 2: Sửa dòng `GET /tasks` trong `docs/api.md`**: ghi năm tham số, quy tắc tìm (không phân biệt hoa thường, dấu, khoảng trắng thừa; rỗng là không tìm), lọc theo hạn bỏ việc chưa có hạn, các trường hợp trả 400 `INVALID_QUERY`.

- [ ] **Step 3: Kiểm các tiêu chí của spec bằng lệnh**

Run: `node scripts/try-request.js GET "/tasks?q=  ĐĂNG   nhap " | grep -E '^HTTP|"id"'`
Expected: `HTTP 200`, `"id": 1,`, `"id": 5,`

Run: `node scripts/try-request.js GET "/tasks?q=bao cao&assignee_id=2&done=false" | grep -E '^HTTP|"id"'`
Expected: `HTTP 200`, `"id": 3,`

Run: `node scripts/try-request.js GET "/tasks?q=thanh toán"`
Expected: `HTTP 200`, `[]`

Run: `node scripts/try-request.js GET "/tasks?due_from=2026-12-10&due_to=2026-12-14" | grep -E '^HTTP|"id"'`
Expected: `HTTP 200`, `"id": 2,`, `"id": 3,`, `"id": 5,`

Run: `node scripts/try-request.js GET "/tasks?assignee=3" | grep -E '^HTTP|"code"'`
Expected: `HTTP 400`, `"code": "INVALID_QUERY",`

Run: `node scripts/try-request.js GET "/tasks?done=maybe" | grep -E '^HTTP|"code"'`
Expected: `HTTP 400`, `"code": "INVALID_QUERY",`

- [ ] **Step 4: Kiểm đủ và xem dữ liệu**

Run: `npm run check`
Expected: `Kiểm tên: 0 lỗi.`, `pass 6`, `fail 0`

Run: `git status --short data/ test/`
Expected: không in gì

- [ ] **Step 5: Dừng để Nam đọc diff** (không commit)
