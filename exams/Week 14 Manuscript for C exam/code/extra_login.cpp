// 额外练习：Login 类（构造函数、析构函数、getter/setter）
// 输入：username password newPassword
#include <iostream>
#include <string>
using namespace std;

class Login {
private:
    string username;
    int password;

public:
    Login(const string& u, int p) : username(u), password(p) {}

    ~Login() {}

    string getUsername() const { return username; }
    int getPassword() const { return password; }

    void setUsername(const string& u) { username = u; }
    void setPassword(int p) { password = p; }

    void print() const {
        cout << username << " " << password << endl;
    }
};

int main() {
    string username;
    int password, newPassword;
    if (cin >> username >> password >> newPassword) {
        Login user(username, password);
        user.print();
        user.setPassword(newPassword);
        cout << user.getUsername() << " " << user.getPassword() << endl;
    }
    return 0;
}
