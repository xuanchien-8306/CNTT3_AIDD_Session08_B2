// Tự kiểm Bài tập 3 (duyệt spec agent viết rồi commit). Đứng ở thư mục bài (thư mục chứa check.mjs) rồi gõ:
//
//   node check-exercise.mjs              kiểm repo todo-api
//   node check-exercise.mjs <thư mục>    kiểm repo ở chỗ khác
//
// Công cụ chỉ kiểm điều kiểm được bằng máy (commit, hình thức spec, đủ loại trường hợp biên, nhật ký).
// Nó không biết kết quả mong đợi của từng tiêu chí có đúng với data/tasks.json và lời chị Linh, Hà không:
// việc đó là của người duyệt (giảng viên chấm thêm). Không sửa tệp này.
import path from 'node:path';
import {
  Report, isRepo, git, listCommits, changedFiles, addedFiles, readFileAtCommit, checkSpec, analyzeSpec, BASE_TITLE,
} from './check.mjs';

const SPEC_FILE = 'docs/specs/task-search-filter.md';
const UNCHANGED = /^(src|test|data|scripts|tools)\/|^(package\.json|AGENTS\.md|docs\/api\.md|\.gitignore)$/;
const dashLine = (md, name) => {
  const line = (md || '').replace(/\r\n/g, '\n').split('\n').find(d => d.startsWith(`- ${name}`));
  return line ? line.slice(line.indexOf(':', name.length + 2) + 1).trim() : '';
};
const isFilled = s => s.replace(/\.\.\./g, '').replace(/[\s|-]/g, '') !== '';

const repo = path.resolve(process.argv[2] || 'todo-api');
const report = new Report(`Bài tập 3: duyệt spec - repo ${repo}`);
if (report.check(isRepo(repo), 'Thư mục là một repo git', `Không thấy repo ở ${repo}. Dựng bằng: node starter/setup-repo.js`)) {
  const commits = listCommits(repo);
  report.check(commits[0] && commits[0].title === BASE_TITLE && commits[1] && /^brainstorm\b/i.test(commits[1].title),
    'Hai commit đầu (điểm xuất phát, Brainstorm) do setup-repo.js dựng còn nguyên', 'Không sửa lịch sử cũ; bản sửa nằm ở commit mới.');
  const iSpec = commits.findIndex((c, i) => i >= 2 && /^spec\b/i.test(c.title));
  const added = iSpec > 0 ? addedFiles(repo, commits[iSpec - 1].sha, commits[iSpec].sha) : [];
  const changed = iSpec > 0 ? changedFiles(repo, commits[iSpec - 1].sha, commits[iSpec].sha) : [];
  const extra = changed.filter(f => f !== SPEC_FILE && f !== 'LOG.md');
  report.check(iSpec > 0 && added.includes(SPEC_FILE) && extra.length === 0,
    `Có commit "Spec ..." sau commit Brainstorm, thêm ${SPEC_FILE} (có thể kèm LOG.md), không thêm tệp khác`,
    iSpec > 0 ? `Commit Spec thêm: ${added.join(', ') || 'không'}; đổi thêm: ${extra.join(', ') || 'không'}` : 'Chưa có commit có tiêu đề bắt đầu bằng "Spec" sau commit Brainstorm.');
  const head = commits.at(-1);
  const code = commits[0] ? changedFiles(repo, commits[0].sha, head.sha).filter(f => UNCHANGED.test(f)) : [];
  report.check(code.length === 0, 'Không đổi mã và dữ liệu (src/, test/, data/, scripts/, tools/, package.json, AGENTS.md, docs/api.md)',
    `Đã đổi: ${code.slice(0, 5).join(', ')}. Bài này chỉ sửa spec.`);
  const status = git(repo, ['status', '--porcelain', '--untracked-files=all']).trim();
  report.check(status === '', '`git status` sạch, mọi thay đổi đã commit', `Còn: ${status.split('\n').slice(0, 4).join('; ')}`);
  const spec = readFileAtCommit(repo, head.sha, SPEC_FILE);
  let titles = [];
  try { titles = JSON.parse(readFileAtCommit(repo, commits[0].sha, 'data/tasks.json')).map(t => t.title); } catch { /* để trống */ }
  if (report.check(spec !== null, `Spec còn ở ${SPEC_FILE} trong commit cuối`)) {
    checkSpec(spec, report, titles, 'Spec: ');
    const s = analyzeSpec(spec, titles);
    const missing = [...s.kind.entries()].filter(([, list]) => !list.length).map(([k]) => k);
    const names = { 'hoa-thuong': 'chữ hoa, chữ thường', 'khong-dau': 'gõ không dấu', 'khoang-trang': 'khoảng trắng thừa', 'tham-so-rong': 'tham số rỗng',
      'tham-so-la': 'tham số lạ', 'ket-hop': 'kết hợp nhiều bộ lọc', 'khong-ket-qua': 'không có kết quả' };
    report.check(missing.length === 0, 'Spec: có đủ 7 loại trường hợp biên mà Hà đã dặn trong requester-notes.md',
      `Loại còn thiếu: ${missing.map(k => names[k]).join(', ')}. Đọc lại từng câu của Hà.`);
  }
  const log = readFileAtCommit(repo, head.sha, 'LOG.md');
  const lines = ['Tên tệp spec', '`node check.mjs spec <tệp spec>` lần đầu', 'Điều đã sửa khi duyệt', '`node check.mjs spec <tệp spec>` sau khi sửa'];
  const empty = lines.filter(n => !isFilled(dashLine(log, n)));
  report.check(log !== null && empty.length === 0, 'LOG.md mục 3 "Duyệt spec": bốn dòng đã điền', `Dòng còn trống: ${empty.join('; ')}`);
}
process.exit(report.in());
