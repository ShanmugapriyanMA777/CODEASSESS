import React, { useState } from 'react';
import {
  FlowchartSpec,
  MindMapSpec,
  SpecialDiagramType,
  TopicVisualSpec,
  VisualColorKey,
} from '../../data/aptitude';
import {
  GitBranch,
  Network,
  Compass,
  Layers,
  CheckCircle2,
  XCircle,
  ArrowDown,
  ArrowRight,
  Sparkles,
  Sun,
  Sunset,
  Users,
  ShieldCheck,
} from 'lucide-react';
import { FormattedMath } from '../common/FormattedMath';

interface ColorTokens {
  card: string;
  headerBg: string;
  badge: string;
  chip: string;
  strokeHex: string;
  dotHex: string;
}

const PALETTE: Record<VisualColorKey, ColorTokens> = {
  sky: {
    card: 'bg-gradient-to-br from-sky-50 via-white to-cyan-50/70 border-sky-300',
    headerBg: 'bg-sky-600 text-white',
    badge: 'bg-sky-100 text-sky-800 border-sky-300',
    chip: 'bg-white/95 text-sky-900 border-sky-200',
    strokeHex: '#0284c7',
    dotHex: '#38bdf8',
  },
  blue: {
    card: 'bg-gradient-to-br from-blue-50 via-white to-indigo-50/70 border-blue-300',
    headerBg: 'bg-blue-600 text-white',
    badge: 'bg-blue-100 text-blue-800 border-blue-300',
    chip: 'bg-white/95 text-blue-900 border-blue-200',
    strokeHex: '#2563eb',
    dotHex: '#60a5fa',
  },
  indigo: {
    card: 'bg-gradient-to-br from-indigo-50 via-white to-violet-50/70 border-indigo-300',
    headerBg: 'bg-indigo-600 text-white',
    badge: 'bg-indigo-100 text-indigo-800 border-indigo-300',
    chip: 'bg-white/95 text-indigo-900 border-indigo-200',
    strokeHex: '#4f46e5',
    dotHex: '#818cf8',
  },
  violet: {
    card: 'bg-gradient-to-br from-violet-50 via-white to-purple-50/70 border-violet-300',
    headerBg: 'bg-violet-600 text-white',
    badge: 'bg-violet-100 text-violet-800 border-violet-300',
    chip: 'bg-white/95 text-violet-900 border-violet-200',
    strokeHex: '#7c3aed',
    dotHex: '#a78bfa',
  },
  emerald: {
    card: 'bg-gradient-to-br from-emerald-50 via-white to-teal-50/70 border-emerald-300',
    headerBg: 'bg-emerald-600 text-white',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    chip: 'bg-white/95 text-emerald-900 border-emerald-200',
    strokeHex: '#059669',
    dotHex: '#34d399',
  },
  amber: {
    card: 'bg-gradient-to-br from-amber-50 via-white to-orange-50/70 border-amber-300',
    headerBg: 'bg-amber-500 text-white',
    badge: 'bg-amber-100 text-amber-900 border-amber-300',
    chip: 'bg-white/95 text-amber-950 border-amber-200',
    strokeHex: '#d97706',
    dotHex: '#fbbf24',
  },
  rose: {
    card: 'bg-gradient-to-br from-rose-50 via-white to-pink-50/70 border-rose-300',
    headerBg: 'bg-rose-600 text-white',
    badge: 'bg-rose-100 text-rose-800 border-rose-300',
    chip: 'bg-white/95 text-rose-900 border-rose-200',
    strokeHex: '#e11d48',
    dotHex: '#fb7185',
  },
  cyan: {
    card: 'bg-gradient-to-br from-cyan-50 via-white to-teal-50/70 border-cyan-300',
    headerBg: 'bg-cyan-600 text-white',
    badge: 'bg-cyan-100 text-cyan-900 border-cyan-300',
    chip: 'bg-white/95 text-cyan-950 border-cyan-200',
    strokeHex: '#0891b2',
    dotHex: '#22d3ee',
  },
};

