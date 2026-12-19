
import React, { useState } from 'react';
import {
  Users,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Unlock,
  Search,
  Flame,
  KeyRound,
  RefreshCw,
  Download
} from 'lucide-react';
import { DFA_STATES, MAX_FAILURES } from '../lib/dfaEngine';
import { exportUsersToCppTxt } from '../lib/cppSync';
import { playClickSound, playSuccessSound } from '../lib/soundEffects';

export default function SecurityDashboard({
  users,
  isSupabase,
  onUnlockUser,
  onRefreshUsers,
  onSelectUserForLogin,
  onQuickSimulateAttack
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const handleExportCppUsers = () => {
    playClickSound();

    const txt = exportUsersToCppTxt(users);
    const blob = new Blob([txt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = 'users.txt';
    a.click();

    URL.revokeObjectURL(url);
  };

  const totalUsers = users.length;

  const lockedUsers = users.filter(
    (u) => u.is_locked || u.failed_attempts >= MAX_FAILURES
  ).length;

  const warningUsers = users.filter(
    (u) =>
      !u.is_locked &&
      u.failed_attempts > 0 &&
      u.failed_attempts < MAX_FAILURES
  ).length;

  const activeUsers = users.filter(
    (u) => !u.is_locked && u.failed_attempts === 0
  ).length;

  const filteredUsers = users.filter((u) => {
    const matchesSearch = u.username
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const isLocked = u.is_locked || u.failed_attempts >= MAX_FAILURES;
    const isWarning = !isLocked && u.failed_attempts > 0;
    const isActive = !isLocked && u.failed_attempts === 0;

    if (!matchesSearch) return false;
    if (statusFilter === 'ACTIVE') return isActive;
    if (statusFilter === 'WARNING') return isWarning;
    if (statusFilter === 'LOCKED') return isLocked;

    return true;
  });

  const statCardClass =
    'p-5 rounded-2xl bg-[#111111] border border-[#333333] shadow-[0_0_15px_rgba(57,255,20,0.04)] flex items-center justify-between';

  return (
    <div className="space-y-6">

      {/* TOP STAT COUNTERS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* Total Users */}
        <div className={statCardClass}>
          <div>
            <p className="text-xs font-semibold text-[#A3A3A3] uppercase tracking-wider">
              Total Users
            </p>

            <h3 className="text-2xl font-black text-[#E5E5E5] mt-1 font-mono">
              {totalUsers}
            </h3>

            <p className="text-[11px] text-[#777777] mt-0.5">
              Database identities
            </p>
          </div>

          <div className="w-12 h-12 rounded-xl bg-[#39FF14]/10 border border-[#39FF14]/30 flex items-center justify-center text-[#39FF14]">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Active Users */}
        <div className={statCardClass}>
          <div>
            <p className="text-xs font-semibold text-[#A3A3A3] uppercase tracking-wider">
              Active Secure (q0)
            </p>

            <h3 className="text-2xl font-black text-[#39FF14] mt-1 font-mono">
              {activeUsers}
            </h3>

            <p className="text-[11px] text-[#39FF14]/70 mt-0.5">
              Normal traffic status
            </p>
          </div>

          <div className="w-12 h-12 rounded-xl bg-[#39FF14]/10 border border-[#39FF14]/30 flex items-center justify-center text-[#39FF14]">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        {/* At-Risk Accounts */}
        <div className={statCardClass}>
          <div>
            <p className="text-xs font-semibold text-[#A3A3A3] uppercase tracking-wider">
              Elevated Risk (q1-q4)
            </p>

            <h3 className="text-2xl font-black text-[#FBBF24] mt-1 font-mono">
              {warningUsers}
            </h3>

            <p className="text-[11px] text-[#FBBF24]/70 mt-0.5">
              Under surveillance
            </p>
          </div>

          <div className="w-12 h-12 rounded-xl bg-[#FBBF24]/10 border border-[#FBBF24]/30 flex items-center justify-center text-[#FBBF24]">
            <ShieldAlert className="w-6 h-6" />
          </div>
        </div>

        {/* Locked Accounts */}
        <div className={statCardClass}>
          <div>
            <p className="text-xs font-semibold text-[#A3A3A3] uppercase tracking-wider">
              Locked Accounts (q5)
            </p>

            <h3 className="text-2xl font-black text-[#FF3B3B] mt-1 font-mono">
              {lockedUsers}
            </h3>

            <p className="text-[11px] text-[#FF3B3B]/70 mt-0.5">
              Brute-force blocked
            </p>
          </div>

          <div className="w-12 h-12 rounded-xl bg-[#FF3B3B]/10 border border-[#FF3B3B]/30 flex items-center justify-center text-[#FF3B3B]">
            <Lock className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* ACCOUNTS MANAGEMENT TABLE */}
      <div className="rounded-2xl bg-[#111111] border border-[#39FF14]/20 shadow-[0_0_20px_rgba(57,255,20,0.05)] overflow-hidden backdrop-blur-sm">

        {/* CONTROLS & FILTER HEADER */}
        <div className="p-4 sm:p-5 border-b border-[#333333] flex flex-col md:flex-row items-center justify-between gap-4">

          <div className="flex items-center gap-3 w-full md:w-auto">
            <h3 className="text-base font-bold text-[#E5E5E5] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#39FF14]" />
              Security Account Roster
            </h3>

            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                isSupabase
                  ? 'bg-[#00FF9C]/10 border-[#00FF9C]/30 text-[#00FF9C]'
                  : 'bg-[#FBBF24]/10 border-[#FBBF24]/30 text-[#FBBF24]'
              }`}
            >
              {isSupabase ? 'Supabase Sync' : 'Local Storage Sandbox'}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">

            {/* SEARCH */}
            <div className="relative w-full sm:w-60">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#777777]" />

              <input
                type="text"
                placeholder="Search username..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0B0B0B] border border-[#333333] text-xs text-[#E5E5E5] placeholder-[#777777] focus:outline-none focus:border-[#39FF14] focus:ring-1 focus:ring-[#39FF14]/20"
              />
            </div>

            {/* FILTER PILLS */}
            <div className="flex items-center gap-1 bg-[#0B0B0B] p-1 rounded-lg border border-[#333333] text-xs font-medium w-full sm:w-auto justify-center">
              {['ALL', 'ACTIVE', 'WARNING', 'LOCKED'].map((f) => (
                <button
                  key={f}
                  onClick={() => {
                    playClickSound();
                    setStatusFilter(f);
                  }}
                  className={`px-2.5 py-1.5 rounded text-[11px] transition-colors ${
                    statusFilter === f
                      ? 'bg-[#39FF14]/10 text-[#39FF14] border border-[#39FF14]/30 font-bold'
                      : 'text-[#A3A3A3] hover:text-[#E5E5E5]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* EXPORT */}
            <button
              onClick={handleExportCppUsers}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B0B0B] hover:bg-[#171717] border border-[#333333] text-[#A3A3A3] hover:text-[#39FF14] hover:border-[#39FF14]/30 text-xs font-semibold transition-colors"
              title="Export database in C++ users.txt format"
            >
              <Download className="w-3.5 h-3.5" />
              <span>users.txt</span>
            </button>

            {/* REFRESH */}
            <button
              onClick={() => {
                playClickSound();
                onRefreshUsers();
              }}
              className="p-2 rounded-lg bg-[#0B0B0B] border border-[#333333] text-[#A3A3A3] hover:text-[#39FF14] hover:border-[#39FF14]/30 transition-colors"
              title="Refresh users from database"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#E5E5E5]">

            <thead className="bg-[#0B0B0B] border-b border-[#333333] text-[11px] font-semibold uppercase tracking-wider text-[#A3A3A3]">
              <tr>
                <th className="py-3 px-4">Username</th>
                <th className="py-3 px-4">Failed Attempts / DFA State</th>
                <th className="py-3 px-4">Threat Risk</th>
                <th className="py-3 px-4">Lock Status</th>
                <th className="py-3 px-4 text-right">Administrative Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#333333]/60 font-mono">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="py-8 text-center text-[#777777] font-sans"
                  >
                    No accounts found matching filters.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const stateIdx = Math.min(
                    u.failed_attempts || 0,
                    MAX_FAILURES
                  );

                  const isLocked =
                    u.is_locked || stateIdx >= MAX_FAILURES;

                  const stateData = DFA_STATES[stateIdx];
                  const progressPct = (stateIdx / MAX_FAILURES) * 100;

                  return (
                    <tr
                      key={u.username}
                      className="hover:bg-[#39FF14]/[0.03] transition-colors"
                    >

                      {/* USERNAME */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#E5E5E5] flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-[#171717] border border-[#39FF14]/20 flex items-center justify-center text-xs font-bold text-[#39FF14] shrink-0">
                            {u.username.substring(0, 2).toUpperCase()}
                          </div>

                          <span>{u.username}</span>
                        </div>
                      </td>

                      {/* DFA STATE METER */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`px-2 py-1 rounded text-[11px] font-bold border ${stateData.badgeClass}`}
                          >
                            {stateData.name} ({stateIdx}/{MAX_FAILURES})
                          </span>

                          <div className="w-24 h-2 bg-[#0B0B0B] rounded-full overflow-hidden border border-[#333333]">
                            <div
                              className="h-full transition-all duration-300 rounded-full"
                              style={{
                                width: `${progressPct}%`,
                                backgroundColor: isLocked
                                  ? '#FF3B3B'
                                  : stateIdx > 0
                                  ? '#FBBF24'
                                  : '#39FF14',
                                boxShadow: isLocked
                                  ? '0 0 8px rgba(255,59,59,0.4)'
                                  : stateIdx > 0
                                  ? '0 0 8px rgba(251,191,36,0.3)'
                                  : '0 0 8px rgba(57,255,20,0.3)'
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* THREAT RISK */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-1 rounded text-[10px] font-bold border ${stateData.badgeClass}`}
                        >
                          {stateData.risk}
                        </span>
                      </td>

                      {/* STATUS */}
                      <td className="py-3.5 px-4 font-sans">
                        {isLocked ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[#FF3B3B]/10 text-[#FF3B3B] border border-[#FF3B3B]/30">
                            <Lock className="w-3 h-3" />
                            LOCKED (ATTACK)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[#39FF14]/10 text-[#39FF14] border border-[#39FF14]/30">
                            <ShieldCheck className="w-3 h-3" />
                            ACTIVE
                          </span>
                        )}
                      </td>

                      {/* ACTIONS */}
                      <td className="py-3.5 px-4 text-right font-sans">
                        <div className="flex items-center justify-end gap-2 flex-wrap">

                          {/* SELECT USER */}
                          <button
                            onClick={() => {
                              playClickSound();
                              onSelectUserForLogin(u.username, u.password);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-[#171717] hover:bg-[#222222] text-[#A3A3A3] hover:text-[#39FF14] text-xs font-medium transition-colors border border-[#333333] hover:border-[#39FF14]/30 flex items-center gap-1"
                            title="Fill credentials in login gateway"
                          >
                            <KeyRound className="w-3 h-3" />
                            <span>Select</span>
                          </button>

                          {/* ATTACK SIMULATION */}
                          <button
                            onClick={() => {
                              playClickSound();
                              onQuickSimulateAttack(u.username);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-[#FF3B3B]/5 hover:bg-[#FF3B3B]/15 text-[#FF3B3B] border border-[#FF3B3B]/30 hover:border-[#FF3B3B]/60 text-xs font-medium transition-colors flex items-center gap-1"
                            title="Simulate 5 failed attempts on this user"
                          >
                            <Flame className="w-3 h-3" />
                            <span>Sim Attack</span>
                          </button>

                          {/* RESET / UNLOCK */}
                          {(isLocked || stateIdx > 0) && (
                            <button
                              onClick={async () => {
                                playSuccessSound();
                                await onUnlockUser(u.username);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-[#39FF14]/10 hover:bg-[#39FF14]/20 text-[#39FF14] text-xs font-bold transition-all border border-[#39FF14]/30 flex items-center gap-1"
                              title="Reset failed count to 0 and unlock user in DFA"
                            >
                              <Unlock className="w-3 h-3" />
                              <span>Reset DFA</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
