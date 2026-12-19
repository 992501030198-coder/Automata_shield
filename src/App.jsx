import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import DFAGraph from './components/DFAGraph';
import AuthSimulator from './components/AuthSimulator';
import SecurityDashboard from './components/SecurityDashboard';
import SecurityLogs from './components/SecurityLogs';
import TOCExplanation from './components/TOCExplanation';
import SupabaseSettingsModal from './components/SupabaseSettingsModal';

import { AutomataDFA, MAX_FAILURES } from './lib/dfaEngine';
import {
  fetchAllUsers,
  registerNewUser,
  findUserByUsername,
  updateUserState,
  unlockUserAccount,
  fetchSecurityLogs,
  logSecurityEvent,
  clearAllLogs,
  getSupabaseCredentials,
  testSupabaseConnection,
  subscribeToRealtimeChanges
} from './lib/supabase';
import { playAlarmSound, playFailureSound, playSuccessSound } from './lib/soundEffects';

export default function App() {
  const [activeTab, setActiveTab] = useState('auth');
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [isSupabaseConnected, setIsSupabaseConnected] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // DFA State Machine Visualizer state
  const [currentDFAState, setCurrentDFAState] = useState(0);
  const [lastTransition, setLastTransition] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);

  // Load data on startup
  const refreshData = async () => {
    const creds = getSupabaseCredentials();
    if (creds.isConfigured) {
      const test = await testSupabaseConnection();
      setIsSupabaseConnected(test.success);
    } else {
      setIsSupabaseConnected(false);
    }

    const usersRes = await fetchAllUsers();
    setUsers(usersRes.data || []);

    const logsRes = await fetchSecurityLogs();
    setLogs(logsRes.logs || []);
  };

  useEffect(() => {
    refreshData();
    const unsubscribe = subscribeToRealtimeChanges(
      () => fetchAllUsers().then((res) => setUsers(res.data || [])),
      () => fetchSecurityLogs().then((res) => setLogs(res.logs || []))
    );
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // Login Attempt Handler
  const handleLoginAttempt = async (username, password) => {
    const cleanUser = username.trim().toLowerCase();
    const user = await findUserByUsername(cleanUser);

    if (!user) {
      await logSecurityEvent(
        cleanUser,
        'UNKNOWN_USER',
        'MEDIUM',
        `q${currentDFAState}`,
        'Attempted login with non-existent username'
      );
      await refreshData();
      return { success: false, state: currentDFAState, message: 'User not found in system' };
    }

    if (user.is_locked || (user.failed_attempts || 0) >= MAX_FAILURES) {
      setCurrentDFAState(MAX_FAILURES);
      setLastTransition({
        symbol: 'F',
        fromState: MAX_FAILURES,
        toState: MAX_FAILURES,
        isLocked: true
      });

      await logSecurityEvent(
        cleanUser,
        'LOGIN_BLOCKED',
        'CRITICAL',
        'q5',
        'Login rejected: account is in locked attack state (q5)'
      );
      await refreshData();
      return { success: false, state: MAX_FAILURES, isLocked: true, user };
    }

    const dfa = new AutomataDFA(user.failed_attempts || 0);

    // Check credentials
    if (user.password === password) {
      // SUCCESSFUL LOGIN
      const transition = dfa.processSuccess();
      setCurrentDFAState(0);
      setLastTransition(transition);

      await updateUserState(cleanUser, { failed_attempts: 0, is_locked: false });
      await logSecurityEvent(
        cleanUser,
        'LOGIN_SUCCESS',
        'LOW',
        'q0',
        'Authentication verified. DFA state reset to q0'
      );

      await refreshData();
      return { success: true, state: 0, user };
    } else {
      // FAILED LOGIN
      const transition = dfa.processFailure();
      setCurrentDFAState(transition.toState);
      setLastTransition(transition);

      await updateUserState(cleanUser, {
        failed_attempts: transition.toState,
        is_locked: transition.isLocked
      });

      await logSecurityEvent(
        cleanUser,
        transition.isLocked ? 'BRUTE_FORCE_DETECTED' : 'LOGIN_FAILED',
        transition.risk,
        `q${transition.toState}`,
        transition.isLocked
          ? `Consecutive failure threshold reached (${MAX_FAILURES}/${MAX_FAILURES}). Account locked in q5.`
          : `Password mismatch. Failed attempt ${transition.toState}/${MAX_FAILURES}.`
      );

      await refreshData();
      return {
        success: false,
        state: transition.toState,
        isLocked: transition.isLocked,
        user
      };
    }
  };

  // Register New User Handler
  const handleRegisterUser = async (username, password) => {
    const res = await registerNewUser(username, password);
    if (res.success) {
      setCurrentDFAState(0);
      setLastTransition({
        symbol: 'S',
        fromState: 0,
        toState: 0,
        isLocked: false
      });
      await refreshData();
    }
    return res;
  };

  // Unlock User Handler
  const handleUnlockUser = async (username) => {
    await unlockUserAccount(username);
    setCurrentDFAState(0);
    setLastTransition({
      symbol: 'S',
      fromState: MAX_FAILURES,
      toState: 0,
      isLocked: false
    });
    await refreshData();
  };

  // Rapid Brute-Force Attack Simulation
  const handleQuickSimulateAttack = async (targetUser) => {
    if (isSimulating) return;
    setIsSimulating(true);

    const target = targetUser || (users[0] ? users[0].username : 'simulated_target');

    // First reset target to q0 if locked so we can showcase the full progression
    await updateUserState(target, { failed_attempts: 0, is_locked: false });
    setCurrentDFAState(0);

    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    for (let step = 1; step <= MAX_FAILURES; step++) {
      await sleep(450);

      const isLocked = step === MAX_FAILURES;
      setCurrentDFAState(step);
      setLastTransition({
        symbol: 'F',
        fromState: step - 1,
        toState: step,
        isLocked
      });

      if (isLocked) {
        playAlarmSound();
        await updateUserState(target, { failed_attempts: step, is_locked: true });
        await logSecurityEvent(
          target,
          'BRUTE_FORCE_DETECTED',
          'CRITICAL',
          `q${step}`,
          `[SIMULATION] Automaton triggered accepting state q5 after ${step} consecutive failures. Account locked.`
        );
      } else {
        playFailureSound(step);
        await updateUserState(target, { failed_attempts: step, is_locked: false });
        await logSecurityEvent(
          target,
          'LOGIN_FAILED',
          step >= 3 ? 'MEDIUM' : 'LOW',
          `q${step}`,
          `[SIMULATION] Failed attempt ${step}/${MAX_FAILURES}`
        );
      }
    }

    await refreshData();
    setIsSimulating(false);
  };

   return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#E5E5E5] flex flex-col selection:bg-[#39FF14]/30 selection:text-[#39FF14]">

      <div className="pointer-events-none fixed inset-0 opacity-[0.04] bg-[linear-gradient(rgba(57,255,20,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(57,255,20,0.5)_1px,transparent_1px)] bg-[size:40px_40px]" />

      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isSupabaseConnected={isSupabaseConnected}
        onOpenSupabaseModal={() => setIsSettingsOpen(true)}
        onQuickSimulateAttack={() => handleQuickSimulateAttack()}
        isSimulating={isSimulating}
      />

      <main className="relative flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6 space-y-6">

        {!isSupabaseConnected && (
          <div className="p-4 rounded-xl bg-[#171717] border border-[#FBBF24]/40 text-[#FBBF24] text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-[0_0_15px_rgba(251,191,36,0.08)]">
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#FBBF24] animate-pulse shrink-0" />
              <span>
                <strong>OFFLINE SANDBOX:</strong> Data is stored in browser LocalStorage. Connect Supabase to persist data.
              </span>
            </div>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="px-4 py-2 rounded-lg bg-[#FBBF24]/10 hover:bg-[#FBBF24]/20 border border-[#FBBF24]/50 text-[#FBBF24] font-bold text-xs whitespace-nowrap"
            >
              Connect Supabase →
            </button>
          </div>
        )}

        <div className="rounded-2xl border border-[#39FF14]/20 shadow-[0_0_20px_rgba(57,255,20,0.04)]">
          <DFAGraph
            currentState={currentDFAState}
            lastTransition={lastTransition}
            onResetDFA={() => {
              setCurrentDFAState(0);
              setLastTransition(null);
            }}
          />
        </div>

        {activeTab === 'auth' && (
          <AuthSimulator
            users={users}
            onLoginAttempt={handleLoginAttempt}
            onRegisterUser={handleRegisterUser}
            onUnlockUser={handleUnlockUser}
            isSimulating={isSimulating}
            onQuickSimulateAttack={handleQuickSimulateAttack}
          />
        )}

        {activeTab === 'dashboard' && (
          <SecurityDashboard
            users={users}
            isSupabase={isSupabaseConnected}
            onUnlockUser={handleUnlockUser}
            onRefreshUsers={refreshData}
            onSelectUserForLogin={(username) => setActiveTab('auth')}
            onQuickSimulateAttack={handleQuickSimulateAttack}
          />
        )}

        {activeTab === 'logs' && (
          <SecurityLogs
            logs={logs}
            isSupabase={isSupabaseConnected}
            onRefreshLogs={refreshData}
            onClearLogs={async () => {
              await clearAllLogs();
              await refreshData();
            }}
          />
        )}

        {activeTab === 'toc' && <TOCExplanation />}
      </main>

      <SupabaseSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onConnectionChanged={refreshData}
      />

      <footer className="relative mt-auto border-t border-[#39FF14]/20 bg-[#0B0B0B] py-4 px-4 text-center text-xs text-[#A3A3A3] shadow-[0_-5px_20px_rgba(57,255,20,0.03)]">
        <p>
          <span className="text-[#39FF14] font-mono">AutomataShield</span>
          {" "}• Theory of Computation Project • Deterministic Finite Automaton Login Attack Detection
        </p>
      </footer>
    </div>
  );}