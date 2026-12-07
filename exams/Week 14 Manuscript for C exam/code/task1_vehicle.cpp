// 第一题：Vehicle、Car、Motorbike 的继承与多态
// 考点：基类/派生类、构造函数初始化列表、virtual 函数、override、虚析构、new/delete
#include <iostream>
#include <string>
using namespace std;

class Vehicle {
protected:
    // registration number 使用 int；model 使用 string；price 使用 double
    int registrationNumber;
    string model;
    double price;

public:
    Vehicle(int reg, const string& m, double p)
        : registrationNumber(reg), model(m), price(p) {
    }

    // 基类析构函数必须是 virtual，否则 delete 基类指针时不会调用派生类析构函数
    virtual ~Vehicle() {
    }

    // virtual + 基类指针/引用 = 运行时多态
    virtual void print() const {
        cout << "Registration: " << registrationNumber
             << ", Model: " << model
             << ", Price: " << price << " RMB" << endl;
    }
};

class Car : public Vehicle {
private:
    string color;

public:
    Car(int reg, const string& m, double p, const string& c)
        : Vehicle(reg, m, p), color(c) {
    }

    ~Car() override {
    }

    void print() const override {
        Vehicle::print();                 // 先输出基类部分
        cout << "Car color: " << color << endl;
    }
};

class Motorbike : public Vehicle {
private:
    int engineCapacity;

public:
    Motorbike(int reg, const string& m, double p, int ec)
        : Vehicle(reg, m, p), engineCapacity(ec) {
    }

    ~Motorbike() override {
    }

    void print() const override {
        Vehicle::print();
        cout << "Engine capacity: " << engineCapacity << "cc" << endl;
    }
};

int main() {
    // 用基类指针数组保存不同派生类对象，体现多态
    Vehicle* vehicles[3];
    vehicles[0] = new Car(1001, "Toyota Camry", 210000, "White");
    vehicles[1] = new Car(1002, "BMW X5", 680000, "Black");
    vehicles[2] = new Motorbike(2001, "Honda CBR", 78000, 600);

    cout << "\n--- Vehicle information ---" << endl;
    for (int i = 0; i < 3; ++i) {
        vehicles[i]->print();             // 动态绑定：实际调用 Car/Motorbike 的 print()
        cout << "----------------------------" << endl;
    }

    // 通过基类指针释放对象；虚析构保证派生类析构也被调用
    for (int i = 0; i < 3; ++i) {
        delete vehicles[i];
        vehicles[i] = nullptr;
    }

    return 0;
}
