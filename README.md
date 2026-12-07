# CSE120 本地 OOP 训练场（可复用版）

**Programming Principles II — OOP · 编程原则 II — 面向对象编程**

![preview](docs/preview.png)

这是一个本地运行的“洛谷风格” C/C++ 在线评测网站，支持：

- 题库列表、难度、标签、通过状态
- C++17 / C11 切换（MSVC 编译）
- 运行样例、提交评测
- 多组测试点、按测试点给分（满分 100）
- 结果面板可拖动上拉/下调，历史高度会自动记住
- Vehicle / Airline 使用关键信息校验（标签和空格不强制）；Hotel / Library 等按题目格式逐行比较
- AC / WA / CE / TLE / RE 判定，WA 会显示“首个不同”的行
- 理论选择题、计算题、复习资料、标准代码参考
- 所有代码和题目都在本地，不需要联网

## 从 GitHub 克隆

```bash
git clone https://github.com/1656140175/cse120-local-oj.git
cd cse120-local-oj
npm start
```

然后打开 <http://127.0.0.1:8123/>。也可以直接双击 `start.bat`。

> **PDF 说明：** 由于课程资料版权原因，原版 `Week 14 Manuscript for C exam.pdf`
> 没有上传到 GitHub。把 PDF 放回下面的路径即可，服务器会自动识别并在页面上显示
> “原版 PDF”链接：
>
> `exams/Week 14 Manuscript for C exam/Week 14 Manuscript for C   exam.pdf`

## 目录结构

```text
exam/
├─ server.js                 # 可复用的本地评测服务器
├─ start.bat                 # 双击启动并打开浏览器
├─ config.json               # 当前启用哪一套试卷
├─ index.html                # 题库 / 代码评测主页
├─ assets/                   # 前端 CSS、JS
├─ exams/
│  └─ Week 14 Manuscript for C exam/
│     ├─ Week 14 Manuscript for C   exam.pdf
│     ├─ problems.json       # 题目、测试点、分值、参考答案路径
│     ├─ review.html         # 全部理论题（英文原题 + 中文解析）
│     ├─ quiz.html           # 理论选择题（自动评分）
│     ├─ calc.html           # 计算题 / 输出预测题（自动评分）
│     ├─ reference.html      # 标准代码（详细中文注释）
│     └─ code/               # 四道编程题 + 六道额外练习的参考代码
└─ tools/                    # 生成题库/参考代码 HTML 的脚本
```

**服务器与试卷是分开的**：`server.js`、`start.bat`、`index.html`、`assets/` 是平台；具体试卷放在 `exams/<试卷名>/`。以后换课程或换试卷时，只需要新建一个试卷文件夹并修改 `config.json`，服务器本身不用改。

## 启动

双击 `start.bat`，或在当前目录运行：

```bat
node server.js
```

然后打开 <http://127.0.0.1:8123/>。

需要安装：

- Node.js
- Visual Studio 的“使用 C++ 的桌面开发”工作负载（提供 MSVC `cl.exe`）

服务器会自动通过 `vswhere` 查找 Visual Studio；如果找不到，页面右上角会显示“未找到 MSVC”。

## 换一套试卷 / 以后复用

1. 在 `exams/` 下新建文件夹，例如 `exams/My New Exam/`。
2. 放入 `problems.json`（可以复制现有文件改题目和测试）。
3. 放入 PDF、`review.html`、`quiz.html`、`calc.html`、`reference.html`、`code/`。
4. 修改根目录 `config.json`：

```json
{
  "activeExam": "My New Exam",
  "siteTitle": "CSE120 // LOCAL OJ",
  "siteSubtitle": "OOP 期末复习 · 本地评测"
}
```

5. 重启 `server.js`。

`problems.json` 的关键字段：

```json
{
  "id": "vehicle",
  "number": 1,
  "title": "Vehicle / Car / Motorbike",
  "difficulty": "中等",
  "tags": ["继承", "多态"],
  "source": "Part 2 - 1",
  "description": "中文题目描述（HTML）",
  "descriptionEn": "English original task (HTML)",
  "input": "中文输入说明",
  "inputEn": "English input description",
  "output": "中文输出说明",
  "outputEn": "English output description",
  "starter": "C++ 初始模板",
  "reference": "code/task1_vehicle.cpp",
  "tests": [
    {
      "name": "测试点 #1",
      "stdin": "",
      "points": 100,
      "expected": "参考输出"
    }
  ]
}
```

测试点分值之和建议为 100；服务器会按测试点计算得分，前端显示每个测试点得分。

## C / C++ 支持

编辑器左上角可以选择：

- `C++17`：保存为 `main.cpp`，使用 `cl /EHsc /std:c++17 /utf-8`
- `C11`：保存为 `main.c`，使用 `cl /TC /std:c11 /utf-8`

两种语言共用同一套测试数据。C 语言提交也可以获得 AC。

## 注意

- 本机 `.c` 文件默认由 RobotC 打开。不要直接双击 `q2.c` 之类的文件；请从题库或 `reference.html` 打开。
- 服务器只监听 `127.0.0.1`，仅本机使用。
- 评测是本地编译运行，提交的代码会以当前用户权限执行；不要运行来源不明的代码。
