# AutomataShield: Finite Automata Brute-Force Attack Detection (Web & Cloud Edition)

> **Theory of Computation (TOC) Project**  
> Conversion of `AutomataShield.cpp` into a modern, real-time cybersecurity web application integrated with **Supabase PostgreSQL**.

---

## 🌟 Overview & Key Features

AutomataShield models authentication attempts as a **Deterministic Finite Automaton (DFA)** over the alphabet $\Sigma = \{S, F\}$:
- **$S$**: Successful authentication event (resets the automaton to initial state $q_0$).
- **$F$**: Failed authentication attempt (advances failure count by 1).
- **$q_5$**: Accepting / Final State (Brute-force attack detected; account is locked).

### ✨ Modern Web Enhancements:
1. **Interactive DFA State Machine Visualizer**:
   - Scalable SVG automaton showing states $q_0, q_1, q_2, q_3, q_4, q_5$.
   - Standard TOC formal convention: $q_5$ rendered with double concentric circles (Accepting State).
   - Real-time animated pulse ring, edge traversal indicators, and threat level color-coding (Emerald $\to$ Cyan $\to$ Blue $\to$ Amber $\to$ Orange $\to$ Crimson).
2. **Accessible Authentication Gateway**:
   - Built following modern web guidelines (WCAG-compliant semantic forms, visible labels, single-column scanning, 48px touch targets, error validation on `blur` with instant clearing on typing).
   - Real-time login feedback banner showing exact state transitions (e.g. $q_2 \xrightarrow{F} q_3$).
   - Sound synthesis using the native Web Audio API (success chime, failure buzz, brute-force alarm sirens).
3. **One-Click Attack Simulator**:
   - "Simulate Brute Force" trigger that fires rapid failed login attempts to watch the automaton transition step-by-step into $q_5$ in real-time.
4. **Security Operations Center (SOC) Dashboard**:
   - Live metrics: Total users, Active accounts ($q_0$), At-risk accounts ($q_1-q_4$), Locked accounts ($q_5$).
   - Searchable, filterable accounts table with failure progress meter ($0/5$ to $5/5$) and administrative "Reset DFA / Unlock" actions.
5. **SIEM Security Audit Logs**:
   - Real-time event logging replacing `security_logs.txt`.
   - Filter by risk rating (Low, Medium, High, Critical) or search by user.
   - Export audit logs to **CSV** or **JSON** for reports.
6. **Academic Theory of Computation (TOC) Hub**:
   - Mathematical 5-tuple formal definition: $M = (Q, \Sigma, \delta, q_0, F)$.
   - Complete State Transition Function ($\delta$) table.
   - Formal language $L(M) = \{ w \in \{S, F\}^* \mid w \text{ contains substring } F^5 \}$ and regular expression $(S|F)^* FFFFF (S|F)^*$.
   - Interactive String Tester: type any custom sequence like `F F S F F F F F` and watch the automaton process the tape.
7. **Supabase Cloud Integration + Offline Sandbox**:
   - Direct integration with Supabase database tables (`users` and `security_logs`).
   - Seamless fallback to LocalStorage sandbox mode with pre-seeded demo accounts (`test1`, `test2`, `test3`) if Supabase is not yet connected.
   - Built-in In-App Supabase Settings Modal with 1-click SQL schema copying and connection tester.

---

## 🚀 Quick Start

### 1. Run the Development Server
The application is pre-built and running on:
```bash
npm run dev
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser.

### 2. Connect Your Supabase Project (Optional)
To persist data directly to Supabase PostgreSQL:
1. Open [Supabase.com](https://supabase.com) and create a free project.
2. Navigate to **SQL Editor** in your Supabase dashboard.
3. Open the file `supabase_schema.sql` (or click "Copy SQL Schema" in the web app settings modal) and click **Run**.
4. Navigate to **Project Settings &rarr; API** and copy:
   - **Project URL**
   - **Project API Anon Key**
5. In the AutomataShield web app, click the **Supabase Config** button in the top navigation bar, paste your credentials, and click **Save & Connect**!

---

## 📐 Formal TOC Automaton Specification

| Component | Description |
| :--- | :--- |
| **$Q$** | $\{ q_0, q_1, q_2, q_3, q_4, q_5 \}$ |
| **$\Sigma$** | $\{ S, F \}$ where $S = \text{Success}, F = \text{Failure}$ |
| **$q_0$** | Initial start state ($0$ failed attempts) |
| **$F$** | $\{ q_5 \}$ (Accepting state: 5 consecutive failures &rarr; Attack Detected) |
| **$\delta$** | Transition Function: $\delta(q_i, F) = q_{i+1}$ (for $i < 5$), $\delta(q_5, F) = q_5$, $\delta(q_i, S) = q_0$ (for $i < 5$) |

---

## 📁 Project Structure

```
├── AutomataShield.cpp        # Original C++ source code preserved
├── index.html                # Modern HTML entry point with cybersecurity typography
├── package.json              # Dependencies (React 19, Supabase JS, Lucide, Tailwind v4)
├── supabase_schema.sql       # PostgreSQL DDL schema & seed data for Supabase
├── .env.example              # Environment variables template
├── src/
│   ├── App.jsx               # Root application coordinator
│   ├── main.jsx              # React DOM mounting
│   ├── index.css             # Tailwind styling and custom glow animations
│   ├── lib/
│   │   ├── dfaEngine.js      # Formal TOC Automaton engine & string runner
│   │   ├── supabase.js       # Supabase client + local storage fallback
│   │   └── soundEffects.js   # Web Audio API synthetic security sound effects
│   └── components/
│       ├── Navbar.jsx        # Navigation & quick attack trigger
│       ├── DFAGraph.jsx      # Scalable SVG state machine diagram
│       ├── AuthSimulator.jsx # Accessible WCAG form with real-time DFA status
│       ├── SecurityDashboard.jsx # SOC user metrics and accounts table
│       ├── SecurityLogs.jsx  # Audit log stream with CSV/JSON export
│       ├── TOCExplanation.jsx # Academic theory, 5-tuple, & string runner
│       └── SupabaseSettingsModal.jsx # In-app Supabase connection manager
```

