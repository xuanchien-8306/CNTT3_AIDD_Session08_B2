// Kiểm tra máy của bạn đã sẵn sàng làm bài chưa.  Chạy:  node check-environment.js
const { spawnSync } = require('node:child_process');

function run(command, args) {
  const r = spawnSync(command, args, { encoding: 'utf8', shell: process.platform === 'win32' });
  return { ok: r.status === 0, out: `${r.stdout || ''}${r.stderr || ''}`.trim() };
}

let failed = 0;
function report(passed, what, hint) {
  console.log(`${passed ? 'Đạt     ' : 'Chưa đạt'}  ${what}`);
  if (!passed) { failed += 1; console.log(`          -> ${hint}`); }
}

const major = Number(process.versions.node.split('.')[0]);
report(major >= 22, `Node từ 22 trở lên (đang là ${process.versions.node})`, 'Cài Node 22 hoặc mới hơn từ nodejs.org rồi mở lại terminal (xem SETUP.md).');

const git = run('git', ['--version']);
report(git.ok, `Có Git (${git.ok ? git.out : 'không thấy'})`, 'Cài Git từ git-scm.com rồi mở lại terminal (xem SETUP.md).');
if (git.ok) {
  const name = run('git', ['config', 'user.name']);
  const email = run('git', ['config', 'user.email']);
  report(name.ok && name.out !== '', 'Git đã có tên (user.name)', 'Chạy: git config --global user.name "Họ và tên của bạn"');
  report(email.ok && email.out !== '', 'Git đã có email (user.email)', 'Chạy: git config --global user.email "email-cua-ban@example.com"');
}

// Python chỉ cần cho Bài tập 6: báo thông tin, không tính là chưa đạt.
const python = ['python', 'python3', 'py'].map(p => ({ p, r: run(p, ['--version']) })).find(x => x.r.ok && /Python 3\.(\d+)/.test(x.r.out));
const minor = python ? Number(/Python 3\.(\d+)/.exec(python.r.out)[1]) : 0;
console.log(python && minor >= 10
  ? `Thông tin  Có ${python.r.out} (lệnh ${python.p}), đủ cho Bài tập 6.`
  : 'Thông tin  Chưa thấy Python 3.10 trở lên: chỉ cần khi làm Bài tập 6 (xem SETUP.md).');

console.log(failed === 0 ? '\nMáy đã sẵn sàng.' : `\nCòn ${failed} mục cần xử lý trước khi làm các bài có dùng Git (Bài tập 3, 4, 5, 6, 7, 8).`);
console.log('Antigravity cần cài và đăng nhập riêng (xem SETUP.md); công cụ này không kiểm được.');
process.exit(failed === 0 ? 0 : 1);