// ═════════════════════════════════════════════════════════════════════════════
// 1. COLOURFUL RADIAL MIND MAP COMPONENT
// ═════════════════════════════════════════════════════════════════════════════
export const ColorfulMindMap: React.FC<{ mindMap: MindMapSpec }> = ({ mindMap }) => {
  const splitIdx = Math.ceil(mindMap.branches.length / 2);
  const leftBranches = mindMap.branches.slice(0, splitIdx);
  const rightBranches = mindMap.branches.slice(splitIdx);

  const renderBranchCard = (
    branch: MindMapSpec['branches'][number],
    idx: number,
    align: 'left' | 'right'
  ) => {
    const pal = PALETTE[branch.color] || PALETTE.sky;
    return (
      <div
        key={`${branch.title}-${idx}`}
        className={`relative rounded-2xl border-2 p-3.5 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 ${pal.card}`}
      >
        {/* Connection anchor dot facing center hub on desktop */}
        <span
          className={`hidden md:block absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-white shadow ${
            align === 'left' ? '-right-1.5' : '-left-1.5'
          }`}
          style={{ backgroundColor: pal.strokeHex }}
        />

        <div className="flex items-center gap-2 mb-2.5">
          <span className={`px-2.5 py-0.5 rounded-lg text-[11px] font-black shadow-2xs ${pal.headerBg}`}>
            {branch.title}
          </span>
        </div>

        <ul className="space-y-2">
          {branch.items.map((item, ii) => (
            <li
              key={ii}
              className={`px-3 py-2 rounded-lg border text-xs leading-relaxed [word-spacing:0.02em] font-semibold break-words ${pal.chip}`}
            >
              <FormattedMath text={item} />
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <div className="rounded-3xl border border-indigo-200/80 bg-gradient-to-br from-slate-50 via-sky-50/40 to-indigo-50/50 p-5 md:p-6 shadow-sm space-y-5 min-w-0 w-full overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 text-white flex items-center justify-center shadow-sm">
            <Network className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-sm font-black text-slate-900">
              Colourful Concept Mind Map — {mindMap.centerTitle}
            </h3>
            <p className="text-[11px] text-slate-500 font-medium">
              <FormattedMath text={mindMap.centerSubtitle} />
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-fuchsia-100 via-indigo-100 to-sky-100 border border-indigo-200 text-indigo-800 text-[10px] font-black uppercase tracking-wider">
          {mindMap.branches.length} Colour Branches
        </span>
      </div>

      {/* Desktop 3-column Mind Map with SVG Bezier spokes */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 md:gap-2 items-center">
        {/* Left Branches */}
        <div className="space-y-3 order-2 md:order-1">
          {leftBranches.map((b, i) => renderBranchCard(b, i, 'left'))}
        </div>

        {/* Center Spine + Glowing Topic Node + Left/Right SVG Curves */}
        <div className="flex items-center justify-center order-1 md:order-2 relative px-1 py-2">
          {/* Left Curved Connectors (Desktop) */}
          <svg
            className="hidden md:block w-10 h-56 flex-shrink-0"
            viewBox="0 0 40 220"
            fill="none"
          >
            {leftBranches.map((b, i) => {
              const pal = PALETTE[b.color] || PALETTE.sky;
              const yTarget =
                leftBranches.length === 1
                  ? 110
                  : 36 + (i * 148) / Math.max(1, leftBranches.length - 1);
              return (
                <path
                  key={i}
                  d={`M 40 110 C 20 110, 20 ${yTarget}, 0 ${yTarget}`}
                  stroke={pal.strokeHex}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              );
            })}
          </svg>

          {/* Glowing Central Topic Hub */}
          <div className="relative z-10 w-full md:w-48 rounded-2xl p-4 text-center bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white shadow-xl shadow-indigo-500/25 border-2 border-white">
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 text-[9px] font-black uppercase tracking-widest mb-1.5">
              <Sparkles className="w-2.5 h-2.5" /> Core Topic
            </div>
            <div className="text-sm font-black leading-snug">{mindMap.centerTitle}</div>
            <div className="text-[10px] text-sky-100 mt-1 leading-tight font-medium">
              <FormattedMath text={mindMap.centerSubtitle} />
            </div>
          </div>

          {/* Right Curved Connectors (Desktop) */}
          <svg
            className="hidden md:block w-10 h-56 flex-shrink-0"
            viewBox="0 0 40 220"
            fill="none"
          >
            {rightBranches.map((b, i) => {
              const pal = PALETTE[b.color] || PALETTE.emerald;
              const yTarget =
                rightBranches.length === 1
                  ? 110
                  : 36 + (i * 148) / Math.max(1, rightBranches.length - 1);
              return (
                <path
                  key={i}
                  d={`M 0 110 C 20 110, 20 ${yTarget}, 40 ${yTarget}`}
                  stroke={pal.strokeHex}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              );
            })}
          </svg>
        </div>

        {/* Right Branches */}
        <div className="space-y-3 order-3">
          {rightBranches.map((b, i) => renderBranchCard(b, i, 'right'))}
        </div>
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// 2. COLOURFUL DECISION FLOWCHART COMPONENT
// ═════════════════════════════════════════════════════════════════════════════
export const ColorfulFlowchart: React.FC<{ flowchart: FlowchartSpec }> = ({ flowchart }) => {
  return (
    <div className="rounded-3xl border border-sky-200 bg-gradient-to-br from-white via-sky-50/40 to-emerald-50/30 p-5 md:p-6 shadow-sm space-y-5 min-w-0 w-full overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-600 to-teal-500 text-white flex items-center justify-center shadow-sm">
            <GitBranch className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-sm font-black text-slate-900">{flowchart.title}</h3>
            <p className="text-[11px] text-slate-500 font-medium">{flowchart.subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-bold">
          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
            Start / End
          </span>
          <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 border border-sky-200">
            Action
          </span>
          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
            Decision
          </span>
        </div>
      </div>

      {/* Vertical Flowchart Pipeline */}
      <div className="flex flex-col items-center max-w-3xl mx-auto">
        {flowchart.steps.map((step, idx) => {
          const isLast = idx === flowchart.steps.length - 1;
          const pal = PALETTE[step.color || 'sky'];

          return (
            <React.Fragment key={step.id}>
              {step.type === 'start' && (
                <div className="px-6 py-3 rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-md shadow-emerald-500/20 text-center max-w-md w-full border-2 border-white">
                  <div className="text-[9px] font-black uppercase tracking-widest text-emerald-100">
                    START · STEP {idx + 1}
                  </div>
                  <div className="text-xs sm:text-sm font-black">
                    <FormattedMath text={step.title} />
                  </div>
                  <div className="text-[11px] text-white/95 mt-0.5">
                    <FormattedMath text={step.detail} />
                  </div>
                </div>
              )}

              {step.type === 'process' && (
                <div
                  className={`w-full max-w-lg rounded-2xl border-2 px-5 py-3 shadow-xs text-center ${pal.card}`}
                >
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${pal.headerBg}`}>
                      STEP {idx + 1} · PROCESS
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-black text-slate-900">
                    <FormattedMath text={step.title} />
                  </div>
                  <div className="text-[11px] text-slate-700 mt-0.5 leading-relaxed">
                    <FormattedMath text={step.detail} />
                  </div>
                </div>
              )}

              {step.type === 'decision' && (
                <div className="w-full space-y-3">
                  {/* Diamond Decision Header Card */}
                  <div className="max-w-lg mx-auto rounded-2xl border-2 border-amber-400 bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 px-5 py-3.5 shadow-sm text-center relative">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <span className="w-4 h-4 rotate-45 bg-amber-500 border border-white inline-block shadow-xs" />
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-900">
                        DECISION · STEP {idx + 1}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm font-black text-slate-900">
                      <FormattedMath text={step.title} />
                    </div>
                    <div className="text-[11px] text-amber-950/90 mt-0.5">
                      <FormattedMath text={step.detail} />
                    </div>
                  </div>

                  {/* Branch Connector Fork */}
                  {(step.yesBranch || step.noBranch) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
                      {step.yesBranch && (
                        <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50/90 p-3 shadow-2xs">
                          <div className="flex items-center gap-1.5 text-[10px] font-black text-emerald-800 uppercase tracking-wider mb-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>
                              <FormattedMath text={step.yesBranch.label} />
                            </span>
                          </div>
                          <div className="text-xs font-semibold text-emerald-950 leading-snug">
                            <FormattedMath text={step.yesBranch.outcome} />
                          </div>
                        </div>
                      )}
                      {step.noBranch && (
                        <div className="rounded-xl border-2 border-rose-300 bg-rose-50/90 p-3 shadow-2xs">
                          <div className="flex items-center gap-1.5 text-[10px] font-black text-rose-800 uppercase tracking-wider mb-1">
                            <XCircle className="w-3.5 h-3.5 text-rose-600" />
                            <span>
                              <FormattedMath text={step.noBranch.label} />
                            </span>
                          </div>
                          <div className="text-xs font-semibold text-rose-950 leading-snug">
                            <FormattedMath text={step.noBranch.outcome} />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {step.type === 'end' && (
                <div className="px-6 py-3 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20 text-center max-w-md w-full border-2 border-white">
                  <div className="text-[9px] font-black uppercase tracking-widest text-sky-200">
                    VERIFY & FINISH · STEP {idx + 1}
                  </div>
                  <div className="text-xs sm:text-sm font-black">
                    <FormattedMath text={step.title} />
                  </div>
                  <div className="text-[11px] text-white/95 mt-0.5">
                    <FormattedMath text={step.detail} />
                  </div>
                </div>
              )}

              {!isLast && (
                <div className="flex flex-col items-center py-1.5 text-sky-600">
                  <div className="w-0.5 h-3 bg-sky-400" />
                  <ArrowDown className="w-4 h-4 -mt-1" />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// 3. TOPIC-SPECIFIC VISUAL CONCEPT DIAGRAMS
// ═════════════════════════════════════════════════════════════════════════════
export const TopicSpecialDiagram: React.FC<{
  type: SpecialDiagramType;
  title?: string;
}> = ({ type, title }) => {
  const renderBody = () => {
    switch (type) {
      case 'venn_syllogism':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              { code: 'Type A', label: 'All A are B', sub: 'A is completely inside B · Conv: Some B are A*', color: 'sky' },
              { code: 'Type E', label: 'No A is B', sub: 'The two categories do not overlap · Conv: No B is A', color: 'rose' },
              { code: 'Type I', label: 'Some A are B', sub: 'Red mark shows ≥1 shared member · Conv: Some B are A', color: 'emerald' },
              { code: 'Type O', label: 'Some A are not B', sub: 'Red mark in A outside B · Not convertible', color: 'amber' },
            ].map((item, idx) => (
              <div key={item.code} className="rounded-2xl border border-sky-200 bg-white p-3 text-center space-y-2 shadow-2xs">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${PALETTE[item.color as VisualColorKey].badge}`}>
                  {item.code}: {item.label}
                </span>
                <svg viewBox="0 0 140 80" className="w-full h-20 mx-auto">
                  {idx === 0 && (
                    <>
                      <circle cx="70" cy="40" r="32" fill="#e0f2fe" stroke="#25547b" strokeWidth="2.5" />
                      <circle cx="62" cy="42" r="17" fill="#ffffff" stroke="#1b8a78" strokeWidth="2.5" />
                      <text x="62" y="46" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#133252">A</text>
                      <text x="95" y="21" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#133252">B</text>
                    </>
                  )}
                  {idx === 1 && (
                    <>
                      <circle cx="40" cy="40" r="24" fill="#ffe4e6" stroke="#25547b" strokeWidth="2.5" />
                      <circle cx="100" cy="40" r="24" fill="#fef3c7" stroke="#25547b" strokeWidth="2.5" />
                      <text x="40" y="44" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#133252">A</text>
                      <text x="100" y="44" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#133252">B</text>
                    </>
                  )}
                  {idx === 2 && (
                    <>
                      <circle cx="54" cy="40" r="25" fill="#d1fae5" fillOpacity="0.65" stroke="#25547b" strokeWidth="2.5" />
                      <circle cx="86" cy="40" r="25" fill="#bae6fd" fillOpacity="0.55" stroke="#25547b" strokeWidth="2.5" />
                      <circle cx="70" cy="40" r="3.5" fill="#c0392b" />
                      <text x="36" y="18" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#133252">A</text>
                      <text x="104" y="18" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#133252">B</text>
                    </>
                  )}
                  {idx === 3 && (
                    <>
                      <circle cx="52" cy="40" r="25" fill="#fef3c7" fillOpacity="0.65" stroke="#25547b" strokeWidth="2.5" />
                      <circle cx="88" cy="40" r="25" fill="#e2e8f0" fillOpacity="0.45" stroke="#25547b" strokeWidth="2.5" />
                      <circle cx="38" cy="40" r="3.5" fill="#c0392b" />
                      <text x="34" y="18" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#133252">A</text>
                      <text x="106" y="18" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#133252">B</text>
                    </>
                  )}
                </svg>
                <p className="text-[10px] text-slate-600 font-medium leading-tight">{item.sub}</p>
              </div>
            ))}
          </div>
        );

      case 'family_tree':
        return (
          <div className="space-y-3">
            {[
              { gen: '+2 Gen (Grandparents)', color: 'violet', nodes: ['[□] Grandfather', '(= Marriage)', '(○) Grandmother'] },
              { gen: '+1 Gen (Parents / Uncles / Aunts)', color: 'sky', nodes: ['[□] Paternal/Maternal Uncle', '[□] Father  =  (○) Mother', '(○) Paternal/Maternal Aunt'] },
              { gen: '0 Gen (Same Level)', color: 'emerald', nodes: ['[□] Brother', 'SELF (= Spouse)', '(○) Sister', 'Cousin (M/F)'] },
              { gen: '−1 Gen (Children Level)', color: 'amber', nodes: ['[□] Son', '(○) Daughter', '[□] Nephew', '(○) Niece'] },
            ].map((row) => (
              <div key={row.gen} className={`rounded-2xl border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${PALETTE[row.color as VisualColorKey].card}`}>
                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black w-fit ${PALETTE[row.color as VisualColorKey].headerBg}`}>
                  {row.gen}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {row.nodes.map((n) => (
                    <span key={n} className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold ${PALETTE[row.color as VisualColorKey].chip}`}>
                      {n}
                    </span>
                  ))}
                </div>
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 pt-1">
              <Users className="w-3.5 h-3.5 text-indigo-600" />
              <span><strong>Notation:</strong> □ Male · ○ Female · ═ Married couple · ↓ Parent to Child · — Sibling link</span>
            </div>
          </div>
        );

      case 'compass_rose':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="bg-white rounded-2xl border border-sky-200 p-4 flex items-center justify-center">
              <svg viewBox="0 0 220 220" className="w-52 h-52">
                <circle cx="110" cy="110" r="88" fill="#f0f9ff" stroke="#bae6fd" strokeWidth="2" />
                <circle cx="110" cy="110" r="56" fill="#ffffff" stroke="#e0f2fe" strokeWidth="1.5" strokeDasharray="4 3" />
                <line x1="110" y1="22" x2="110" y2="198" stroke="#0284c7" strokeWidth="2.5" />
                <line x1="22" y1="110" x2="198" y2="110" stroke="#0284c7" strokeWidth="2.5" />
                <line x1="48" y1="48" x2="172" y2="172" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" />
                <line x1="172" y1="48" x2="48" y2="172" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" />
                <circle cx="110" cy="110" r="14" fill="#2563eb" />
                <text x="110" y="114" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#fff">0,0</text>
                <text x="110" y="15" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1d4ed8">N (0°)</text>
                <text x="110" y="213" textAnchor="middle" fontSize="11" fontWeight="900" fill="#be123c">S (180°)</text>
                <text x="203" y="114" textAnchor="start" fontSize="10" fontWeight="900" fill="#047857">E (90°)</text>
                <text x="16" y="114" textAnchor="end" fontSize="10" fontWeight="900" fill="#b45309">W (270°)</text>
                <text x="176" y="42" fontSize="9.5" fontWeight="bold" fill="#4f46e5">NE 45°</text>
                <text x="176" y="182" fontSize="9.5" fontWeight="bold" fill="#4f46e5">SE 135°</text>
                <text x="16" y="182" fontSize="9.5" fontWeight="bold" fill="#4f46e5">SW 225°</text>
                <text x="14" y="42" fontSize="9.5" fontWeight="bold" fill="#4f46e5">NW 315°</text>
              </svg>
            </div>
            <div className="space-y-2.5">
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3 flex items-start gap-2.5">
                <Sun className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs">
                  <div className="font-black text-amber-900">Morning (Sunrise) → Sun in EAST</div>
                  <div className="text-amber-800">All shadows fall toward <strong>WEST</strong>. (Facing North ⇒ shadow on Left; Facing South ⇒ shadow on Right.)</div>
                </div>
              </div>
              <div className="rounded-2xl border border-rose-300 bg-rose-50 p-3 flex items-start gap-2.5">
                <Sunset className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs">
                  <div className="font-black text-rose-900">Evening (Sunset) → Sun in WEST</div>
                  <div className="text-rose-800">All shadows fall toward <strong>EAST</strong>. (Facing North ⇒ shadow on Right; Facing South ⇒ shadow on Left.)</div>
                </div>
              </div>
              <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-950 font-semibold">
                Right-Turn Cycle (Clockwise): <strong>N → E → S → W → N</strong><br />
                Shortest Distance: <strong>D = √(x² + y²)</strong> · Triples: (3,4,5), (5,12,13), (8,15,17)
              </div>
            </div>
          </div>
        );

      case 'puzzle_layouts':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-violet-200 bg-white p-4 space-y-2">
              <div className="text-xs font-black text-violet-900">5-Storey Floor Stack (Example 4.5)</div>
              <div className="space-y-1">
                {[
                  { f: 'Floor 5 (Top)', p: 'D', c: 'bg-violet-100 border-violet-300 text-violet-900' },
                  { f: 'Floor 4', p: 'A (above B)', c: 'bg-indigo-100 border-indigo-300 text-indigo-900' },
                  { f: 'Floor 3', p: 'B (middle)', c: 'bg-sky-100 border-sky-300 text-sky-900' },
                  { f: 'Floor 2', p: 'C (below B)', c: 'bg-emerald-100 border-emerald-300 text-emerald-900' },
                  { f: 'Floor 1 (Bottom)', p: 'E (below C)', c: 'bg-amber-100 border-amber-300 text-amber-900' },
                ].map((fl) => (
                  <div key={fl.f} className={`flex items-center justify-between px-3 py-1.5 rounded-xl border text-xs font-bold ${fl.c}`}>
                    <span>{fl.f}</span>
                    <span>{fl.p}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-sky-200 bg-white p-4 space-y-2.5">
              <div className="text-xs font-black text-sky-900">Circular Table Rules & Linear Order</div>
              <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs">
                <strong>Facing Centre (Inward):</strong> Left = Clockwise ↻ · Right = Anticlockwise ↺
              </div>
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs">
                <strong>Facing Outside (Outward):</strong> Left = Anticlockwise ↺ · Right = Clockwise ↻
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                <strong>Linear Row Example 4.3:</strong>
                <div className="flex items-center justify-between gap-1 mt-1.5">
                  {['D', 'A', 'B', 'C', 'E'].map((s) => (
                    <span key={s} className="flex-1 text-center py-1 rounded-lg bg-white border border-emerald-300 font-black text-emerald-900">{s}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'selection_gates':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {[
              { gate: '1. AND', desc: 'Must pass BOTH Condition A & B', tag: 'Strict', color: 'blue' },
              { gate: '2. OR', desc: 'Pass EITHER Java or Python (≥1)', tag: 'Flexible', color: 'emerald' },
              { gate: '3. NOT', desc: 'Must NOT trigger disqualifier', tag: 'Hard Blocker', color: 'rose' },
              { gate: '4. IF', desc: 'Conditional rule when X holds', tag: 'Dependent', color: 'amber' },
              { gate: '5. Either-Or', desc: 'One of two alternatives required', tag: 'Binary', color: 'violet' },
            ].map((g) => (
              <div key={g.gate} className={`rounded-2xl border p-3 space-y-1.5 ${PALETTE[g.color as VisualColorKey].card}`}>
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${PALETTE[g.color as VisualColorKey].headerBg}`}>{g.gate}</span>
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                </div>
                <p className="text-[11px] font-bold text-slate-800">{g.desc}</p>
                <span className="text-[10px] text-slate-500 font-semibold">{g.tag}</span>
              </div>
            ))}
          </div>
        );

      case 'coding_cipher':
        return (
          <div className="space-y-3">
            <div className="rounded-2xl border border-sky-200 bg-white p-3.5">
              <div className="text-xs font-black text-sky-900 mb-2">EJOTY Landmark Anchor Grid (Count Forward/Backward Fast)</div>
              <div className="grid grid-cols-5 gap-2 text-center">
                {[
                  { l: 'E', n: 5, c: 'bg-sky-100 border-sky-300 text-sky-900' },
                  { l: 'J', n: 10, c: 'bg-indigo-100 border-indigo-300 text-indigo-900' },
                  { l: 'O', n: 15, c: 'bg-violet-100 border-violet-300 text-violet-900' },
                  { l: 'T', n: 20, c: 'bg-emerald-100 border-emerald-300 text-emerald-900' },
                  { l: 'Y', n: 25, c: 'bg-amber-100 border-amber-300 text-amber-900' },
                ].map((e) => (
                  <div key={e.l} className={`p-2 rounded-xl border font-black ${e.c}`}>
                    <div className="text-base">{e.l}</div>
                    <div className="text-[11px]">= {e.n}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950 font-semibold flex flex-wrap items-center justify-between gap-2">
              <span>Mirror Pair Rule: <strong>Original + Reverse = 27</strong></span>
              <span className="font-mono bg-white px-2.5 py-1 rounded-lg border border-emerald-300">
                A(1)↔Z(26) · B(2)↔Y(25) · C(3)↔X(24) · ... · M(13)↔N(14)
              </span>
            </div>
          </div>
        );

      case 'series_ladder':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {[
              { step: 'Check 1: Differences', ex: '2, 5, 8, 11 → +3 (AP) · 2, 6, 12, 20 → +4, +6, +8', c: 'sky' },
              { step: 'Check 2: Ratios & ×a+b', ex: '2, 4, 8, 16 → ×2 (GP) · 5, 11, 23, 47 → ×2 + 1', c: 'indigo' },
              { step: 'Check 3: Squares / Cubes / Primes', ex: '1, 4, 9, 16, 25 (n²) · 1, 8, 27, 64 (n³) · 2, 3, 5, 7, 11', c: 'emerald' },
              { step: 'Check 4: Alternating Interleaved', ex: '2, 10, 4, 20, 6, 30 → Odd (2,4,6,8) & Even (10,20,30)', c: 'amber' },
              { step: 'Check 5: Analogy & Odd One Out', ex: 'Doctor:Hospital :: Teacher:School · 2, 4, 8, 16, 25 → 25 out', c: 'violet' },
              { step: 'Check 6: Clock Mirror & Rotation', ex: 'Mirror = 11:60 − Time · Total angle mod 360°', c: 'rose' },
            ].map((it) => (
              <div key={it.step} className={`rounded-2xl border p-3 ${PALETTE[it.c as VisualColorKey].card}`}>
                <div className="text-[11px] font-black text-slate-900 mb-1">{it.step}</div>
                <div className="text-[11px] text-slate-700 font-medium">{it.ex}</div>
              </div>
            ))}
          </div>
        );

      case 'sequence_chains':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {[
              { name: 'Natural Growth', chain: ['Seed', 'Plant', 'Flower', 'Fruit'], c: 'emerald' },
              { name: 'Metamorphosis', chain: ['Egg', 'Caterpillar', 'Pupa', 'Butterfly'], c: 'violet' },
              { name: 'Education', chain: ['Primary', 'High School', 'College', 'University'], c: 'sky' },
              { name: 'Manufacturing', chain: ['Raw Material', 'Production', 'Packaging', 'Distribution'], c: 'amber' },
              { name: 'Recruitment', chain: ['Application', 'Interview', 'Selection', 'Offer', 'Joining'], c: 'indigo' },
              { name: 'Biological Scale', chain: ['Atom', 'Cell', 'Organ', 'System', 'Organism'], c: 'rose' },
            ].map((seq) => (
              <div key={seq.name} className={`rounded-2xl border p-3 space-y-1.5 ${PALETTE[seq.c as VisualColorKey].card}`}>
                <div className="text-[11px] font-black text-slate-900">{seq.name}</div>
                <div className="flex flex-wrap items-center gap-1">
                  {seq.chain.map((node, i) => (
                    <React.Fragment key={node}>
                      <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-bold text-slate-800">{node}</span>
                      {i < seq.chain.length - 1 && <ArrowRight className="w-3 h-3 text-slate-400" />}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            ))}
          </div>
        );

      case 'ds_matrix':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {[
              { opt: 'Option A', rule: 'I ✓ Alone · II ✗', col: 'sky' },
              { opt: 'Option B', rule: 'I ✗ · II ✓ Alone', col: 'indigo' },
              { opt: 'Option C', rule: 'I ✗ & II ✗ · Together ✓', col: 'amber' },
              { opt: 'Option D', rule: 'I ✓ Alone OR II ✓ Alone', col: 'emerald' },
              { opt: 'Option E', rule: 'Even Together ✗', col: 'rose' },
            ].map((d) => (
              <div key={d.opt} className={`rounded-2xl border p-3 text-center ${PALETTE[d.col as VisualColorKey].card}`}>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${PALETTE[d.col as VisualColorKey].headerBg}`}>{d.opt}</span>
                <div className="text-[11px] font-bold text-slate-800 mt-2">{d.rule}</div>
              </div>
            ))}
          </div>
        );

      case 'quant_divisibility':
        return (
          <div className="space-y-3.5">
            {/* Division Algorithm Bar SVG */}
            <div className="rounded-2xl border border-sky-200 bg-white p-3.5 shadow-2xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black text-slate-900">
                  Division Algorithm Visual: Dividend = (Divisor × Quotient) + Remainder
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-black">
                  R = 0 ⇒ Divisible · R &gt; 0 ⇒ Not Divisible
                </span>
              </div>
              <svg viewBox="0 0 600 72" className="w-full h-16">
                <rect x="8" y="8" width="584" height="22" rx="6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
                <text x="300" y="23" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0369a1">
                  Dividend = 25 (A = B × K + R)
                </text>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <g key={i}>
                    <rect
                      x={8 + i * 88}
                      y="38"
                      width="84"
                      height="26"
                      rx="6"
                      fill="#d1fae5"
                      stroke="#059669"
                      strokeWidth="1.5"
                    />
                    <text x={50 + i * 88} y="55" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#065f46">
                      4 (×1)
                    </text>
                  </g>
                ))}
                <rect x="536" y="38" width="56" height="26" rx="6" fill="#ffe4e6" stroke="#e11d48" strokeWidth="1.5" />
                <text x="564" y="55" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#9f1239">
                  R = 1
                </text>
              </svg>
            </div>

            {/* 4 Divisibility Families */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {[
                { title: 'Trailing Digits', color: 'sky', body: '2: Even ending · 4: Last 2 digits ÷ 4 · 8: Last 3 digits ÷ 8 · 5: Ends 0/5 · 10: Ends 0' },
                { title: 'Digit Sum (Mod 9)', color: 'emerald', body: '3: Sum of digits ÷ 3 (1236→12) · 9: Sum of digits ÷ 9 (729→18)' },
                { title: 'Oscillator & Alternate', color: 'amber', body: '7: Rest − 2×(last) → repeat (203→14) · 11: |(Odd − Even)| = 0 or 11k (121)' },
                { title: 'Co-Prime Composites', color: 'violet', body: '6: Test (2 & 3) · 12: Test (3 & 4) — Never use non-coprime (2 & 6)!' },
              ].map((card) => (
                <div key={card.title} className={`rounded-2xl border-2 p-3 ${PALETTE[card.color as VisualColorKey].card}`}>
                  <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-black mb-1.5 ${PALETTE[card.color as VisualColorKey].headerBg}`}>
                    {card.title}
                  </span>
                  <p className="text-[11px] font-semibold text-slate-800 leading-snug">{card.body}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'quant_hcf':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-center">
            {/* SVG Factor Overlap Venn Diagram */}
            <div className="rounded-2xl border border-indigo-200 bg-white p-4 text-center space-y-2 shadow-2xs">
              <div className="text-xs font-black text-indigo-950">Factor Overlap Venn: HCF(12, 18) = 6</div>
              <svg viewBox="0 0 280 120" className="w-full h-32 mx-auto">
                <circle cx="98" cy="60" r="48" fill="#e0f2fe" fillOpacity="0.75" stroke="#0284c7" strokeWidth="2.5" />
                <circle cx="182" cy="60" r="48" fill="#ede9fe" fillOpacity="0.75" stroke="#7c3aed" strokeWidth="2.5" />
                <text x="58" y="34" fontSize="10" fontWeight="bold" fill="#0369a1">Factors 12</text>
                <text x="64" y="64" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0c4a6e">4, 12</text>
                <text x="220" y="34" textAnchor="end" fontSize="10" fontWeight="bold" fill="#5b21b6">Factors 18</text>
                <text x="216" y="64" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#4c1d95">9, 18</text>
                <text x="140" y="48" textAnchor="middle" fontSize="9.5" fontWeight="black" fill="#065f46">Common</text>
                <text x="140" y="63" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#064e3b">1, 2, 3</text>
                <rect x="115" y="70" width="50" height="20" rx="6" fill="#10b981" />
                <text x="140" y="83" textAnchor="middle" fontSize="10" fontWeight="black" fill="#ffffff">HCF = 6</text>
              </svg>
              <p className="text-[11px] text-slate-600 font-medium">
                Intersect common divisors and pick the largest element inside the overlap.
              </p>
            </div>

            {/* 3 HCF Methods Visual Pipeline */}
            <div className="space-y-2.5">
              <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-3 text-xs">
                <div className="font-black text-sky-900">Method 2 · Prime Power Comparison (Lowest Common)</div>
                <div className="font-mono text-[11px] text-slate-800 mt-1">
                  24 = 2³ × 3¹ &nbsp;|&nbsp; 36 = 2² × 3² &nbsp;⇒&nbsp; <strong>HCF = 2² × 3¹ = 12</strong>
                </div>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs">
                <div className="font-black text-emerald-900">Method 3 · Euclid Division Ladder: HCF(48, 18)</div>
                <div className="flex flex-wrap items-center gap-1.5 mt-1 font-mono text-[11px] text-emerald-950 font-bold">
                  <span className="px-2 py-0.5 bg-white rounded border border-emerald-300">48=18×2+12</span>
                  <ArrowRight className="w-3 h-3 text-emerald-600" />
                  <span className="px-2 py-0.5 bg-white rounded border border-emerald-300">18=12×1+6</span>
                  <ArrowRight className="w-3 h-3 text-emerald-600" />
                  <span className="px-2 py-0.5 bg-emerald-600 text-white rounded">12=6×2+0 ⇒ 6</span>
                </div>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3 text-xs">
                <div className="font-black text-amber-900">Applications: Equal Packing, Ropes &amp; Tiles</div>
                <div className="text-[11px] text-amber-950 mt-0.5 font-semibold">
                  24 apples &amp; 36 oranges → <strong>12 groups</strong> · 120×180 cm floor → <strong>60×60 cm square tiles</strong> · HCF(15,16) = <strong>1</strong>
                </div>
              </div>
            </div>
          </div>
        );

      case 'quant_lcm':
        return (
          <div className="space-y-3.5">
            {/* Dual Number-Line Collision Timeline */}
            <div className="rounded-2xl border border-violet-200 bg-white p-3.5 shadow-2xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black text-slate-900">
                  Coinciding Multiples Number Line: LCM(4, 6) = 12
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-900 border border-violet-200 text-[10px] font-black">
                  First Common Ring / Flash Point = LCM
                </span>
              </div>
              <svg viewBox="0 0 600 94" className="w-full h-24">
                <line x1="25" y1="26" x2="575" y2="26" stroke="#bae6fd" strokeWidth="3" />
                <line x1="25" y1="68" x2="575" y2="68" stroke="#fde68a" strokeWidth="3" />
                {/* Highlight vertical collision beams at 12 and 24 */}
                <rect x="278" y="8" width="44" height="78" rx="8" fill="#d1fae5" fillOpacity="0.65" stroke="#059669" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="526" y="8" width="44" height="78" rx="8" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 2" />
                <text x="300" y="92" textAnchor="middle" fontSize="9.5" fontWeight="black" fill="#065f46">LCM = 12</text>
                {[
                  { v: 4, x: 100 }, { v: 8, x: 200 }, { v: 12, x: 300 }, { v: 16, x: 382 }, { v: 20, x: 465 }, { v: 24, x: 548 },
                ].map((pt) => (
                  <g key={`m4-${pt.v}`}>
                    <circle cx={pt.x} cy="26" r="13" fill={pt.v === 12 ? '#059669' : '#0284c7'} />
                    <text x={pt.x} y="30" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#fff">{pt.v}</text>
                  </g>
                ))}
                {[
                  { v: 6, x: 150 }, { v: 12, x: 300 }, { v: 18, x: 425 }, { v: 24, x: 548 },
                ].map((pt) => (
                  <g key={`m6-${pt.v}`}>
                    <circle cx={pt.x} cy="68" r="13" fill={pt.v === 12 ? '#059669' : '#d97706'} />
                    <text x={pt.x} y="72" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#fff">{pt.v}</text>
                  </g>
                ))}
                <text x="16" y="30" fontSize="10" fontWeight="black" fill="#0369a1">4×</text>
                <text x="16" y="72" fontSize="10" fontWeight="black" fill="#b45309">6×</text>
              </svg>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              <div className="rounded-2xl border-2 p-3 bg-gradient-to-br from-sky-50 to-white border-sky-300">
                <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-black bg-sky-600 text-white mb-1.5">
                  Division Ladder (12, 18, 24)
                </span>
                <div className="font-mono text-[11px] text-slate-800 leading-relaxed">
                  ÷2 → 6, 9, 12<br />÷2 → 3, 9, 6<br />÷3 → 1, 3, 1 → ÷3 → <strong>36</strong>
                </div>
              </div>
              <div className="rounded-2xl border-2 p-3 bg-gradient-to-br from-amber-50 to-white border-amber-300">
                <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-black bg-amber-500 text-white mb-1.5">
                  2-Number Product Bridge
                </span>
                <div className="text-[11px] font-bold text-slate-800 leading-relaxed">
                  <strong>HCF × LCM = a × b</strong><br />
                  HCF(12,18)=6 ⇒ LCM = 216÷6 = <strong>36</strong><br />
                  <span className="text-rose-700">Two numbers ONLY!</span>
                </div>
              </div>
              <div className="rounded-2xl border-2 p-3 bg-gradient-to-br from-emerald-50 to-white border-emerald-300">
                <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-600 text-white mb-1.5">
                  Repeated Event Benchmarks
                </span>
                <div className="text-[11px] font-semibold text-slate-800 leading-relaxed">
                  Bells (6m, 8m) → <strong>24 min</strong><br />
                  Signals (30s, 45s, 60s) → <strong>180s = 3m</strong><br />
                  Least ÷ (4, 6, 10) → <strong>60</strong>
                </div>
              </div>
            </div>
          </div>
        );

      case 'quant_number_system':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-stretch">
            {/* Nested Real Number Taxonomy SVG */}
            <div className="rounded-2xl border border-indigo-200 bg-white p-4 space-y-2 shadow-2xs">
              <div className="text-xs font-black text-indigo-950">Number Classification Hierarchy: R = Q ∪ I</div>
              <svg viewBox="0 0 320 156" className="w-full h-40 mx-auto">
                {/* Real Numbers R */}
                <rect x="4" y="4" width="312" height="148" rx="14" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
                <text x="14" y="20" fontSize="10" fontWeight="black" fill="#0f172a">Real Numbers (R = Q ∪ I)</text>
                {/* Rational Q */}
                <rect x="12" y="28" width="212" height="116" rx="12" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
                <text x="20" y="43" fontSize="9.5" fontWeight="black" fill="#0369a1">Rational Q (p/q: 1/2, 0.75, 0.333...)</text>
                {/* Integers Z */}
                <rect x="20" y="50" width="188" height="86" rx="10" fill="#ede9fe" stroke="#7c3aed" strokeWidth="1.8" />
                <text x="28" y="64" fontSize="9" fontWeight="black" fill="#5b21b6">Integers Z (..., −2, −1, +Z)</text>
                {/* Whole W */}
                <rect x="28" y="72" width="164" height="56" rx="8" fill="#d1fae5" stroke="#059669" strokeWidth="1.6" />
                <text x="36" y="86" fontSize="9" fontWeight="black" fill="#065f46">Whole W (0 + N)</text>
                {/* Natural N */}
                <rect x="38" y="92" width="136" height="28" rx="6" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
                <text x="106" y="110" textAnchor="middle" fontSize="9.5" fontWeight="black" fill="#92400e">Natural N (1, 2, 3...)</text>
                {/* Irrational I */}
                <rect x="232" y="28" width="76" height="116" rx="12" fill="#ffe4e6" stroke="#e11d48" strokeWidth="2" />
                <text x="270" y="48" textAnchor="middle" fontSize="9.5" fontWeight="black" fill="#9f1239">Irrational (I)</text>
                <text x="270" y="70" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#881337">√2, √3</text>
                <text x="270" y="88" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#881337">π, e</text>
                <text x="270" y="118" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#be123c">Note: √9 = 3 ∈ Q!</text>
              </svg>
            </div>

            {/* Place Value + Even/Odd + Remainder Rules */}
            <div className="space-y-2.5 flex flex-col justify-between">
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3">
                <div className="text-[11px] font-black text-amber-950 mb-1.5">Place vs Face Value (Number: 5832)</div>
                <div className="grid grid-cols-4 gap-1.5 text-center">
                  {[
                    { d: '5', pv: '5000' },
                    { d: '8', pv: '800' },
                    { d: '3', pv: '30' },
                    { d: '2', pv: '2' },
                  ].map((item) => (
                    <div key={item.d} className="rounded-xl bg-white border border-amber-300 py-1.5">
                      <div className="text-xs font-black text-slate-900">Face: {item.d}</div>
                      <div className="text-[10px] font-bold text-amber-800">Place: {item.pv}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-3 text-[11px] font-semibold text-slate-800">
                <strong className="text-sky-900">Remainder Bounds &amp; Mod:</strong> 0 ≤ r &lt; d &nbsp;|&nbsp;{' '}
                27×14 mod 5 ≡ (2×4) = 8 ≡ <strong>3</strong>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3 text-[11px] font-semibold text-slate-800">
                <strong className="text-emerald-900">Series &amp; Primes:</strong> 2 = Only even prime · 1 = Neither ·{' '}
                Σn = n(n+1)/2 · ΣOdd = n² · Consecutive: n, n+1, n+2
              </div>
            </div>
          </div>
        );

      case 'quant_decimal_fractions':
        return (
          <div className="space-y-3.5">
            {/* Place Value Scale Diagram */}
            <div className="rounded-2xl border border-sky-200 bg-white p-4 shadow-2xs space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black text-slate-900">
                  Decimal Place-Value Scale Diagram (Example: 25.7583)
                </span>
                <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 text-[10px] font-black">
                  Align Dots (+/−) · Count Places (×) · Shift Powers of 10 (÷)
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-center">
                {[
                  { digit: '25', label: 'Whole Part', sub: 'Units / Tens', col: 'indigo' },
                  { digit: '.', label: 'Decimal Point', sub: 'Separator', col: 'rose' },
                  { digit: '7', label: 'Tenths', sub: '1/10 (0.7)', col: 'sky' },
                  { digit: '5', label: 'Hundredths', sub: '1/100 (0.05)', col: 'emerald' },
                  { digit: '8', label: 'Thousandths', sub: '1/1000', col: 'amber' },
                  { digit: '3', label: 'Ten-thous.', sub: '1/10000', col: 'violet' },
                ].map((c) => (
                  <div key={c.label} className={`rounded-xl border-2 p-2 ${PALETTE[c.col as VisualColorKey].card}`}>
                    <div className="text-base font-black text-slate-900">{c.digit}</div>
                    <div className="text-[10px] font-bold text-slate-800">{c.label}</div>
                    <div className="text-[9px] text-slate-500 font-semibold">{c.sub}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              <div className="rounded-2xl border-2 p-3 bg-gradient-to-br from-emerald-50 to-white border-emerald-300">
                <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-600 text-white mb-1.5">
                  Decimal Types &amp; Fractions
                </span>
                <div className="text-[11px] font-semibold text-slate-800 leading-relaxed">
                  Terminating: 0.75 = 3/4, 0.625 = 5/8<br />
                  Recurring: 0.333... = 1/3, 0.2727... = 3/11<br />
                  Irrational: √2, π (non-repeating)
                </div>
              </div>
              <div className="rounded-2xl border-2 p-3 bg-gradient-to-br from-amber-50 to-white border-amber-300">
                <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-black bg-amber-500 text-white mb-1.5">
                  Multiply &amp; Divide Shifts
                </span>
                <div className="text-[11px] font-semibold text-slate-800 leading-relaxed">
                  1.25 × 0.4 → 125×4=500 (3 places) = <strong>0.5</strong><br />
                  4.8 ÷ 0.12 → (×100) = 480 ÷ 12 = <strong>40</strong>
                </div>
              </div>
              <div className="rounded-2xl border-2 p-3 bg-gradient-to-br from-rose-50 to-white border-rose-300">
                <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-black bg-rose-600 text-white mb-1.5">
                  Recurring Algebra Proof
                </span>
                <div className="font-mono text-[11px] font-bold text-rose-950 leading-relaxed">
                  x = 0.2727... ⇒ 100x = 27.2727...<br />
                  99x = 27 ⇒ x = 27/99 = <strong>3/11</strong>
                </div>
              </div>
            </div>
          </div>
        );

      case 'quant_powers_exponents':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-stretch">
            {/* Power Anatomy + SVG Powers of 2 Bar Chart */}
            <div className="rounded-2xl border border-sky-200 bg-white p-4 space-y-2.5 shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-slate-900">Power Anatomy (2⁴ = 16) &amp; Doubling Curve</span>
                <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-black">2¹⁰ = 1024</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center bg-sky-50/70 p-2 rounded-xl border border-sky-200 text-xs">
                <div><strong className="text-sky-700 text-sm">2</strong><div className="text-[10px] text-slate-600 font-bold">Base Factor</div></div>
                <div><strong className="text-rose-600 text-sm">⁴</strong><div className="text-[10px] text-slate-600 font-bold">Exponent (×4)</div></div>
                <div><strong className="text-emerald-700 text-sm">16</strong><div className="text-[10px] text-slate-600 font-bold">Value (2×2×2×2)</div></div>
              </div>
              <svg viewBox="0 0 280 96" className="w-full h-24">
                {[
                  { p: '2⁰', v: 1, h: 6, x: 10 },
                  { p: '2²', v: 4, h: 10, x: 54 },
                  { p: '2⁴', v: 16, h: 18, x: 98 },
                  { p: '2⁶', v: 64, h: 32, x: 142 },
                  { p: '2⁸', v: 256, h: 52, x: 186 },
                  { p: '2¹⁰', v: 1024, h: 72, x: 230 },
                ].map((bar, i) => (
                  <g key={bar.p}>
                    <rect
                      x={bar.x}
                      y={78 - bar.h}
                      width="34"
                      height={bar.h}
                      rx="5"
                      fill={i >= 4 ? '#4f46e5' : '#0284c7'}
                    />
                    <text x={bar.x + 17} y={74 - bar.h} textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#0f172a">{bar.v}</text>
                    <text x={bar.x + 17} y="92" textAnchor="middle" fontSize="9.5" fontWeight="black" fill="#1e3a8a">{bar.p}</text>
                  </g>
                ))}
              </svg>
            </div>

            {/* 9 Exponent Laws Color Grid */}
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Multiply Same Base', eq: 'aᵐ × aⁿ = aᵐ⁺ⁿ', col: 'sky' },
                { label: 'Divide Same Base', eq: 'aᵐ / aⁿ = aᵐ⁻ⁿ', col: 'indigo' },
                { label: 'Power of Power', eq: '(aᵐ)ⁿ = aᵐⁿ', col: 'violet' },
                { label: 'Zero & One Power', eq: 'a⁰ = 1 (a≠0), a¹ = a', col: 'emerald' },
                { label: 'Negative Exponent', eq: 'a⁻ⁿ = 1/aⁿ (5⁻²=1/25)', col: 'rose' },
                { label: 'Fractional Root', eq: 'a^(1/n)=ⁿ√a (81^(3/4)=27)', col: 'amber' },
              ].map((law) => (
                <div key={law.label} className={`rounded-xl border p-2.5 ${PALETTE[law.col as VisualColorKey].card}`}>
                  <div className="text-[10px] font-black text-slate-900">{law.label}</div>
                  <div className="font-sans text-xs font-bold text-slate-800 mt-1">
                    <FormattedMath text={law.eq} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      default: {
        const QUANT_VISUAL_CARDS: Record<string, { title: string; color: VisualColorKey; detail: string }[]> = {
          quant_divisibility: [
            { title: 'Trailing Rules (2, 4, 8, 25)', color: 'sky', detail: 'Check last 1 digit (2,5), last 2 digits (4,25), or last 3 digits (8).' },
            { title: 'Sum & Alternating (3, 9, 11)', color: 'emerald', detail: '3 & 9 use digit sum; 11 uses |(Odd − Even from right)| = 0 or 11k.' },
            { title: 'Co-Prime Composite Split', color: 'amber', detail: '12 → (3, 4), 15 → (3, 5), 72 → (8, 9). Never use non-coprime (2, 6)!' },
          ],
          hcf_lcm_tree: [
            { title: 'HCF vs LCM Choice', color: 'sky', detail: 'Largest divisor / square tile → HCF · Earliest simultaneous event → LCM.' },
            { title: 'Remainder Templates', color: 'indigo', detail: 'Divides w/ r → HCF(a−r₁, b−r₂) · Leaves r → LCM + r · Short by r → LCM − r.' },
            { title: 'Two-Number & Fraction Laws', color: 'emerald', detail: 'HCF × LCM = a × b · HCF(frac) = HCF(num)/LCM(den).' },
          ],
          numbers_cyclicity: [
            { title: 'Factors from N = pᵃqᵇrᶜ', color: 'sky', detail: 'Count = (a+1)(b+1)(c+1) · Odd count iff N is a perfect square.' },
            { title: 'Unit-Digit Cycles', color: 'amber', detail: 'Length 1: {0,1,5,6} · Length 2: {4,9} · Length 4: {2,3,7,8}.' },
            { title: 'Factorial Zeros in n!', color: 'violet', detail: '⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + ... (e.g. 100! = 20 + 4 = 24 zeros).' },
          ],
          indices_surds: [
            { title: 'Power Stacking Warning', color: 'rose', detail: '(2³)² = 2⁶ = 64, whereas 2^(3²) = 2⁹ = 512. Multiply vs tower!' },
            { title: 'Recurring Decimals', color: 'emerald', detail: '0.3636.. = 36/99 · Mixed 0.21717.. = (217−2)/990 = 43/198.' },
            { title: 'Root Comparison & Conjugates', color: 'sky', detail: 'Raise to LCM(indices) to compare · 1/(√a−√b) = (√a+√b)/(a−b).' },
          ],
          profit_price_flow: [
            { title: 'Price Flow Chain', color: 'sky', detail: 'CP (+Markup%) → MP (−Discount%) → SP (Profit/Loss % ALWAYS on CP).' },
            { title: 'Successive & False Weight', color: 'amber', detail: 'Net = x − y − xy/100 · False wt gain = [(True − False)/False] × 100.' },
            { title: 'Fixed SP Symmetry', color: 'rose', detail: 'Sell 2 items at same SP (+x% profit, −x% loss) ⇒ Net Loss = x²/100 %.' },
          ],
          si_ci_growth: [
            { title: 'Simple vs Compound', color: 'sky', detail: 'SI = PRT/100 (linear on P) · CI = P(1+R/100)ⁿ − P (compounds).' },
            { title: 'CI − SI & Doubling', color: 'emerald', detail: '2-Yr CI − SI = P(R/100)² · SI doubles when R×T = 100 · CI Rule of 72.' },
            { title: 'Half-Yearly / Quarterly', color: 'amber', detail: 'Half-yr: R/2, 2n · Quarterly: R/4, 4n · Depreciation: P(1 − R/100)ⁿ.' },
          ],
          log_identities: [
            { title: 'Combine / Split Laws', color: 'sky', detail: 'log(mn) = log m + log n · log(m/n) = log m − log n · log(mⁿ) = n log m.' },
            { title: 'Base Change & Chains', color: 'indigo', detail: 'logₐ m = logᵇ m / logᵇ a · logₐ b × logᵇ c = logₐ c · 5^(log₂7) = 7^(log₂5).' },
            { title: 'Digit Count & Domain', color: 'rose', detail: 'Digits in N = ⌊log₁₀ N⌋ + 1 (log 2 ≈ 0.3010) · Reject any x making arg ≤ 0!' },
          ],
          pnc_decision_tree: [
            { title: 'Order Test (P vs C)', color: 'sky', detail: 'Arrange / digits / rank → ⁿPᵣ · Select / committee / handshakes → ⁿCᵣ.' },
            { title: 'Circular, Identical & Blocks', color: 'violet', detail: 'Round table (n−1)! · Identical n!/(p!q!) · Together → glue block × internal!' },
            { title: 'At Least & Stars-Bars', color: 'emerald', detail: 'At least = Total − Unwanted · Non-neg sum n in r bins = ⁿ⁺ʳ⁻¹Cᵣ₋₁.' },
          ],
          probability_paths: [
            { title: 'At Least One Shortcut', color: 'emerald', detail: 'P(at least 1) = 1 − P(none) · Use ⁿCᵣ combinations for multi-ball draws.' },
            { title: 'Two-Dice Sum Pyramid', color: 'sky', detail: 'Total = 36 · Ways for sums 2..12: 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1.' },
            { title: 'Conditional & Bayes Rule', color: 'violet', detail: 'P(Bᵢ|A) = P(Bᵢ)P(A|Bᵢ) / Σ P(Bⱼ)P(A|Bⱼ) — multiply along, add across!' },
          ],
          modular_arithmetic: [
            { title: 'Negative Mod Collapse', color: 'emerald', detail: '17 ≡ −1 (mod 18) ⇒ 17²³ ≡ −1 ≡ 17 · 7⁴ = 2401 ≡ 01 (mod 100).' },
            { title: 'Fermat, Euler & Wilson', color: 'indigo', detail: 'a^(p−1) ≡ 1 (mod p, coprime) · (p−1)! ≡ −1 (mod p) · f(x)/(x−a) ⇒ f(a).' },
            { title: 'Base Conversions', color: 'sky', detail: 'Decimal → Base b: divide repeatedly & read remainders bottom to top!' },
          ],
          percentage_base_flow: [
            { title: 'Base Reversal Anchor', color: 'sky', detail: 'A is +x% more than B ⇒ B is [x/(100+x)]×100% less than A.' },
            { title: 'Successive Multiplier', color: 'amber', detail: 'Net = a + b + ab/100 (+20%, −20% ⇒ −4%) · Chain ×1.2 × 0.75.' },
            { title: 'Swap & Weighted Tricks', color: 'emerald', detail: 'x% of y = y% of x (8% of 50 = 4) · Weighted avg sits between % bounds.' },
          ],
          ages_timeline: [
            { title: 'Constant Difference Invariant', color: 'sky', detail: 'After ±t years, both ages shift equally by ±t so (A − B) never changes.' },
            { title: 'Direct Ratio Shift k', color: 'indigo', detail: 'Present a:b, after t yrs c:d ⇒ k = t(c−d)/(ad−bc) · n yrs ago: t=n, use (d−c).' },
            { title: 'Group Sum & Replacement', color: 'emerald', detail: 'Sum after t yrs = Present + m·t · Replace 1 in m: New − Old = m × ΔAverage.' },
          ],
          std_motion_grid: [
            { title: 'Units & Equal-D Average', color: 'sky', detail: 'km/h × 5/18 = m/s · Speed × a/b ⇒ Time × b/a · Equal-D avg = 2xy/(x + y).' },
            { title: 'Relative Speed & Trains', color: 'indigo', detail: 'Opposite: S₁ + S₂ · Same: |S₁ − S₂| · Train crossing adds L₁ + L₂ (or Platform).' },
            { title: 'Boats, Streams & Tracks', color: 'emerald', detail: 'Still = (Down + Up)/2 · Stream = (Down − Up)/2 · Circular Meet = L ÷ Rel Speed.' },
          ],
          ap_progression_grid: [
            { title: 'Direct Difference & Shift', color: 'sky', detail: 'd = (aₘ − aₙ)/(m − n) · aₙ = a + (n − 1)d · n = (l − a)/d + 1 (don’t skip +1!).' },
            { title: 'Sum & Sₙ = An² + Bn Trick', color: 'indigo', detail: 'Sₙ = (n/2)(a + l) = n × middle term (odd n) · Sₙ = An² + Bn ⇒ d = 2A, a = A + B.' },
            { title: 'Symmetric Selection', color: 'emerald', detail: '3 terms: a − d, a, a + d · 4 terms: a ± d, a ± 3d · k means in [a, b]: d = (b − a)/(k + 1).' },
          ],
          ratio_proportion_grid: [
            { title: 'Proportionals & Linking', color: 'sky', detail: 'Mean √(ab) · Third b²/a · Fourth bc/a · Link A:B & B:C via LCM(B).' },
            { title: 'Variation & Componendo-Div.', color: 'indigo', detail: 'Direct x₁/y₁ = x₂/y₂ · Inverse x₁y₁ = x₂y₂ · (a+b)/(a−b) = m/n ⇒ a/b = (m+n)/(m−n).' },
            { title: 'Mixtures & Coin Value Units', color: 'emerald', detail: 'Lock unchanged ingredient units! Coins: sum(count_unit × face_value) = 1 unit ₹.' },
          ],
          surds_indices_grid: [
            { title: 'Prime Base & Factor Out', color: 'sky', detail: 'Reduce to 2³, 3³, 5³ first · Factor common 2ˣ(8 − 1) · Equal powers = k ⇒ a = k^(1/x).' },
            { title: 'Conjugates & Reciprocals', color: 'indigo', detail: '1/(a+√b) = (a−√b)/(a²−b) · When x+1/x = k ⇒ x²+1/x² = k²−2 · Chains telescope!' },
            { title: 'Nested Roots & Surd Order', color: 'emerald', detail: '√(a+2√b) = √x+√y (x+y=a, xy=b) · Compare √2, ∛3, ⁶√5 by raising to LCM(orders).' },
          ],
          boats_streams_grid: [
            { title: 'Still Water & Stream Core', color: 'sky', detail: 'D = u + v · U = u − v (require u > v) · u = (D + U)/2 · v = (D − U)/2.' },
            { title: 'Round-Trip & Avg Speed', color: 'indigo', detail: 'd = T × D × U / (D + U) = T(u²−v²)/(2u) · Avg round-trip speed = (u² − v²)/u < u.' },
            { title: 'Time-Ratio Shortcut', color: 'emerald', detail: 'If t_up = n × t_down (equal d): u : v = (n + 1) : (n − 1) (n=2 ⇒ 3:1, n=3 ⇒ 2:1).' },
          ],
          pipes_cisterns_grid: [
            { title: 'LCM Integer Capacity & Signs', color: 'sky', detail: 'Capacity = LCM(times) · Inlets (+LCM/t) · Outlets/Leaks (−LCM/t) · Check net sign!' },
            { title: 'Leak & Two-Pipe Shortcuts', color: 'indigo', detail: 'Two inlets: xy/(x+y) · Inlet + Outlet: xy/|x−y| · Leak empties full tank in xy/(y−x) h.' },
            { title: 'Staged & Alternating Turns', color: 'emerald', detail: 'Sum staged units to Capacity · Count full 2-h cycles, then finish remainder with A then B!' },
          ],
          allegation_mixtures_grid: [
            { title: 'Cross Rule & CP Guard', color: 'sky', detail: 'Qty(C) : Qty(D) = (D − M) : (M − C) with C < M < D · Convert SP to CP = SP×100/(100+p) first!' },
            { title: 'Water = 0 & Anchor Dilution', color: 'indigo', detail: 'Water costs ₹0 (0%) · When adding water, keep milk fixed; new water = milk × d/c ⇒ add (new − old).' },
            { title: 'Repeated Replacement x(1−y/x)ⁿ', color: 'emerald', detail: 'Draw y from x & replace with water n times ⇒ pure left = x(1 − y/x)ⁿ · Fraction = (1 − y/x)ⁿ.' },
          ],
        };
        const cards = QUANT_VISUAL_CARDS[type] || [
          { title: '1. Recognise Trigger', color: 'sky', detail: 'Spot exact base/denominator before computing.' },
          { title: '2. Apply Formula / Shortcut', color: 'indigo', detail: 'Use multipliers, co-prime splits, complements or mod reduction.' },
          { title: '3. Verify Constraints', color: 'emerald', detail: 'Double-check units, intervals & domain rules.' },
        ];
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {cards.map((c) => (
              <div key={c.title} className={`rounded-2xl border-2 p-3.5 shadow-2xs ${PALETTE[c.color].card}`}>
                <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-black mb-1.5 ${PALETTE[c.color].headerBg}`}>
                  {c.title}
                </span>
                <p className="text-xs text-slate-800 font-semibold leading-relaxed">
                  <FormattedMath text={c.detail} />
                </p>
              </div>
            ))}
          </div>
        );
      }
    }
  };

  return (
    <div className="rounded-3xl border border-amber-200/90 bg-gradient-to-br from-amber-50/40 via-white to-sky-50/40 p-5 md:p-6 shadow-sm space-y-4 min-w-0 w-full overflow-hidden">
      <div className="flex items-center gap-2">
        <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-sm">
          {type === 'compass_rose' ? <Compass className="w-4 h-4" /> : <Layers className="w-4 h-4" />}
        </span>
        <div>
          <h3 className="text-sm font-black text-slate-900">
            {title || 'Visual Concept Diagram'}
          </h3>
          <p className="text-[11px] text-slate-500 font-medium">
            High-clarity visual reference designed for instant exam recall
          </p>
        </div>
      </div>
      {renderBody()}
    </div>
  );
};

// ═════════════════════════════════════════════════════════════════════════════
// 4. COMBINED VISUAL LEARNING HUB (Used in Topic Explanation Page)
// ═════════════════════════════════════════════════════════════════════════════
export const TopicVisualShowcase: React.FC<{ visual: TopicVisualSpec }> = ({ visual }) => {
  const [activeTab, setActiveTab] = useState<'all' | 'mindmap' | 'flowchart' | 'diagram'>('all');

  return (
    <section id="visual-hub" className="my-6 space-y-4 scroll-mt-20">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white/90 border border-sky-200 rounded-2xl px-4 py-2.5 shadow-xs">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-black text-slate-900 uppercase tracking-wider">
            Interactive Visual Hub · Mind Map, Flowchart & Diagram
          </span>
        </div>

        <div className="flex flex-wrap gap-1 bg-sky-50 p-1 rounded-xl border border-sky-100">
          {(
            [
              { id: 'all', label: 'All Visuals' },
              { id: 'mindmap', label: 'Mind Map' },
              { id: 'flowchart', label: 'Flowchart' },
              ...(visual.specialDiagram
                ? [{ id: 'diagram' as const, label: 'Visual Diagram' }]
                : []),
            ] as { id: 'all' | 'mindmap' | 'flowchart' | 'diagram'; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold transition ${
                activeTab === t.id
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-blue-700 hover:bg-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Render selected visual views */}
      {(activeTab === 'all' || activeTab === 'mindmap') && (
        <ColorfulMindMap mindMap={visual.mindMap} />
      )}
      {(activeTab === 'all' || activeTab === 'flowchart') && (
        <ColorfulFlowchart flowchart={visual.flowchart} />
      )}
      {(activeTab === 'all' || activeTab === 'diagram') && visual.specialDiagram && (
        <TopicSpecialDiagram type={visual.specialDiagram} title={visual.specialDiagramTitle} />
      )}
    </section>
  );
};
