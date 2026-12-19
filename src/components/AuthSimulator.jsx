
import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Lock, User, KeyRound, ShieldAlert, CheckCircle, AlertTriangle,
  Flame, UserPlus, LogIn, RotateCcw, Sparkles
} from 'lucide-react';
import {
  playSuccessSound, playFailureSound, playAlarmSound, playClickSound
} from '../lib/soundEffects';
import { MAX_FAILURES } from '../lib/dfaEngine';

export default function AuthSimulator({
  users,
  onLoginAttempt,
  onRegisterUser,
  onUnlockUser,
  isSimulating,
  onQuickSimulateAttack
}) {
  const [tab, setTab] = useState('login');

  const [loginUsername, setLoginUsername] = useState('test1');
  const [loginPassword, setLoginPassword] = useState('palak');
  const [loginErrors, setLoginErrors] = useState({});
  const [loginFeedback, setLoginFeedback] = useState(null);

  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regErrors, setRegErrors] = useState({});
  const [regFeedback, setRegFeedback] = useState(null);

  const handleQuickFill = (user) => {
    playClickSound();
    setLoginUsername(user.username);
    setLoginPassword(user.password || '');
    setLoginErrors({});
    setLoginFeedback(null);
  };

  const handleLoginBlur = (field) => {
    const errors = { ...loginErrors };

    if (field === 'username' && !loginUsername.trim()) {
      errors.username = 'Username is required';
    }

    if (field === 'password' && !loginPassword) {
      errors.password = 'Password is required';
    }

    setLoginErrors(errors);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();

    const errors = {};

    if (!loginUsername.trim()) errors.username = 'Please enter your username';
    if (!loginPassword) errors.password = 'Please enter your password';

    if (Object.keys(errors).length > 0) {
      setLoginErrors(errors);
      return;
    }

    setLoginFeedback(null);

    const result = await onLoginAttempt(loginUsername.trim(), loginPassword);

    if (result.success) {
      playSuccessSound();

      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.7 }
      });

      setLoginFeedback({
        type: 'success',
        title: 'Authentication Successful',
        message: `Welcome back, ${loginUsername}! DFA transition reset to q0.`,
        dfaState: result.state,
        user: result.user
      });
    } else {
      if (result.isLocked) {
        playAlarmSound();

        setLoginFeedback({
          type: 'danger',
          title: 'BRUTE FORCE ATTACK DETECTED',
          message: `DFA reached accepting state q5! Account has been locked after ${MAX_FAILURES} consecutive failures.`,
          dfaState: result.state,
          isLocked: true,
          user: result.user
        });
      } else {
        playFailureSound(result.state);

        setLoginFeedback({
          type: 'warning',
          title: 'Incorrect Credentials',
          message: `DFA transitioned to q${result.state}. Failed attempts: ${result.state}/${MAX_FAILURES}.`,
          dfaState: result.state,
          user: result.user
        });
      }
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();

    const errors = {};

    if (!regUsername.trim()) {
      errors.username = 'Username is required';
    } else if (regUsername.length < 3) {
      errors.username = 'Username must be at least 3 characters';
    }

    if (!regPassword) {
      errors.password = 'Password is required';
    } else if (regPassword.length < 4) {
      errors.password = 'Password must be at least 4 characters';
    }

    if (regPassword !== regConfirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    if (Object.keys(errors).length > 0) {
      setRegErrors(errors);
      return;
    }

    const result = await onRegisterUser(regUsername.trim(), regPassword);

    if (result.success) {
      playSuccessSound();

      setRegFeedback({
        type: 'success',
        message: `Account "${regUsername}" created successfully and initialized to DFA state q0!`
      });

      setLoginUsername(regUsername.trim());
      setLoginPassword(regPassword);

      setRegUsername('');
      setRegPassword('');
      setRegConfirmPassword('');
      setRegErrors({});

      setTimeout(() => setTab('login'), 1200);
    } else {
      playFailureSound(1);

      setRegFeedback({
        type: 'danger',
        message: result.message || 'Failed to register account'
      });
    }
  };

  const inputClass =
    "w-full min-h-[48px] pl-10 pr-4 py-2.5 bg-[#0B0B0B] rounded-xl border border-[#333333] focus:border-[#39FF14] focus:ring-2 focus:ring-[#39FF14]/20 text-sm text-[#E5E5E5] placeholder-[#777777] focus:outline-none transition-all";

  const labelClass =
    "block text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

      {/* LEFT COLUMN: AUTHENTICATION */}
      <div className="lg:col-span-7 bg-[#111111] border border-[#39FF14]/20 rounded-2xl p-6 shadow-[0_0_20px_rgba(57,255,20,0.05)] relative">

        {/* Tabs */}
        <div className="flex border-b border-[#333333] mb-6 pb-2">

          <button
            type="button"
            onClick={() => {
              playClickSound();
              setTab('login');
            }}
            className={`flex items-center gap-2 pb-2.5 px-4 text-sm font-semibold border-b-2 transition-all ${
              tab === 'login'
                ? 'border-[#39FF14] text-[#39FF14]'
                : 'border-transparent text-[#777777] hover:text-[#E5E5E5]'
            }`}
          >
            <LogIn className="w-4 h-4" />
            Secure Login Gateway
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound();
              setTab('register');
            }}
            className={`flex items-center gap-2 pb-2.5 px-4 text-sm font-semibold border-b-2 transition-all ${
              tab === 'register'
                ? 'border-[#39FF14] text-[#39FF14]'
                : 'border-transparent text-[#777777] hover:text-[#E5E5E5]'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            Register New User
          </button>
        </div>

        {/* LOGIN FORM */}
        {tab === 'login' && (
          <form
            onSubmit={handleLoginSubmit}
            method="POST"
            action="#"
            noValidate
            className="space-y-4"
          >

            {/* Username */}
            <div className="space-y-1.5">
              <label htmlFor="login-username" className={labelClass}>
                Username
              </label>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#777777]">
                  <User className="w-4 h-4" />
                </div>

                <input
                  id="login-username"
                  name="username"
                  type="text"
                  required
                  autoComplete="username"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck="false"
                  value={loginUsername}
                  onChange={(e) => {
                    setLoginUsername(e.target.value);
                    if (loginErrors.username)
                      setLoginErrors({ ...loginErrors, username: null });
                  }}
                  onBlur={() => handleLoginBlur('username')}
                  placeholder="Enter registered username"
                  className={`${inputClass} ${
                    loginErrors.username
                      ? 'border-[#FF3B3B] focus:ring-[#FF3B3B]/20'
                      : ''
                  }`}
                />
              </div>

              {loginErrors.username && (
                <p className="text-xs text-[#FF3B3B] font-medium">
                  {loginErrors.username}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="login-password" className={labelClass}>
                Password
              </label>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#777777]">
                  <KeyRound className="w-4 h-4" />
                </div>

                <input
                  id="login-password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => {
                    setLoginPassword(e.target.value);
                    if (loginErrors.password)
                      setLoginErrors({ ...loginErrors, password: null });
                  }}
                  onBlur={() => handleLoginBlur('password')}
                  placeholder="Enter account password"
                  className={`${inputClass} ${
                    loginErrors.password
                      ? 'border-[#FF3B3B] focus:ring-[#FF3B3B]/20'
                      : ''
                  }`}
                />
              </div>

              {loginErrors.password && (
                <p className="text-xs text-[#FF3B3B] font-medium">
                  {loginErrors.password}
                </p>
              )}
            </div>

            {/* Login and Attack Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">

              <button
                type="submit"
                disabled={isSimulating}
                className="w-full sm:flex-1 min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-[#39FF14] hover:bg-[#2de00f] text-black font-bold text-sm shadow-[0_0_15px_rgba(57,255,20,0.15)] transition-all transform active:scale-[0.98] disabled:opacity-50"
              >
                <LogIn className="w-4 h-4" />
                Verify & Transition DFA
              </button>

              <button
                type="button"
                onClick={() => onQuickSimulateAttack(loginUsername)}
                disabled={isSimulating}
                className="w-full sm:w-auto min-h-[48px] px-4 flex items-center justify-center gap-2 rounded-xl bg-[#FF3B3B]/10 hover:bg-[#FF3B3B]/20 text-[#FF3B3B] border border-[#FF3B3B]/30 hover:border-[#FF3B3B]/60 font-semibold text-xs transition-all disabled:opacity-50"
                title="Send 5 wrong attempts to trigger brute-force attack alert"
              >
                <Flame className="w-4 h-4" />
                Simulate Brute Force
              </button>
            </div>
          </form>
        )}

        {/* REGISTER FORM */}
        {tab === 'register' && (
          <form
            onSubmit={handleRegisterSubmit}
            method="POST"
            action="#"
            noValidate
            className="space-y-4"
          >

            {/* Register Username */}
            <div className="space-y-1.5">
              <label htmlFor="reg-username" className={labelClass}>
                New Username
              </label>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#777777]">
                  <User className="w-4 h-4" />
                </div>

                <input
                  id="reg-username"
                  type="text"
                  required
                  autoComplete="username"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck="false"
                  value={regUsername}
                  onChange={(e) => {
                    setRegUsername(e.target.value);
                    if (regErrors.username)
                      setRegErrors({ ...regErrors, username: null });
                  }}
                  placeholder="e.g. security_officer"
                  className={inputClass}
                />
              </div>

              {regErrors.username && (
                <p className="text-xs text-[#FF3B3B] font-medium">
                  {regErrors.username}
                </p>
              )}
            </div>

            {/* Register Password */}
            <div className="space-y-1.5">
              <label htmlFor="reg-password" className={labelClass}>
                Create Password
              </label>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#777777]">
                  <KeyRound className="w-4 h-4" />
                </div>

                <input
                  id="reg-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={regPassword}
                  onChange={(e) => {
                    setRegPassword(e.target.value);
                    if (regErrors.password)
                      setRegErrors({ ...regErrors, password: null });
                  }}
                  placeholder="Choose a strong password"
                  className={inputClass}
                />
              </div>

              {regErrors.password && (
                <p className="text-xs text-[#FF3B3B] font-medium">
                  {regErrors.password}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label htmlFor="reg-confirm-password" className={labelClass}>
                Confirm Password
              </label>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#777777]">
                  <Lock className="w-4 h-4" />
                </div>

                <input
                  id="reg-confirm-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={regConfirmPassword}
                  onChange={(e) => {
                    setRegConfirmPassword(e.target.value);
                    if (regErrors.confirmPassword)
                      setRegErrors({ ...regErrors, confirmPassword: null });
                  }}
                  placeholder="Re-enter password"
                  className={inputClass}
                />
              </div>

              {regErrors.confirmPassword && (
                <p className="text-xs text-[#FF3B3B] font-medium">
                  {regErrors.confirmPassword}
                </p>
              )}
            </div>

            {/* Register Button */}
            <button
              type="submit"
              className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-[#00FF9C] hover:bg-[#00e68c] text-black font-bold text-sm shadow-[0_0_15px_rgba(0,255,156,0.15)] transition-all mt-4"
            >
              <UserPlus className="w-4 h-4" />
              Create Account & Initialize DFA
            </button>
          </form>
        )}

        {/* LOGIN FEEDBACK */}
        {loginFeedback && (
          <div
            className={`mt-5 p-4 rounded-xl border text-sm transition-all ${
              loginFeedback.type === 'success'
                ? 'bg-[#00FF9C]/5 border-[#00FF9C]/30 text-[#00FF9C]'
                : loginFeedback.type === 'danger'
                ? 'bg-[#FF3B3B]/5 border-[#FF3B3B]/40 text-[#FF3B3B]'
                : 'bg-[#FBBF24]/5 border-[#FBBF24]/30 text-[#FBBF24]'
            }`}
          >
            <div className="flex items-start gap-3">

              {loginFeedback.type === 'success' && (
                <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
              )}

              {loginFeedback.type === 'danger' && (
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 animate-pulse" />
              )}

              {loginFeedback.type === 'warning' && (
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              )}

              <div className="flex-1">
                <h4 className="font-bold tracking-wide">
                  {loginFeedback.title}
                </h4>

                <p className="text-xs mt-1 opacity-90">
                  {loginFeedback.message}
                </p>

                {/* ADMIN UNLOCK */}
                {loginFeedback.isLocked && (
                  <div className="mt-3 pt-3 border-t border-[#FF3B3B]/30 flex items-center justify-between gap-3">

                    <span className="text-xs font-mono text-[#FF3B3B]">
                      Security Policy: Account locked in state q5
                    </span>

                    <button
                      type="button"
                      onClick={async () => {
                        playClickSound();
                        await onUnlockUser(loginUsername);

                        setLoginFeedback({
                          type: 'success',
                          title: 'Account Unlocked',
                          message: `Admin unlocked ${loginUsername}. DFA reset to q0.`
                        });
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#FF3B3B] hover:bg-[#e52d2d] text-black font-bold text-xs flex items-center gap-1.5 shadow"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Admin Unlock
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* REGISTER FEEDBACK */}
        {regFeedback && (
          <div
            className={`mt-4 p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
              regFeedback.type === 'success'
                ? 'bg-[#00FF9C]/5 border-[#00FF9C]/30 text-[#00FF9C]'
                : 'bg-[#FF3B3B]/5 border-[#FF3B3B]/30 text-[#FF3B3B]'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{regFeedback.message}</span>
          </div>
        )}
      </div>

      {/* RIGHT COLUMN */}
      <div className="lg:col-span-5 flex flex-col gap-4">

        {/* DEMO ACCOUNTS */}
        <div className="bg-[#111111] border border-[#39FF14]/20 rounded-2xl p-5 shadow-[0_0_20px_rgba(57,255,20,0.05)]">

          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#E5E5E5] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#39FF14]" />
              Demo Test Accounts
            </h3>

            <span className="text-[11px] text-[#777777]">
              1-click fill
            </span>
          </div>

          <div className="space-y-2.5">
            {users.map((u) => {
              const isLocked = u.is_locked || u.failed_attempts >= 5;

              return (
                <div
                  key={u.username}
                  onClick={() => handleQuickFill(u)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    loginUsername === u.username
                      ? 'bg-[#39FF14]/5 border-[#39FF14]/50 shadow-[0_0_10px_rgba(57,255,20,0.08)]'
                      : 'bg-[#0B0B0B] border-[#333333] hover:border-[#39FF14]/30'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">

                      <span className="text-xs font-bold text-[#E5E5E5] font-mono">
                        {u.username}
                      </span>

                      {isLocked ? (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#FF3B3B]/10 text-[#FF3B3B] border border-[#FF3B3B]/30">
                          q5 LOCKED
                        </span>
                      ) : u.failed_attempts > 0 ? (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#FBBF24]/10 text-[#FBBF24] border border-[#FBBF24]/30">
                          q{u.failed_attempts} ({u.failed_attempts}/5)
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#00FF9C]/10 text-[#00FF9C] border border-[#00FF9C]/30">
                          q0 OK
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-[#777777] mt-0.5 font-mono">
                      pw: <code className="text-[#A3A3A3]">{u.password || '••••••••'}</code>
                    </p>
                  </div>

                  <span className="text-[11px] font-medium text-[#39FF14]">
                    Use →
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* DFA EXPLANATION */}
        <div className="bg-[#0B0B0B] border border-[#333333] rounded-2xl p-4 text-xs text-[#A3A3A3] leading-relaxed">

          <h4 className="font-semibold text-[#39FF14] mb-2 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            Automata Shield Logic
          </h4>

          <p className="mb-2">
            Each failed login triggers an <strong className="text-[#FF3B3B]">'F'</strong> transition:
            <code className="text-[#39FF14] ml-1">q(i) → q(i+1)</code>.
          </p>

          <p className="mb-2">
            A correct password triggers an <strong className="text-[#00FF9C]">'S'</strong> transition, resetting state immediately to
            <code className="text-[#00FF9C] ml-1">q0</code>.
          </p>

          <p>
            Reaching <strong className="text-[#FF3B3B]">q5 (Accepting State)</strong> locks the account and flags the attack pattern.
          </p>
        </div>
      </div>
    </div>
  );
}
