// 额外练习：Point 类的 operator+ 重载
// 从标准输入读取两个点 x1 y1 x2 y2，输出相加后的点。
#include <iostream>
using namespace std;

class Point {
private:
    int x;
    int y;

public:
    Point(int x = 0, int y = 0) : x(x), y(y) {}

    // 成员函数形式重载二元运算符 +
    Point operator+(const Point& other) const {
        return Point(x + other.x, y + other.y);
    }

    void print() const {
        cout << "(" << x << ", " << y << ")" << endl;
    }
};

int main() {
    int x1, y1, x2, y2;
    if (cin >> x1 >> y1 >> x2 >> y2) {
        Point a(x1, y1);
        Point b(x2, y2);
        Point c = a + b;
        c.print();
    }
    return 0;
}
