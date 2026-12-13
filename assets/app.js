/* CSE120 本地 OJ 前端 */
(() => {
  'use strict';

  const STORE_KEY = 'cse120_local_oj_v1';
  const state = {
    problems: [],
    currentId: null,
    filter: 'all',
    store: loadStore(),
    busy: false,
    currentProblem: null,
    lastCompileOutput: '',
    lastResultHtml: '',
    language: 'cpp',
    examBase: '/exam-files/',
    resizerReady: false
  };

  const $ = (selector) => document.querySelector(selector);
  const els = {
    problemList: $('#problemList'),
    solvedCount: $('#solvedCount'),
    emptyState: $('#emptyState'),
    problemView: $('#problemView'),
    problemKicker: $('#problemKicker'),
    problemTitle: $('#problemTitle'),
    problemMeta: $('#problemMeta'),
    statementDescEn: $('#statementDescEn'),
    statementDesc: $('#statementDesc'),
    statementIO: $('#statementIO'),
    statementSamples: $('#statementSamples'),
    codeEditor: $('#codeEditor'),
    languageSelect: $('#languageSelect'),
    editorFileName: $('#editorFileName'),
    lineNumbers: $('#lineNumbers'),
    stdinInput: $('#stdinInput'),
    stdinPanel: $('#stdinPanel'),
    consoleBody: $('#consoleBody'),
    consoleResizer: $('#consoleResizer'),
    runStats: $('#runStats'),
    saveState: $('#saveState'),
    compilerDot: $('#compilerDot'),
    compilerText: $('#compilerText'),
    btnRun: $('#btnRun'),
    btnSubmit: $('#btnSubmit'),
    btnReset: $('#btnReset'),
    btnReference: $('#btnReference'),
    btnSave: $('#btnSave'),
    modal: $('#modal'),
    modalTitle: $('#modalTitle'),
    modalBody: $('#modalBody'),
    btnLoadReference: $('#btnLoadReference'),
    toast: $('#toast')
  };

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        codes: parsed.codes || {},
        stdins: parsed.stdins || {},
        statuses: parsed.statuses || {},
        submissions: parsed.submissions || {},
        languages: parsed.languages || {}
      };
    } catch (_) {
      return { codes: {}, stdins: {}, statuses: {}, submissions: {}, languages: {} };
    }
  }

  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state.store)); } catch (_) {}
  }

  function codeKey(id, language) {
    return `${id}::${language}`;
  }

  function cStarter(problem) {
    return `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\n/* TODO: ${problem.title}（C11 版本） */\n\nint main(void) {\n    /* TODO: 按题目要求实现并输出 */\n    return 0;\n}\n`;
  }

  function starterFor(problem, language) {
    return language === 'c' ? cStarter(problem) : problem.starter;
  }

  function fileNameFor(language) {
    return language === 'c' ? 'main.c' : 'main.cpp';
  }

  function escapeHtml(text) {
    return String(text == null ? '' : text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function stripInlineCode(html) {
    return String(html == null ? '' : html).replace(/<\/?code\b[^>]*>/gi, '');
  }

  function truncate(text, max = 1600) {
    const s = String(text == null ? '' : text);
    return s.length > max ? s.slice(0, max) + '\n…（已截断）' : s;
  }

  function normalizeLines(text) {
    return String(text == null ? '' : text)
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .split('\n')
      .map((line) => line.replace(/[ \t]+$/g, ''));
  }

  function firstDiff(expected, actual) {
    const e = normalizeLines(expected);
    const a = normalizeLines(actual);
    const max = Math.max(e.length, a.length);
    for (let i = 0; i < max; i += 1) {
      const left = e[i] == null ? '' : e[i];
      const right = a[i] == null ? '' : a[i];
      if (left !== right) {
        return {
          line: i + 1,
          expected: left || '（没有这一行）',
          actual: right || '（没有这一行）'
        };
      }
    }
    return null;
  }

  function currentProblem() {
    return state.problems.find((p) => p.id === state.currentId) || null;
  }

  function statusFor(id) {
    return state.store.statuses[id] || '';
  }

  function setStatus(id, status) {
    if (!id) return;
    if (state.store.statuses[id] === 'AC') return;
    state.store.statuses[id] = status;
    saveStore();
    renderProblemList();
    updateSolvedCount();
  }

  function updateSolvedCount() {
    const total = state.problems.length;
    const solved = state.problems.filter((p) => state.store.statuses[p.id] === 'AC').length;
    els.solvedCount.textContent = `${solved} / ${total}`;
  }

  function difficultyClass(diff) {
    if (diff === '简单') return 'diff diff-easy';
    if (diff === '中等') return 'diff diff-medium';
    return 'diff diff-hard';
  }

  function renderProblemList() {
    const list = state.problems.filter((p) => state.filter === 'all' || p.difficulty === state.filter);
    if (!list.length) {
      els.problemList.innerHTML = '<div class="loading-row">没有符合条件的题目。</div>';
      return;
    }
    els.problemList.innerHTML = list.map((p) => {
      const status = statusFor(p.id);
      const dot = status === 'AC' ? 'ac' : status ? 'try' : '';
      return `
        <button class="problem-item ${p.id === state.currentId ? 'active' : ''}" data-id="${p.id}">
          <span class="problem-no">#${String(p.number).padStart(2, '0')}</span>
          <span class="problem-name-wrap">
            <span class="problem-name">${escapeHtml(p.title)}</span>
            <span class="problem-sub">${escapeHtml(p.source)}</span>
          </span>
          <span class="problem-right">
            <span class="${difficultyClass(p.difficulty)}">${escapeHtml(p.difficulty)}</span>
            <span class="status-dot ${dot}"></span>
          </span>
        </button>`;
    }).join('');
    els.problemList.querySelectorAll('.problem-item').forEach((btn) => {
      btn.addEventListener('click', () => selectProblem(btn.dataset.id));
    });
  }

  function renderProblemMeta(problem) {
    const tags = (problem.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('');
    const tests = problem.tests || [];
    const totalPoints = tests.reduce((sum, t) => sum + (Number(t.points) || 0), 0);
    els.problemMeta.innerHTML = `
      <span class="${difficultyClass(problem.difficulty)}">${escapeHtml(problem.difficulty)}</span>
      <span class="tag">${escapeHtml(problem.source)}</span>
      ${tags}
      <span class="tag">C++17 / C11</span>
      <span class="tag">${tests.length} 个测试点 · ${totalPoints} 分</span>`;
  }

  function renderStatement(problem) {
    els.statementDescEn.innerHTML = stripInlineCode(problem.descriptionEn || problem.description || '');
    els.statementDesc.innerHTML = stripInlineCode(problem.description || '');
    els.statementIO.innerHTML = `
      <div class="io-block"><b>INPUT (EN)</b><div>${stripInlineCode(problem.inputEn || problem.input || 'No input.')}</div></div>
      <div class="io-block"><b>OUTPUT (EN)</b><div>${stripInlineCode(problem.outputEn || problem.output || 'See the required format.')}</div></div>
      <div class="io-block"><b>输入（中文）</b><div>${stripInlineCode(problem.input || '无')}</div></div>
      <div class="io-block"><b>输出（中文）</b><div>${stripInlineCode(problem.output || '按题目要求输出')}</div></div>
      <div class="io-block"><b>提示</b><div>提交后会用多组测试数据自动评测；评测逐行比较，输出行末空格和文末空行会被忽略，其他字符（包括标签、大小写和空格）需与样例输出一致。</div></div>`;
    const tests = (problem.tests || []).slice(0, 1);
    els.statementSamples.innerHTML = tests.map((t, i) => `
      <h3>样例 ${i + 1}</h3>
      <div class="io-block"><b>输入</b><pre>${escapeHtml(t.stdin || '（无输入）')}</pre></div>
      <div class="io-block"><b>输出</b><pre>${escapeHtml(truncate(t.expected, 1200))}</pre></div>
    `).join('') || '<p class="muted">暂无样例。</p>';
  }

  function updateLineNumbers() {
    const lines = els.codeEditor.value.split('\n').length;
    const nums = [];
    for (let i = 1; i <= lines; i += 1) nums.push(i);
    els.lineNumbers.textContent = nums.join('\n');
    els.lineNumbers.scrollTop = els.codeEditor.scrollTop;
  }

  function setEditorCode(code) {
    els.codeEditor.value = code;
    updateLineNumbers();
    els.saveState.textContent = '已保存';
  }

  function selectProblem(id, updateHash = true) {
    if (!state.problems.some((p) => p.id === id)) return;
    if (state.currentId) saveCurrentDraft();
    const problem = state.problems.find((p) => p.id === id);
    state.currentId = id;
    state.currentProblem = problem;
    if (updateHash) history.replaceState(null, '', `#${id}`);

    els.emptyState.classList.add('hidden');
    els.problemView.classList.remove('hidden');
    if (!state.resizerReady) {
      initConsoleResizer();
      state.resizerReady = true;
    }
    els.problemKicker.textContent = `PROBLEM ${String(problem.number).padStart(2, '0')}`;
    els.problemTitle.innerHTML = `${escapeHtml(problem.title)}${problem.titleCn ? `<span class="title-cn">${escapeHtml(problem.titleCn)}</span>` : ''}`;
    renderProblemMeta(problem);
    renderStatement(problem);

    state.language = state.store.languages[id] || 'cpp';
    els.languageSelect.value = state.language;
    els.editorFileName.textContent = fileNameFor(state.language);
    const code = state.store.codes[codeKey(id, state.language)] ?? starterFor(problem, state.language);
    setEditorCode(code);
    const stdin = state.store.stdins[id] ?? ((problem.tests && problem.tests[0] && problem.tests[0].stdin) || '');
    els.stdinInput.value = stdin;
    els.stdinPanel.classList.add('hidden');
    els.consoleBody.classList.remove('hidden');
    state.lastCompileOutput = '';
    state.lastResultHtml = '';
    els.consoleBody.dataset.view = 'result';
    els.consoleBody.innerHTML = '<div class="console-placeholder">点击「运行样例」或「提交评测」查看结果。</div>';
    els.runStats.textContent = '';
    renderProblemList();
    switchConsoleTab('result');
    switchStatementTab('descEn');
  }

  function saveCurrentDraft() {
    if (!state.currentId) return;
    state.store.codes[codeKey(state.currentId, state.language)] = els.codeEditor.value;
    state.store.stdins[state.currentId] = els.stdinInput.value;
    state.store.languages[state.currentId] = state.language;
    saveStore();
  }

  function switchStatementTab(name) {
    document.querySelectorAll('[data-stab]').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.stab === name);
    });
    els.statementDescEn.classList.toggle('hidden', name !== 'descEn');
    els.statementDesc.classList.toggle('hidden', name !== 'desc');
    els.statementIO.classList.toggle('hidden', name !== 'io');
    els.statementSamples.classList.toggle('hidden', name !== 'samples');
  }

  function switchConsoleTab(name) {
    document.querySelectorAll('[data-ctab]').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.ctab === name);
    });
    const showStdin = name === 'stdin';
    els.stdinPanel.classList.toggle('hidden', !showStdin);
    els.consoleBody.classList.toggle('hidden', showStdin);
    if (showStdin) return;

    if (name === 'compile') {
      els.consoleBody.innerHTML = state.lastCompileOutput
        ? `<div class="error-box">${escapeHtml(state.lastCompileOutput)}</div>`
        : '<div class="console-placeholder">提交后这里显示编译器输出。</div>';
    } else if (name === 'result') {
      els.consoleBody.innerHTML = state.lastResultHtml
        || '<div class="console-placeholder">点击「运行样例」或「提交评测」查看结果。</div>';
    }
  }

  function verdictHtml(verdict) {
    return `<span class="verdict verdict-${escapeHtml(verdict)}">${escapeHtml(verdict)}</span>`;
  }

  function setBusy(busy) {
    state.busy = busy;
    [els.btnRun, els.btnSubmit].forEach((btn) => { btn.disabled = busy; });
  }

  async function postJson(url, payload) {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      let message = `HTTP ${response.status}`;
      try {
        const j = await response.json();
        message = j.message || message;
      } catch (_) {}
      throw new Error(message);
    }
    return response.json();
  }

  async function runSample() {
    const problem = currentProblem();
    if (!problem || state.busy) return;
    setBusy(true);
    els.consoleBody.classList.remove('hidden');
    els.stdinPanel.classList.add('hidden');
    switchConsoleTab('result');
    els.consoleBody.dataset.view = 'run';
    els.consoleBody.innerHTML = '<div class="console-placeholder">正在编译并运行…</div>';
    els.runStats.textContent = 'RUNNING';
    try {
      const res = await postJson('/api/run', {
        code: els.codeEditor.value,
        stdin: els.stdinInput.value,
        taskId: problem.id,
        language: state.language
      });
      renderRunResult(res);
      if (res.ok) setStatus(problem.id, '尝试');
    } catch (err) {
      els.consoleBody.innerHTML = `<div class="error-box">请求失败：${escapeHtml(err.message)}</div>`;
      els.runStats.textContent = 'ERROR';
    } finally {
      setBusy(false);
    }
  }

  function renderRunResult(res) {
    if (!res.ok) {
      const html = `
        <div class="verdict-row">${verdictHtml('CE')}<span class="verdict-sub">${escapeHtml(res.message || '')}</span></div>
        <div class="error-box">${escapeHtml(res.compileOutput || res.message || '编译失败')}</div>`;
      els.consoleBody.dataset.view = 'compile';
      els.runStats.textContent = 'CE';
      state.lastCompileOutput = res.compileOutput || res.message || '编译失败';
      state.lastResultHtml = html;
      els.consoleBody.innerHTML = html;
      return;
    }
    const timed = res.timedOut;
    const verdict = timed ? 'TLE' : (res.exitCode === 0 ? 'OK' : 'RE');
    els.consoleBody.dataset.view = 'run';
    els.runStats.textContent = `${res.elapsedMs} ms`;
    state.lastCompileOutput = res.compileOutput || '';
    const html = `
      <div class="verdict-row">
        <span class="verdict verdict-${verdict === 'OK' ? 'AC' : verdict}">${verdict === 'OK' ? '运行成功' : verdict}</span>
        <span class="verdict-sub">退出码 ${res.exitCode} · ${res.elapsedMs} ms</span>
      </div>
      <div class="error-box">${escapeHtml(res.stdout || '（程序没有输出）')}${res.stderr ? '\n[stderr]\n' + escapeHtml(res.stderr) : ''}</div>`;
    state.lastResultHtml = html;
    els.consoleBody.innerHTML = html;
  }

  async function submit() {
    const problem = currentProblem();
    if (!problem || state.busy) return;
    setBusy(true);
    els.consoleBody.classList.remove('hidden');
    els.stdinPanel.classList.add('hidden');
    switchConsoleTab('result');
    els.consoleBody.dataset.view = 'judge';
    els.consoleBody.innerHTML = '<div class="console-placeholder">正在编译并运行全部测试…</div>';
    els.runStats.textContent = 'JUDGING';
    try {
      const res = await postJson('/api/judge', {
        code: els.codeEditor.value,
        taskId: problem.id,
        language: state.language
      });
      renderJudgeResult(res);
      if (res.ok && res.verdict === 'AC') {
        state.store.statuses[problem.id] = 'AC';
        saveStore();
        renderProblemList();
        updateSolvedCount();
        toast('Accepted！这题已通过。');
      } else {
        setStatus(problem.id, '尝试');
      }
    } catch (err) {
      els.consoleBody.innerHTML = `<div class="error-box">请求失败：${escapeHtml(err.message)}</div>`;
      els.runStats.textContent = 'ERROR';
    } finally {
      setBusy(false);
    }
  }

  function renderJudgeResult(res) {
    if (!res.ok) {
      const html = `
        <div class="verdict-row">${verdictHtml('CE')}<span class="verdict-sub">${escapeHtml(res.message || '')}</span></div>
        <div class="error-box">${escapeHtml(res.compileOutput || res.message || '编译失败')}</div>`;
      els.consoleBody.dataset.view = 'compile';
      els.runStats.textContent = 'CE';
      state.lastCompileOutput = res.compileOutput || res.message || '编译失败';
      state.lastResultHtml = html;
      els.consoleBody.innerHTML = html;
      return;
    }
    els.consoleBody.dataset.view = 'judge';
    els.runStats.textContent = `${res.score}/${res.maxScore} 分 · ${res.elapsedMs} ms`;
    state.lastCompileOutput = res.compileOutput || '';
    const rows = (res.tests || []).map((t) => {
      const diff = t.verdict === 'WA' ? firstDiff(t.expected, t.actual) : null;
      const diffHtml = diff ? `
        <div class="diff-hint">
          <b>首个不同：第 ${diff.line} 行</b><br>
          期望：<code>${escapeHtml(truncate(diff.expected, 240))}</code><br>
          你的：<code>${escapeHtml(truncate(diff.actual, 240))}</code>
        </div>` : '';
      const body = t.verdict === 'AC' ? '' : `
        <div class="test-body">
          ${diffHtml}
          ${t.stdin ? `<div class="test-cols"><div><label>STDIN</label><pre>${escapeHtml(t.stdin)}</pre></div><div></div></div>` : ''}
          <div class="test-cols">
            <div><label>EXPECTED</label><pre>${escapeHtml(truncate(t.expected, 2200))}</pre></div>
            <div><label>YOUR OUTPUT</label><pre>${escapeHtml(truncate(t.actual || '（无输出）', 2200))}</pre></div>
          </div>
        </div>`;
      return `
        <div class="test-row">
          <div class="test-head">
            ${verdictHtml(t.verdict)}
            <span class="test-name">${escapeHtml(t.name)}</span>
            <span class="test-time">+${t.earned}/${t.points}</span>
            <span class="test-time">${t.timeMs} ms</span>
          </div>
          ${body}
        </div>`;
    }).join('');

    const html = `
      <div class="verdict-row">
        ${verdictHtml(res.verdict)}
        <span class="verdict-sub">得分 ${res.score} / ${res.maxScore} · 通过 ${res.passed} / ${res.total} 组测试 · 总耗时 ${res.elapsedMs} ms</span>
      </div>
      <div class="test-list">${rows}</div>`;
    state.lastResultHtml = html;
    els.consoleBody.innerHTML = html;
  }

  async function showReference() {
    const problem = currentProblem();
    if (!problem) return;
    els.modal.classList.remove('hidden');
    els.modalTitle.textContent = `${problem.title} · 参考答案`;
    els.modalBody.textContent = '加载中…';
    try {
      const response = await fetch(`${state.examBase}${problem.reference}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const code = await response.text();
      els.modalBody.textContent = code;
      els.btnLoadReference.onclick = () => {
        setEditorCode(code);
        saveCurrentDraft();
        els.modal.classList.add('hidden');
        toast('参考答案已载入编辑器。');
      };
    } catch (err) {
      els.modalBody.textContent = `无法加载参考答案：${err.message}`;
    }
  }

  function resetCode() {
    const problem = currentProblem();
    if (!problem) return;
    if (!window.confirm('确定恢复初始模板？当前代码会被覆盖。')) return;
    delete state.store.codes[codeKey(problem.id, state.language)];
    saveStore();
    setEditorCode(starterFor(problem, state.language));
    els.saveState.textContent = '已重置';
  }

  function toast(message) {
    els.toast.textContent = message;
    els.toast.classList.remove('hidden');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => els.toast.classList.add('hidden'), 2200);
  }

  async function checkHealth() {
    try {
      const response = await fetch('/api/health');
      const health = await response.json();
      if (health.ok) {
        els.compilerDot.className = 'dot dot-ok';
        els.compilerText.textContent = '编译器就绪';
      } else {
        els.compilerDot.className = 'dot dot-bad';
        els.compilerText.textContent = '未找到 MSVC';
      }
    } catch (_) {
      els.compilerDot.className = 'dot dot-bad';
      els.compilerText.textContent = '请用 start.bat 启动';
    }
  }

  function initConsoleResizer() {
    const HEIGHT_KEY = 'cse120_console_height';
    let dragging = false;
    let startY = 0;
    let startHeight = 240;

    function paneMaxHeight() {
      const pane = document.querySelector('.code-pane');
      return Math.max(140, (pane ? pane.clientHeight : 700) - 190);
    }

    function setConsoleHeight(height, persist = false) {
      const clamped = Math.max(110, Math.min(Math.round(height), paneMaxHeight()));
      els.consoleBody.style.height = `${clamped}px`;
      if (persist) {
        try { localStorage.setItem(HEIGHT_KEY, String(clamped)); } catch (_) {}
      }
    }

    try {
      const saved = Number(localStorage.getItem(HEIGHT_KEY));
      if (saved > 0) setConsoleHeight(saved);
    } catch (_) {}

    els.consoleResizer.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      dragging = true;
      startY = event.clientY;
      startHeight = els.consoleBody.getBoundingClientRect().height;
      els.consoleResizer.classList.add('dragging');
      document.body.classList.add('resizing-console');
      els.consoleResizer.setPointerCapture(event.pointerId);
      event.preventDefault();
    });

    els.consoleResizer.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      const delta = startY - event.clientY;
      setConsoleHeight(startHeight + delta);
    });

    function stopDragging(event) {
      if (!dragging) return;
      dragging = false;
      els.consoleResizer.classList.remove('dragging');
      document.body.classList.remove('resizing-console');
      setConsoleHeight(els.consoleBody.getBoundingClientRect().height, true);
      try { els.consoleResizer.releasePointerCapture(event.pointerId); } catch (_) {}
    }

    els.consoleResizer.addEventListener('pointerup', stopDragging);
    els.consoleResizer.addEventListener('pointercancel', stopDragging);
    window.addEventListener('resize', () => {
      setConsoleHeight(els.consoleBody.getBoundingClientRect().height, true);
    });
  }

  function bindEvents() {
    document.querySelectorAll('[data-stab]').forEach((tab) => {
      tab.addEventListener('click', () => switchStatementTab(tab.dataset.stab));
    });
    document.querySelectorAll('[data-ctab]').forEach((tab) => {
      tab.addEventListener('click', () => switchConsoleTab(tab.dataset.ctab));
    });
    document.querySelectorAll('#filters .filter').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.filter;
        document.querySelectorAll('#filters .filter').forEach((b) => b.classList.toggle('active', b === btn));
        renderProblemList();
      });
    });

    els.btnRun.addEventListener('click', runSample);
    els.btnSubmit.addEventListener('click', submit);
    els.btnReset.addEventListener('click', resetCode);
    els.btnReference.addEventListener('click', showReference);
    els.btnSave.addEventListener('click', () => {
      saveCurrentDraft();
      els.saveState.textContent = '已保存';
      toast('已保存到本地浏览器。');
    });

    let saveTimer = null;
    els.codeEditor.addEventListener('input', () => {
      updateLineNumbers();
      els.saveState.textContent = '未保存';
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        saveCurrentDraft();
        els.saveState.textContent = '已保存';
      }, 700);
    });
    els.codeEditor.addEventListener('scroll', () => {
      els.lineNumbers.scrollTop = els.codeEditor.scrollTop;
    });
    els.languageSelect.addEventListener('change', () => {
      const problem = currentProblem();
      if (!problem || !state.currentId) {
        state.language = els.languageSelect.value;
        els.editorFileName.textContent = fileNameFor(state.language);
        return;
      }
      state.store.codes[codeKey(state.currentId, state.language)] = els.codeEditor.value;
      state.store.languages[state.currentId] = state.language;
      saveStore();

      state.language = els.languageSelect.value === 'c' ? 'c' : 'cpp';
      state.store.languages[state.currentId] = state.language;
      els.editorFileName.textContent = fileNameFor(state.language);
      const code = state.store.codes[codeKey(state.currentId, state.language)]
        ?? starterFor(problem, state.language);
      setEditorCode(code);
      saveCurrentDraft();
      els.runStats.textContent = '';
      state.lastCompileOutput = '';
      state.lastResultHtml = '';
      els.consoleBody.innerHTML = '<div class="console-placeholder">已切换语言，请重新编译运行。</div>';
      toast(state.language === 'c' ? '已切换到 C11。' : '已切换到 C++17。');
    });
    els.codeEditor.addEventListener('keydown', (event) => {
      if (event.key === 'Tab') {
        event.preventDefault();
        const start = els.codeEditor.selectionStart;
        const end = els.codeEditor.selectionEnd;
        els.codeEditor.value = els.codeEditor.value.slice(0, start) + '    ' + els.codeEditor.value.slice(end);
        els.codeEditor.selectionStart = els.codeEditor.selectionEnd = start + 4;
        updateLineNumbers();
        return;
      }
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        if (event.shiftKey) submit(); else runSample();
      }
    });

    els.stdinInput.addEventListener('input', () => {
      if (state.currentId) {
        state.store.stdins[state.currentId] = els.stdinInput.value;
        saveStore();
      }
    });

    document.querySelectorAll('[data-close]').forEach((el) => {
      el.addEventListener('click', () => els.modal.classList.add('hidden'));
    });
    $('#modalClose').addEventListener('click', () => els.modal.classList.add('hidden'));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') els.modal.classList.add('hidden');
    });
  }

  async function init() {
    bindEvents();
    checkHealth();
    if (location.protocol === 'file:') {
      els.problemList.innerHTML = '<div class="loading-row">请双击 start.bat 启动本地服务器后再打开页面。</div>';
      return;
    }
    try {
      const response = await fetch('/api/exam');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      state.problems = data.problems || [];
      state.examBase = data.examBase || '/exam-files/';
      if (data.title) document.title = `${data.title} · ${data.exam || ''}`;
      if (data.review) $('#navReview').href = data.review;
      if (data.quiz) $('#navQuiz').href = data.quiz;
      if (data.calc) $('#navCalc').href = data.calc;
      if (data.reference) $('#navReference').href = data.reference;
      if (data.pdf) $('#navPdf').href = data.pdf;
      updateSolvedCount();
      renderProblemList();
      const hash = decodeURIComponent(location.hash.replace(/^#/, ''));
      const initial = state.problems.some((p) => p.id === hash) ? hash : (state.problems[0] && state.problems[0].id);
      if (initial) selectProblem(initial, false);
    } catch (err) {
      els.problemList.innerHTML = `<div class="loading-row">题库加载失败：${escapeHtml(err.message)}<br>请确认使用 start.bat 启动。</div>`;
    }
  }

  window.addEventListener('hashchange', () => {
    const id = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (id && id !== state.currentId && state.problems.some((p) => p.id === id)) selectProblem(id, false);
  });

  init();
})();
