
import React, { useState } from 'react';
import {
  Database,
  X,
  CheckCircle,
  AlertCircle,
  Save,
  Trash2,
  KeyRound,
  Globe
} from 'lucide-react';

import {
  getSupabaseCredentials,
  saveSupabaseCredentials,
  testSupabaseConnection,
  normalizeSupabaseUrl
} from '../lib/supabase';

import {
  playClickSound,
  playSuccessSound,
  playFailureSound
} from '../lib/soundEffects';

export default function SupabaseSettingsModal({
  isOpen,
  onClose,
  onConnectionChanged
}) {
  const currentCreds = getSupabaseCredentials();

  const [url, setUrl] = useState(currentCreds.url);
  const [key, setKey] = useState(currentCreds.key);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  if (!isOpen) return null;

  const handleTest = async () => {
    playClickSound();
    setIsTesting(true);
    setTestResult(null);

    const res = await testSupabaseConnection(url.trim(), key.trim());

    setIsTesting(false);
    setTestResult(res);

    if (res.success) {
      playSuccessSound();
    } else {
      playFailureSound(2);
    }
  };

  const handleSave = () => {
    playClickSound();
    saveSupabaseCredentials(url.trim(), key.trim());
    onConnectionChanged();
    onClose();
  };

  const handleResetToLocal = () => {
    playClickSound();
    saveSupabaseCredentials('', '');
    setUrl('');
    setKey('');
    setTestResult(null);
    onConnectionChanged();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">

      {/* MODAL */}
      <div className="relative w-full max-w-2xl bg-[#111111] border border-[#39FF14]/20 rounded-2xl shadow-[0_0_40px_rgba(57,255,20,0.08)] overflow-hidden animate-in fade-in zoom-in-95 duration-200">

        {/* HEADER */}
        <div className="p-5 border-b border-[#333333] flex items-center justify-between bg-[#0B0B0B]">

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#39FF14]/10 border border-[#39FF14]/30 flex items-center justify-center text-[#39FF14]">
              <Database className="w-5 h-5" />
            </div>

            <div>
              <h3 className="text-base font-bold text-[#E5E5E5] flex items-center gap-2">
                Supabase Database Connection
              </h3>

              <p className="text-xs text-[#A3A3A3]">
                Store user credentials, failed attempts, and TOC DFA audit logs in the cloud
              </p>
            </div>
          </div>

          {/* CLOSE BUTTON */}
          <button
            onClick={() => {
              playClickSound();
              onClose();
            }}
            className="p-2 rounded-lg text-[#A3A3A3] hover:text-[#39FF14] hover:bg-[#171717] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* BODY */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">

          {/* FORM */}
          <div className="space-y-4">

            {/* URL FIELD */}
            <div className="space-y-1.5">

              <div className="flex items-center justify-between flex-wrap gap-2">
                <label className="block text-xs font-semibold text-[#39FF14] uppercase tracking-wider">
                  Supabase Project URL
                </label>

                <span className="text-[10px] text-[#777777] font-mono">
                  https://&lt;project-ref&gt;.supabase.co
                </span>
              </div>

              <div className="relative">
                <Globe className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#39FF14]/60" />

                <input
                  type="text"
                  placeholder="https://abcdefghijklm.supabase.co"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onBlur={() => {
                    const cleaned = normalizeSupabaseUrl(url);
                    if (cleaned && cleaned !== url) setUrl(cleaned);
                  }}
                  className="w-full pl-9 pr-4 py-2.5 bg-[#0B0B0B] border border-[#333333] rounded-xl text-xs font-mono text-[#E5E5E5] placeholder-[#555555] focus:outline-none focus:border-[#39FF14] focus:ring-1 focus:ring-[#39FF14]/20 transition-colors"
                />
              </div>

              <p className="text-[11px] text-[#A3A3A3]">
                Found in Supabase under <strong className="text-[#E5E5E5]">Project Settings → API → Project URL</strong>.
                {' '}Must end in <code className="text-[#39FF14]">.supabase.co</code>, not <code className="text-[#39FF14]">supabase.com/dashboard</code>.
              </p>
            </div>

            {/* API KEY */}
            <div className="space-y-1.5">

              <label className="block text-xs font-semibold text-[#39FF14] uppercase tracking-wider">
                Supabase Anon Public API Key
              </label>

              <div className="relative">
                <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#39FF14]/60" />

                <input
                  type="password"
                  placeholder="Paste your Supabase public API key..."
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-[#0B0B0B] border border-[#333333] rounded-xl text-xs font-mono text-[#E5E5E5] placeholder-[#555555] focus:outline-none focus:border-[#39FF14] focus:ring-1 focus:ring-[#39FF14]/20 transition-colors"
                />
              </div>
            </div>
          </div>

          {/* CONNECTION RESULT */}
          {testResult && (
            <div
              className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                testResult.success
                  ? 'bg-[#39FF14]/5 border-[#39FF14]/30 text-[#39FF14]'
                  : 'bg-[#FF3B3B]/5 border-[#FF3B3B]/30 text-[#FF3B3B]'
              }`}
            >
              {testResult.success ? (
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}

              <div className="flex-1">
                <p className="font-semibold">
                  {testResult.success ? 'Connection Verified' : 'Connection Error'}
                </p>

                <p className="mt-0.5 opacity-90">
                  {testResult.message}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="p-5 border-t border-[#333333] bg-[#0B0B0B] flex flex-col sm:flex-row items-center justify-between gap-3">

          {/* RESET */}
          <button
            type="button"
            onClick={handleResetToLocal}
            className="text-xs text-[#A3A3A3] hover:text-[#FF3B3B] flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Reset to Offline Sandbox</span>
          </button>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">

            {/* TEST CONNECTION */}
            <button
              type="button"
              onClick={handleTest}
              disabled={isTesting || !url || !key}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-[#171717] hover:bg-[#222222] disabled:opacity-40 text-[#A3A3A3] hover:text-[#39FF14] text-xs font-semibold border border-[#333333] hover:border-[#39FF14]/30 transition-colors"
            >
              {isTesting ? 'Testing...' : 'Test Connection'}
            </button>

            {/* SAVE */}
            <button
              type="button"
              onClick={handleSave}
              className="flex-1 sm:flex-none px-5 py-2 rounded-xl bg-[#39FF14]/10 hover:bg-[#39FF14]/20 text-[#39FF14] text-xs font-bold border border-[#39FF14]/40 shadow-[0_0_12px_rgba(57,255,20,0.08)] transition-all flex items-center justify-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save &amp; Connect</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
