
import React, { useState } from 'react';
import {
  BookOpen,
  Cpu,
  Play,
  CheckCircle2,
  XCircle,
  Download,
  Binary,
  Copy,
  Check
} from 'lucide-react';

import { AutomataDFA, MAX_FAILURES } from '../lib/dfaEngine';
import { generateGraphvizDot, generateJFLAPXml } from '../lib/cppSync';
import { playClickSound, playSuccessSound, playAlarmSound } from '../lib/soundEffects';

export default function TOCExplanation() {
  const [testString, setTestString] = useState('F F S F F F F F');
  const [simulationResult, setSimulationResult] = useState(null);
  const [activeStep, setActiveStep] = useState(null);
  const [copiedDot, setCopiedDot] = useState(false);

  const handleDownloadDot = () => {
    playClickSound();

    const dot = generateGraphvizDot(MAX_FAILURES);
    const blob = new Blob([dot], { type: 'text/vnd.graphviz' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = 'automata_shield_dfa.dot';
    a.click();

    URL.revokeObjectURL(url);
  };

  const handleDownloadJff = () => {
    playClickSound();

    const xml = generateJFLAPXml(MAX_FAILURES);
    const blob = new Blob([xml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = 'automata_shield_dfa.jff';
    a.click();

    URL.revokeObjectURL(url);
  };

  const handleCopyDot = async () => {
    playClickSound();

    const dot = generateGraphvizDot(MAX_FAILURES);
    await navigator.clipboard.writeText(dot);

    setCopiedDot(true);
    setTimeout(() => setCopiedDot(false), 2000);
  };

  const handleRunSimulation = () => {
    playClickSound();

    const result = AutomataDFA.simulateString(testString);

    setSimulationResult(result);
    setActiveStep(result.trace.length > 0 ? result.trace.length - 1 : null);

    if (result.isAccepted) {
      playAlarmSound();
    } else {
      playSuccessSound();
    }
  };

  const sampleInputs = [
    { label: 'Attack String (5 Fails)', val: 'F F F F F' },
    { label: 'Normal Traffic (Success resets)', val: 'F F S F S S' },
    { label: 'Distributed Attack Pattern', val: 'S F F S F F F F F' },
    { label: 'Near Miss (4 Fails then Success)', val: 'F F F F S' }
  ];

  return (
    <div className="space-y-6">

      {/* HERO SECTION */}
      <div className="rounded-2xl bg-[#111111] border border-[#39FF14]/20 p-6 shadow-[0_0_25px_rgba(57,255,20,0.04)] relative overflow-hidden">

        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-64 h-64 bg-[#39FF14]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">

          <div className="flex items-center gap-2 text-[#39FF14] font-mono text-xs font-semibold uppercase tracking-wider mb-3">
            <BookOpen className="w-4 h-4" />
            Academic Theory of Computation (TOC) Foundation
          </div>

          <h2 className="text-2xl font-black text-[#E5E5E5] tracking-tight">
            Deterministic Finite Automaton (DFA) Attack Detection
          </h2>

          <p className="text-sm text-[#A3A3A3] mt-3 max-w-3xl leading-relaxed">
            In cybersecurity, brute-force attacks consist of repeated unauthorized authentication trials.
            Using <strong className="text-[#39FF14]">Formal Language and Automata Theory</strong>,
            we model authentication sessions as strings over an alphabet
            <span className="font-mono text-[#39FF14]"> Σ = {'{ S, F }'}</span>.
            The DFA acts as a real-time pattern recognizer that accepts the language of attack sequences.
          </p>

          {/* EXPORT BAR */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-5 pt-4 border-t border-[#333333]">

            <p className="text-xs text-[#A3A3A3]">
              Export formal automaton for academic papers, assignments, or JFLAP / Graphviz simulation:
            </p>

            <div className="flex flex-wrap items-center gap-2">

              {/* COPY DOT */}
              <button
                onClick={handleCopyDot}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B0B0B] hover:bg-[#171717] text-[#A3A3A3] hover:text-[#39FF14] text-xs font-semibold border border-[#333333] hover:border-[#39FF14]/30 transition-colors"
                title="Copy Graphviz DOT code"
              >
                {copiedDot
                  ? <Check className="w-3.5 h-3.5 text-[#39FF14]" />
                  : <Copy className="w-3.5 h-3.5" />
                }

                <span>{copiedDot ? 'Copied DOT!' : 'Copy DOT'}</span>
              </button>

              {/* DOWNLOAD DOT */}
              <button
                onClick={handleDownloadDot}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B0B0B] hover:bg-[#171717] text-[#A3A3A3] hover:text-[#39FF14] text-xs font-semibold border border-[#333333] hover:border-[#39FF14]/30 transition-colors"
                title="Download Graphviz .dot file"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .dot</span>
              </button>

              {/* DOWNLOAD JFLAP */}
              <button
                onClick={handleDownloadJff}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#39FF14]/10 hover:bg-[#39FF14]/20 border border-[#39FF14]/30 text-[#39FF14] text-xs font-semibold transition-colors"
                title="Download JFLAP file"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download JFLAP (.jff)</span>
              </button>

            </div>
          </div>
        </div>
      </div>

      {/* 5-TUPLE AND TRANSITION TABLE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* FORMAL 5-TUPLE */}
        <div className="lg:col-span-6 bg-[#111111] border border-[#333333] rounded-2xl p-5 shadow-[0_0_20px_rgba(57,255,20,0.03)]">

          <h3 className="text-sm font-bold text-[#E5E5E5] uppercase tracking-wider flex items-center gap-2 mb-4">
            <Binary className="w-4 h-4 text-[#39FF14]" />
            Formal Mathematical 5-Tuple: M = (Q, Σ, δ, q₀, F)
          </h3>

          <div className="space-y-3.5 text-xs text-[#A3A3A3]">

            {/* Q */}
            <div className="p-3 rounded-xl bg-[#0B0B0B] border border-[#333333]">
              <span className="font-bold text-[#39FF14] font-mono text-sm">
                Q (Finite Set of States):
              </span>

              <p className="mt-1 font-mono text-[#E5E5E5]">
                Q = {'{ q₀, q₁, q₂, q₃, q₄, q₅ }'}
              </p>

              <p className="text-[11px] text-[#777777] mt-1">
                Each state qᵢ represents exactly i consecutive failed login attempts.
              </p>
            </div>

            {/* SIGMA */}
            <div className="p-3 rounded-xl bg-[#0B0B0B] border border-[#333333]">
              <span className="font-bold text-[#39FF14] font-mono text-sm">
                Σ (Input Alphabet):
              </span>

              <p className="mt-1 font-mono text-[#E5E5E5]">
                Σ = {'{ S, F }'}
              </p>

              <ul className="text-[11px] text-[#A3A3A3] mt-1 list-disc list-inside space-y-0.5">
                <li>
                  <strong className="text-[#39FF14]">S</strong> = Successful authentication event
                </li>
                <li>
                  <strong className="text-[#FF3B3B]">F</strong> = Failed authentication attempt
                </li>
              </ul>
            </div>

            {/* START STATE */}
            <div className="p-3 rounded-xl bg-[#0B0B0B] border border-[#333333]">
              <span className="font-bold text-[#39FF14] font-mono text-sm">
                q₀ (Initial Start State):
              </span>

              <p className="mt-1 text-[#A3A3A3]">
                <code className="text-[#39FF14] font-mono">q₀</code> represents the normal, zero-risk baseline state.
              </p>
            </div>

            {/* FINAL STATE */}
            <div className="p-3 rounded-xl bg-[#0B0B0B] border border-[#333333]">
              <span className="font-bold text-[#39FF14] font-mono text-sm">
                F (Accepting / Final States):
              </span>

              <p className="mt-1 font-mono text-[#FF3B3B]">
                F = {'{ q₅ }'}
              </p>

              <p className="text-[11px] text-[#777777] mt-1">
                When the automaton reaches q₅, the attack string is accepted, triggering an immediate account lockout.
              </p>
            </div>

            {/* LANGUAGE */}
            <div className="p-3 rounded-xl bg-[#39FF14]/5 border border-[#39FF14]/20">
              <span className="font-bold text-[#39FF14] font-mono text-xs">
                Accepted Language L(M):
              </span>

              <p className="mt-1 font-mono text-xs text-[#E5E5E5]">
                L(M) = {'{ w ∈ {S, F}* | w contains substring F⁵ }'}
              </p>

              <p className="text-[11px] text-[#A3A3A3] mt-1">
                Regular Expression:{' '}
                <code className="text-[#39FF14] font-mono">
                  (S | F)* F F F F F (S | F)*
                </code>
              </p>
            </div>
          </div>
        </div>

        {/* TRANSITION TABLE */}
        <div className="lg:col-span-6 bg-[#111111] border border-[#333333] rounded-2xl p-5 shadow-[0_0_20px_rgba(57,255,20,0.03)] flex flex-col justify-between">

          <div>

            <h3 className="text-sm font-bold text-[#E5E5E5] uppercase tracking-wider flex items-center gap-2 mb-4">
              <Cpu className="w-4 h-4 text-[#39FF14]" />
              State Transition Function δ: Q × Σ → Q
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono text-[#A3A3A3] border border-[#333333] rounded-xl overflow-hidden">

                <thead className="bg-[#0B0B0B] text-[#A3A3A3] font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-2.5 px-3 border-b border-[#333333]">
                      Current State
                    </th>

                    <th className="py-2.5 px-3 border-b border-[#333333] text-[#FF3B3B]">
                      δ(q,F)
                    </th>

                    <th className="py-2.5 px-3 border-b border-[#333333] text-[#39FF14]">
                      δ(q,S)
                    </th>

                    <th className="py-2.5 px-3 border-b border-[#333333]">
                      Risk
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#333333]/80 bg-[#0B0B0B]/50">

                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#39FF14]">q₀</td>
                    <td className="py-2.5 px-3 text-[#A3A3A3]">q₁</td>
                    <td className="py-2.5 px-3 text-[#39FF14]">q₀</td>
                    <td className="py-2.5 px-3 text-[#39FF14]">LOW</td>
                  </tr>

                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#39FF14]">q₁</td>
                    <td className="py-2.5 px-3 text-[#A3A3A3]">q₂</td>
                    <td className="py-2.5 px-3 text-[#39FF14]">q₀</td>
                    <td className="py-2.5 px-3 text-[#39FF14]">LOW</td>
                  </tr>

                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#39FF14]">q₂</td>
                    <td className="py-2.5 px-3 text-[#A3A3A3]">q₃</td>
                    <td className="py-2.5 px-3 text-[#39FF14]">q₀</td>
                    <td className="py-2.5 px-3 text-[#39FF14]">LOW</td>
                  </tr>

                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#FBBF24]">q₃</td>
                    <td className="py-2.5 px-3 text-[#A3A3A3]">q₄</td>
                    <td className="py-2.5 px-3 text-[#39FF14]">q₀</td>
                    <td className="py-2.5 px-3 text-[#FBBF24]">MEDIUM</td>
                  </tr>

                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#FF3B3B]">q₄</td>
                    <td className="py-2.5 px-3 text-[#FF3B3B] font-bold">q₅</td>
                    <td className="py-2.5 px-3 text-[#39FF14]">q₀</td>
                    <td className="py-2.5 px-3 text-[#FF3B3B]">HIGH</td>
                  </tr>

                  <tr className="bg-[#FF3B3B]/5">
                    <td className="py-2.5 px-3 font-bold text-[#FF3B3B]">q₅ (Locked)</td>
                    <td className="py-2.5 px-3 text-[#FF3B3B] font-bold">q₅</td>
                    <td className="py-2.5 px-3 text-[#FF3B3B] font-bold">q₅</td>
                    <td className="py-2.5 px-3 text-[#FF3B3B] font-bold">CRITICAL</td>
                  </tr>

                </tbody>
              </table>
            </div>
          </div>

          {/* THEORY */}
          <div className="mt-4 p-3.5 rounded-xl bg-[#0B0B0B] border border-[#333333] text-xs text-[#A3A3A3]">
            <p className="font-semibold text-[#39FF14] mb-1">
              Theoretical Memory Efficiency:
            </p>

            <p>
              A finite automaton operates in <strong className="text-[#E5E5E5]">O(1) memory space</strong> and
              <strong className="text-[#E5E5E5]"> O(1) time per event</strong>.
              Unlike naive logging systems that scan logs to count attempts, the DFA maintains state in a single integer variable.
            </p>
          </div>
        </div>
      </div>

      {/* INTERACTIVE SIMULATOR */}
      <div className="rounded-2xl bg-[#111111] border border-[#333333] p-6 shadow-[0_0_20px_rgba(57,255,20,0.03)]">

        {/* SIMULATOR HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#333333] gap-3">

          <div>
            <h3 className="text-base font-bold text-[#E5E5E5] flex items-center gap-2">
              <Play className="w-4 h-4 text-[#39FF14]" />
              Interactive Automaton String Tester
            </h3>

            <p className="text-xs text-[#A3A3A3] mt-1">
              Input a sequence of S (Success) and F (Failure) symbols to trace the DFA transition tape
            </p>
          </div>

          {/* SAMPLE BUTTONS */}
          <div className="flex flex-wrap items-center gap-1.5">

            {sampleInputs.map((sample) => (
              <button
                key={sample.label}
                onClick={() => {
                  playClickSound();
                  setTestString(sample.val);
                  setSimulationResult(null);
                }}
                className="px-2.5 py-1.5 rounded-lg text-[11px] font-mono bg-[#0B0B0B] hover:bg-[#171717] text-[#A3A3A3] hover:text-[#39FF14] transition-colors border border-[#333333] hover:border-[#39FF14]/30"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        {/* INPUT */}
        <div className="mt-4 flex flex-col sm:flex-row items-center gap-3">

          <div className="relative flex-1 w-full">
            <input
              type="text"
              value={testString}
              onChange={(e) => {
                setTestString(e.target.value.toUpperCase());
                setSimulationResult(null);
              }}
              placeholder="e.g. F F S F F F F F"
              className="w-full min-h-[48px] px-4 py-2 bg-[#0B0B0B] rounded-xl border border-[#333333] font-mono text-base tracking-widest text-[#39FF14] placeholder-[#555555] focus:outline-none focus:border-[#39FF14] focus:ring-1 focus:ring-[#39FF14]/20"
            />
          </div>

          {/* RUN */}
          <button
            onClick={handleRunSimulation}
            className="w-full sm:w-auto min-h-[48px] px-6 rounded-xl bg-[#39FF14]/10 hover:bg-[#39FF14]/20 text-[#39FF14] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 border border-[#39FF14]/40 shadow-[0_0_15px_rgba(57,255,20,0.05)] transition-all"
          >
            <Play className="w-4 h-4" />
            <span>Compute Language L(M)</span>
          </button>
        </div>

        {/* OUTPUT */}
        {simulationResult && (
          <div className="mt-6 space-y-4">

            {/* VERDICT */}
            <div
              className={`p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                simulationResult.isAccepted
                  ? 'bg-[#FF3B3B]/5 border-[#FF3B3B]/30 text-[#FF3B3B]'
                  : 'bg-[#39FF14]/5 border-[#39FF14]/30 text-[#39FF14]'
              }`}
            >

              <div className="flex items-center gap-3">
                {simulationResult.isAccepted ? (
                  <XCircle className="w-6 h-6 shrink-0 text-[#FF3B3B]" />
                ) : (
                  <CheckCircle2 className="w-6 h-6 shrink-0 text-[#39FF14]" />
                )}

                <div>
                  <h4 className="font-bold text-sm tracking-wide">
                    {simulationResult.isAccepted
                      ? 'STRING ACCEPTED BY DFA: BRUTE FORCE ATTACK IDENTIFIED'
                      : 'STRING REJECTED BY DFA: LEGITIMATE AUTH TRAFFIC'}
                  </h4>

                  <p className="text-xs opacity-80 mt-1 font-mono">
                    Final State Reached: q{simulationResult.finalState} • Processed {simulationResult.trace.length} transitions
                  </p>
                </div>
              </div>

              <span className="font-mono text-xs font-bold px-3 py-1 rounded bg-[#0B0B0B] border border-current">
                {simulationResult.isAccepted ? 'w ∈ L(M)' : 'w ∉ L(M)'}
              </span>
            </div>

            {/* EXECUTION TAPE */}
            <div className="p-4 rounded-xl bg-[#0B0B0B] border border-[#333333]">

              <p className="text-xs font-semibold text-[#A3A3A3] uppercase tracking-wider mb-3">
                Automaton Execution Tape Trace
              </p>

              <div className="flex flex-wrap gap-2">
                {simulationResult.trace.map((step, idx) => {
                  const isFail = step.input === 'F';

                  return (
                    <div
                      key={idx}
                      className={`p-2.5 rounded-lg border text-xs font-mono flex flex-col items-center min-w-[70px] ${
                        step.toState === 5
                          ? 'bg-[#FF3B3B]/10 border-[#FF3B3B]/40 text-[#FF3B3B]'
                          : 'bg-[#111111] border-[#333333] text-[#A3A3A3]'
                      }`}
                    >

                      <span className="text-[10px] text-[#777777] mb-1">
                        Step {step.step}
                      </span>

                      <span
                        className={`text-sm font-black px-2 py-0.5 rounded ${
                          isFail
                            ? 'bg-[#FF3B3B]/10 text-[#FF3B3B]'
                            : 'bg-[#39FF14]/10 text-[#39FF14]'
                        }`}
                      >
                        {step.input}
                      </span>

                      <div className="mt-1 text-[11px] text-[#A3A3A3] flex items-center gap-1">
                        <span>q{step.fromState}</span>
                        <span>→</span>
                        <span className={step.toState === 5 ? 'text-[#FF3B3B] font-bold' : 'text-[#39FF14] font-bold'}>
                          q{step.toState}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
