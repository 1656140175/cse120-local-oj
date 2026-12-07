// 额外练习：new / delete 动态分配一个整数
// 输入一个整数，动态分配后输出。
#include <iostream>
using namespace std;

int main() {
    int value;
    if (cin >> value) {
        int* p = new int(value); // 在堆上分配一个 int，并初始化
        cout << *p << endl;      // 输出该值
        delete p;                // 释放内存，避免内存泄漏
        p = nullptr;
    }
    return 0;
}
