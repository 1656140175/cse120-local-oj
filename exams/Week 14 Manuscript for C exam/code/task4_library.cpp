// 第四题：Book 与 Library 图书馆管理系统
// 考点：封装、对象集合、所有权、动态内存、输入输出格式
#include <iostream>
#include <string>
#include <vector>
using namespace std;

class Book {
private:
    int id;
    string title;
    int year;
    int availableCopies;

public:
    Book(int i, const string& t, int y, int copies)
        : id(i), title(t), year(y), availableCopies(copies < 0 ? 0 : copies) {
    }

    ~Book() {
    }

    int getId() const {
        return id;
    }

    string getTitle() const {
        return title;
    }

    int getYear() const {
        return year;
    }

    int getAvailableCopies() const {
        return availableCopies;
    }

    // 可借数量不能为负数；非法输入时保持原值
    void setAvailableCopies(int copies) {
        if (copies < 0) {
            cout << "Available copies cannot be negative." << endl;
            return;
        }
        availableCopies = copies;
    }

    // 题目要求格式：Name_of_the_book: year (available: 5)
    void print() const {
        cout << title << ": " << year
             << " (available: " << availableCopies << ")" << endl;
    }
};

class Library {
private:
    string name;
    string address;
    string contactNumber;
    // Library 拥有这些 Book 对象：addBook 接管所有权，
    // 析构函数和 removeBook 负责 delete，避免内存泄漏。
    vector<Book*> books;

public:
    Library(const string& n, const string& a, const string& c)
        : name(n), address(a), contactNumber(c) {
    }

    ~Library() {
        for (Book* b : books) {
            delete b;
        }
        books.clear();
    }

    // 添加一本书，Library 接管该指针的所有权
    void addBook(Book* b) {
        if (b != nullptr) {
            books.push_back(b);
        }
    }

    // 按 ID 删除一本书；找到后释放对象并从集合中移除
    bool removeBook(int id) {
        for (size_t i = 0; i < books.size(); ++i) {
            if (books[i]->getId() == id) {
                delete books[i];
                books.erase(books.begin() + i);
                return true;
            }
        }
        return false;
    }

    // 显示图书馆信息和当前所有藏书
    void print() const {
        cout << "\nLibrary: " << name << endl;
        cout << "Address: " << address << endl;
        cout << "Contact: " << contactNumber << endl;
        cout << "Books:" << endl;

        if (books.empty()) {
            cout << "  (no books)" << endl;
        } else {
            for (const Book* b : books) {
                b->print();
            }
        }
    }
};

int main() {
    // Library 动态创建
    Library* lib = new Library("City Library",
                               "No. 1 Reading Road",
                               "010-12345678");

    // 创建几本书并加入图书馆；加入后由 Library 拥有
    lib->addBook(new Book(1, "C++ Primer", 2013, 5));
    lib->addBook(new Book(2, "Effective C++", 2005, 3));
    lib->addBook(new Book(3, "Clean Code", 2008, 4));
    lib->addBook(new Book(4, "The C++ Programming Language", 2013, 2));

    cout << "Before removal:" << endl;
    lib->print();

    // 让用户输入要删除的书号，输入 0 结束
    cout << "\nEnter book IDs to remove (0 to finish): " << endl;
    int id;
    while (cin >> id && id != 0) {
        if (lib->removeBook(id)) {
            cout << "Book " << id << " removed." << endl;
        } else {
            cout << "Book " << id << " not found." << endl;
        }
    }

    cout << "\nAfter removal:" << endl;
    lib->print();

    // delete lib 会调用 Library 析构函数，释放馆藏中剩余的书
    delete lib;

    return 0;
}
