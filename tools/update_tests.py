# -*- coding: utf-8 -*-
"""为题库增加多组测试数据、分值，并重新生成 expected 输出。"""
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXAM = ROOT / "exams" / "Week 14 Manuscript for C exam"
CODE = EXAM / "code"
PATH = EXAM / "problems.json"

UPDATES = {
    "vehicle": {
        "score": 100,
        "tests": [{"name": "测试点 #1 · 固定数据", "stdin": "", "points": 100}],
    },
    "airline": {
        "score": 100,
        "tests": [{"name": "测试点 #1 · 固定数据", "stdin": "", "points": 100}],
    },
    "hotel": {
        "score": 100,
        "tests": [{"name": "测试点 #1 · 固定数据", "stdin": "", "points": 100}],
    },
    "library": {
        "score": 100,
        "tests": [
            {"name": "测试点 #1 · 删除 2、4", "stdin": "2\n4\n0\n", "points": 25},
            {"name": "测试点 #2 · 删除 1", "stdin": "1\n0\n", "points": 25},
            {"name": "测试点 #3 · 删除 3", "stdin": "3\n0\n", "points": 25},
            {"name": "测试点 #4 · 不删除", "stdin": "0\n", "points": 25},
        ],
    },
    "clock": {
        "score": 100,
        "description": """
<p>实现 <code>Clock</code> 类，包含 private 数据成员 <code>hour</code>、<code>minute</code>、<code>second</code>，以及构造函数、getter 和 <code>print()</code>。从标准输入读取三个整数 <code>h m s</code>，输出 <code>HH:MM:SS</code>，再输出 <code>h:m:s</code>。</p>
""",
        "descriptionEn": """
<p>Implement a class <code>Clock</code> with private data members <code>hour</code>, <code>minute</code>, and <code>second</code>, plus a constructor, getters, and <code>print()</code>. Read three integers <code>h m s</code> from standard input; print <code>HH:MM:SS</code>, then print <code>h:m:s</code>.</p>
""",
        "input": "一行三个整数：h m s。",
        "inputEn": "One line with three integers: h m s.",
        "output": "第一行 HH:MM:SS（补零），第二行 h:m:s。",
        "outputEn": "First line HH:MM:SS with leading zeros; second line h:m:s.",
        "tests": [
            {"name": "测试点 #1", "stdin": "9 5 7\n", "points": 34},
            {"name": "测试点 #2", "stdin": "23 59 59\n", "points": 33},
            {"name": "测试点 #3", "stdin": "0 0 0\n", "points": 33},
        ],
    },
    "point": {
        "score": 100,
        "description": """
<p>实现 <code>Point</code> 类并重载二元运算符 <code>+</code>。从标准输入读取 <code>x1 y1 x2 y2</code>，输出两个点相加后的坐标 <code>(x, y)</code>。</p>
""",
        "descriptionEn": """
<p>Implement class <code>Point</code> and overload the binary operator <code>+</code>. Read <code>x1 y1 x2 y2</code> from standard input and print the sum as <code>(x, y)</code>.</p>
""",
        "input": "一行四个整数：x1 y1 x2 y2。",
        "inputEn": "One line with four integers: x1 y1 x2 y2.",
        "output": "相加后的点，格式 (x, y)。",
        "outputEn": "The sum point in the form (x, y).",
        "tests": [
            {"name": "测试点 #1", "stdin": "1 2 3 4\n", "points": 34},
            {"name": "测试点 #2", "stdin": "0 0 0 0\n", "points": 33},
            {"name": "测试点 #3", "stdin": "-1 5 2 -3\n", "points": 33},
        ],
    },
    "login": {
        "score": 100,
        "description": """
<p>实现 <code>Login</code> 类（构造函数、析构函数、getter/setter）。从标准输入读取 <code>username password newPassword</code>，先输出原用户名和密码，修改密码后再输出一次。</p>
""",
        "descriptionEn": """
<p>Implement class <code>Login</code> (constructor, destructor, getters/setters). Read <code>username password newPassword</code> from standard input; print the original username and password, then change the password and print again.</p>
""",
        "input": "一行：username password newPassword。",
        "inputEn": "One line: username password newPassword.",
        "output": "两行：修改前和修改后的 username password。",
        "outputEn": "Two lines: username password before and after the change.",
        "tests": [
            {"name": "测试点 #1", "stdin": "alice 1234 5678\n", "points": 34},
            {"name": "测试点 #2", "stdin": "bob 999 111\n", "points": 33},
            {"name": "测试点 #3", "stdin": "carol 42 42\n", "points": 33},
        ],
    },
    "fruit": {
        "score": 100,
        "description": """
<p>实现 <code>Fruit</code>、<code>Lemon</code>、<code>Apple</code> 继承体系，并为 Lemon 重载 <code>+</code>。从标准输入读取 <code>name price weight1 weight2</code>，创建两个 Lemon 和一个固定 Apple，输出它们及两个柠檬相加后的结果。</p>
""",
        "descriptionEn": """
<p>Implement <code>Fruit</code>, <code>Lemon</code>, and <code>Apple</code>, and overload <code>+</code> for Lemon. Read <code>name price weight1 weight2</code> from standard input; create two Lemons and one fixed Apple, then print them and the sum of the two Lemons.</p>
""",
        "input": "一行：name price weight1 weight2。",
        "inputEn": "One line: name price weight1 weight2.",
        "output": "两个柠檬、一个苹果、以及重量相加后的柠檬。",
        "outputEn": "The two lemons, the apple, and the combined lemon.",
        "tests": [
            {"name": "测试点 #1", "stdin": "Lemon 5.5 0.2 0.3\n", "points": 34},
            {"name": "测试点 #2", "stdin": "Lemon 4 1.5 2.5\n", "points": 33},
            {"name": "测试点 #3", "stdin": "Lime 2 0.1 0.1\n", "points": 33},
        ],
    },
    "dynamic": {
        "score": 100,
        "description": """
<p>从标准输入读取一个整数，用 <code>new</code> 动态分配一个 <code>int</code> 保存它，输出该值，再用 <code>delete</code> 释放。</p>
""",
        "descriptionEn": """
<p>Read one integer from standard input, use <code>new</code> to dynamically allocate an <code>int</code> holding it, print the value, and release the memory with <code>delete</code>.</p>
""",
        "input": "一个整数。",
        "inputEn": "One integer.",
        "output": "该整数。",
        "outputEn": "The integer.",
        "tests": [
            {"name": "测试点 #1", "stdin": "100\n", "points": 34},
            {"name": "测试点 #2", "stdin": "-5\n", "points": 33},
            {"name": "测试点 #3", "stdin": "0\n", "points": 33},
        ],
    },
    "student": {
        "score": 100,
        "description": """
<p>修复 <code>Student</code> 的封装错误：ID 保持 private，提供 public 的 setID/getID。从标准输入读取一个 ID，设置并输出。</p>
""",
        "descriptionEn": """
<p>Fix the encapsulation error in <code>Student</code>: keep ID private and provide public setID/getID. Read one ID from standard input, set it, and print it.</p>
""",
        "input": "一个整数 ID。",
        "inputEn": "One integer ID.",
        "output": "该 ID。",
        "outputEn": "The ID.",
        "tests": [
            {"name": "测试点 #1", "stdin": "1001\n", "points": 34},
            {"name": "测试点 #2", "stdin": "42\n", "points": 33},
            {"name": "测试点 #3", "stdin": "0\n", "points": 33},
        ],
    },
}


def run_reference(exe_name: str, stdin: str) -> str:
    exe = CODE / exe_name
    proc = subprocess.run(
        [str(exe)],
        input=stdin,
        text=True,
        capture_output=True,
        encoding="utf-8",
        errors="replace",
    )
    if proc.returncode != 0:
        raise RuntimeError(f"{exe_name} exited with {proc.returncode}: {proc.stderr}")
    return proc.stdout.replace("\r\n", "\n").strip("\n") + "\n"


data = json.loads(PATH.read_text(encoding="utf-8"))
for problem in data["problems"]:
    update = UPDATES.get(problem["id"])
    if not update:
        continue
    for key, value in update.items():
        if key == "tests":
            tests = []
            for test in value:
                tests.append({
                    "name": test["name"],
                    "stdin": test["stdin"],
                    "points": test["points"],
                    "expected": run_reference(
                        str(Path(problem["reference"]).with_suffix(".exe").name),
                        test["stdin"],
                    ),
                })
            problem["tests"] = tests
        else:
            problem[key] = value

PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Updated tests and points in {PATH}")
