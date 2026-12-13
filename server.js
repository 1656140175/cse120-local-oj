// 本地 C++ 训练场服务器：静态页面 + 编译/运行评测接口
// 运行方式：双击 start.bat，或在本目录执行 node server.js
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn, execFileSync } = require('child_process');

const ROOT = __dirname;
const RUNS_DIR = path.join(ROOT, '.runs');
const PORT = Number(process.env.PORT || 8123);
const HOST = '127.0.0.1';
const MAX_CODE_BYTES = 300 * 1024;
const COMPILE_TIMEOUT_MS = 25000;
const RUN_TIMEOUT_MS = 6000;

fs.mkdirSync(RUNS_DIR, { recursive: true });

const CONFIG = (() => {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));
  } catch (_) {
    return { activeExam: 'Week 14 Manuscript for C exam' };
  }
})();

const EXAM_DIR = path.join(ROOT, 'exams', String(CONFIG.activeExam || ''));

function readProblems() {
  try {
    return JSON.parse(fs.readFileSync(path.join(EXAM_DIR, 'problems.json'), 'utf8')).problems || [];
  } catch (_) {
    return [];
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.cpp': 'text/plain; charset=utf-8',
  '.c': 'text/plain; charset=utf-8',
  '.h': 'text/plain; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function findVcvars() {
  const candidates = [];
  if (process.env.VCVARS64) candidates.push(process.env.VCVARS64);

  const programFilesX86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
  const vswhere = path.join(programFilesX86, 'Microsoft Visual Studio', 'Installer', 'vswhere.exe');
  if (fs.existsSync(vswhere)) {
    try {
      const install = execFileSync(vswhere, [
        '-latest', '-products', '*',
        '-requires', 'Microsoft.VisualStudio.Component.VC.Tools.x86.x64',
        '-property', 'installationPath'
      ], { encoding: 'utf8', windowsHide: true }).trim().split(/\r?\n/)[0];
      if (install) candidates.push(path.join(install, 'VC', 'Auxiliary', 'Build', 'vcvars64.bat'));
    } catch (_) { /* ignore and try fixed paths */ }
  }

  candidates.push(
    'C:\\Program Files\\Microsoft Visual Studio\\18\\Community\\VC\\Auxiliary\\Build\\vcvars64.bat',
    'C:\\Program Files\\Microsoft Visual Studio\\2022\\Community\\VC\\Auxiliary\\Build\\vcvars64.bat',
    'C:\\Program Files\\Microsoft Visual Studio\\2022\\Professional\\VC\\Auxiliary\\Build\\vcvars64.bat',
    'C:\\Program Files\\Microsoft Visual Studio\\2022\\Enterprise\\VC\\Auxiliary\\Build\\vcvars64.bat',
    'C:\\Program Files (x86)\\Microsoft Visual Studio\\2019\\Community\\VC\\Auxiliary\\Build\\vcvars64.bat'
  );

  for (const file of candidates) {
    if (file && fs.existsSync(file)) return file;
  }
  return null;
}

const VCVARS = findVcvars();

let queue = Promise.resolve();
function enqueue(task) {
  const run = queue.then(task, task);
  queue = run.catch(() => {});
  return run;
}

function runProcess(command, args, options = {}) {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      windowsHide: true,
      env: process.env
    });
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let settled = false;

    if (options.input !== undefined && child.stdin) {
      child.stdin.on('error', () => {});
      child.stdin.end(options.input);
    }

    child.stdout.on('data', (chunk) => { stdout += chunk.toString('utf8'); });
    child.stderr.on('data', (chunk) => { stderr += chunk.toString('utf8'); });

    const timer = setTimeout(() => {
      timedOut = true;
      try {
        // Windows: kill the full process tree
        spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true });
      } catch (_) {
        try { child.kill('SIGKILL'); } catch (_) {}
      }
    }, options.timeout || 10000);

    child.on('error', (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ stdout, stderr: stderr + String(err.message || err), code: -1, timedOut });
    });

    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ stdout, stderr, code: code === null ? -1 : code, timedOut });
    });
  });
}

function safeJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function normalizeOutput(text) {
  return String(text == null ? '' : text)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''))
    .join('\n')
    .trim();
}

