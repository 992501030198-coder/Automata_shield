
import React from 'react';
import {
  Shield, Database, Terminal, BookOpen,
  Volume2, VolumeX, AlertTriangle, Cpu, Radio
} from 'lucide-react';
import { isSoundEnabled, toggleSound, playClickSound } from '../lib/soundEffects';

export default function Navbar({
  activeTab,
  setActiveTab,
  isSupabaseConnected,
  onOpenSupabaseModal,
  onQuickSimulateAttack,
  isSimulating
}) {
  const [soundOn, setSoundOn] = React.useState(isSoundEnabled());

  const handleToggleSound = () => {
    const newState = toggleSound();
    setSoundOn(newState);
    if (newState) playClickSound();
  };

  const navItems = [
    { id: 'auth', label: 'DFA Engine & Auth', icon: Shield },
    { id: 'dashboard', label: 'SOC Dashboard', icon: Terminal },
    { id: 'logs', label: 'Security Logs', icon: Radio },
    { id: 'toc', label: 'TOC Formal Theory', icon: BookOpen },
  ];

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#0B0B0B]/95 border-b border-[#39FF14]/30 px-4 lg:px-8 py-3 shadow-[0_4px_20px_rgba(57,255,20,0.05)]">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">

        {/* BRAND */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-[#39FF14]/10 border border-[#39FF14]/50 text-[#39FF14] shadow-[0_0_18px_rgba(57,255,20,0.15)]">
            <Shield className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#39FF14] opacity-50"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#39FF14] shadow-[0_0_8px_#39FF14]"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-[#39FF14] drop-shadow-[0_0_8px_rgba(57,255,20,0.35)]">
                AutomataShield
              </h1>
              <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-[#39FF14]/10 text-[#39FF14] border border-[#39FF14]/30 font-mono">
                DFA v2.0
              </span>
            </div>

            <p className="text-xs text-[#A3A3A3] flex items-center gap-1.5 font-medium">
              <Cpu className="w-3.5 h-3.5 text-[#00FF9C]" />
              Finite Automata Brute-Force Attack Detection • TOC Project
            </p>
          </div>
        </div>

        {/* NAVIGATION */}
        <nav className="flex items-center p-1 rounded-xl bg-[#171717] border border-[#333333] text-sm font-medium shadow-inner overflow-x-auto max-w-full">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  playClickSound();
                  setActiveTab(item.id);
                }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-all duration-200 whitespace-nowrap ${
                  isActive
                    ? 'bg-[#39FF14]/10 text-[#39FF14] border border-[#39FF14]/40 shadow-[0_0_12px_rgba(57,255,20,0.12)] font-semibold'
                    : 'text-[#A3A3A3] hover:text-[#39FF14] hover:bg-[#39FF14]/5'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'drop-shadow-[0_0_5px_rgba(57,255,20,0.5)]' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* CONTROLS */}
        <div className="flex items-center gap-2.5">

          {/* ATTACK SIMULATION */}
          <button
            onClick={() => {
              playClickSound();
              onQuickSimulateAttack();
            }}
            disabled={isSimulating}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all border ${
              isSimulating
                ? 'bg-[#FF3B3B]/20 text-[#FF3B3B] border-[#FF3B3B]/50 animate-pulse cursor-wait shadow-[0_0_15px_rgba(255,59,59,0.2)]'
                : 'bg-[#FF3B3B]/5 hover:bg-[#FF3B3B]/15 text-[#FF3B3B] border-[#FF3B3B]/30 hover:border-[#FF3B3B]/60 hover:shadow-[0_0_12px_rgba(255,59,59,0.12)]'
            }`}
            title="Simulate rapid 5-attempt brute-force attack to trigger DFA q5 state"
          >
            <AlertTriangle className={`w-3.5 h-3.5 ${isSimulating ? 'animate-bounce' : ''}`} />
            <span>{isSimulating ? 'Simulating Attack...' : 'Simulate Attack'}</span>
          </button>

          {/* SUPABASE */}
          <button
            onClick={() => {
              playClickSound();
              onOpenSupabaseModal();
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
              isSupabaseConnected
                ? 'bg-[#00FF9C]/5 border-[#00FF9C]/40 text-[#00FF9C] hover:bg-[#00FF9C]/10 shadow-[0_0_10px_rgba(0,255,156,0.08)]'
                : 'bg-[#FBBF24]/5 border-[#FBBF24]/30 text-[#FBBF24] hover:bg-[#FBBF24]/10'
            }`}
            title="Configure Supabase Database"
          >
            <Database className="w-3.5 h-3.5" />
            <span className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${
                isSupabaseConnected
                  ? 'bg-[#00FF9C] animate-pulse shadow-[0_0_6px_#00FF9C]'
                  : 'bg-[#FBBF24]'
              }`} />
              <span className="hidden sm:inline">
                {isSupabaseConnected ? 'Supabase Live' : 'Supabase Config'}
              </span>
            </span>
          </button>

          {/* SOUND */}
          <button
            onClick={handleToggleSound}
            className="p-2 rounded-lg bg-[#171717] border border-[#333333] text-[#A3A3A3] hover:text-[#39FF14] hover:border-[#39FF14]/40 hover:shadow-[0_0_10px_rgba(57,255,20,0.1)] transition-all"
            title={soundOn ? 'Sound Effects Enabled (Click to mute)' : 'Sound Muted (Click to unmute)'}
            aria-label="Toggle Sound Effects"
          >
            {soundOn
              ? <Volume2 className="w-4 h-4 text-[#39FF14]" />
              : <VolumeX className="w-4 h-4 text-[#A3A3A3]" />
            }
          </button>
        </div>
      </div>
    </header>
  );
}
