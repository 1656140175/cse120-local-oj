# -*- coding: utf-8 -*-
"""生成 assets/problems.json：题目信息 + 用参考答案运行得到的测试输出。"""
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXAM = ROOT / "exams" / "Week 14 Manuscript for C exam"
CODE = EXAM / "code"
OUT = EXAM / "problems.json"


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
    out = proc.stdout.replace("\r\n", "\n").strip("\n")
    if proc.returncode != 0:
        raise RuntimeError(f"{exe_name} exited with {proc.returncode}: {proc.stderr}")
    return out + "\n"


def skeleton(comment: str) -> str:
    return f"""#include <iostream>
#include <string>
#include <vector>
using namespace std;

// {comment}

int main() {{
    // TODO: 按题目要求创建对象并输出
    return 0;
}}
"""


PROBLEMS = [
    {
        "id": "vehicle",
        "number": 1,
        "title": "Vehicle / Car / Motorbike",
        "difficulty": "中等",
        "tags": ["继承", "多态", "virtual", "override"],
        "source": "Part 2 - 1",
        "description": """
<p>实现 <code>Vehicle</code> 基类和 <code>Car</code>、<code>Motorbike</code> 两个派生类。</p>
<ul>
<li><b>Vehicle</b>：<code>int registrationNumber</code>、<code>string model</code>、<code>double price</code>；构造函数、虚析构函数、<code>virtual void print() const</code>。</li>
<li><b>Car</b>：公有继承 Vehicle，增加 <code>string color</code>；构造函数、析构函数、<code>override print()</code>。</li>
<li><b>Motorbike</b>：公有继承 Vehicle，增加 <code>int engineCapacity</code>；构造函数、析构函数、<code>override print()</code>。</li>
<li>main 中用基类指针数组创建两辆 Car 和一辆 Motorbike，循环调用 <code>print()</code>，最后用 <code>delete</code> 释放。</li>
</ul>
<p><b>固定数据：</b>Car(1001, "Toyota Camry", 210000, "White")、Car(1002, "BMW X5", 680000, "Black")、Motorbike(2001, "Honda CBR", 78000, 600)。</p>
""",
        "input": "无输入（main 中使用固定数据）。",
        "output": "按参考格式输出三辆车的信息，每条之间输出 28 个短横线。",
        "starter": skeleton("TODO: 实现 Vehicle、Car、Motorbike 三个类，并在 main 中使用题目给定的数据"),
        "reference": "code/task1_vehicle.cpp",
        "tests": [{"name": "样例 1", "stdin": ""}],
    },
    {
        "id": "airline",
        "number": 2,
        "title": "Airline Reservation",
        "difficulty": "中等",
        "tags": ["类设计", "封装", "vector", "对象指针"],
        "source": "Part 2 - 2",
        "description": """
<p>实现机票预订系统。</p>
<ul>
<li><b>Passenger</b>：护照号 <code>passportNumber</code>、姓名 <code>name</code>；构造函数、析构函数、setter/getter、<code>print()</code>。</li>
<li><b>Flight</b>：航班号、目的地、票价，以及已登记乘客集合；构造函数、析构函数、<code>purchaseTicket(Passenger*)</code>、<code>print()</code>。</li>
<li>Flight 只保存乘客指针，不拥有 Passenger 对象；main 负责 delete 乘客。</li>
</ul>
<p><b>固定数据：</b>Alice(E12345678)、Bob(E87654321)、Carol(E13572468)；航班 CA1234，北京，1250 RMB。三名乘客都购买机票。</p>
""",
        "input": "无输入（main 中使用固定数据）。",
        "output": "先输出三行购票信息，再输出航班信息和乘客列表。",
        "starter": skeleton("TODO: 实现 Passenger 和 Flight 类，并在 main 中使用题目给定的数据"),
        "reference": "code/task2_airline.cpp",
        "tests": [{"name": "样例 1", "stdin": ""}],
    },
    {
        "id": "hotel",
        "number": 3,
        "title": "Hotel Reservation",
        "difficulty": "中等",
        "tags": ["对象组合", "指针", "const", "封装"],
        "source": "Part 2 - 3",
        "description": """
<p>实现酒店预订系统。</p>
<ul>
<li><b>Room</b>：房间号、每晚价格；构造函数、析构函数、setter/getter；输出格式 <code>Room 808 - 888 RMB</code>。</li>
<li><b>Reservation</b>：引用一个已经存在的 Room 对象，保存入住晚数；可以修改晚数；<code>calculateTotal()</code> 返回晚数 × 当前房价；<code>print()</code> 输出 <code>房间号 晚数 - 总价 RMB</code>。</li>
<li>Reservation 不创建也不销毁 Room。</li>
</ul>
<p><b>固定数据：</b>Room(808, 888)、Room(1206, 1288)、Room(502, 588)；预订 808 号房 3 晚；之后把 808 房价改为 999，并把晚数改为 5。</p>
""",
        "input": "无输入（main 中使用固定数据）。",
        "output": "输出三个房间、初始总价、修改后的预订信息。",
        "starter": skeleton("TODO: 实现 Room 和 Reservation 类，并在 main 中使用题目给定的数据"),
        "reference": "code/task3_hotel.cpp",
        "tests": [{"name": "样例 1", "stdin": ""}],
    },
    {
        "id": "library",
        "number": 4,
        "title": "Library Management",
        "difficulty": "较难",
        "tags": ["所有权", "vector", "动态内存", "输入输出"],
        "source": "Part 2 - 4",
        "description": """
<p>实现图书馆管理系统。</p>
<ul>
<li><b>Book</b>：ID、书名、出版年份、可借数量；构造函数、析构函数、getter；<code>setAvailableCopies()</code> 不允许负数；输出格式 <code>书名: 年份 (available: 5)</code>。</li>
<li><b>Library</b>：名称、地址、联系电话、藏书集合；构造函数、析构函数、<code>addBook()</code>、<code>removeBook()</code>、<code>print()</code>。</li>
<li>Library 拥有加入的 Book，析构函数和 removeBook 负责 delete，避免内存泄漏。</li>
</ul>
<p><b>固定数据：</b>4 本书，ID 1~4。程序询问要删除的书号，输入 0 结束。</p>
""",
        "input": "若干书号，每行一个；输入 0 结束。样例输入：2、4、0。",
        "output": "先输出删除前的馆藏，再输出删除后的馆藏。",
        "starter": skeleton("TODO: 实现 Book 和 Library 类，并在 main 中使用题目给定的数据"),
        "reference": "code/task4_library.cpp",
        "tests": [
            {"name": "样例 1（删除 2、4）", "stdin": "2\n4\n0\n"},
            {"name": "样例 2（删除 1）", "stdin": "1\n0\n"},
        ],
    },
    {
        "id": "clock",
        "number": 5,
        "title": "Clock Class",
        "difficulty": "简单",
        "tags": ["类", "构造函数", "getter", "格式化输出"],
        "source": "理论题 8 / 10 改编",
        "description": """
<p>实现 <code>Clock</code> 类，包含 private 数据成员 <code>hour</code>、<code>minute</code>、<code>second</code>，以及：</p>
<ul>
<li>构造函数 <code>Clock(int h, int m, int s)</code>；</li>
<li>getter：<code>getHour()</code>、<code>getMin()</code>、<code>getSec()</code>；</li>
<li><code>print()</code>：按 <code>HH:MM:SS</code> 输出，不足两位补 0。</li>
</ul>
<p>main 创建 <code>Clock c(9, 5, 7)</code>，调用 <code>print()</code>，再输出 <code>c.getHour():c.getMin():c.getSec()</code>。</p>
""",
        "input": "无输入。",
        "output": "第一行 09:05:07，第二行 9:5:7。",
        "starter": skeleton("TODO: 实现 Clock 类（hour/minute/second、构造函数、getter、print）"),
        "reference": "code/extra_clock.cpp",
        "tests": [{"name": "样例 1", "stdin": ""}],
    },
    {
        "id": "point",
        "number": 6,
        "title": "Point Operator+",
        "difficulty": "简单",
        "tags": ["运算符重载", "operator+"],
        "source": "理论题 12 / 13 改编",
        "description": """
<p>实现 <code>Point</code> 类，包含 private 的 <code>x</code>、<code>y</code>，以及：</p>
<ul>
<li>构造函数 <code>Point(int x = 0, int y = 0)</code>；</li>
<li>重载二元运算符 <code>+</code>：两个点坐标分别相加，返回新的 Point；</li>
<li><code>print()</code>：输出 <code>(x, y)</code>。</li>
</ul>
<p>main 中 <code>Point a(1,2), b(3,4); Point c = a + b; c.print();</code></p>
""",
        "input": "无输入。",
        "output": "(4, 6)",
        "starter": skeleton("TODO: 实现 Point 类和 operator+，main 中使用题目给定的数据"),
        "reference": "code/extra_point.cpp",
        "tests": [{"name": "样例 1", "stdin": ""}],
    },
    {
        "id": "login",
        "number": 7,
        "title": "Login Class",
        "difficulty": "简单",
        "tags": ["构造函数", "析构函数", "getter/setter"],
        "source": "理论题 10 改编",
        "description": """
<p>实现 <code>Login</code> 类，包含 private 的 <code>username</code>、<code>password</code>，以及：</p>
<ul>
<li>构造函数初始化两个成员；析构函数；</li>
<li><code>getUsername()</code>、<code>getPassword()</code>；</li>
<li><code>setUsername()</code>、<code>setPassword()</code>；</li>
<li><code>print()</code> 输出 <code>username password</code>。</li>
</ul>
<p>main 创建 <code>Login user("alice", 1234)</code>，调用 print，随后把密码改为 5678 再输出用户名和密码。</p>
""",
        "input": "无输入。",
        "output": "alice 1234\n对应修改后的 alice 5678",
        "starter": skeleton("TODO: 实现 Login 类（构造函数、析构函数、getter/setter、print）"),
        "reference": "code/extra_login.cpp",
        "tests": [{"name": "样例 1", "stdin": ""}],
    },
    {
        "id": "fruit",
        "number": 8,
        "title": "Fruit / Lemon / Apple",
        "difficulty": "中等",
        "tags": ["继承", "虚函数", "运算符重载"],
        "source": "理论题 20 改编",
        "description": """
<p>实现 <code>Fruit</code> 基类与 <code>Lemon</code>、<code>Apple</code> 两个公有派生类。</p>
<ul>
<li>Fruit：<code>name</code>、<code>price</code>、构造函数、虚析构、getter、<code>virtual print()</code>。</li>
<li>Lemon：增加 <code>weight</code>；构造函数、析构函数、<code>getWeight()</code>、<code>print()</code>；重载 <code>+</code> 返回两个柠檬重量之和的新 Lemon。</li>
<li>Apple：增加 <code>colour</code>；构造函数、析构函数、<code>getColour()</code>、<code>print()</code>。</li>
</ul>
<p>main 中创建两个 Lemon（0.2 kg、0.3 kg）和一个红色 Apple，输出它们及重量之和。</p>
""",
        "input": "无输入。",
        "output": "按参考格式输出两个柠檬、一个苹果和相加后的柠檬。",
        "starter": skeleton("TODO: 实现 Fruit、Lemon、Apple 类及 Lemon 的 operator+"),
        "reference": "code/extra_fruit.cpp",
        "tests": [{"name": "样例 1", "stdin": ""}],
    },
    {
        "id": "dynamic",
        "number": 9,
        "title": "new / delete Integer",
        "difficulty": "简单",
        "tags": ["动态内存", "new", "delete"],
        "source": "理论题 21 / 22",
        "description": """
<p>用 <code>new</code> 动态分配一个 <code>int</code>，赋值为 100，输出它的值，然后用 <code>delete</code> 释放内存。</p>
<p>要求：必须真正使用 <code>new</code> 和 <code>delete</code>，不能只写 <code>cout &lt;&lt; 100</code>。</p>
""",
        "input": "无输入。",
        "output": "100",
        "starter": skeleton("TODO: 使用 new 分配一个 int，赋值为 100，输出后 delete"),
        "reference": "code/extra_dynamic.cpp",
        "tests": [{"name": "样例 1", "stdin": ""}],
    },
    {
        "id": "student",
        "number": 10,
        "title": "Student Encapsulation",
        "difficulty": "简单",
        "tags": ["封装", "private", "setter/getter"],
        "source": "理论题 9 改编",
        "description": """
<p>下面的代码有问题：<code>ID</code> 是 private，main 不能直接 <code>s.ID = 1001</code>。请修复它：</p>
<ul>
<li>保持 <code>ID</code> 为 private；</li>
<li>提供 public 的 <code>setID(int)</code> 和 <code>getID()</code>；</li>
<li>main 中创建 Student，设置 ID 为 1001，并输出。</li>
</ul>
""",
        "input": "无输入。",
        "output": "1001",
        "starter": skeleton("TODO: 修复 Student 类，提供 setID/getID，保持 ID 为 private"),
        "reference": "code/extra_student.cpp",
        "tests": [{"name": "样例 1", "stdin": ""}],
    },
]

for problem in PROBLEMS:
    for test in problem["tests"]:
        test["expected"] = run_reference(
            str(Path(problem["reference"]).with_suffix(".exe").name),
            test["stdin"],
        )

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps({"problems": PROBLEMS}, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Wrote {OUT} with {len(PROBLEMS)} problems")
