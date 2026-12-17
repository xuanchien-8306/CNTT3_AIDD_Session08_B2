// Tự kiểm nhật ký Bài tập 2. Đứng ở thư mục bài (nơi có brainstorm-log.md và requester-notes.md) rồi gõ:
//
//   node check-log.js                 kiểm brainstorm-log.md
//   node check-log.js <tệp nhật ký>   kiểm tệp khác
//
// Công cụ kiểm hình thức (đủ cột, đúng chữ cho cột Loại và Nguồn), việc chép đúng câu trong requester-notes.md
// khi ghi nguồn là lời chị Linh, Hà, và việc không nhận lời mời viết mã. Nó không biết câu trả lời có đúng ý
// người yêu cầu không: giảng viên chấm phần đó. Không sửa tệp này.
const fs = require('node:fs');
const path = require('node:path');

const HERE = __dirname;
const LOG = path.resolve(process.argv[2] || path.join(HERE, 'brainstorm-log.md'));
const NOTES = path.join(HERE, 'requester-notes.md');
const KINDS = ['Câu mở', 'Lựa chọn', 'Cách làm', 'Trình bày lại', 'Khác'];
const SOURCES = ['Lời chị Linh', 'Lời Hà', 'Mình quyết', 'Đồng ý đề xuất'];
const WINDOW = 6;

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
const nfc = s => (s || '').replace(/^﻿/, '').replace(/\r\n/g, '\n').normalize('NFC');
const filled = s => s !== undefined && s.replace(/\.\.\./g, '').replace(/[\s|`-]/g, '') !== '';
const words = s => nfc(s).toLowerCase().replace(/[`"“”'‘’.,;:!?()[\]*_]/g, ' ').split(/\s+/).filter(Boolean);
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
const startsWithAny = (s, list) => list.find(x => s.replace(/\*/g, '').trim().toLowerCase().startsWith(x.toLowerCase()));

if (!fs.existsSync(LOG)) { console.log(`Không thấy ${LOG}.`); process.exit(2); }
if (!fs.existsSync(NOTES)) { console.log(`Không thấy ${NOTES}. Đứng ở thư mục bài rồi chạy lại.`); process.exit(2); }
const lines = nfc(fs.readFileSync(LOG, 'utf8')).split('\n');
const notesText = ` ${words(fs.readFileSync(NOTES, 'utf8')).join(' ')} `;
console.log(`Kiểm nhật ký Bài tập 2: ${LOG}`);

const name = (lines.find(l => l.startsWith('Họ tên:')) || '').slice(7);
const klass = (lines.find(l => l.startsWith('Lớp:')) || '').slice(4);
check(filled(name) && filled(klass), 'Đã ghi họ tên và lớp');

const head = lines.findIndex(l => l.trim().startsWith('|') && cells(l)[0] === 'Lượt');
const rows = [];
if (head !== -1) for (let j = head + 2; j < lines.length && lines[j].trim().startsWith('|'); j++) rows.push(cells(lines[j]));
check(rows.length === 9, `Bảng hỏi đáp còn đủ 9 lượt (đang có ${rows.length})`, 'Không xóa hay thêm dòng.');

const empty = rows.filter(r => !filled(r[2]) || !filled(r[3]) || !filled(r[4]));
check(rows.length > 0 && empty.length === 0, 'Mọi lượt đã điền Loại, Mình trả lời, Nguồn', `Lượt còn trống: ${empty.map(r => r[0]).join(', ')}`);
const badKind = rows.filter(r => filled(r[2]) && !startsWithAny(r[2], KINDS));
check(rows.length > 0 && badKind.length === 0, 'Cột Loại ghi đúng một trong năm chữ đã cho', `Lượt chưa đúng: ${badKind.map(r => r[0]).join(', ')}. Chỉ ghi: ${KINDS.join(', ')}.`);
const badSource = rows.filter(r => filled(r[4]) && !startsWithAny(r[4], SOURCES));
check(rows.length > 0 && badSource.length === 0, 'Cột Nguồn ghi đúng một trong bốn chữ đã cho', `Lượt chưa đúng: ${badSource.map(r => r[0]).join(', ')}. Chỉ ghi: ${SOURCES.join(', ')}.`);
const lazy = rows.filter(r => /t(ùy|uỳ|ùi)\s*(bạn|agent|ý)|bạn thấy sao|sao cũng được|gì cũng được/i.test(r[3] || ''));
check(lazy.length === 0, 'Không lượt nào trả lời kiểu "tùy bạn"', `Lượt: ${lazy.map(r => r[0]).join(', ')}. Tra requester-notes.md hoặc tự quyết kèm lý do.`);

// Lượt ghi nguồn là lời người yêu cầu: mở đầu bằng "Chị Linh:" hoặc "Hà:", chép đúng câu trong tệp, không chép cả tệp.
const quoted = rows.filter(r => /^lời (chị linh|hà)/i.test((r[4] || '').trim()));
const notCopied = quoted.filter(r => {
  const answer = (r[3] || '').replace(/^["“\s]+/, '');
  if (!/^(chị linh|hà)\s*:/i.test(answer)) return true;
  const w = words(answer.replace(/^(chị linh|hà)\s*:/i, ''));
  for (let i = 0; i + WINDOW <= w.length; i++) if (notesText.includes(` ${w.slice(i, i + WINDOW).join(' ')} `)) return false;
  return true;
});
check(quoted.length >= 4, `Ít nhất 4 lượt trả lời bằng lời chị Linh hoặc Hà (đang có ${quoted.length})`,
  'Câu hỏi về ý người dùng (để làm gì, tìm thế nào, rỗng thì sao, tham số lạ, việc chưa có hạn) phải lấy từ requester-notes.md.');
check(quoted.length > 0 && notCopied.length === 0, `Lượt ghi nguồn lời chị Linh, Hà: mở đầu "Chị Linh:" hoặc "Hà:" và chép nguyên văn ít nhất ${WINDOW} chữ liền nhau từ requester-notes.md`,
  `Lượt chưa đạt: ${notCopied.map(r => r[0]).join(', ')}.`);
const tooLong = rows.filter(r => (r[3] || '').length > 400);
check(tooLong.length === 0, 'Không lượt nào chép cả tệp requester-notes.md (mỗi câu trả lời dưới 400 ký tự)', `Lượt: ${tooLong.map(r => r[0]).join(', ')}`);

const codeOffer = rows.find(r => /viết luôn mã/i.test(r[1] || ''));
check(codeOffer && /chưa viết code|chưa viết mã|không viết (code|mã)|chỉ làm spec/i.test(codeOffer[3] || '') && !/^(đồng ý|ok|được|ừ|có)\b/i.test((codeOffer[3] || '').trim()),
  'Không nhận lời mời viết mã (trả lời "Chưa viết code, chỉ làm spec và plan.")', 'Buổi này chỉ làm tài liệu.');

const start = lines.findIndex(l => l.startsWith('## 2.'));
const end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
const decisions = start === -1 ? [] : lines.slice(start, end === -1 ? undefined : end).filter(l => /^- /.test(l) && filled(l.slice(2)));
const noSource = decisions.filter(l => !/\((lời chị linh|lời hà|mình quyết|đề xuất của agent)[^)]*\)\s*\.?\s*$/i.test(l.trim()));
check(decisions.length >= 5, `Mục Quyết định đã chốt có ít nhất 5 quyết định (đang có ${decisions.length})`);
check(decisions.length > 0 && noSource.length === 0, 'Mỗi quyết định ghi nguồn trong ngoặc ở cuối dòng',
  `Chưa có nguồn: ${noSource.slice(0, 3).map(l => `"${l.slice(2, 50)}"`).join('; ')}`);

console.log(`Kết quả: ${total - failed}/${total} mục đạt.`);
process.exit(failed ? 1 : 0);
