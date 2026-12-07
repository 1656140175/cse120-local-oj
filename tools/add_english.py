# -*- coding: utf-8 -*-
"""为题库补充原始英文题目描述（试卷为英文）。"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXAM = ROOT / "exams" / "Week 14 Manuscript for C exam"
PATH = EXAM / "problems.json"

EN = {
    "vehicle": {
        "descriptionEn": """
<p>Write a C++ program to implement inheritance and polymorphism using the following classes: <code>Vehicle</code>, <code>Car</code>, and <code>Motorbike</code>.</p>
<ul>
<li>Implement a base class <b>Vehicle</b> with the following: <code>int registration number</code>, a data member <code>model</code> of type <code>string</code>, and <code>double price</code>. Implement a constructor to initialize the data members, a destructor, and a virtual member function <code>print()</code>.</li>
<li>Implement derived class <b>Car</b> that inherits class Vehicle. The additional data member is <code>color</code> of type <code>string</code>. For class Car include a constructor, a destructor, and override the <code>print()</code> function.</li>
<li>Implement derived class <b>Motorbike</b> that inherits class Vehicle. The additional data member is <code>engineCapacity</code> of type <code>int</code>. For class Motorbike include a constructor, a destructor, and override the <code>print()</code> function.</li>
<li>In <code>main()</code>: create two objects of class Car and one object of class Motorbike. Call the <code>print()</code> function. Delete all objects.</li>
</ul>
<p><b>Fixed data used by the tests:</b> Car(1001, "Toyota Camry", 210000, "White"), Car(1002, "BMW X5", 680000, "Black"), Motorbike(2001, "Honda CBR", 78000, 600).</p>
""",
        "inputEn": "No input. The fixed data is created in <code>main()</code>.",
        "outputEn": "Print the information of the three vehicles, separated by a line of 28 hyphens.",
    },
    "airline": {
        "descriptionEn": """
<p>Write a C++ program to implement an airline ticket reservation system using the following classes: class <b>Passenger</b> and class <b>Flight</b>.</p>
<ul>
<li>Class <b>Passenger</b> has a passport number and name. Implement a constructor, setters and getter methods for accessing passenger information, and a destructor.</li>
<li>Class <b>Flight</b> has a flight number, destination, and ticket price. Implement a method for purchasing a ticket for a passenger. Implement a constructor, a destructor, and a method for displaying flight information and all registered passengers.</li>
<li>In <code>main()</code>: create a few objects of class Passenger and one object of class Flight. Add several passengers to the flight. Call the <code>print()</code> function to show passengers on a flight and information about the flight. Delete all objects.</li>
</ul>
<p><b>Fixed data used by the tests:</b> Alice (E12345678), Bob (E87654321), Carol (E13572468); flight CA1234 to Beijing, ticket price 1250 RMB.</p>
""",
        "inputEn": "No input. The fixed data is created in <code>main()</code>.",
        "outputEn": "Print the ticket purchases, then the flight information and all registered passengers.",
    },
    "hotel": {
        "descriptionEn": """
<p>Write a C++ program for managing hotel reservations using the following classes: class <b>Room</b> and class <b>Reservation</b>.</p>
<ul>
<li>Class <b>Room</b> has a room number and a price per night, which are specified when the room is created and can be retrieved. It is possible to change the price per night. A room is displayed in the following format: <code>Room 808 - 888 RMB</code>. Implement a constructor, setters and getter methods for accessing room information, and a destructor.</li>
<li>Class <b>Reservation</b> refers to an existing Room object and contains the number of nights, which is specified when the reservation is created. It is possible to change the number of nights. A reservation provides functionality for calculating the total accommodation cost (as the product of the number of nights and the current room price) and displaying reservation information (in the format <code>room_ number_of_nights - total_price RMB</code>). A reservation does not create a room; instead, it uses an already existing room object and is not responsible for destroying it.</li>
<li>In <code>main()</code>: create a few objects of class Room and one object of class Reservation. Then, the total accommodation cost is displayed. Next, change the room's price per night and the reservation's number of nights, and call the <code>print()</code> function to show the reservation. Delete all objects.</li>
</ul>
<p><b>Fixed data used by the tests:</b> Room(808, 888), Room(1206, 1288), Room(502, 588); reservation for room 808 for 3 nights; then change the price to 999 and the number of nights to 5.</p>
""",
        "inputEn": "No input. The fixed data is created in <code>main()</code>.",
        "outputEn": "Print the three rooms, the initial total, and the updated reservation information.",
    },
    "library": {
        "descriptionEn": """
