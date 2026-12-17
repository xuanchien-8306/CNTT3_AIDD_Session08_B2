// Tự kiểm phiếu Bài tập 1. Đứng ở thư mục bài (nơi có reading-sheet.md và thư mục todo-api) rồi gõ:
//
//   node check-sheet.js                  kiểm reading-sheet.md
//   node check-sheet.js <tệp phiếu>      kiểm tệp khác
//
// Phần A: công cụ tự chạy lại năm lệnh trong todo-api rồi so với điều bạn ghi.
// Phần B: so với data/tasks.json. Phần C, D: chỉ kiểm hình thức (giảng viên chấm nội dung). Không sửa tệp này.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const HERE = __dirname;
const REPO = path.join(HERE, 'todo-api');
const SHEET = path.resolve(process.argv[2] || path.join(HERE, 'reading-sheet.md'));
const PARTS = ['Ô tìm', 'Bộ lọc', 'Lỗi', 'Dạng phản hồi', 'Ngoài phạm vi', 'Cách làm', 'Không liên quan'];

let failed = 0;
let total = 0;
function check(passed, name, hint) {
  total += 1;
  console.log(`  ${passed ? 'Đạt     ' : 'Chưa đạt'}  ${name}`);
  if (!passed) {
    failed += 1;
    if (hint) console.log(`            ${hint}`);
  }
}

const filled = s => s !== undefined && s.replace(/\.\.\./g, '').replace(/[\s|`-]/g, '') !== '';
const ids = s => [...(s || '').matchAll(/#(\d+)/g)].map(m => Number(m[1]));
const sameList = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
function cells(line) {
  const out = [];
  let cur = '';
  let code = false;
  for (const c of line.trim().replace(/^\|/, '').replace(/\|$/, '')) {
    if (c === '`') code = !code;
    if (c === '|' && !code) { out.push(cur.trim()); cur = ''; } else cur += c;
  }
  out.push(cur.trim());
  return out;
}
function tableRows(lines, firstHeader) {
  const i = lines.findIndex(l => l.trim().startsWith('|') && cells(l)[0] === firstHeader);
  if (i === -1) return [];
  const rows = [];
  for (let j = i + 2; j < lines.length && lines[j].trim().startsWith('|'); j++) rows.push(cells(lines[j]));
  return rows;
}
const dash = (lines, label) => {
  const l = lines.find(x => x.startsWith(`- ${label}`));
  return l ? l.slice(l.indexOf(':', label.length + 2) + 1).trim() : undefined;
};

