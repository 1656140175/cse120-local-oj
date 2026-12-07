// 额外练习：Fruit / Lemon / Apple 继承与运算符重载
// 输入：name price weight1 weight2
#include <iostream>
#include <string>
using namespace std;

class Fruit {
protected:
    string name;
    double price;

public:
    Fruit(const string& n, double p) : name(n), price(p) {}

    // 基类析构函数用 virtual，保证通过基类指针删除派生类对象时正确析构
    virtual ~Fruit() {}

    string getName() const { return name; }
    double getPrice() const { return price; }

    virtual void print() const {
        cout << name << " - " << price << " RMB" << endl;
    }
};

class Lemon : public Fruit {
private:
    double weight; // 单位：kg

public:
    Lemon(const string& n, double p, double w)
        : Fruit(n, p), weight(w) {}

    ~Lemon() override {}

    double getWeight() const { return weight; }

    // 两个柠檬的重量相加，返回新的 Lemon 对象
    Lemon operator+(const Lemon& other) const {
        return Lemon(name, price, weight + other.weight);
    }

    void print() const override {
        Fruit::print();
        cout << "Lemon weight: " << weight << " kg" << endl;
    }
};

class Apple : public Fruit {
private:
    string colour;

public:
    Apple(const string& n, double p, const string& c)
        : Fruit(n, p), colour(c) {}

    ~Apple() override {}

    string getColour() const { return colour; }

    void print() const override {
        Fruit::print();
        cout << "Apple colour: " << colour << endl;
    }
};

int main() {
    string name;
    double price, w1, w2;
    if (cin >> name >> price >> w1 >> w2) {
        Lemon l1(name, price, w1);
        Lemon l2(name, price, w2);
        Apple a("Apple", 3.2, "Red");

        Lemon sum = l1 + l2;

        l1.print();
        l2.print();
        a.print();
        cout << "Sum of two lemons:" << endl;
        sum.print();
    }
    return 0;
}
