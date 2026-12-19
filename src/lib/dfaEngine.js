/**
 * AutomataShield Theory of Computation (TOC) Deterministic Finite Automaton (DFA)
 * 
 * Formal Definition:
 * M = (Q, Σ, δ, q0, F)
 * 
 * Q = { q0, q1, q2, q3, q4, q5 }
 * Σ = { S, F } where S = Success, F = Failed
 * q0 = Initial State (Zero consecutive failed attempts)
 * F = { q5 } (Accepting State: Brute-Force Attack Detected / Account Locked)
 * 
 * Transition Function δ:
 * δ(qi, F) = qi+1   for 0 <= i < 5
 * δ(q5, F) = q5     (Trap/Absorbing state once locked)
 * δ(qi, S) = q0     for 0 <= i < 5
 * δ(q5, S) = q5     (Cannot log in when in q5 without manual administrator unlock)
 */

export const DFA_STATES = [
  {
    id: 0,
    name: 'q0',
    title: 'Normal / Initial',
    description: '0 consecutive failed attempts. System secure.',
    risk: 'LOW',
    color: '#10b981', // green
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    glowColor: 'rgba(16, 185, 129, 0.5)',
    isAccepting: false
  },
  {
    id: 1,
    name: 'q1',
    title: '1st Failure',
    description: '1 consecutive failed attempt. Likely user typo.',
    risk: 'LOW',
    color: '#06b6d4', // cyan
    badgeClass: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
    glowColor: 'rgba(6, 182, 212, 0.5)',
    isAccepting: false
  },
  {
    id: 2,
    name: 'q2',
    title: '2nd Failure',
    description: '2 consecutive failed attempts. Monitoring pattern.',
    risk: 'LOW',
    color: '#3b82f6', // blue
    badgeClass: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    glowColor: 'rgba(59, 130, 246, 0.5)',
    isAccepting: false
  },
  {
    id: 3,
    name: 'q3',
    title: 'Warning Threshold',
    description: '3 consecutive failed attempts. Elevated suspicion.',
    risk: 'MEDIUM',
    color: '#f59e0b', // amber
    badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    glowColor: 'rgba(245, 158, 11, 0.5)',
    isAccepting: false
  },
  {
    id: 4,
    name: 'q4',
    title: 'High Risk Alert',
    description: '4 consecutive failed attempts. 1 attempt before lockout!',
    risk: 'HIGH',
    color: '#f97316', // orange
    badgeClass: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
    glowColor: 'rgba(249, 115, 22, 0.5)',
    isAccepting: false
  },
  {
    id: 5,
    name: 'q5',
    title: 'Attack Detected / Locked',
    description: 'Accepting state: 5 consecutive failures. Brute force detected.',
    risk: 'CRITICAL',
    color: '#ef4444', // red
    badgeClass: 'bg-rose-500/20 text-rose-400 border-rose-500/40',
    glowColor: 'rgba(239, 68, 68, 0.8)',
    isAccepting: true // TOC Accepting State (double circle)
  }
];

export const MAX_FAILURES = 5;

export class AutomataDFA {
  constructor(initialState = 0) {
    this.state = Math.min(Math.max(0, initialState), MAX_FAILURES);
  }

  getState() {
    return this.state;
  }

  getStateDetails() {
    return DFA_STATES[this.state];
  }

  isAttackDetected() {
    return this.state >= MAX_FAILURES;
  }

  /**
   * Process a failed login attempt (Input: F)
   * δ(qi, F) = qi+1 (for i < 5)
   */
  processFailure() {
    const fromState = this.state;
    if (this.state < MAX_FAILURES) {
      this.state++;
    }
    const toState = this.state;
    const isLocked = this.isAttackDetected();

    return {
      symbol: 'F',
      fromState,
      toState,
      isLocked,
      risk: DFA_STATES[toState].risk,
      event: isLocked ? 'BRUTE_FORCE_DETECTED' : 'LOGIN_FAILED'
    };
  }

  /**
   * Process a successful login attempt (Input: S)
   * δ(qi, S) = q0 (for i < 5)
   */
  processSuccess() {
    const fromState = this.state;
    if (this.state >= MAX_FAILURES) {
      // Locked state requires explicit admin reset
      return {
        symbol: 'S',
        fromState,
        toState: fromState,
        isLocked: true,
        risk: 'CRITICAL',
        event: 'LOGIN_BLOCKED'
      };
    }

    this.state = 0;
    return {
      symbol: 'S',
      fromState,
      toState: 0,
      isLocked: false,
      risk: 'LOW',
      event: 'LOGIN_SUCCESS'
    };
  }

  /**
   * Admin Reset / Unlock
   */
  reset() {
    const from = this.state;
    this.state = 0;
    return {
      fromState: from,
      toState: 0,
      event: 'ACCOUNT_UNLOCKED'
    };
  }

  /**
   * Run simulation over an input string of S and F symbols
   * Returns step-by-step trace and whether string was accepted
   */
  static simulateString(inputString, startState = 0) {
    const symbols = inputString.toUpperCase().replace(/[^SF]/g, '').split('');
    let currentState = startState;
    const trace = [];

    for (let i = 0; i < symbols.length; i++) {
      const sym = symbols[i];
      const prevState = currentState;
      let nextState;

      if (currentState >= MAX_FAILURES) {
        // Locked trap state
        nextState = MAX_FAILURES;
      } else if (sym === 'F') {
        nextState = Math.min(currentState + 1, MAX_FAILURES);
      } else {
        // 'S'
        nextState = 0;
      }

      trace.push({
        step: i + 1,
        input: sym,
        fromState: prevState,
        toState: nextState,
        isAccepted: nextState === MAX_FAILURES
      });

      currentState = nextState;
    }

    return {
      finalState: currentState,
      isAccepted: currentState === MAX_FAILURES,
      trace
    };
  }
}

