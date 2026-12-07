// 第二题：Passenger 与 Flight 机票预订系统
// 考点：类的设计、构造函数/析构函数、封装、getter/setter、对象指针、vector
#include <iostream>
#include <string>
#include <vector>
using namespace std;

class Passenger {
private:
    string passportNumber;
    string name;

public:
    Passenger(const string& passport, const string& n)
        : passportNumber(passport), name(n) {
    }

    ~Passenger() {
    }

    // setters
    void setPassportNumber(const string& passport) {
        passportNumber = passport;
    }

    void setName(const string& n) {
        name = n;
    }

    // getters
    string getPassportNumber() const {
        return passportNumber;
    }

    string getName() const {
        return name;
    }

    void print() const {
        cout << "Passenger: " << name
             << " (passport: " << passportNumber << ")" << endl;
    }
};

class Flight {
private:
    string flightNumber;
    string destination;
    double ticketPrice;
    // Flight 只记录乘客指针，不拥有 Passenger 对象；
    // Passenger 由 main 创建和释放，避免重复 delete。
    vector<Passenger*> passengers;

public:
    Flight(const string& no, const string& dest, double price)
        : flightNumber(no), destination(dest), ticketPrice(price) {
    }

    ~Flight() {
        // 不 delete passengers：乘客对象的生命周期由 main 管理
    }

    // 为一名乘客购买机票；成功返回 true
    bool purchaseTicket(Passenger* p) {
        if (p == nullptr) {
            return false;
        }
        passengers.push_back(p);
        cout << p->getName() << " purchased a ticket for flight "
             << flightNumber << endl;
        return true;
    }

    // 显示航班信息和所有已登记乘客
    void print() const {
        cout << "\nFlight information" << endl;
        cout << "Flight number: " << flightNumber << endl;
        cout << "Destination: " << destination << endl;
        cout << "Ticket price: " << ticketPrice << " RMB" << endl;
        cout << "Registered passengers:" << endl;

        if (passengers.empty()) {
            cout << "  (none)" << endl;
        } else {
            for (const Passenger* p : passengers) {
                p->print();
            }
        }
    }
};

int main() {
    // 动态创建乘客对象
    Passenger* p1 = new Passenger("E12345678", "Alice");
    Passenger* p2 = new Passenger("E87654321", "Bob");
    Passenger* p3 = new Passenger("E13572468", "Carol");

    // 动态创建航班对象
    Flight* flight = new Flight("CA1234", "Beijing", 1250.0);

    // 添加几名乘客
    flight->purchaseTicket(p1);
    flight->purchaseTicket(p2);
    flight->purchaseTicket(p3);

    // 显示航班和乘客信息
    flight->print();

    // 先删除 Flight，再删除 Passenger；
    // Flight 不拥有乘客，因此不会发生重复释放。
    delete flight;
    delete p1;
    delete p2;
    delete p3;

    return 0;
}