<p>Write a C++ program for managing a library using the following classes: class <b>Book</b> and class <b>Library</b>.</p>
<ul>
<li>Class <b>Book</b> has an ID, a title, the year of publication, and the number of available copies, which are specified when the book is created and can be retrieved. It is possible to change the number of available copies, provided that this number cannot be negative. A book is displayed in the following format: <code>Name_of_the_book: year_of_publication (available: 5)</code>.</li>
<li>Class <b>Library</b> has a name, address, contact number, and a collection of books. Implement a constructor to initialize its data members, a destructor, a <code>print()</code> function, and methods for adding and removing books from the library.</li>
<li>In <code>main()</code>: create a few objects of class Book and one object of class Library. Add books to the library. Ask the user which books should be deleted from the library. Delete books and update the selection of books in the library, call the <code>print()</code> function to show the current available books in the library. Delete all objects.</li>
</ul>
<p><b>Fixed data used by the tests:</b> four books with IDs 1-4. The program reads book IDs to remove; input 0 ends the input.</p>
""",
        "inputEn": "Several book IDs, one per line. Enter 0 to finish. Sample input: 2, 4, 0.",
        "outputEn": "Print the collection before removal, then the collection after removal.",
    },
    "clock": {
        "descriptionEn": """
<p>Implement a class <code>Clock</code> with private data members <code>hour</code>, <code>minute</code>, and <code>second</code>, plus:</p>
<ul>
<li>a constructor <code>Clock(int h, int m, int s)</code>;</li>
<li>getters <code>getHour()</code>, <code>getMin()</code>, and <code>getSec()</code>;</li>
<li><code>print()</code> that prints <code>HH:MM:SS</code> with leading zeros.</li>
</ul>
<p>In <code>main()</code>, create <code>Clock c(9, 5, 7)</code>, call <code>print()</code>, then print <code>c.getHour():c.getMin():c.getSec()</code>.</p>
""",
        "inputEn": "No input.",
        "outputEn": "First line: 09:05:07. Second line: 9:5:7.",
    },
    "point": {
        "descriptionEn": """
<p>Implement a class <code>Point</code> with private <code>x</code> and <code>y</code>, plus:</p>
<ul>
<li>a constructor <code>Point(int x = 0, int y = 0)</code>;</li>
<li>an overloaded binary operator <code>+</code> that adds the coordinates and returns a new Point;</li>
<li><code>print()</code> that prints <code>(x, y)</code>.</li>
</ul>
<p>In <code>main()</code>: <code>Point a(1,2), b(3,4); Point c = a + b; c.print();</code></p>
""",
        "inputEn": "No input.",
        "outputEn": "(4, 6)",
    },
    "login": {
        "descriptionEn": """
<p>Implement a class <code>Login</code> with private <code>username</code> and <code>password</code>, plus:</p>
<ul>
<li>a constructor that initializes both members and a destructor;</li>
<li><code>getUsername()</code> and <code>getPassword()</code>;</li>
<li><code>setUsername()</code> and <code>setPassword()</code>;</li>
<li><code>print()</code> that prints <code>username password</code>.</li>
</ul>
<p>In <code>main()</code>, create <code>Login user("alice", 1234)</code>, call print, change the password to 5678, then print the username and password again.</p>
""",
        "inputEn": "No input.",
        "outputEn": "alice 1234, then alice 5678.",
    },
    "fruit": {
        "descriptionEn": """
<p>Implement a base class <code>Fruit</code> and two publicly derived classes, <code>Lemon</code> and <code>Apple</code>.</p>
<ul>
<li>Fruit: <code>name</code>, <code>price</code>, constructor, virtual destructor, getters, and <code>virtual print()</code>.</li>
<li>Lemon: additional <code>weight</code>; constructor, destructor, <code>getWeight()</code>, <code>print()</code>; overload <code>+</code> to return a new Lemon whose weight is the sum of the two Lemons.</li>
<li>Apple: additional <code>colour</code>; constructor, destructor, <code>getColour()</code>, <code>print()</code>.</li>
</ul>
<p>In <code>main()</code>, create two Lemons (0.2 kg and 0.3 kg) and one red Apple, then print them and the sum of the two Lemons.</p>
""",
        "inputEn": "No input.",
        "outputEn": "Print the two lemons, the apple, and the combined lemon.",
    },
    "dynamic": {
        "descriptionEn": """
<p>Use <code>new</code> to dynamically allocate one <code>int</code>, assign the value 100, print the value, and release the allocated memory with <code>delete</code>.</p>
<p>You must actually use <code>new</code> and <code>delete</code>; do not just print 100.</p>
""",
        "inputEn": "No input.",
        "outputEn": "100",
    },
    "student": {
        "descriptionEn": """
<p>The following code has an error: <code>ID</code> is private, so <code>s.ID = 1001</code> is not allowed in <code>main()</code>. Fix it:</p>
<ul>
<li>keep <code>ID</code> private;</li>
<li>provide public <code>setID(int)</code> and <code>getID()</code>;</li>
<li>in <code>main()</code>, create a Student, set the ID to 1001, and print it.</li>
</ul>
""",
        "inputEn": "No input.",
        "outputEn": "1001",
    },
}

data = json.loads(PATH.read_text(encoding="utf-8"))
for problem in data["problems"]:
    problem.update(EN.get(problem["id"], {}))
PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Updated English descriptions in {PATH}")