function runRequest(command) {
  const m = /GET\s+(?:"([^"]+)"|([^\s`]+))/.exec(command);
  if (!m) return null;
  const r = spawnSync(process.execPath, ['scripts/try-request.js', 'GET', m[1] || m[2]], { cwd: REPO, encoding: 'utf8' });
  const out = r.stdout || '';
  const http = Number((/^HTTP (\d{3})$/m.exec(out) || [])[1]);
  let body = null;
  try { body = JSON.parse(out.slice(out.search(/^[[{]/m))); } catch { body = null; }
  return { http, ids: Array.isArray(body) ? body.map(t => t.id) : null, code: body && body.error ? body.error.code : null };
}

if (!fs.existsSync(SHEET)) { console.log(`Không thấy ${SHEET}.`); process.exit(2); }
if (!fs.existsSync(path.join(REPO, 'scripts', 'try-request.js'))) { console.log(`Không thấy ${REPO}. Đứng ở thư mục bài rồi chạy lại.`); process.exit(2); }
const text = fs.readFileSync(SHEET, 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n').normalize('NFC');
const lines = text.split('\n');
console.log(`Kiểm phiếu Bài tập 1: ${SHEET}`);

const name = (lines.find(l => l.startsWith('Họ tên:')) || '').slice(7);
const klass = (lines.find(l => l.startsWith('Lớp:')) || '').slice(4);
check(filled(name) && filled(klass), 'Đã ghi họ tên và lớp');

// Phần A
const rowsA = tableRows(lines, 'Lệnh');
check(rowsA.length === 5, `Phần A: bảng còn đủ 5 lệnh (đang có ${rowsA.length})`, 'Không xóa hay thêm dòng trong bảng Phần A.');
rowsA.forEach((row, i) => {
  const [command, http, result] = row;
  const actual = runRequest(command || '');
  if (!actual) { check(false, `Phần A dòng ${i + 1}: đọc được lệnh`, 'Không sửa cột Lệnh.'); return; }
  const wrote = { http: Number((/\d{3}/.exec(http || '') || [])[0]), ids: ids(result), code: (/[A-Z][A-Z_]{3,}/.exec(result || '') || [])[0] };
  const range = /#(\d+)\s*đến\s*#(\d+)/.exec(result || '');
  if (range) wrote.ids = Array.from({ length: Number(range[2]) - Number(range[1]) + 1 }, (_, k) => Number(range[1]) + k);
  const ok = filled(http) && filled(result) && wrote.http === actual.http
    && (actual.ids ? sameList(wrote.ids, actual.ids) : wrote.code === actual.code);
  check(ok, `Phần A dòng ${i + 1}: mã HTTP và kết quả khớp lần chạy thật của ${command}`,
    filled(http) && filled(result) ? 'Chạy lại lệnh, đếm từng "id" in ra (hoặc đọc "code" của lỗi), ghi đủ và đúng thứ tự.' : 'Còn ô trống.');
});
check(filled(dash(lines, 'A6.')), 'Phần A: câu A6 đã viết');

// Phần B: so với dữ liệu thật
let tasks = [];
try { tasks = JSON.parse(fs.readFileSync(path.join(REPO, 'data', 'tasks.json'), 'utf8')); } catch { /* để trống */ }
const expectB = {
  'B1.': tasks.filter(t => t.title.normalize('NFC').toLowerCase().includes('đăng nhập')).map(t => t.id),
  'B2.': tasks.filter(t => t.due_date === null).map(t => t.id),
  'B3.': tasks.filter(t => t.assignee_id === 3).map(t => t.id),
};
for (const [label, want] of Object.entries(expectB)) {
  const v = dash(lines, label);
  check(filled(v) && sameList(ids(v), want), `Phần B: ${label} đúng với data/tasks.json`, filled(v) ? 'Đọc lại data/tasks.json, ghi đủ các số việc theo dạng #1, #2.' : 'Còn trống.');
}

// Phần C: hình thức
const rowsC = tableRows(lines, 'Số');
const badPart = rowsC.filter(r => !PARTS.includes((r[3] || '').replace(/\*/g, '').trim()));
const noReason = rowsC.filter(r => !filled(r[4]));
check(rowsC.length === 11 && badPart.length === 0, 'Phần C: đủ 11 dòng, cột "Thuộc phần" là một trong bảy chữ đã cho',
  `Dòng chưa đúng: ${badPart.map(r => r[0]).join(', ') || '(bảng thiếu dòng)'}. Chỉ ghi: ${PARTS.join(', ')}.`);
check(rowsC.length === 11 && noReason.length === 0, 'Phần C: cột "Thành gì trong spec" đã viết cho mọi dòng', `Dòng còn trống: ${noReason.map(r => r[0]).join(', ')}`);

// Phần D: hình thức
const start = lines.findIndex(l => l.startsWith('## Phần D'));
const end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
const items = lines.slice(start, end === -1 ? undefined : end).filter(l => /^- /.test(l) && filled(l.slice(2)));
const questions = items.filter(l => l.includes('?'));
check(start !== -1 && questions.length >= 3, `Phần D: ít nhất 3 điều chưa ai nói, viết thành câu hỏi (đang có ${questions.length})`);

console.log(`Kết quả: ${total - failed}/${total} mục đạt.`);
if (!failed) console.log('Công cụ chỉ kiểm Phần A, B và hình thức Phần C, D; giảng viên đọc nội dung Phần C, D.');
process.exit(failed ? 1 : 0);
