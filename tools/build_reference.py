# -*- coding: utf-8 -*-
"""生成 reference.html：把所有标准代码（含中文注释）嵌入一个 HTML。"""
from pathlib import Path
from html import escape

ROOT = Path(__file__).resolve().parents[1]
EXAM = ROOT / "exams" / "Week 14 Manuscript for C exam"
CODE = EXAM / "code"
OUT = EXAM / "reference.html"

FILES = [
    ("Task 1 · Vehicle / Car / Motorbike", "task1_vehicle.cpp", "继承、多态、virtual、override、虚析构、new/delete"),
    ("Task 2 · Passenger / Flight", "task2_airline.cpp", "类设计、封装、getter/setter、对象指针、vector"),
    ("Task 3 · Room / Reservation", "task3_hotel.cpp", "对象组合、引用已有对象、const 成员函数、动态内存"),
    ("Task 4 · Book / Library", "task4_library.cpp", "所有权、vector、动态内存、输入输出"),
    ("Extra · Clock", "extra_clock.cpp", "构造函数、getter、格式化输出"),
    ("Extra · Point operator+", "extra_point.cpp", "运算符重载"),
    ("Extra · Login", "extra_login.cpp", "构造函数、析构函数、getter/setter"),
    ("Extra · Fruit / Lemon / Apple", "extra_fruit.cpp", "继承、虚函数、运算符重载"),
    ("Extra · new / delete", "extra_dynamic.cpp", "动态内存"),
    ("Extra · Student encapsulation", "extra_student.cpp", "封装、private、setter/getter"),
]

EN_SUMMARY = {
    "task1_vehicle.cpp": "Inheritance and runtime polymorphism with Vehicle, Car, and Motorbike: virtual print/destructor, base-pointer array, and new/delete.",
    "task2_airline.cpp": "Passenger/Flight reservation: Flight stores non-owning Passenger pointers; main deletes the passengers.",
    "task3_hotel.cpp": "Room/Reservation: Reservation borrows an existing Room and computes nights × the current room price.",
    "task4_library.cpp": "Book/Library: Library owns its books and deletes them in removeBook() and its destructor.",
    "extra_clock.cpp": "Clock class: constructor, getters, and formatted HH:MM:SS output.",
    "extra_point.cpp": "Point class: overload binary operator+ and print coordinates.",
    "extra_login.cpp": "Login class: constructor, destructor, getters/setters, and print.",
    "extra_fruit.cpp": "Fruit/Lemon/Apple inheritance with virtual print and Lemon operator+.",
    "extra_dynamic.cpp": "Dynamic allocation with new, output, and delete.",
    "extra_student.cpp": "Student encapsulation: private ID with public setID/getID.",
}

sections = []
toc = []
for i, (title, filename, tags) in enumerate(FILES, 1):
    code = (CODE / filename).read_text(encoding="utf-8")
    toc.append(f'<a href="#code-{i}">{i:02d} · {escape(title)}</a>')
    sections.append(f"""
<section class="review-section" id="code-{i}">
  <h2>{i:02d} · {escape(title)}</h2>
  <p style="color:var(--muted);margin-top:-6px;">{escape(tags)}</p>
  <div class="ans-en"><b>English:</b> {escape(EN_SUMMARY[filename])}</div>
  <details open>
    <summary class="qa-q"><span class="qa-num">CODE</span><span>{escape(filename)} · 点击折叠/展开</span></summary>
    <pre>{escape(code)}</pre>
  </details>
</section>""")

html = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Standard Code Reference · 标准代码参考</title>
  <link rel="stylesheet" href="../../assets/styles.css">
</head>
<body class="review-page">
  <header class="topbar">
    <div class="brand">
      <div class="brand-mark">C++</div>
      <div>
        <div class="brand-title">CSE120 // CODE</div>
        <div class="brand-sub">Standard reference · 中文注释</div>
      </div>
    </div>
    <nav class="nav">
      <a href="../../index.html">题库 / Problems</a>
      <a href="quiz.html">理论测验 / Quiz</a>
      <a href="calc.html">计算题 / Calc</a>
      <a href="review.html">复习资料 / Review</a>
      <a class="active" href="reference.html">标准代码 / Code</a>
      <a href="Week%2014%20Manuscript%20for%20C%20%20%20exam.pdf" target="_blank" rel="noopener">原版 PDF</a>
    </nav>
    <div class="top-status"><span class="dot dot-ok"></span><span>Reference solutions</span></div>
  </header>

  <main class="review-shell">
    <section class="review-hero">
      <div class="eyebrow">STANDARD CODE REFERENCE</div>
      <h1>标准代码参考</h1>
      <div class="review-title-cn">Standard Code Reference</div>
      <p>以下代码覆盖 Part 2 的四道编程题和六道额外练习，均带中文注释。建议先自己写，再对照参考；考试时注意类定义末尾的分号、private 访问、虚析构和对象所有权。</p>
      <p>Reference solutions with Chinese comments; each section also includes a short English summary.</p>
      <p class="review-title-en">参考代码 + 中英说明 · Reference solutions with bilingual notes</p>
      <div class="review-toc">{''.join(toc)}</div>
    </section>
    {''.join(sections)}
  </main>
</body>
</html>
"""
OUT.write_text(html, encoding="utf-8")
print(f"Wrote {OUT}")
