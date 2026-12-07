// 额外练习：Clock 类（封装、构造函数、getter、格式化输出）
// 从标准输入读取 hour minute second，输出格式化时间和原始 getter 值。
#include <iostream>
#include <iomanip>
using namespace std;

class Clock {
private:
    int hour;
    int minute;
    int second;

public:
    Clock(int h, int m, int s) : hour(h), minute(m), second(s) {}

    int getHour() const { return hour; }
    int getMin() const { return minute; }
    int getSec() const { return second; }

    // 输出 HH:MM:SS，不足两位补 0
    void print() const {
        cout << setfill('0') << setw(2) << hour << ":"
             << setw(2) << minute << ":"
             << setw(2) << second << endl;
    }
};

int main() {
    int h, m, s;
    if (cin >> h >> m >> s) {
        Clock c(h, m, s);
        c.print();
        cout << c.getHour() << ":" << c.getMin() << ":" << c.getSec() << endl;
    }
    return 0;
}
