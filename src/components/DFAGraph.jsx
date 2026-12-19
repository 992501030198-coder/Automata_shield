
import React from 'react';
import { DFA_STATES, MAX_FAILURES } from '../lib/dfaEngine';
import { Shield, AlertOctagon, RotateCcw, Info, ArrowRight, Zap, CheckCircle2 } from 'lucide-react';
import { playClickSound } from '../lib/soundEffects';

export default function DFAGraph({
  currentState = 0,
  lastTransition = null,
  onResetDFA
}) {
  const [selectedNode, setSelectedNode] = React.useState(null);

  const nodeCoords = [
    { id: 0, cx: 125, cy: 165, label: 'q0' },
    { id: 1, cx: 275, cy: 165, label: 'q1' },
    { id: 2, cx: 425, cy: 165, label: 'q2' },
    { id: 3, cx: 575, cy: 165, label: 'q3' },
    { id: 4, cx: 725, cy: 165, label: 'q4' },
    { id: 5, cx: 880, cy: 165, label: 'q5' },
  ];

  const activeStateInfo = DFA_STATES[currentState] || DFA_STATES[0];
  const inspectedState =
    selectedNode !== null ? DFA_STATES[selectedNode] : activeStateInfo;

  return (
    <div className="rounded-2xl bg-[#0B0B0B] border border-[#39FF14]/30 shadow-[0_0_25px_rgba(57,255,20,0.08)] p-5 lg:p-6 relative overflow-hidden">

      {/* Cyber Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#39FF14_1px,transparent_1px)] [background-size:20px_20px] opacity-[0.08] pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-[#39FF14]/20 gap-3">

        <div>
          <div className="flex items-center gap-2">

            <span className="flex h-2.5 w-2.5 relative">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  currentState === 5 ? 'bg-[#FF3B3B]' : 'bg-[#39FF14]'
                }`}
              />

              <span
                className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                  currentState === 5 ? 'bg-[#FF3B3B]' : 'bg-[#39FF14]'
                }`}
              />
            </span>

            <h2 className="text-lg font-bold tracking-wide text-[#39FF14] flex items-center gap-2">
              <Shield className="w-5 h-5" />
              DFA State Machine
            </h2>

            <span className="text-xs px-2 py-0.5 rounded bg-[#171717] text-[#00FF9C] font-mono border border-[#00FF9C]/20">
              M = (Q, Σ, δ, q₀, F)
            </span>
          </div>

          <p className="text-xs text-[#A3A3A3] mt-1">
            Real-time automaton monitoring authentication failure patterns
          </p>
        </div>

        {/* Status and Reset */}
        <div className="flex items-center gap-2.5">

          <div className={`px-3 py-1 rounded-full border text-xs font-semibold flex items-center gap-2 font-mono ${activeStateInfo.badgeClass}`}>
            <span>ACTIVE: {activeStateInfo.name}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
            <span>{activeStateInfo.risk} RISK</span>
          </div>

          {currentState > 0 && onResetDFA && (
            <button
              onClick={() => {
                playClickSound();
                onResetDFA();
              }}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-[#171717] hover:bg-[#222222] text-[#39FF14] transition-all border border-[#39FF14]/30 hover:shadow-[0_0_10px_rgba(57,255,20,0.15)]"
              title="Reset DFA to initial state q0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset q₀
            </button>
          )}
        </div>
      </div>

      {/* DFA Diagram */}
      <div className="relative w-full overflow-x-auto pb-2">
        <svg
          viewBox="0 0 1000 310"
          className="w-full min-w-[750px] h-auto select-none"
          style={{ maxHeight: '330px' }}
        >
          <defs>

            <marker
              id="arrow-fail"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#FF3B3B" />
            </marker>

            <marker
              id="arrow-start"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#39FF14" />
            </marker>

            <marker
              id="arrow-success-active"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#00FF9C" />
            </marker>

            <marker
              id="arrow-trap"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#FF3B3B" />
            </marker>

          </defs>

          {/* Start Arrow */}
          <g>
            <line
              x1="25"
              y1="165"
              x2="85"
              y2="165"
              stroke="#39FF14"
              strokeWidth="2.5"
              markerEnd="url(#arrow-start)"
            />

            <text
              x="45"
              y="152"
              fill="#39FF14"
              fontSize="12"
              fontWeight="bold"
              fontFamily="'Fira Code', monospace"
            >
              Start
            </text>
          </g>

          {/* Failure Transitions */}
          {nodeCoords.slice(0, 5).map((node, i) => {
            const nextNode = nodeCoords[i + 1];

            const isTraversed =
              lastTransition?.symbol === 'F' &&
              lastTransition?.fromState === i;

            return (
              <g key={`fail-arrow-${i}`}>
                <line
                  x1={node.cx + 36}
                  y1={node.cy}
                  x2={nextNode.cx - 38}
                  y2={nextNode.cy}
                  stroke={isTraversed ? '#FF3B3B' : '#3A3A3A'}
                  strokeWidth={isTraversed ? '3' : '2'}
                  strokeDasharray={isTraversed ? 'none' : '4 3'}
                  markerEnd="url(#arrow-fail)"
                  className="transition-all duration-300"
                />

                <rect
                  x={(node.cx + nextNode.cx) / 2 - 13}
                  y={node.cy - 18}
                  width="26"
                  height="16"
                  rx="4"
                  fill="#111111"
                  stroke={isTraversed ? '#FF3B3B' : '#333333'}
                  strokeWidth="1"
                />

                <text
                  x={(node.cx + nextNode.cx) / 2}
                  y={node.cy - 6}
                  fill={isTraversed ? '#FF3B3B' : '#A3A3A3'}
                  fontSize="11"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="'Fira Code', monospace"
                >
                  F
                </text>
              </g>
            );
          })}

          {/* Successful Login Reset Arcs */}
          {nodeCoords.slice(1, 5).map((node, idx) => {
            const stateIdx = idx + 1;
            const startX = node.cx - 10;
            const startY = node.cy - 34;
            const endX = nodeCoords[0].cx + 14 - (idx * 6);
            const endY = nodeCoords[0].cy - 34;

            const arcHeight = 55 + (idx * 22);
            const controlY = 165 - arcHeight;

            const isTraversed =
              lastTransition?.symbol === 'S' &&
              lastTransition?.fromState === stateIdx;

            return (
              <g key={`success-arc-${stateIdx}`}>
                <path
                  d={`M ${startX} ${startY} Q ${(startX + endX) / 2} ${controlY} ${endX} ${endY}`}
                  fill="none"
                  stroke={isTraversed ? '#00FF9C' : '#333333'}
                  strokeWidth={isTraversed ? '2.5' : '1.5'}
                  strokeDasharray={isTraversed ? 'none' : '4 4'}
                  markerEnd={isTraversed ? 'url(#arrow-success-active)' : undefined}
                  className="transition-all duration-300"
                />

                <text
                  x={(startX + endX) / 2}
                  y={controlY + 12}
                  fill={isTraversed ? '#00FF9C' : '#777777'}
                  fontSize="10"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="'Fira Code', monospace"
                >
                  S
                </text>
              </g>
            );
          })}

          {/* Trap Loop on q5 */}
          <g>
            <path
              d="M 895 132 C 925 80, 960 135, 915 148"
              fill="none"
              stroke={currentState === 5 ? '#FF3B3B' : '#444444'}
              strokeWidth={currentState === 5 ? '3' : '2'}
              markerEnd="url(#arrow-trap)"
            />

            <rect
              x="940"
              y="90"
              width="34"
              height="16"
              rx="4"
              fill="#111111"
              stroke="#FF3B3B"
              strokeWidth="1"
            />

            <text
              x="957"
              y="102"
              fill="#FF3B3B"
              fontSize="10"
              fontWeight="bold"
              textAnchor="middle"
              fontFamily="'Fira Code', monospace"
            >
              F, S
            </text>
          </g>

          {/* q0 Self Loop on S */}
          <g>
            <path
              d="M 110 132 C 90 90, 60 140, 92 148"
              fill="none"
              stroke={lastTransition?.symbol === 'S' && currentState === 0 ? '#00FF9C' : '#333333'}
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />

            <text
              x="68"
              y="105"
              fill="#00FF9C"
              fontSize="10"
              fontWeight="bold"
              textAnchor="middle"
              fontFamily="'Fira Code', monospace"
            >
              S
            </text>
          </g>

          {/* State Nodes */}
          {nodeCoords.map((node) => {
            const stateData = DFA_STATES[node.id];
            const isActive = currentState === node.id;
            const isSelected = selectedNode === node.id;
            const isAccepting = stateData.isAccepting;

            return (
              <g
                key={node.id}
                onClick={() => {
                  playClickSound();
                  setSelectedNode(node.id === selectedNode ? null : node.id);
                }}
                className="cursor-pointer"
              >

                {/* Active Pulse */}
                {isActive && (
                  <circle
                    cx={node.cx}
                    cy={node.cy}
                    r="34"
                    fill="none"
                    stroke={node.id === 5 ? '#FF3B3B' : '#39FF14'}
                    strokeWidth="2.5"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="r"
                      values="34;48;34"
                      dur={node.id === 5 ? '1.2s' : '2s'}
                      repeatCount="indefinite"
                    />

                    <animate
                      attributeName="opacity"
                      values="0.8;0.1;0.8"
                      dur={node.id === 5 ? '1.2s' : '2s'}
                      repeatCount="indefinite"
                    />
                  </circle>
                )}

                {/* Glow Halo */}
                {(isActive || isSelected) && (
                  <circle
                    cx={node.cx}
                    cy={node.cy}
                    r="42"
                    fill={node.id === 5 ? '#FF3B3B' : '#39FF14'}
                    opacity="0.12"
                  />
                )}

                {/* Accepting State */}
                {isAccepting && (
                  <circle
                    cx={node.cx}
                    cy={node.cy}
                    r="38"
                    fill="none"
                    stroke={isActive ? '#FF3B3B' : '#7A2020'}
                    strokeWidth={isActive ? '3' : '2'}
                    strokeDasharray={isActive ? 'none' : '2 2'}
                  />
                )}

                {/* Main Node */}
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r="32"
                  fill="#111111"
                  stroke={
                    isActive
                      ? node.id === 5 ? '#FF3B3B' : '#39FF14'
                      : isSelected
                      ? '#00FF9C'
                      : isAccepting
                      ? '#FF3B3B'
                      : '#333333'
                  }
                  strokeWidth={isActive ? '3.5' : isSelected ? '2.5' : '2'}
                  filter="drop-shadow(0px 4px 8px rgba(0,0,0,0.6))"
                />

                {/* Node Label */}
                <text
                  x={node.cx}
                  y={node.cy + 5}
                  fill={isActive ? node.id === 5 ? '#FF3B3B' : '#39FF14' : '#E5E5E5'}
                  fontSize="16"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="'Fira Code', monospace"
                >
                  {node.label}
                </text>

                {/* Subtitle */}
                <text
                  x={node.cx}
                  y={node.cy + 50}
                  fill={isActive ? node.id === 5 ? '#FF3B3B' : '#39FF14' : '#A3A3A3'}
                  fontSize="11"
                  fontWeight={isActive ? 'bold' : 'normal'}
                  textAnchor="middle"
                  fontFamily="'Plus Jakarta Sans', sans-serif"
                >
                  {node.id === 5 ? 'ATTACK (Locked)' : `${node.id} Fail`}
                </text>

              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend and Transition Feedback */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 pt-3 border-t border-[#39FF14]/20 text-xs text-[#E5E5E5]">

        {/* Transition Feedback */}
        <div className="flex items-center gap-3 bg-[#111111] p-2.5 rounded-xl border border-[#39FF14]/20">
          <Zap className="w-4 h-4 text-[#39FF14] shrink-0" />

          <div className="flex-1 truncate">
            {lastTransition ? (
              <span className="font-mono">
                Transition:{' '}
                <strong className="text-[#39FF14]">
                  q{lastTransition.fromState}
                </strong>
                {' --['}

                <strong className={lastTransition.symbol === 'F' ? 'text-[#FF3B3B]' : 'text-[#00FF9C]'}>
                  {lastTransition.symbol === 'F' ? 'Fail (F)' : 'Success (S)'}
                </strong>

                {']--> '}

                <strong className="text-[#39FF14]">
                  q{lastTransition.toState}
                </strong>

                {lastTransition.isLocked && (
                  <span className="ml-2 text-[#FF3B3B] font-bold animate-pulse">
                    [ATTACK DETECTED]
                  </span>
                )}
              </span>
            ) : (
              <span className="text-[#A3A3A3]">
                Automaton idle at initial state <strong className="text-[#39FF14]">q0</strong>. Awaiting authentication inputs.
              </span>
            )}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-end gap-3 text-[#A3A3A3]">

          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF3B3B]" />
            <span><strong>F</strong> = Failed Attempt</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00FF9C]" />
            <span><strong>S</strong> = Successful Login (resets to q0)</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full border-2 border-[#FF3B3B] bg-transparent" />
            <span><strong>Double Circle</strong> = Accepting State</span>
          </div>
        </div>
      </div>

      {/* State Inspector */}
      <div className="mt-4 p-3.5 rounded-xl bg-[#111111] border border-[#39FF14]/20 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-black shrink-0 shadow-md"
            style={{
              backgroundColor: inspectedState.id === 5 ? '#FF3B3B' : '#39FF14'
            }}
          >
            {inspectedState.name}
          </div>

          <div>
            <div className="flex items-center gap-2">

              <span className="font-semibold text-[#E5E5E5]">
                {inspectedState.title}
              </span>

              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${inspectedState.badgeClass}`}>
                {inspectedState.risk} RISK
              </span>

              {inspectedState.isAccepting && (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FF3B3B]/10 text-[#FF3B3B] border border-[#FF3B3B]/40">
                  TOC ACCEPTING STATE
                </span>
              )}
            </div>

            <p className="text-[#A3A3A3] mt-0.5">
              {inspectedState.description}
            </p>
          </div>
        </div>

        {/* Transition Rules */}
        <div className="text-[#A3A3A3] font-mono text-[11px] shrink-0 border-t sm:border-t-0 sm:border-l border-[#333333] pt-2 sm:pt-0 sm:pl-4">
          <div>
            δ({inspectedState.name}, F) = {inspectedState.id < 5 ? `q${inspectedState.id + 1}` : 'q5 (Trap)'}
          </div>

          <div>
            δ({inspectedState.name}, S) = {inspectedState.id < 5 ? 'q0' : 'q5 (Locked)'}
          </div>
        </div>
      </div>
    </div>
  );
}
