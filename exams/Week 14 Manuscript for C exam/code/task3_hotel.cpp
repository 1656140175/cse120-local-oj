// 第三题：Room 与 Reservation 酒店预订系统
// 考点：对象组合/引用已有对象、const 成员函数、封装、动态内存管理
#include <iostream>
#include <string>
using namespace std;

class Room {
private:
    int roomNumber;
    double pricePerNight;

public:
    Room(int no, double price)
        : roomNumber(no), pricePerNight(price) {
    }

    ~Room() {
    }

    int getRoomNumber() const {
        return roomNumber;
    }

    double getPricePerNight() const {
        return pricePerNight;
    }

    // 价格可以修改，但不允许负数
    void setPricePerNight(double price) {
        if (price >= 0.0) {
            pricePerNight = price;
        }
    }

    // 按题目要求输出：Room 808 - 888 RMB
    void print() const {
        cout << "Room " << roomNumber
             << " - " << pricePerNight << " RMB" << endl;
    }
};

class Reservation {
private:
    Room* room;   // 指向已经存在的房间对象，Reservation 不拥有它
    int nights;   // 入住晚数

public:
    Reservation(Room* r, int n)
        : room(r), nights(n > 0 ? n : 1) {
    }

    ~Reservation() {
        // 不 delete room：房间由 main 创建和释放，Reservation 只借用
    }

    void setNights(int n) {
        if (n > 0) {
            nights = n;
        }
    }

    int getNights() const {
        return nights;
    }

    // 总费用 = 晚数 × 房间当前价格
    double calculateTotal() const {
        if (room == nullptr) {
            return 0.0;
        }
        return nights * room->getPricePerNight();
    }

    // 按题目要求输出：房间号 晚数 - 总价 RMB
    void print() const {
        if (room == nullptr) {
            return;
        }
        cout << room->getRoomNumber() << " " << nights
             << " - " << calculateTotal() << " RMB" << endl;
    }
};

int main() {
    // 创建几个房间对象
    Room* r1 = new Room(808, 888);
    Room* r2 = new Room(1206, 1288);
    Room* r3 = new Room(502, 588);

    r1->print();
    r2->print();
    r3->print();

    // 预订 r1，住 3 晚
    Reservation* res = new Reservation(r1, 3);
    cout << "Initial total: " << res->calculateTotal() << " RMB" << endl;

    // 修改房间价格和入住晚数，再计算一次
    r1->setPricePerNight(999);
    res->setNights(5);

    cout << "After changing price and nights:" << endl;
    res->print();

    // Reservation 不拥有 Room，所以先删除 Reservation，再删除 Room
    delete res;
    delete r1;
    delete r2;
    delete r3;

    return 0;
}
