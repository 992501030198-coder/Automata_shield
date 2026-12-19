
import React, { useState } from 'react';
import {
  FileText,
  Search,
  Download,
  Trash2,
  RefreshCw,
  Radio,
  Clock,
  ShieldAlert,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { exportLogsToCppTxt } from '../lib/cppSync';
import { playClickSound } from '../lib/soundEffects';

export default function SecurityLogs({
  logs = [],
  isSupabase,
  onRefreshLogs,
  onClearLogs
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState('ALL');

  const filteredLogs = logs.filter((log) => {
    const text = `${log.username} ${log.event_type} ${log.details || ''} ${log.dfa_state}`.toLowerCase();
    const matchesSearch = text.includes(searchTerm.toLowerCase());
    const matchesRisk = riskFilter === 'ALL' || log.risk_level === riskFilter;

    return matchesSearch && matchesRisk;
  });

  const exportAsCSV = () => {
    playClickSound();

    const headers = ['Timestamp', 'Username', 'Event', 'Risk', 'DFA_State', 'Details'];

    const rows = filteredLogs.map((l) => [
      l.created_at,
      l.username,
      l.event_type,
      l.risk_level,
      l.dfa_state,
      `"${(l.details || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.setAttribute('download', `automatashield_logs_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportAsJSON = () => {
    playClickSound();

    const blob = new Blob([JSON.stringify(filteredLogs, null, 2)], {
      type: 'application/json'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.setAttribute('download', `automatashield_logs_${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportAsCppTxt = () => {
    playClickSound();

    const txt = exportLogsToCppTxt(filteredLogs);
    const blob = new Blob([txt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.setAttribute('download', 'security_logs.txt');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getRiskBadge = (risk) => {
    switch (risk) {
      case 'CRITICAL':
        return 'bg-[#FF3B3B]/10 text-[#FF3B3B] border-[#FF3B3B]/40';
      case 'HIGH':
        return 'bg-[#FF3B3B]/10 text-[#FF3B3B] border-[#FF3B3B]/30';
      case 'MEDIUM':
        return 'bg-[#FBBF24]/10 text-[#FBBF24] border-[#FBBF24]/30';
      default:
        return 'bg-[#39FF14]/10 text-[#39FF14] border-[#39FF14]/30';
    }
  };

  return (
    <div className="space-y-4">

      {/* HEADER & SIEM TOOLBAR */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#111111] border border-[#39FF14]/20 shadow-[0_0_20px_rgba(57,255,20,0.04)] flex flex-col md:flex-row items-center justify-between gap-4">

        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <Radio className="w-5 h-5 text-[#39FF14] animate-pulse" />

            <h3 className="text-base font-bold text-[#E5E5E5]">
              Security Event Audit Stream
            </h3>

            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#0B0B0B] border border-[#333333] text-[#39FF14]">
              {filteredLogs.length} Events Logged
            </span>
          </div>

          <p className="text-xs text-[#A3A3A3] mt-1">
            Replaces C++ security_logs.txt with real-time SIEM auditing &amp; Supabase persistence
          </p>
        </div>

        {/* ACTION CONTROLS */}
        <div className="flex flex-wrap items-center gap-2.5">

          {/* CSV EXPORT */}
          <button
            onClick={exportAsCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B0B0B] hover:bg-[#171717] text-[#A3A3A3] hover:text-[#39FF14] text-xs font-semibold border border-[#333333] hover:border-[#39FF14]/30 transition-colors"
            title="Download audit logs as CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>

          {/* JSON EXPORT */}
          <button
            onClick={exportAsJSON}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B0B0B] hover:bg-[#171717] text-[#A3A3A3] hover:text-[#39FF14] text-xs font-semibold border border-[#333333] hover:border-[#39FF14]/30 transition-colors"
            title="Download audit logs as JSON"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>

          {/* C++ EXPORT */}
          <button
            onClick={exportAsCppTxt}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B0B0B] hover:bg-[#171717] text-[#A3A3A3] hover:text-[#39FF14] text-xs font-semibold border border-[#333333] hover:border-[#39FF14]/30 transition-colors"
            title="Download in C++ security_logs.txt format"
          >
            <Download className="w-3.5 h-3.5" />
            <span>security_logs.txt</span>
          </button>

          {/* REFRESH */}
          <button
            onClick={() => {
              playClickSound();
              onRefreshLogs();
            }}
            className="p-2 rounded-lg bg-[#0B0B0B] hover:bg-[#171717] text-[#A3A3A3] hover:text-[#39FF14] border border-[#333333] hover:border-[#39FF14]/30 transition-colors"
            title="Refresh logs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          {/* CLEAR LOGS */}
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to clear all security event logs?')) {
                playClickSound();
                onClearLogs();
              }
            }}
            className="flex items-center gap-1 px-2.5 py-2 rounded-lg bg-[#FF3B3B]/5 hover:bg-[#FF3B3B]/15 text-[#FF3B3B] border border-[#FF3B3B]/30 text-xs font-medium transition-colors"
            title="Purge audit logs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="p-3.5 rounded-xl bg-[#111111] border border-[#333333] flex flex-col sm:flex-row items-center justify-between gap-3">

        {/* SEARCH */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#777777]" />

          <input
            type="text"
            placeholder="Search by user, event, or detail..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0B0B0B] border border-[#333333] text-xs text-[#E5E5E5] placeholder-[#777777] focus:outline-none focus:border-[#39FF14] focus:ring-1 focus:ring-[#39FF14]/20"
          />
        </div>

        {/* RISK FILTER */}
        <div className="flex flex-wrap items-center gap-1 text-xs">
          <span className="text-[#A3A3A3] mr-1 text-[11px] font-semibold">
            Risk:
          </span>

          {['ALL', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((r) => (
            <button
              key={r}
              onClick={() => {
                playClickSound();
                setRiskFilter(r);
              }}
              className={`px-2.5 py-1.5 rounded text-[11px] font-semibold transition-colors ${
                riskFilter === r
                  ? 'bg-[#39FF14]/10 text-[#39FF14] border border-[#39FF14]/30'
                  : 'text-[#A3A3A3] hover:text-[#E5E5E5] hover:bg-[#171717] border border-transparent'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* LOG FEED TABLE */}
      <div className="rounded-2xl bg-[#111111] border border-[#333333] shadow-[0_0_20px_rgba(57,255,20,0.03)] overflow-hidden">

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#E5E5E5] font-mono">

            <thead className="bg-[#0B0B0B] border-b border-[#333333] text-[11px] font-semibold uppercase tracking-wider text-[#A3A3A3]">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Event Type</th>
                <th className="py-3 px-4">DFA State</th>
                <th className="py-3 px-4">Risk Level</th>
                <th className="py-3 px-4">Audit Details</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#333333]/60">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="py-10 text-center text-[#777777] font-sans"
                  >
                    No security events recorded yet.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log, index) => {
                  const dateStr = new Date(log.created_at).toLocaleString();

                  return (
                    <tr
                      key={log.id || index}
                      className="hover:bg-[#39FF14]/[0.03] transition-colors"
                    >

                      {/* TIMESTAMP */}
                      <td className="py-3 px-4 text-[#A3A3A3] text-[11px] whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-[#39FF14]/60" />
                          <span>{dateStr}</span>
                        </div>
                      </td>

                      {/* USER */}
                      <td className="py-3 px-4 font-semibold text-[#39FF14]">
                        {log.username}
                      </td>

                      {/* EVENT */}
                      <td className="py-3 px-4">
                        <span className="font-semibold text-[#E5E5E5]">
                          {log.event_type}
                        </span>
                      </td>

                      {/* DFA STATE */}
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 rounded text-[11px] font-bold bg-[#0B0B0B] border border-[#39FF14]/20 text-[#39FF14]">
                          {log.dfa_state || 'q0'}
                        </span>
                      </td>

                      {/* RISK */}
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-1 rounded text-[10px] font-bold border ${getRiskBadge(log.risk_level)}`}
                        >
                          {log.risk_level}
                        </span>
                      </td>

                      {/* DETAILS */}
                      <td className="py-3 px-4 text-[#A3A3A3] font-sans text-xs max-w-xs truncate">
                        {log.details || '—'}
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
