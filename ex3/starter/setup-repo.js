// Dựng repo todo-api đúng trạng thái đầu của bài. Đứng ở thư mục bài (thư mục chứa starter) rồi gõ:
//
//   node starter/setup-repo.js                     dựng todo-api
//   node starter/setup-repo.js --name todo-api-2   dựng thêm một repo khác tên (làm lại khi lỡ hỏng)
//
// Commit đầu "Điểm xuất phát: todo-api có AGENTS.md" giống hệt lab Session 08 (mã 72a03a5).
// Các commit sau và các tệp chưa commit lấy theo starter/source/steps.json. Tác giả và ngày cố định
// nên mã commit giống nhau trên mọi máy. Không sửa tệp này.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');

const STARTER = __dirname;
const BASE_DIR = path.join(STARTER, 'todo-api-base');
const SOURCE_DIR = path.join(STARTER, 'source');
const BASE_TITLE = 'Điểm xuất phát: todo-api có AGENTS.md';

const cliArgs = process.argv.slice(2);
const name = cliArgs[0] === '--name' && cliArgs[1] ? cliArgs[1] : 'todo-api';
const dest = path.resolve(path.dirname(STARTER), name);
const steps = JSON.parse(fs.readFileSync(path.join(SOURCE_DIR, 'steps.json'), 'utf8'));

function copyTree(source, target) {
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const a = path.join(source, entry.name);
    const b = path.join(target, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(b, { recursive: true });
      copyTree(a, b);
    } else fs.copyFileSync(a, b);
  }
}

function git(args, person = 'Linh', date = '2026-12-16T08:00:00+07:00') {
  const email = `${person.toLowerCase()}@example.com`;
  const env = {
    ...process.env,
    GIT_AUTHOR_NAME: person, GIT_AUTHOR_EMAIL: email, GIT_AUTHOR_DATE: date,
    GIT_COMMITTER_NAME: person, GIT_COMMITTER_EMAIL: email, GIT_COMMITTER_DATE: date,
  };
  return execFileSync('git', ['-c', 'core.autocrlf=false', '-c', 'core.quotepath=false', '-c', 'commit.gpgsign=false', ...args], {
    cwd: dest, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  });
}

// files: { "đường/dẫn/trong/repo": "tệp trong starter/source" }
function placeFiles(files) {
  for (const [target, source] of Object.entries(files)) {
    const to = path.join(dest, ...target.split('/'));
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(path.join(SOURCE_DIR, ...source.split('/')), to);
  }
}

if (fs.existsSync(dest)) {
  console.log(`Đã có ${dest}. Muốn dựng lại từ đầu thì đổi tên thư mục đó, hoặc dùng --name <tên khác>.`);
  process.exit(1);
}
fs.mkdirSync(dest, { recursive: true });
copyTree(BASE_DIR, dest);
fs.copyFileSync(path.join(STARTER, 'templates', 'LOG.md'), path.join(dest, 'LOG.md'));
git(['init', '-q', '-b', 'main']);
git(['config', 'core.autocrlf', 'false']);
git(['config', 'core.quotepath', 'false']);
git(['add', '-A']);
git(['commit', '-q', '-m', BASE_TITLE]);
for (const step of steps.commits || []) {
  placeFiles(step.files);
  git(['add', '-A']);
  git(['commit', '-q', '-m', step.title], step.author || 'Nam', step.date);
}
placeFiles(steps.uncommitted || {});

console.log(`Đã dựng repo ${dest}`);
console.log(git(['log', '--oneline']).trim());
const status = git(['status', '--short', '--untracked-files=all']).trim();
if (status) console.log(`Chưa commit:\n${status}`);

// Chạy thử lệnh kiểm của nhóm để biết repo chạy được trên máy này.
const nameCheck = spawnSync(process.execPath, [path.join('scripts', 'check-names.js')], { cwd: dest, encoding: 'utf8' });
const t = spawnSync(process.execPath, ['--test', '--test-reporter=tap'], { cwd: dest, encoding: 'utf8' });
const m = /# tests (\d+)[\s\S]*?# pass (\d+)/.exec(t.stdout || '');
console.log(`${(nameCheck.stdout || '').trim() || 'Kiểm tên: không chạy được'} Test: ${m ? `${m[2]}/${m[1]} qua` : 'không chạy được'}.`);