async function compileOnly({ code, taskId, language }) {
  const lang = language === 'c' ? 'c' : 'cpp';
  if (typeof code !== 'string' || !code.trim()) {
    return { ok: false, stage: 'input', message: '代码为空。' };
  }
  if (Buffer.byteLength(code, 'utf8') > MAX_CODE_BYTES) {
    return { ok: false, stage: 'input', message: '代码太长（上限 300 KB）。' };
  }
  if (!VCVARS) {
    return {
      ok: false,
      stage: 'compiler',
      message: '没有找到 Visual Studio C++ 编译器 vcvars64.bat。请确认已安装 Visual Studio 的“使用 C++ 的桌面开发”工作负载。'
    };
  }

  const id = String(taskId || 'scratch').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40);
  const work = fs.mkdtempSync(path.join(RUNS_DIR, `${id}_`));
  const sourceName = lang === 'c' ? 'main.c' : 'main.cpp';
  const source = path.join(work, sourceName);
  const bat = path.join(work, 'build.bat');
  const exe = path.join(work, 'program.exe');
  const log = path.join(work, 'compile.log');
  const languageFlags = lang === 'c'
    ? '/TC /std:c11'
    : '/EHsc /std:c++17';

  fs.writeFileSync(source, code, 'utf8');
  fs.writeFileSync(bat, [
    '@echo off',
    'chcp 65001 >nul',
    `call "${VCVARS}" >nul 2>&1`,
    'if errorlevel 1 (',
    '  echo Cannot initialize Visual Studio C++ environment.',
    '  exit /b 1',
    ')',
    `cd /d "${work}"`,
    `cl /nologo ${languageFlags} /utf-8 /W3 /D_CRT_SECURE_NO_WARNINGS ${sourceName} /Fe:program.exe > compile.log 2>&1`,
    'exit /b %errorlevel%',
    ''
  ].join('\r\n'), 'ascii');

  const build = await runProcess('cmd.exe', ['/d', '/s', '/c', bat], {
    cwd: work,
    timeout: COMPILE_TIMEOUT_MS
  });

  let compileOutput = '';
  try {
    compileOutput = fs.readFileSync(log, 'utf8');
  } catch (_) {
    compileOutput = [build.stdout, build.stderr].filter(Boolean).join('\n');
  }

  if (build.timedOut) {
    cleanup(work);
    return {
      ok: false, stage: 'compile', compileOk: false, timedOut: true,
      message: '编译超时。', compileOutput: compileOutput || build.stderr
    };
  }
  if (build.code !== 0 || !fs.existsSync(exe)) {
    cleanup(work);
    return {
      ok: false, stage: 'compile', compileOk: false,
      message: '编译失败，请查看编译器输出。',
      compileOutput: compileOutput || build.stderr || '编译器没有返回详细信息。'
    };
  }

  return { ok: true, work, exe, compileOutput };
}

async function evaluate({ code, stdin, taskId, language }) {
  const compiled = await compileOnly({ code, taskId, language });
  if (!compiled.ok) return compiled;

  const started = Date.now();
  const run = await runProcess(compiled.exe, [], {
    cwd: compiled.work,
    input: typeof stdin === 'string' ? stdin : '',
    timeout: RUN_TIMEOUT_MS
  });

  const result = {
    ok: true,
    stage: 'run',
    compileOk: true,
    compileOutput: compiled.compileOutput,
    stdout: run.stdout,
    stderr: run.stderr,
    exitCode: run.code,
    timedOut: run.timedOut,
    elapsedMs: Date.now() - started
  };

  cleanup(compiled.work);
  return result;
}

