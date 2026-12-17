// Tự kiểm Bài tập 4 (lập plan trong hội thoại mới, duyệt rồi commit). Đứng ở thư mục bài (thư mục chứa check.mjs):
//
//   node check-exercise.mjs              kiểm repo todo-api
//   node check-exercise.mjs <thư mục>    kiểm repo ở chỗ khác
//
// Công cụ chỉ kiểm điều kiểm được bằng máy (commit, hình thức plan, độ phủ tiêu chí, điều AGENTS.md cấm, nhật ký).
// Plan có làm theo được thật hay không là việc của người duyệt (giảng viên đọc thêm). Không sửa tệp này.
import path from 'node:path';
import {
  Report, isRepo, git, listCommits, changedFiles, addedFiles, readFileAtCommit, checkPlan, listFiles, BASE_TITLE,
} from './check.mjs';

const SPEC_FILE = 'docs/specs/task-search-filter.md';
const UNCHANGED = /^(src|test|data|scripts|tools)\/|^(package\.json|AGENTS\.md|docs\/api\.md|\.gitignore)$/;
const dashLine = (md, name) => {
  const line = (md || '').replace(/\r\n/g, '\n').split('\n').find(d => d.startsWith(`- ${name}`));
  return line ? line.slice(line.indexOf(':', name.length + 2) + 1).trim() : '';
};
const isFilled = s => (s || '').replace(/\.\.\./g, '').replace(/[\s|-]/g, '') !== '';

const repo = path.resolve(process.argv[2] || 'todo-api');
const report = new Report(`Bài tập 4: lập và duyệt plan - repo ${repo}`);
if (report.check(isRepo(repo), 'Thư mục là một repo git', `Không thấy repo ở ${repo}. Dựng bằng: node starter/setup-repo.js`)) {
  const commits = listCommits(repo);
  report.check(commits[0] && commits[0].title === BASE_TITLE && /^brainstorm\b/i.test((commits[1] || {}).title || '') && /^spec\b/i.test((commits[2] || {}).title || ''),
    'Ba commit đầu (điểm xuất phát, Brainstorm, Spec) do setup-repo.js dựng còn nguyên', 'Không sửa lịch sử cũ; plan nằm ở commit mới.');
  const iPlan = commits.findIndex((c, i) => i >= 3 && /^plan\b/i.test(c.title));
  const added = iPlan > 0 ? addedFiles(repo, commits[iPlan - 1].sha, commits[iPlan].sha).filter(f => f.startsWith('docs/plans/')) : [];
  const extra = iPlan > 0 ? changedFiles(repo, commits[iPlan - 1].sha, commits[iPlan].sha).filter(f => f !== 'LOG.md' && !f.startsWith('docs/plans/')) : [];
  report.check(iPlan > 0 && added.length === 1 && extra.length === 0, 'Có commit "Plan ..." sau commit Spec, thêm đúng một tệp trong docs/plans/ (có thể kèm LOG.md)',
    iPlan > 0 ? `Commit Plan thêm: ${added.join(', ') || 'không'}; đổi thêm: ${extra.join(', ') || 'không'}` : 'Chưa có commit có tiêu đề bắt đầu bằng "Plan" sau commit Spec.');
  const head = commits.at(-1);
  const code = changedFiles(repo, commits[0].sha, head.sha).filter(f => UNCHANGED.test(f));
  report.check(code.length === 0, 'Không đổi mã và dữ liệu (src/, test/, data/, scripts/, tools/, package.json, AGENTS.md, docs/api.md)',
    `Đã đổi: ${code.slice(0, 5).join(', ')}. Agent bắt đầu làm theo plan thì trả mã về (git restore src test), không commit phần đó.`);
  const specChanged = commits[2] ? changedFiles(repo, commits[2].sha, head.sha).includes(SPEC_FILE) : true;
  report.check(!specChanged, 'Spec đã duyệt giữ nguyên (bài này chỉ lập plan)', `${SPEC_FILE} đã đổi sau commit Spec.`);
  const status = git(repo, ['status', '--porcelain', '--untracked-files=all']).trim();
  report.check(status === '', '`git status` sạch, mọi thay đổi đã commit', `Còn: ${status.split('\n').slice(0, 4).join('; ')}`);
  const planFile = added[0] || listFiles(repo, head.sha).find(f => f.startsWith('docs/plans/') && f.endsWith('.md'));
  const plan = planFile ? readFileAtCommit(repo, head.sha, planFile) : null;
  const spec = readFileAtCommit(repo, head.sha, SPEC_FILE);
  const headFiles = new Set(listFiles(repo, head.sha));
  if (report.check(plan !== null, `Plan: có tệp plan trong docs/plans/ (${planFile || 'chưa có'})`)) {
    checkPlan(plan, report, 'Plan: ', spec, p => headFiles.has(p));
    report.check(!/git\s+commit/i.test(plan), 'Plan: không có bước git commit (AGENTS.md: agent không tự commit, người giao việc đọc diff rồi commit)',
      'Thay bước commit bằng bước "Dừng để Nam đọc diff (không commit)".');
  }
  const log = readFileAtCommit(repo, head.sha, 'LOG.md') || '';
  const empty = ['Tên tệp plan', '`node check.mjs plan', 'Điều thấy khi đọc plan'].filter(n => !isFilled(dashLine(log, n)));
  const planRow = log.split('\n').find(d => /^\|\s*Plan\s*\|/.test(d)) || '';
  const cells = planRow.split('|').slice(2, 5).map(s => s.trim());
  report.check(empty.length === 0 && cells.length === 3 && cells.every(isFilled), 'LOG.md: mục 4 "Lập plan" ba dòng đã điền; mục 5 hàng Plan đã điền',
    `${empty.length ? `Dòng còn trống: ${empty.join('; ')}. ` : ''}${cells.every(isFilled) && cells.length === 3 ? '' : 'Hàng Plan ở mục 5 còn trống.'}`);
}
process.exit(report.in());
