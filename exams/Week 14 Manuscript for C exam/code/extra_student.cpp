// 额外练习：修复 Student 类的封装错误
// 原错误：ID 是 private，main 中不能直接 s.ID = 1001；
// 解决：提供 public 的 setter/getter。输入一个 ID 并输出。
#include <iostream>
using namespace std;

class Student {
private:
    int ID;

public:
    Student() : ID(0) {}

    void setID(int id) {
        ID = id;
    }

    int getID() const {
        return ID;
    }
};

int main() {
    int id;
    if (cin >> id) {
        Student s;
        s.setID(id);
        cout << s.getID() << endl;
    }
    return 0;
}