async function judge({ code, taskId, language }) {
  const problem = readProblems().find((p) => p.id === taskId);
  if (!problem) {
    return { ok: false, stage: 'input', message: '找不到对应的题目。' };
  }

  const tests = problem.tests || [];
  const defaultPoints = tests.length ? 100 / tests.length : 0;
  const maxScore = Math.round(tests.reduce((sum, t) => sum + (Number(t.points) || defaultPoints), 0));

  const compiled = await compileOnly({ code, taskId, language });
  if (!compiled.ok) {
    return { ...compiled, verdict: 'CE', score: 0, maxScore, tests: [] };
  }

  const results = [];
  let firstFailure = null;
  let score = 0;
  const overallStart = Date.now();

  for (const test of tests) {
    const start = Date.now();
    const points = Number(test.points) || defaultPoints;
    const run = await runProcess(compiled.exe, [], {
      cwd: compiled.work,
      input: test.stdin || '',
      timeout: RUN_TIMEOUT_MS
    });
    const expected = normalizeOutput(test.expected);
    const actual = normalizeOutput(run.stdout);

    let matched = actual === expected;
    if (test.mode === 'tokens' && Array.isArray(test.tokens)) {
      const haystack = actual.toLowerCase().replace(/\s+/g, ' ');
      matched = test.tokens.every((token) => {
        const needle = String(token).toLowerCase().replace(/\s+/g, ' ');
        return haystack.includes(needle);
      });
    }

    let verdict = 'AC';
    if (run.timedOut) verdict = 'TLE';
    else if (run.code !== 0) verdict = 'RE';
    else if (!matched) verdict = 'WA';

    if (verdict !== 'AC' && !firstFailure) firstFailure = verdict;
    const earned = verdict === 'AC' ? Math.round(points) : 0;
    score += earned;

    results.push({
      name: test.name,
      verdict,
      points: Math.round(points),
      earned,
      stdin: test.stdin || '',
      expected: test.expected,
      actual: run.stdout,
      stderr: run.stderr,
      timeMs: Date.now() - start
    });
  }

  cleanup(compiled.work);

  return {
    ok: true,
    stage: 'judge',
    compileOk: true,
    verdict: score === maxScore ? 'AC' : (firstFailure || 'WA'),
    score,
    maxScore,
    passed: results.filter((r) => r.verdict === 'AC').length,
    total: results.length,
    elapsedMs: Date.now() - overallStart,
    compileOutput: compiled.compileOutput,
    tests: results
  };
}

function cleanup(dir) {
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {}
}

function readBody(req, limit = MAX_CODE_BYTES + 4096) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error('请求体太大'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function serveStatic(req, res) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, `http://${HOST}`).pathname);
  } catch (_) {
    res.writeHead(400); res.end('Bad request'); return;
  }

  if (pathname === '/') pathname = '/index.html';

  let baseDir = ROOT;
  if (pathname.startsWith('/exam-files/')) {
    baseDir = EXAM_DIR;
    pathname = pathname.slice('/exam-files'.length);
  }

  // 阻止路径穿越
  const normalized = path.normalize(pathname).replace(/^([/\\])+/, '');
  const file = path.join(baseDir, normalized);
  if (!file.startsWith(baseDir + path.sep) && file !== baseDir) {
    res.writeHead(403); res.end('Forbidden'); return;
  }

  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': stat.size,
      'Cache-Control': ext === '.html' ? 'no-store' : 'public, max-age=60'
    });
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/api/health') {
    safeJson(res, 200, {
      ok: Boolean(VCVARS),
      compiler: VCVARS || null,
      node: process.version,
      platform: os.platform(),
      exam: CONFIG.activeExam || null
    });
    return;
  }

  if (req.method === 'GET' && req.url === '/api/exam') {
    let files = [];
    try {
      files = fs.readdirSync(EXAM_DIR).filter((name) => name.toLowerCase().endsWith('.pdf'));
    } catch (_) {}
    const pdf = files[0] || null;
    const examBase = '/exam-files/';
    safeJson(res, 200, {
      ok: true,
      title: CONFIG.siteTitle || 'CSE120 // LOCAL OJ',
      subtitle: CONFIG.siteSubtitle || 'OOP 期末复习 · 本地评测',
      exam: CONFIG.activeExam || null,
      examBase,
      pdf: pdf ? examBase + encodeURIComponent(pdf) : null,
      review: examBase + 'review.html',
      quiz: examBase + 'quiz.html',
      calc: examBase + 'calc.html',
      reference: examBase + 'reference.html',
      problems: readProblems()
    });
    return;
  }

  if (req.method === 'POST' && req.url === '/api/run') {
    try {
      const raw = await readBody(req);
      const body = JSON.parse(raw || '{}');
      const result = await enqueue(() => evaluate(body));
      safeJson(res, 200, result);
    } catch (err) {
      safeJson(res, 400, { ok: false, stage: 'request', message: String(err.message || err) });
    }
    return;
  }

  if (req.method === 'POST' && req.url === '/api/judge') {
    try {
      const raw = await readBody(req);
      const body = JSON.parse(raw || '{}');
      const result = await enqueue(() => judge(body));
      safeJson(res, 200, result);
    } catch (err) {
      safeJson(res, 400, { ok: false, stage: 'request', message: String(err.message || err) });
    }
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  serveStatic(req, res);
});

server.listen(PORT, HOST, () => {
  console.log('');
  console.log('CSE120 OOP 本地训练场已启动');
  console.log(`  打开浏览器访问: http://${HOST}:${PORT}/`);
  console.log(`  编译器: ${VCVARS || '未找到（只能看题，不能编译）'}`);
  console.log('  按 Ctrl+C 停止服务器。');
  console.log('');
});
