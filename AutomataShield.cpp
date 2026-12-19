#include <iostream>
#include <fstream>
#include <sstream>
#include <string>
#include <vector>
#include <ctime>
#include <iomanip>
using namespace std;

const int LIMIT = 5;

struct User {
    string name, password;
    int failed;
    bool locked;
};

class DFA {
    int state;
public:
    DFA(int start = 0) 
    { state = start; }

    int failedLogin() {
        if (state < LIMIT) state++;
        return state;
    }

    void successfulLogin() { state = 0; }
    int getState() { return state; }
    bool attackDetected() { return state >= LIMIT; }
};

vector<User> users;

string nowTime() {
    time_t t = time(0);
    tm *lt = localtime(&t);
    stringstream ss;
    ss << put_time(lt, "%Y-%m-%d %H:%M:%S");
    return ss.str();
}

void logEvent(string name, string event, string risk, int state) {
    ofstream file("security_logs.txt", ios::app);
    file << nowTime() << "|" << name << "|" << event << "|"
         << risk << "|q" << state << "\n";
}

void loadUsers() {
    users.clear();
    ifstream file("users.txt");
    string line;
    while (getline(file, line)) {
        stringstream ss(line);
        User u;
        string lockText;
        if (getline(ss, u.name, '|') &&
            getline(ss, u.password, '|') &&
            getline(ss, line, '|') &&
            getline(ss, lockText)) {
            u.failed = stoi(line);
            u.locked = (lockText == "1");
            users.push_back(u);
        }
    }
}

void saveUsers() {
    ofstream file("users.txt");
    for (const User &u : users)
        file << u.name << "|" << u.password << "|" << u.failed
             << "|" << (u.locked ? 1 : 0) << "\n";
}

int findUser(string name) {
    for (int i = 0; i < (int)users.size(); i++)
        if (users[i].name == name) return i;
    return -1;
}

void registerUser() {
    string name, pass;
    cout << "\n--- CREATE ACCOUNT ---\n";
    cout << "Username: ";
    cin >> name;

    if (findUser(name) != -1) {
        cout << "Username already exists.\n";
        return;
    }

    cout << "Password: ";
    cin >> pass;

    User u;
    u.name = name;
    u.password = pass;
    u.failed = 0;
    u.locked = false;
    users.push_back(u);
    saveUsers();
    logEvent(name, "REGISTER", "LOW", 0);
    cout << "Account created successfully.\n";
}

void loginUser() {
    string name, pass;
    cout << "\n--- SECURE LOGIN ---\n";
    cout << "Username: ";
    cin >> name;

    int index = findUser(name);
    if (index == -1) {
        cout << "User not found.\n";
        logEvent(name, "UNKNOWN_USER", "MEDIUM", 0);
        return;
    }

    if (users[index].locked) {
        cout << "ACCOUNT LOCKED: brute-force pattern detected.\n";
        logEvent(name, "LOGIN_BLOCKED", "HIGH", LIMIT);
        return;
    }

    DFA machine(users[index].failed);
    cout << "Password: ";
    cin >> pass;

    if (pass == users[index].password) {
        machine.successfulLogin();
        users[index].failed = 0;
        cout << "\nLOGIN SUCCESSFUL. Welcome, " << name << "!\n";
        cout << "DFA transition: q" << machine.getState()
             << " (reset after success)\n";
        logEvent(name, "SUCCESS", "LOW", machine.getState());
        saveUsers();
    } else {
        int state = machine.failedLogin();
        users[index].failed = state;

        cout << "\nIncorrect password.\n";
        cout << "DFA transition: q" << state << " -> ";
        if (machine.attackDetected()) {
            users[index].locked = true;
            cout << "ATTACK STATE\n";
            cout << "\n*** BRUTE FORCE ATTACK DETECTED ***\n";
            cout << "Account has been locked after " << LIMIT
                 << " consecutive failed attempts.\n";
            logEvent(name, "BRUTE_FORCE_DETECTED", "HIGH", state);
        } else {
            cout << "NORMAL STATE\n";
            cout << "Failed attempts: " << state << "/" << LIMIT << "\n";
            cout << "Risk: " << (state >= 3 ? "WARNING" : "LOW") << "\n";
            logEvent(name, "FAILED", (state >= 3 ? "MEDIUM" : "LOW"), state);
        }
        saveUsers();
    }
}

void showDashboard() {
    int total = 0, locked = 0;
    cout << "\n========== SECURITY DASHBOARD ==========\n";
    cout << left << setw(20) << "USERNAME"
         << setw(18) << "FAILED ATTEMPTS" << "STATUS\n";
    cout << "---------------------------------------\n";

    for (const User &u : users) {
        total++;
        if (u.locked) locked++;
        cout << left << setw(20) << u.name
             << setw(18) << (to_string(u.failed) + "/" + to_string(LIMIT))
             << (u.locked ? "LOCKED - ATTACK" : "ACTIVE") << "\n";
    }

    cout << "---------------------------------------\n";
    cout << "Registered users: " << total << "\n";
    cout << "Locked accounts:  " << locked << "\n";
    cout << "=======================================\n";
}

void showLogs() {
    ifstream file("security_logs.txt");
    string line;
    cout << "\n========== SECURITY EVENT LOGS ==========\n";
    if (!file) {
        cout << "No logs available yet.\n";
        return;
    }
    while (getline(file, line))
        cout << line << "\n";
    cout << "=========================================\n";
}

int main() {
    loadUsers();
    int choice;

    do {
        cout << "\n";
        cout << "========================================\n";
        cout << "          AUTOMATASHIELD (C++)           \n";
        cout << " Finite Automata Login Attack Detection  \n";
        cout << "========================================\n";
        cout << "1. Register User\n";
        cout << "2. Login\n";
        cout << "3. Security Dashboard\n";
        cout << "4. View Security Logs\n";
        cout << "5. TOC / DFA Explanation\n";
        cout << "0. Exit\n";
        cout << "Enter choice: ";
        cin >> choice;

        switch (choice) {
            case 1: registerUser(); break;
            case 2: loginUser(); break;
            case 3: showDashboard(); break;
            case 4: showLogs(); break;
            case 5:
                cout << "\nDFA STATES:\n";
                cout << "q0 = 0 failed attempts\n";
                cout << "q1 = 1 consecutive failure\n";
                cout << "q2 = 2 consecutive failures\n";
                cout << "q3 = 3 consecutive failures (warning)\n";
                cout << "q4 = 4 consecutive failures (high risk)\n";
                cout << "q5 = 5 consecutive failures (attack / locked)\n";
                cout << "\nAlphabet: {S, F}\n";
                cout << "S = successful login, F = failed login\n";
                cout << "A successful login resets the DFA to q0.\n";
                cout << "q5 is the accepting state for the brute-force pattern.\n";
                break;
            case 0:
                cout << "Exiting AutomataShield. Stay secure!\n";
                break;
            default:
                cout << "Invalid choice. Try again.\n";
        }
    } while (choice != 0);

    return 0;
}
