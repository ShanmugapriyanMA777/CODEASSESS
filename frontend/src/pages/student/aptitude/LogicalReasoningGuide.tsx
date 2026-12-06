import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ALL_MASTERY_TOPICS,
  EXAM_HALL_TIPS,
  GOLDEN_RULES,
  GUIDE_OVERVIEW_STEPS,
  GuideUnitKey,
  MASTERY_UNITS,
  MasteryPracticeQuestion,
  MasteryTopic,
  SUGGESTED_STUDY_PLAN,
  TEN_WEEK_MASTERY_PLAN,
  getPracticeForTopic,
  getPracticeForUnit,
  getRevisionRowsForUnit,
  getTopicsForUnit,
  getUnitMeta,
  resolveTopicId,
  slugifyHeading,
} from '../../../data/aptitude';
import { TopicVisualShowcase } from '../../../components/aptitude/TopicVisualDiagrams';
import {
  GitBranch,
  ChevronDown,
  ChevronRight,
  Brain,
  Compass,
  Users,
  Target,
  Puzzle,
  TrendingUp,
  Layers,
  Database,
  Calculator,
  Percent,
  Binary,
  Divide,
  Hash,
  Sigma,
  Dices,
  Coins,
  Menu,
  X,
  CheckCircle2,
  Zap,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Calendar,
  Sparkles,
  HelpCircle,
  Clock,
  Award,
  Network,
  RotateCcw,
} from 'lucide-react';
import { useAiContext } from '../../../contexts/AiContext';

// Chapter icon map across Topics 1–21
// Chapter icon map by canonical topic ID (supports independent 1..N numbering per unit)
const TOPIC_ICONS_BY_ID: Record<string, React.ReactNode> = {
  'deductive-reasoning': <Target className="w-4 h-4" />,
  'blood-relations': <Users className="w-4 h-4" />,
  'directional-sense': <Compass className="w-4 h-4" />,
  puzzles: <Puzzle className="w-4 h-4" />,
  'selection-tables': <Database className="w-4 h-4" />,
  coding: <Brain className="w-4 h-4" />,
  'inductive-reasoning': <TrendingUp className="w-4 h-4" />,
  'logical-word-sequence': <Layers className="w-4 h-4" />,
  'data-sufficiency': <HelpCircle className="w-4 h-4" />,
  divisibility: <Divide className="w-4 h-4" />,
  hcf: <GitBranch className="w-4 h-4" />,
  lcm: <Layers className="w-4 h-4" />,
  'numbers-basics': <Hash className="w-4 h-4" />,
  'decimal-fractions': <Calculator className="w-4 h-4" />,
  'powers-exponents': <Zap className="w-4 h-4" />,
  'profit-and-loss': <Coins className="w-4 h-4" />,
  'simple-interest': <Percent className="w-4 h-4" />,
  'compound-interest': <TrendingUp className="w-4 h-4" />,
  logarithms: <Sigma className="w-4 h-4" />,
  'permutations-and-combinations': <Layers className="w-4 h-4" />,
  probability: <Dices className="w-4 h-4" />,
  'number-system-advanced': <Binary className="w-4 h-4" />,
  percentage: <Percent className="w-4 h-4" />,
};

const TOPIC_ICONS: Record<number, React.ReactNode> = {
  1: <Target className="w-4 h-4" />,
  2: <Users className="w-4 h-4" />,
  3: <Compass className="w-4 h-4" />,
  4: <Puzzle className="w-4 h-4" />,
  5: <Database className="w-4 h-4" />,
  6: <Brain className="w-4 h-4" />,
  7: <TrendingUp className="w-4 h-4" />,
  8: <Layers className="w-4 h-4" />,
  9: <HelpCircle className="w-4 h-4" />,
  10: <Divide className="w-4 h-4" />,
  11: <Hash className="w-4 h-4" />,
  12: <Calculator className="w-4 h-4" />,
  13: <Sigma className="w-4 h-4" />,
  14: <Coins className="w-4 h-4" />,
  15: <Percent className="w-4 h-4" />,
  16: <TrendingUp className="w-4 h-4" />,
  17: <Sigma className="w-4 h-4" />,
  18: <Layers className="w-4 h-4" />,
  19: <Dices className="w-4 h-4" />,
  20: <Binary className="w-4 h-4" />,
  21: <Percent className="w-4 h-4" />,
};

// ─── Markdown Parser to React Nodes ─────────────────────────────────────────
function formatInline(text: string): React.ReactNode {
  const parts = text.split(/(\\\([^\\]+\\\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);

  return parts.map((part, idx) => {
    if (part.startsWith('\\(') && part.endsWith('\\)')) {
      const formula = part.slice(2, -2).trim();
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-sky-100 text-sky-900 font-mono text-[13px] sm:text-sm font-semibold break-words"
        >
          {formula}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={idx} className="italic text-slate-800">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-sky-50 border border-sky-200/80 text-sky-900 font-mono text-[13px] sm:text-sm font-semibold break-words"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

type ParsedBlock =
  | { kind: 'hero'; key: string; node: React.ReactNode }
  | { kind: 'h2'; key: string; node: React.ReactNode }
  | { kind: 'h3'; key: string; slug: string; node: React.ReactNode }
  | { kind: 'h4'; key: string; node: React.ReactNode }
  | { kind: 'other'; key: string; node: React.ReactNode };

const MarkdownRenderer: React.FC<{ markdown: string }> = ({ markdown }) => {
  const groupedElements = useMemo(() => {
    const lines = markdown.split('\n');
    const rawBlocks: ParsedBlock[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      // 0a. PDF Hero Banner (:::pdf-hero ... :::)
      if (trimmed === ':::pdf-hero') {
        const heroLines: string[] = [];
        i++;
        while (i < lines.length && lines[i].trim() !== ':::') {
          if (lines[i].trim()) heroLines.push(lines[i].trim());
          i++;
        }
        rawBlocks.push({
          kind: 'hero',
          key: `hero-${i}`,
          node: (
            <div
              key={`hero-${i}`}
              className="rounded-2xl bg-[#133252] px-6 sm:px-8 py-9 md:py-11 text-center shadow-md space-y-3 border border-[#1e4a76] min-w-0"
            >
              {heroLines[0] && (
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-wide uppercase keep-white break-words">
                  {heroLines[0]}
                </h1>
              )}
              {heroLines[1] && (
                <p className="text-sm sm:text-base font-medium text-sky-100 leading-relaxed keep-white break-words">
                  {heroLines[1]}
                </p>
              )}
              {heroLines.slice(2).map((ln, li) => (
                <p key={li} className="text-xs sm:text-sm text-sky-200 pt-1 leading-relaxed keep-white break-words">
                  {ln}
                </p>
              ))}
            </div>
          ),
        });
        i++;
        continue;
      }

      // 0b. Callout Box (:::callout ... :::)
      if (trimmed === ':::callout') {
        const callLines: string[] = [];
        i++;
        while (i < lines.length && lines[i].trim() !== ':::') {
          if (lines[i].trim()) callLines.push(lines[i].trim());
          i++;
        }
        rawBlocks.push({
          kind: 'other',
          key: `callout-${i}`,
          node: (
            <div
              key={`callout-${i}`}
              className="rounded-xl bg-[#eef6fd] border border-[#6ea3d1] px-4 sm:px-5 py-4 text-sm sm:text-[15px] font-semibold text-[#133252] leading-[1.8] tracking-[0.005em] [word-spacing:0.03em] shadow-2xs space-y-2.5 break-words min-w-0"
            >
              {callLines.map((ln, ci) => (
                <p key={ci}>{formatInline(ln)}</p>
              ))}
            </div>
          ),
        });
        i++;
        continue;
      }

      // 0c. Reasoning / Algorithm Vertical Chain (:::chain ... :::)
      if (trimmed === ':::chain') {
        const chainItems: string[] = [];
        i++;
        while (i < lines.length && lines[i].trim() !== ':::') {
          if (lines[i].trim()) chainItems.push(lines[i].trim());
          i++;
        }
        rawBlocks.push({
          kind: 'other',
          key: `chain-${i}`,
          node: (
            <div key={`chain-${i}`} className="py-2 flex flex-col items-center space-y-2 min-w-0">
              {chainItems.map((item, idx) => {
                const isLast = idx === chainItems.length - 1;
                return (
                  <React.Fragment key={idx}>
                    <div
                      className={`w-full max-w-xl px-4 py-3 rounded-xl border-2 text-center text-xs sm:text-sm font-bold leading-relaxed [word-spacing:0.03em] shadow-2xs break-words ${
                        isLast
                          ? 'bg-[#eaf5ec] border-[#3b8a42] text-[#17421c]'
                          : 'bg-[#eef6fd] border-[#356f9e] text-[#133252]'
                      }`}
                    >
                      {formatInline(item)}
                    </div>
                    {!isLast && (
                      <div className="text-[#356f9e] font-bold text-sm leading-none py-0.5 select-none">
                        ↓
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          ),
        });
        i++;
        continue;
      }

      // 0d. Inline Categorical Venn Diagram (:::venn TYPE_A | TYPE_E | TYPE_I | TYPE_O)
      if (trimmed.startsWith(':::venn ')) {
        const kind = trimmed.replace(':::venn ', '').trim();
        const captions: Record<string, string> = {
          TYPE_A: 'A is completely inside B',
          TYPE_E: 'The two categories do not overlap',
          TYPE_I: 'X marks at least one shared member',
          TYPE_O: 'X is in A but outside B',
        };
        rawBlocks.push({
          kind: 'other',
          key: `venn-${i}`,
          node: (
            <div
              key={`venn-${i}`}
              className="rounded-2xl bg-[#f4f8fc] border border-sky-200/80 py-5 px-4 flex flex-col items-center justify-center shadow-2xs min-w-0"
            >
              <svg viewBox="0 0 260 130" className="w-60 sm:w-64 max-w-full h-32 mx-auto">
                {kind === 'TYPE_A' && (
                  <>
                    <circle cx="130" cy="65" r="54" fill="#eef6fc" stroke="#25547b" strokeWidth="2.5" />
                    <circle cx="112" cy="70" r="28" fill="#ffffff" stroke="#1b8a78" strokeWidth="2.5" />
                    <text x="112" y="74" textAnchor="middle" fontSize="14" fontWeight="800" fill="#133252">A</text>
                    <text x="174" y="25" textAnchor="middle" fontSize="14" fontWeight="800" fill="#133252">B</text>
                  </>
                )}
                {kind === 'TYPE_E' && (
                  <>
                    <circle cx="78" cy="65" r="42" fill="#ffffff" stroke="#25547b" strokeWidth="2.5" />
                    <circle cx="182" cy="65" r="42" fill="#ffffff" stroke="#25547b" strokeWidth="2.5" />
                    <text x="78" y="70" textAnchor="middle" fontSize="14" fontWeight="800" fill="#133252">A</text>
                    <text x="182" y="70" textAnchor="middle" fontSize="14" fontWeight="800" fill="#133252">B</text>
                  </>
                )}
                {kind === 'TYPE_I' && (
                  <>
                    <circle cx="102" cy="65" r="46" fill="#eef6fc" fillOpacity="0.6" stroke="#25547b" strokeWidth="2.5" />
                    <circle cx="158" cy="65" r="46" fill="#eef6fc" fillOpacity="0.5" stroke="#25547b" strokeWidth="2.5" />
                    <circle cx="130" cy="65" r="5" fill="#c0392b" />
                    <text x="68" y="24" textAnchor="middle" fontSize="14" fontWeight="800" fill="#133252">A</text>
                    <text x="192" y="24" textAnchor="middle" fontSize="14" fontWeight="800" fill="#133252">B</text>
                  </>
                )}
                {kind === 'TYPE_O' && (
                  <>
                    <circle cx="102" cy="65" r="46" fill="#eef6fc" fillOpacity="0.6" stroke="#25547b" strokeWidth="2.5" />
                    <circle cx="158" cy="65" r="46" fill="#eef6fc" fillOpacity="0.4" stroke="#25547b" strokeWidth="2.5" />
                    <circle cx="76" cy="65" r="5" fill="#c0392b" />
                    <text x="68" y="24" textAnchor="middle" fontSize="14" fontWeight="800" fill="#133252">A</text>
                    <text x="192" y="24" textAnchor="middle" fontSize="14" fontWeight="800" fill="#133252">B</text>
                  </>
                )}
              </svg>
              <p className="text-xs sm:text-sm italic text-slate-600 mt-2 text-center">
                {captions[kind] || kind}
              </p>
            </div>
          ),
        });
        i++;
        continue;
      }

      // 0e. Horizontal Process Steps Pipeline (:::steps ... :::)
      if (trimmed === ':::steps') {
        const rawLines: string[] = [];
        i++;
        while (i < lines.length && lines[i].trim() !== ':::') {
          if (lines[i].trim()) rawLines.push(lines[i].trim());
          i++;
        }
        let caption = '';
        const stepLabels: string[] = [];
        rawLines.forEach((ln) => {
          if (ln.toLowerCase().startsWith('caption:')) {
            caption = ln.slice(8).trim();
          } else {
            stepLabels.push(ln);
          }
        });
        rawBlocks.push({
          kind: 'other',
          key: `steps-${i}`,
          node: (
            <div key={`steps-${i}`} className="py-2 flex flex-col items-center space-y-2.5 min-w-0">
              <div className="w-full flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                {stepLabels.map((lbl, sIdx) => (
                  <React.Fragment key={sIdx}>
                    <div className="px-4 py-2.5 rounded-xl bg-[#eef6fd] border-2 border-[#356f9e] text-[#133252] text-xs sm:text-sm font-bold text-center min-w-[100px] sm:min-w-[120px] shadow-2xs leading-snug break-words">
                      {formatInline(lbl)}
                    </div>
                    {sIdx < stepLabels.length - 1 && (
                      <span className="text-[#0c7a74] font-black text-base select-none">→</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
              {caption && (
                <p className="text-xs sm:text-sm text-slate-500 font-medium text-center leading-relaxed">
                  {caption}
                </p>
              )}
            </div>
          ),
        });
        i++;
        continue;
      }

      // 0f. Custom Publication Inline Diagrams (:::diagram <KIND>)
      if (trimmed.startsWith(':::diagram ')) {
        const kind = trimmed.replace(':::diagram ', '').trim();
        rawBlocks.push({
          kind: 'other',
          key: `diag-${i}`,
          node: (
            <div
              key={`diag-${i}`}
              className="rounded-2xl bg-[#f4f8fc] border border-sky-200/80 py-5 px-4 flex flex-col items-center justify-center shadow-2xs min-w-0"
            >
              {kind === 'FAMILY_MAP' && (
                <svg viewBox="0 0 640 250" className="w-full max-w-2xl h-auto">
                  {/* Marriage link Father = Mother */}
                  <line x1="255" y1="38" x2="385" y2="38" stroke="#1b8a78" strokeWidth="2.5" />
                  <line x1="255" y1="44" x2="385" y2="44" stroke="#1b8a78" strokeWidth="2.5" />
                  {/* Parent verticals */}
                  <line x1="210" y1="62" x2="210" y2="85" stroke="#25547b" strokeWidth="2.2" />
                  <line x1="85" y1="85" x2="275" y2="85" stroke="#25547b" strokeWidth="2.2" />
                  <line x1="85" y1="85" x2="85" y2="108" stroke="#25547b" strokeWidth="2.2" />
                  <line x1="275" y1="85" x2="275" y2="108" stroke="#25547b" strokeWidth="2.2" />
                  <line x1="430" y1="62" x2="430" y2="85" stroke="#25547b" strokeWidth="2.2" />
                  <line x1="365" y1="85" x2="555" y2="85" stroke="#25547b" strokeWidth="2.2" />
                  <line x1="365" y1="85" x2="365" y2="108" stroke="#25547b" strokeWidth="2.2" />
                  <line x1="555" y1="85" x2="555" y2="108" stroke="#25547b" strokeWidth="2.2" />
                  {/* Sibling & Child drop from Couple center */}
                  <line x1="320" y1="44" x2="320" y2="165" stroke="#1b8a78" strokeWidth="2" strokeDasharray="4 3" />
                  <line x1="265" y1="165" x2="375" y2="165" stroke="#25547b" strokeWidth="2.2" />
                  <line x1="265" y1="165" x2="265" y2="188" stroke="#25547b" strokeWidth="2.2" />
                  <line x1="375" y1="165" x2="375" y2="188" stroke="#25547b" strokeWidth="2.2" />
                  {/* Nodes */}
                  <rect x="165" y="18" width="90" height="44" rx="8" fill="#eef6fc" stroke="#25547b" strokeWidth="2.2" />
                  <text x="210" y="45" textAnchor="middle" fontSize="13" fontWeight="800" fill="#133252">Father □</text>
                  <circle cx="430" cy="40" r="28" fill="#f5eef8" stroke="#6c3483" strokeWidth="2.2" />
                  <text x="430" y="44" textAnchor="middle" fontSize="12" fontWeight="800" fill="#133252">Mother ○</text>
                  <rect x="25" y="108" width="120" height="40" rx="8" fill="#eef6fc" stroke="#25547b" strokeWidth="2" />
                  <text x="85" y="132" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#133252">Paternal uncle □</text>
                  <rect x="195" y="108" width="110" height="40" rx="20" fill="#f5eef8" stroke="#6c3483" strokeWidth="2" />
                  <text x="250" y="132" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#133252">Paternal aunt ○</text>
                  <rect x="330" y="108" width="118" height="40" rx="8" fill="#eef6fc" stroke="#25547b" strokeWidth="2" />
                  <text x="389" y="132" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#133252">Maternal uncle □</text>
                  <rect x="495" y="108" width="118" height="40" rx="20" fill="#f5eef8" stroke="#6c3483" strokeWidth="2" />
                  <text x="554" y="132" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#133252">Maternal aunt ○</text>
                  <rect x="220" y="188" width="90" height="42" rx="8" fill="#eef6fc" stroke="#25547b" strokeWidth="2.2" />
                  <text x="265" y="213" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#133252">Self</text>
                  <circle cx="375" cy="209" r="24" fill="#f5eef8" stroke="#6c3483" strokeWidth="2.2" />
                  <text x="375" y="213" textAnchor="middle" fontSize="12" fontWeight="800" fill="#133252">Sibling</text>
                </svg>
              )}
              {kind === 'FAMILY_TREE' && (
                <svg viewBox="0 0 460 250" className="w-full max-w-lg h-auto">
                  {/* Gen +2 */}
                  <line x1="175" y1="36" x2="285" y2="36" stroke="#1b8a78" strokeWidth="2.4" />
                  <line x1="175" y1="42" x2="285" y2="42" stroke="#1b8a78" strokeWidth="2.4" />
                  <line x1="230" y1="42" x2="230" y2="85" stroke="#25547b" strokeWidth="2.2" />
                  <line x1="125" y1="85" x2="230" y2="85" stroke="#25547b" strokeWidth="2.2" />
                  <line x1="125" y1="85" x2="125" y2="104" stroke="#25547b" strokeWidth="2.2" />
                  <rect x="65" y="16" width="110" height="42" rx="8" fill="#eef6fc" stroke="#25547b" strokeWidth="2.2" />
                  <text x="120" y="41" textAnchor="middle" fontSize="12" fontWeight="800" fill="#133252">Grandfather □</text>
                  <rect x="285" y="16" width="118" height="42" rx="21" fill="#f5eef8" stroke="#6c3483" strokeWidth="2.2" />
                  <text x="344" y="41" textAnchor="middle" fontSize="12" fontWeight="800" fill="#133252">Grandmother ○</text>
                  {/* Gen +1 */}
                  <line x1="170" y1="122" x2="305" y2="122" stroke="#1b8a78" strokeWidth="2.4" />
                  <line x1="170" y1="128" x2="305" y2="128" stroke="#1b8a78" strokeWidth="2.4" />
                  <line x1="238" y1="128" x2="238" y2="174" stroke="#25547b" strokeWidth="2.2" />
                  <line x1="125" y1="174" x2="340" y2="174" stroke="#25547b" strokeWidth="2.2" />
                  <line x1="125" y1="174" x2="125" y2="194" stroke="#25547b" strokeWidth="2.2" />
                  <line x1="340" y1="174" x2="340" y2="194" stroke="#25547b" strokeWidth="2.2" />
                  <rect x="80" y="104" width="90" height="40" rx="8" fill="#eef6fc" stroke="#25547b" strokeWidth="2.2" />
                  <text x="125" y="128" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#133252">Father □</text>
                  <circle cx="338" cy="124" r="28" fill="#f5eef8" stroke="#6c3483" strokeWidth="2.2" />
                  <text x="338" y="128" textAnchor="middle" fontSize="12" fontWeight="800" fill="#133252">Mother ○</text>
                  {/* Gen 0 */}
                  <rect x="85" y="194" width="80" height="40" rx="8" fill="#eef6fc" stroke="#25547b" strokeWidth="2.2" />
                  <text x="125" y="218" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#133252">Self</text>
                  <circle cx="340" cy="214" r="24" fill="#f5eef8" stroke="#6c3483" strokeWidth="2.2" />
                  <text x="340" y="218" textAnchor="middle" fontSize="12" fontWeight="800" fill="#133252">Sister ○</text>
                </svg>
              )}
              {kind === 'COMPASS_MAIN' && (
                <svg viewBox="0 0 280 240" className="w-64 sm:w-72 max-w-full h-auto">
                  <circle cx="140" cy="120" r="76" fill="#ffffff" stroke="#133252" strokeWidth="2.5" />
                  <line x1="140" y1="30" x2="140" y2="210" stroke="#64748b" strokeWidth="1.5" />
                  <line x1="50" y1="120" x2="230" y2="120" stroke="#64748b" strokeWidth="1.5" />
                  <line x1="86" y1="66" x2="194" y2="174" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="194" y1="66" x2="86" y2="174" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
                  <polygon points="140,48 131,112 149,112" fill="#b93a32" />
                  <polygon points="140,192 131,128 149,128" fill="#1960a5" />
                  <text x="140" y="21" textAnchor="middle" fontSize="12" fontWeight="800" fill="#133252">NORTH (N)</text>
                  <text x="140" y="229" textAnchor="middle" fontSize="12" fontWeight="800" fill="#133252">SOUTH (S)</text>
                  <text x="235" y="124" textAnchor="start" fontSize="11.5" fontWeight="800" fill="#133252">EAST (E)</text>
                  <text x="45" y="124" textAnchor="end" fontSize="11.5" fontWeight="800" fill="#133252">WEST (W)</text>
                  <text x="198" y="64" fontSize="11" fontWeight="800" fill="#0f766e">NE</text>
                  <text x="198" y="182" fontSize="11" fontWeight="800" fill="#0f766e">SE</text>
                  <text x="68" y="182" fontSize="11" fontWeight="800" fill="#0f766e">SW</text>
                  <text x="66" y="64" fontSize="11" fontWeight="800" fill="#0f766e">NW</text>
                </svg>
              )}
              {kind === 'ROUTE_PATH' && (
                <>
                  <p className="text-xs sm:text-sm font-semibold text-[#133252] mb-2 text-center">
                    Illustrative route: North → East → South → East
                  </p>
                  <svg viewBox="0 0 360 150" className="w-full max-w-md h-auto">
                    <defs>
                      <marker id="arrowBlueR" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                        <path d="M0,1 L7,4 L0,7 Z" fill="#1b65b0" />
                      </marker>
                    </defs>
                    <line x1="60" y1="125" x2="60" y2="38" stroke="#1b65b0" strokeWidth="3" markerEnd="url(#arrowBlueR)" />
                    <line x1="60" y1="30" x2="172" y2="30" stroke="#1b65b0" strokeWidth="3" markerEnd="url(#arrowBlueR)" />
                    <line x1="180" y1="30" x2="180" y2="96" stroke="#1b65b0" strokeWidth="3" markerEnd="url(#arrowBlueR)" />
                    <line x1="180" y1="104" x2="302" y2="104" stroke="#1b65b0" strokeWidth="3" markerEnd="url(#arrowBlueR)" />
                    <circle cx="60" cy="125" r="5" fill="#d98218" stroke="#133252" strokeWidth="1.5" />
                    <circle cx="60" cy="30" r="5" fill="#d98218" stroke="#133252" strokeWidth="1.5" />
                    <circle cx="180" cy="30" r="5" fill="#d98218" stroke="#133252" strokeWidth="1.5" />
                    <circle cx="180" cy="104" r="5" fill="#d98218" stroke="#133252" strokeWidth="1.5" />
                    <circle cx="310" cy="104" r="5" fill="#d98218" stroke="#133252" strokeWidth="1.5" />
                    <text x="68" y="122" fontSize="11" fontWeight="700" fill="#133252">Start</text>
                    <text x="68" y="21" fontSize="11" fontWeight="700" fill="#133252">A</text>
                    <text x="188" y="21" fontSize="11" fontWeight="700" fill="#133252">B</text>
                    <text x="188" y="96" fontSize="11" fontWeight="700" fill="#133252">C</text>
                    <text x="316" y="96" fontSize="11" fontWeight="700" fill="#133252">End</text>
                  </svg>
                </>
              )}
              {kind === 'PYTHAGORAS_PATH' && (
                <>
                  <p className="text-xs sm:text-sm font-semibold text-[#133252] mb-2 text-center">
                    Perpendicular net movements
                  </p>
                  <svg viewBox="0 0 300 140" className="w-full max-w-sm h-auto">
                    <defs>
                      <marker id="arrowBlueP" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                        <path d="M0,1 L7,4 L0,7 Z" fill="#1b65b0" />
                      </marker>
                    </defs>
                    <line x1="60" y1="120" x2="60" y2="38" stroke="#1b65b0" strokeWidth="3" markerEnd="url(#arrowBlueP)" />
                    <line x1="60" y1="30" x2="212" y2="30" stroke="#1b65b0" strokeWidth="3" markerEnd="url(#arrowBlueP)" />
                    <line x1="60" y1="120" x2="218" y2="32" stroke="#1b8a78" strokeWidth="2" strokeDasharray="4 3" />
                    <circle cx="60" cy="120" r="5" fill="#d98218" stroke="#133252" strokeWidth="1.5" />
                    <circle cx="60" cy="30" r="5" fill="#d98218" stroke="#133252" strokeWidth="1.5" />
                    <circle cx="220" cy="30" r="5" fill="#d98218" stroke="#133252" strokeWidth="1.5" />
                    <text x="68" y="118" fontSize="11" fontWeight="700" fill="#133252">Start</text>
                    <text x="68" y="21" fontSize="11" fontWeight="700" fill="#133252">North leg</text>
                    <text x="226" y="21" fontSize="11" fontWeight="700" fill="#133252">Final</text>
                  </svg>
                </>
              )}
              {kind === 'SHADOW_OPPOSITE' && (
                <>
                  <svg viewBox="0 0 380 145" className="w-full max-w-md h-auto">
                    <text x="62" y="22" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#133252">Sun</text>
                    <circle cx="62" cy="52" r="20" fill="#d9941d" />
                    <line x1="62" y1="73" x2="150" y2="112" stroke="#d9941d" strokeWidth="2.5" />
                    <rect x="190" y="54" width="16" height="62" fill="#133252" />
                    <text x="275" y="64" fontSize="11.5" fontWeight="700" fill="#133252">Object</text>
                    <line x1="206" y1="116" x2="320" y2="74" stroke="#1b65b0" strokeWidth="3" />
                    <line x1="206" y1="116" x2="340" y2="116" stroke="#64748b" strokeWidth="1.8" />
                  </svg>
                  <p className="text-xs sm:text-sm text-[#133252] font-semibold mt-2 text-center">
                    Shadow falls opposite the Sun
                  </p>
                </>
              )}
            </div>
          ),
        });
        i++;
        continue;
      }

      // 1. Math block \[ ... \]
      if (trimmed.startsWith('\\[') || trimmed.includes('\\[')) {
        let mathText = trimmed;
        if (!trimmed.endsWith('\\]')) {
          i++;
          while (i < lines.length && !lines[i].includes('\\]')) {
            mathText += ' ' + lines[i].trim();
            i++;
          }
          if (i < lines.length) {
            mathText += ' ' + lines[i].trim();
          }
        }
        const clean = mathText.replace(/\\\[/g, '').replace(/\\\]/g, '').trim();
        rawBlocks.push({
          kind: 'other',
          key: `math-${i}`,
          node: (
            <div
              key={`math-${i}`}
              className="px-4 py-3.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-950 font-mono text-center text-sm sm:text-[15px] font-bold shadow-2xs overflow-x-auto max-w-full break-words leading-relaxed"
            >
              {clean}
            </div>
          ),
        });
        i++;
        continue;
      }

      // 2. Table parsing (| col1 | col2 |)
      if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
        const tableLines: string[] = [];
        while (
          i < lines.length &&
          lines[i].trim().startsWith('|') &&
          lines[i].trim().endsWith('|')
        ) {
          tableLines.push(lines[i].trim());
          i++;
        }

        if (tableLines.length >= 2) {
          const headerCells = tableLines[0]
            .split('|')
            .slice(1, -1)
            .map((c) => c.trim());
          const bodyRows = tableLines.slice(2).map((rowLine) =>
            rowLine
              .split('|')
              .slice(1, -1)
              .map((c) => c.trim())
          );

          rawBlocks.push({
            kind: 'other',
            key: `table-${i}`,
            node: (
              <div
                key={`table-${i}`}
                className="w-full max-w-full overflow-x-auto rounded-xl border border-sky-200 shadow-2xs bg-white"
              >
                <table className="w-full text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="bg-[#133252] border-b border-[#1e4a76]">
                      {headerCells.map((h, hi) => (
                        <th
                          key={hi}
                          className="px-4 py-3 text-left font-bold keep-white border-r border-[#1e4a76] last:border-r-0 leading-relaxed"
                        >
                          <span className="keep-white">{formatInline(h)}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sky-100">
                    {bodyRows.map((row, ri) => (
                      <tr key={ri} className={ri % 2 === 0 ? 'bg-white' : 'bg-sky-50/50'}>
                        {row.map((cell, ci) => (
                          <td
                            key={ci}
                            className="px-4 py-3 border-r border-sky-100 last:border-r-0 text-slate-700 leading-relaxed align-top break-words [word-spacing:0.03em]"
                          >
                            {formatInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ),
          });
        }
        continue;
      }

      // 3a. Nested Subheadings #### ...
      if (trimmed.startsWith('#### ')) {
        const textOnly = trimmed.replace(/^####\s+/, '').replace(/\*\*/g, '').trim();
        rawBlocks.push({
          kind: 'h4',
          key: `h4-${i}`,
          node: (
            <h4
              key={`h4-${i}`}
              className="text-[15px] sm:text-base font-extrabold text-[#133252] leading-snug pb-2.5 border-b border-sky-200/80 flex items-center gap-2.5 break-words tracking-[-0.005em]"
            >
              <span className="w-1.5 h-4 rounded-full bg-[#1d5a8a] flex-shrink-0 inline-block" />
              <span>{textOnly}</span>
            </h4>
          ),
        });
        i++;
        continue;
      }

      // 3. Subheadings ### **...**
      if (trimmed.startsWith('### ')) {
        const textOnly = trimmed.replace(/^###\s+/, '').replace(/\*\*/g, '').trim();
        const slug = slugifyHeading(textOnly);
        rawBlocks.push({
          kind: 'h3',
          key: `h3-${i}`,
          slug,
          node: (
            <h3
              key={`h3-${i}`}
              className="text-lg sm:text-xl font-black text-slate-900 tracking-[-0.01em] pb-3.5 border-b border-sky-100 flex items-center gap-3 leading-snug break-words"
            >
              <span className="w-2 h-6 rounded-full bg-blue-600 flex-shrink-0 inline-block" />
              <span>{textOnly}</span>
            </h3>
          ),
        });
        i++;
        continue;
      }

      // 4. Main Section Headings ## **...**
      if (trimmed.startsWith('## ')) {
        const textOnly = trimmed.replace(/^##\s+/, '').replace(/\*\*/g, '').trim();
        rawBlocks.push({
          kind: 'h2',
          key: `h2-${i}`,
          node: (
            <h2
              key={`h2-${i}`}
              className="rounded-2xl bg-gradient-to-r from-sky-50 via-white to-indigo-50/70 border border-sky-200 px-5 sm:px-7 py-4 sm:py-5 text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-3 shadow-2xs leading-snug break-words"
            >
              <span className="w-2.5 h-6 rounded-full bg-blue-600 flex-shrink-0 inline-block" />
              <span>{textOnly}</span>
            </h2>
          ),
        });
        i++;
        continue;
      }

      // 5. Unordered List Items (- or *) including 2-space indented nested items
      if (/^\s*[-*]\s+/.test(line)) {
        const listItems: { text: string; nested: boolean }[] = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          const nested = /^\s{2,}[-*]\s+/.test(lines[i]);
          listItems.push({
            text: lines[i].trim().replace(/^[-*]\s+/, ''),
            nested,
          });
          i++;
        }
        rawBlocks.push({
          kind: 'other',
          key: `ul-${i}`,
          node: (
            <ul key={`ul-${i}`} className="space-y-2.5 pl-1 min-w-0">
              {listItems.map((item, li) => (
                <li
                  key={li}
                  className={`flex items-start gap-3 text-[15px] sm:text-base text-slate-700 leading-[1.8] tracking-[0.005em] [word-spacing:0.04em] break-words ${
                    item.nested ? 'pl-6' : ''
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full flex-shrink-0 mt-[11px] ${
                      item.nested ? 'bg-indigo-400' : 'bg-sky-500'
                    }`}
                  />
                  <span className="min-w-0">{formatInline(item.text)}</span>
                </li>
              ))}
            </ul>
          ),
        });
        continue;
      }

      // 6. Ordered List Items (1. , 2. )
      if (/^\d+\.\s+/.test(trimmed)) {
        const numItems: string[] = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          numItems.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
          i++;
        }
        rawBlocks.push({
          kind: 'other',
          key: `ol-${i}`,
          node: (
            <ol key={`ol-${i}`} className="space-y-3 pl-1 min-w-0">
              {numItems.map((item, ni) => (
                <li
                  key={ni}
                  className="flex items-start gap-3 text-[15px] sm:text-base text-slate-700 leading-[1.8] tracking-[0.005em] [word-spacing:0.04em] break-words"
                >
                  <span className="w-6 h-6 rounded-full bg-sky-100 text-sky-800 font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    {ni + 1}
                  </span>
                  <span className="min-w-0">{formatInline(item)}</span>
                </li>
              ))}
            </ol>
          ),
        });
        continue;
      }

      // 7. Special Callouts (Answer:, Shortcut / Memory trick)
      if (trimmed.startsWith('Answer:') || trimmed.startsWith('**Answer:**')) {
        rawBlocks.push({
          kind: 'other',
          key: `ans-${i}`,
          node: (
            <div
              key={`ans-${i}`}
              className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm font-bold inline-flex items-start gap-2.5 shadow-2xs leading-relaxed break-words max-w-full"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span className="min-w-0">{formatInline(trimmed)}</span>
            </div>
          ),
        });
        i++;
        continue;
      }

      if (trimmed.startsWith('**Example ')) {
        rawBlocks.push({
          kind: 'other',
          key: `ex-${i}`,
          node: (
            <div
              key={`ex-${i}`}
              className="p-4 sm:p-5 rounded-xl bg-white border border-sky-200/90 text-[15px] sm:text-base text-slate-800 leading-[1.8] tracking-[0.005em] [word-spacing:0.04em] shadow-2xs break-words min-w-0"
            >
              {formatInline(trimmed)}
            </div>
          ),
        });
        i++;
        continue;
      }

      if (
        trimmed.toLowerCase().includes('memory trick:') ||
        trimmed.toLowerCase().includes('shortcut:')
      ) {
        rawBlocks.push({
          kind: 'other',
          key: `trick-${i}`,
          node: (
            <div
              key={`trick-${i}`}
              className="p-4 sm:p-5 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-950 text-[15px] leading-[1.8] tracking-[0.005em] [word-spacing:0.03em] space-y-2 break-words min-w-0"
            >
              <div className="flex items-center gap-1.5 font-bold text-amber-800 text-xs uppercase tracking-wider">
                <Zap className="w-3.5 h-3.5 text-amber-600" />
                <span>Shortcut / Tip</span>
              </div>
              <div className="leading-[1.8]">{formatInline(trimmed)}</div>
            </div>
          ),
        });
        i++;
        continue;
      }

      // 8. Default Paragraph
      rawBlocks.push({
        kind: 'other',
        key: `p-${i}`,
        node: (
          <p
            key={`p-${i}`}
            className="text-[15px] sm:text-base text-slate-700 leading-[1.85] tracking-[0.005em] [word-spacing:0.04em] break-words min-w-0"
          >
            {formatInline(trimmed)}
          </p>
        ),
      });
      i++;
    }

    // Group rawBlocks cleanly into structured editorial cards (### Section Cards + #### Subtopic Cards)
    const renderSubtopicGroups = (children: ParsedBlock[], sectionKey: string) => {
      const out: React.ReactNode[] = [];
      let currentSub: { header: ParsedBlock; items: ParsedBlock[] } | null = null;

      const flushSub = () => {
        if (!currentSub) return;
        out.push(
          <div
            key={`${sectionKey}-${currentSub.header.key}`}
            className="rounded-xl bg-sky-50/55 border border-sky-200/75 p-4 sm:p-6 space-y-4 min-w-0"
          >
            {currentSub.header.node}
            {currentSub.items.map((item) => item.node)}
          </div>
        );
        currentSub = null;
      };

      children.forEach((blk) => {
        if (blk.kind === 'h4') {
          flushSub();
          currentSub = { header: blk, items: [] };
        } else if (currentSub) {
          currentSub.items.push(blk);
        } else {
          out.push(blk.node);
        }
      });
      flushSub();
      return out;
    };

    const topLevel: React.ReactNode[] = [];
    let looseIntro: ParsedBlock[] = [];
    let currentSection: { header: ParsedBlock; slug: string; items: ParsedBlock[] } | null = null;

    const flushIntro = (idxSeed: number) => {
      if (looseIntro.length === 0) return;
      topLevel.push(
        <div
          key={`intro-card-${idxSeed}`}
          className="rounded-2xl bg-white border border-sky-200/90 shadow-xs p-5 sm:p-7 space-y-4 min-w-0"
        >
          {renderSubtopicGroups(looseIntro, `intro-${idxSeed}`)}
        </div>
      );
      looseIntro = [];
    };

    const flushSection = () => {
      if (!currentSection) return;
      topLevel.push(
        <section
          key={`sec-${currentSection.header.key}`}
          id={currentSection.slug}
          className="rounded-2xl bg-white border border-sky-200/90 shadow-xs p-5 sm:p-7 space-y-5 scroll-mt-24 min-w-0"
        >
          {currentSection.header.node}
          {renderSubtopicGroups(currentSection.items, currentSection.header.key)}
        </section>
      );
      currentSection = null;
    };

    rawBlocks.forEach((blk, idx) => {
      if (blk.kind === 'hero' || blk.kind === 'h2') {
        flushSection();
        flushIntro(idx);
        topLevel.push(blk.node);
      } else if (blk.kind === 'h3') {
        flushIntro(idx);
        flushSection();
        currentSection = { header: blk, slug: blk.slug, items: [] };
      } else if (currentSection) {
        currentSection.items.push(blk);
      } else {
        looseIntro.push(blk);
      }
    });

    flushIntro(rawBlocks.length);
    flushSection();

    return topLevel;
  }, [markdown]);

  return <div className="space-y-6 min-w-0">{groupedElements}</div>;
};

// ─── Interactive Practice Test Component ───────────────────────────────────
interface InteractivePracticeQuizProps {
  activeTopic: MasteryTopic;
  unitScope: GuideUnitKey | 'all';
}

const InteractivePracticeQuiz: React.FC<InteractivePracticeQuizProps> = ({
  activeTopic,
  unitScope,
}) => {
  const [quizMode, setQuizMode] = useState<'topic' | 'unit'>('topic');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const questions: MasteryPracticeQuestion[] = useMemo(() => {
    if (quizMode === 'topic') {
      const tq = getPracticeForTopic(activeTopic.number, activeTopic.id, activeTopic.unitId);
      if (tq.length > 0) return tq;
    }
    const pool = getPracticeForUnit(unitScope);
    if (unitScope === 'all') {
      return pool.slice(0, 12);
    }
    return pool;
  }, [quizMode, activeTopic.number, activeTopic.id, activeTopic.unitId, unitScope]);

  useEffect(() => {
    setSelectedAnswers({});
    setIsSubmitted(false);
    setScore(0);
  }, [activeTopic.id, unitScope, quizMode]);

  const handleSelect = (qId: number, optIndex: number) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optIndex }));
  };

  const handleSubmit = () => {
    let correctCount = 0;
    questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });
    setScore(correctCount);
    setIsSubmitted(true);
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setIsSubmitted(false);
    setScore(0);
  };

  const unitLabel =
    unitScope === 'all' ? 'All Units (Sample)' : getUnitMeta(unitScope).title;

  return (
    <div id="practice-test" className="mt-12 scroll-mt-20">
      <div className="bg-white border border-sky-200 rounded-3xl overflow-hidden shadow-sm">
        {/* Banner */}
        <div className="bg-gradient-to-r from-blue-600 via-sky-600 to-indigo-600 px-6 py-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold mb-1 uppercase tracking-wider">
              <Sparkles className="w-3 h-3" /> PDF Practice Sets With Answers
            </div>
            <h2 className="text-xl font-black">
              {quizMode === 'topic'
                ? `Practice Set: Chapter ${activeTopic.number} · ${activeTopic.shortTitle}`
                : `Full Practice Set: ${unitLabel}`}
            </h2>
            <p className="text-sky-100 text-xs mt-0.5">
              Aim for about 90 seconds per question. Mark any mistakes and review them after three days.
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2">
            <div className="inline-flex rounded-xl bg-white/15 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setQuizMode('topic')}
                className={`px-3 py-1 rounded-lg transition ${
                  quizMode === 'topic' ? 'bg-white text-blue-700 shadow-xs' : 'text-sky-100 hover:text-white'
                }`}
              >
                Chapter {activeTopic.number} (
                {getPracticeForTopic(activeTopic.number, activeTopic.id, activeTopic.unitId).length} Q)
              </button>
              <button
                type="button"
                onClick={() => setQuizMode('unit')}
                className={`px-3 py-1 rounded-lg transition ${
                  quizMode === 'unit' ? 'bg-white text-blue-700 shadow-xs' : 'text-sky-100 hover:text-white'
                }`}
              >
                {unitScope === 'all' ? 'Mixed Set' : 'Full Unit'} (
                {unitScope === 'all' ? 12 : getPracticeForUnit(unitScope).length} Q)
              </button>
            </div>

            {isSubmitted ? (
              <div className="bg-white/20 backdrop-blur-xs rounded-2xl px-5 py-2 text-center">
                <div className="text-xl font-black">
                  {score}/{questions.length}
                </div>
                <div className="text-[11px] font-semibold text-sky-100">
                  {score >= Math.ceil(questions.length * 0.8)
                    ? 'Outstanding!'
                    : score >= Math.ceil(questions.length * 0.6)
                    ? 'Good Effort!'
                    : 'Needs Review'}
                </div>
              </div>
            ) : (
              <div className="text-right text-xs text-sky-100 font-medium">
                <span>
                  {Object.keys(selectedAnswers).length} / {questions.length} answered
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Questions list */}
        <div className="p-5 sm:p-7 md:p-8 space-y-6">
          {questions.map((q, idx) => {
            const userPick = selectedAnswers[q.id];
            const isCorrect = isSubmitted && userPick === q.correctAnswer;
            const isWrong =
              isSubmitted && userPick !== undefined && userPick !== q.correctAnswer;

            return (
              <div
                key={q.id}
                className={`p-5 sm:p-6 rounded-2xl border transition-all min-w-0 ${
                  isSubmitted
                    ? isCorrect
                      ? 'bg-emerald-50/60 border-emerald-300'
                      : isWrong
                      ? 'bg-rose-50/60 border-rose-300'
                      : 'bg-slate-50 border-slate-200'
                    : 'bg-white border-sky-100 hover:border-sky-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-sky-100 text-sky-800">
                    {q.topicTag}
                  </span>
                  {isSubmitted && (
                    <span
                      className={`text-xs sm:text-sm font-bold ${
                        isCorrect ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {isCorrect ? '✓ Correct (+1)' : '✗ Incorrect (0)'}
                    </span>
                  )}
                </div>

                <p className="text-[15px] sm:text-base font-bold text-slate-900 mb-4 leading-[1.7] [word-spacing:0.03em] break-words">
                  <span className="text-blue-600 mr-2">Q{idx + 1}.</span> {q.question}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {q.options.map((opt, optIdx) => {
                    const isChosen = userPick === optIdx;
                    const isTheCorrectOne = optIdx === q.correctAnswer;

                    let optCls =
                      'bg-white border-sky-100 text-slate-700 hover:bg-sky-50 hover:border-sky-300';

                    if (isSubmitted) {
                      if (isTheCorrectOne) {
                        optCls = 'bg-emerald-100 border-emerald-400 text-emerald-900 font-bold';
                      } else if (isChosen) {
                        optCls = 'bg-rose-100 border-rose-300 text-rose-800 line-through';
                      } else {
                        optCls = 'bg-slate-50 border-slate-200 text-slate-400';
                      }
                    } else if (isChosen) {
                      optCls =
                        'bg-sky-100 border-sky-400 text-sky-900 font-bold ring-2 ring-sky-300';
                    }

                    return (
                      <button
                        key={optIdx}
                        disabled={isSubmitted}
                        onClick={() => handleSelect(q.id, optIdx)}
                        className={`flex items-start gap-3 p-3.5 sm:p-4 rounded-xl border text-xs sm:text-sm text-left transition-all min-w-0 ${optCls}`}
                      >
                        <span className="w-6 h-6 rounded-md bg-sky-100 text-sky-800 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span className="leading-[1.6] [word-spacing:0.03em] break-words min-w-0">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {isSubmitted && (
                  <div
                    className={`mt-4 p-4 rounded-xl text-xs sm:text-sm space-y-1.5 ${
                      isCorrect
                        ? 'bg-emerald-100/70 text-emerald-900'
                        : 'bg-amber-50 text-amber-900 border border-amber-200'
                    }`}
                  >
                    <div className="font-bold flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4 flex-shrink-0" />
                      <span>Answer & Working:</span>
                    </div>
                    <p className="leading-[1.75] [word-spacing:0.03em] break-words">{q.explanation}</p>
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex items-center gap-3 pt-2">
            {!isSubmitted ? (
              <button
                onClick={handleSubmit}
                disabled={Object.keys(selectedAnswers).length === 0}
                className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm shadow-md transition"
              >
                Submit Answers ({Object.keys(selectedAnswers).length}/{questions.length} completed)
              </button>
            ) : (
              <button
                onClick={handleReset}
                className="px-6 py-3 rounded-2xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs sm:text-sm shadow-md transition"
              >
                Reset & Retake Test
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Study Plan, Golden Rules & Exam Tips ──────────────────────────────────
const UNIT_PLAN_PHASE_MATCH: Record<GuideUnitKey, string[]> = {
  'unit-1': ['Reasoning Core'],
  'unit-2': ['Foundation Math'],
  'unit-3': ['Engineering & Applied Math'],
};

const UNIT_STEP_MATCH: Record<GuideUnitKey, string> = {
  'unit-1': '(Unit 1)',
  'unit-2': '(Unit 2)',
  'unit-3': '(Unit 3)',
};

const StudyPlanSection: React.FC<{ unitScope: GuideUnitKey | 'all' }> = ({ unitScope }) => {
  const unitMeta = unitScope === 'all' ? null : getUnitMeta(unitScope);

  const scopedPlanRows = useMemo(() => {
    if (unitScope === 'all') return SUGGESTED_STUDY_PLAN;
    const allowed = UNIT_PLAN_PHASE_MATCH[unitScope];
    return [
      ...SUGGESTED_STUDY_PLAN.filter((r) => allowed.includes(r.phase)),
      {
        phase: 'Mock Tests',
        duration: 'Final Prep',
        focus: `Timed drills & error log review for ${unitMeta?.shortTitle || unitScope}`,
      },
    ];
  }, [unitScope, unitMeta]);

  const scopedSteps = useMemo(() => {
    if (unitScope === 'all') return TEN_WEEK_MASTERY_PLAN;
    const tag = UNIT_STEP_MATCH[unitScope];
    const matched = TEN_WEEK_MASTERY_PLAN.filter((item) => item.weeks.includes(tag));
    return [
      ...matched,
      {
        weeks: `Revision (${unitMeta?.shortTitle || unitScope})`,
        scope: `${unitMeta?.chapterRange || 'Unit Topics'} & Error Log`,
        details: 'Practise 30–50 questions per topic until you can explain every right and wrong option.',
      },
    ];
  }, [unitScope, unitMeta]);

  const planHeading =
    unitScope === 'all'
      ? 'Ten-Week Mastery Plan & Golden Exam Rules'
      : `${unitMeta?.shortTitle || 'Unit'} Study Plan & Golden Exam Rules`;
  const focusColumnLabel =
    unitScope === 'all'
      ? 'Focus (Units 1, 2 & 3)'
      : `Focus (${unitMeta?.title || unitScope})`;

  return (
    <div
      id="study-strategy"
      className="mt-10 p-6 md:p-8 rounded-3xl bg-white border border-sky-200 shadow-sm space-y-6 scroll-mt-20"
    >
      <div className="border-b border-sky-100 pb-4">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[11px] font-bold mb-1">
          <Calendar className="w-3 h-3 text-sky-600" /> Study Plan & Final Preparation
        </div>
        <h2 className="text-xl font-black text-slate-900">{planHeading}</h2>
        <p className="text-xs text-slate-600 mt-0.5">
          Every topic follows the 5-step pattern: Concept, Core formulas, Worked examples, Tricks & Common traps.
        </p>
      </div>

      {/* How to use this guide + Suggested Study Plan table */}
      <div className="w-full max-w-full overflow-x-auto rounded-2xl border border-sky-200">
        <table className="w-full text-xs sm:text-sm">
          <thead>
            <tr className="bg-sky-100/90 text-sky-950 font-bold border-b border-sky-200">
              <th className="px-4 py-3 text-left border-r border-sky-200">Phase</th>
              <th className="px-4 py-3 text-left border-r border-sky-200">Duration</th>
              <th className="px-4 py-3 text-left">{focusColumnLabel}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sky-100">
            {scopedPlanRows.map((row, idx) => (
              <tr key={row.phase} className={idx % 2 === 1 ? 'bg-sky-50/40' : 'bg-white'}>
                <td className="px-4 py-3 font-bold text-slate-900 border-r border-sky-100 align-top">
                  {row.phase}
                </td>
                <td className="px-4 py-3 font-semibold text-blue-700 border-r border-sky-100 align-top">
                  {row.duration}
                </td>
                <td className="px-4 py-3 text-slate-700 leading-relaxed align-top [word-spacing:0.03em]">{row.focus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Breakdown Cards */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 ${
          unitScope === 'all' ? 'lg:grid-cols-5' : 'lg:grid-cols-3'
        } gap-3`}
      >
        {scopedSteps.map((item, idx) => (
          <div
            key={item.weeks}
            className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-100 space-y-1.5 min-w-0"
          >
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-md bg-sky-600 text-white font-black text-[10px] flex items-center justify-center flex-shrink-0">
                {idx + 1}
              </span>
              <span className="text-xs font-black text-sky-900">{item.weeks}</span>
            </div>
            <div className="text-xs font-bold text-blue-700 leading-snug">{item.scope}</div>
            <p className="text-xs text-slate-600 leading-relaxed [word-spacing:0.03em]">{item.details}</p>
          </div>
        ))}
      </div>

      {/* Golden rules + Exam hall tips */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-blue-50/80 border border-blue-200 space-y-3 min-w-0">
          <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-900 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-blue-700" />
            Golden Rules for Aptitude Tests
          </h3>
          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed [word-spacing:0.03em]">
            {GOLDEN_RULES.map((rule, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 flex-shrink-0" />
                <span className="min-w-0">{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-5 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-3 min-w-0">
          <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-amber-700" />
            Final Tips for the Exam Hall & 5-Step Structure
          </h3>
          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed [word-spacing:0.03em]">
            {EXAM_HALL_TIPS.map((tip, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-2 flex-shrink-0" />
                <span className="min-w-0">{tip}</span>
              </li>
            ))}
          </ul>
          <div className="pt-2.5 border-t border-amber-200/70 text-xs text-amber-900 font-medium leading-relaxed">
            Topic pattern: {GUIDE_OVERVIEW_STEPS.join(' → ')}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Quick Revision Table Component ────────────────────────────────────────
const QuickRevisionSection: React.FC<{ unitScope: GuideUnitKey | 'all' }> = ({
  unitScope,
}) => {
  const rows = useMemo(() => getRevisionRowsForUnit(unitScope), [unitScope]);
  const title =
    unitScope === 'unit-1'
      ? 'Unit 1 – Formula and Shortcut Revision Sheet'
      : unitScope === 'unit-2'
      ? 'Unit 2 – Complete Revision Formula Sheet'
      : unitScope === 'all'
      ? `Formula & Reasoning Shortcut Sheet (All ${ALL_MASTERY_TOPICS.length} Topics)`
      : `Formula Sheet at a Glance (${getUnitMeta(unitScope).shortTitle})`;

  return (
    <div
      id="quick-revision"
      className="mt-10 p-6 md:p-8 rounded-3xl bg-white border border-sky-200 shadow-sm space-y-4 scroll-mt-20"
    >
      <div className="border-b border-sky-100 pb-3">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[11px] font-bold mb-1">
          <Award className="w-3 h-3 text-sky-600" /> Quick Revision & Final Preparation
        </div>
        <h2 className="text-xl font-black text-slate-900">{title}</h2>
        <p className="text-xs text-slate-600">
          Must-know formulas, rules, and rapid exam shortcuts from the Aptitude Mastery Guide.
        </p>
      </div>

      <div className="w-full max-w-full overflow-x-auto rounded-2xl border border-sky-200">
        <table className="w-full text-xs sm:text-sm">
          <thead>
            <tr className="bg-sky-100/90 text-sky-950 font-bold border-b border-sky-200">
              <th className="px-3.5 py-3 text-center w-12 border-r border-sky-200">No.</th>
              <th className="px-4 py-3 text-left w-48 border-r border-sky-200">Topic</th>
              <th className="px-4 py-3 text-left border-r border-sky-200">Core Skill / Area</th>
              <th className="px-4 py-3 text-left">Must-Know Result / Quick Method</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sky-100">
            {rows.map((row, idx) => (
              <tr
                key={`${row.unitId}-${row.topic}`}
                className={idx % 2 === 1 ? 'bg-sky-50/40' : 'bg-white'}
              >
                <td className="px-3.5 py-3 text-center font-bold text-sky-800 border-r border-sky-100 align-top">
                  {idx + 1}
                </td>
                <td className="px-4 py-3 font-bold text-slate-900 border-r border-sky-100 align-top">
                  {row.topic}
                </td>
                <td className="px-4 py-3 text-slate-700 border-r border-sky-100 leading-relaxed align-top [word-spacing:0.03em]">
                  {row.mainSkill}
                </td>
                <td className="px-4 py-3 text-blue-700 font-medium leading-relaxed align-top [word-spacing:0.03em]">{row.trick}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════════════════════
// MAIN UNIFIED COMPONENT (Used by Unit 1, Unit 2, Unit 3, and All Aptitude)
// ════════════════════════════════════════════════════════════════════════════
export interface AptitudeMasteryGuideProps {
  defaultUnit?: GuideUnitKey | 'all';
  defaultTopicId?: string;
}

export const AptitudeMasteryGuide: React.FC<AptitudeMasteryGuideProps> = ({
  defaultUnit = 'unit-1',
  defaultTopicId,
}) => {
  const navigate = useNavigate();
  const { unitId: paramUnitId, topicId: paramTopicId } = useParams<{
    unitId?: string;
    topicId?: string;
  }>();
  const { setPageContext, askAiTutor } = useAiContext();

  const resolvedInitialUnit: GuideUnitKey | 'all' = useMemo(() => {
    if (
      paramUnitId === 'unit-1' ||
      paramUnitId === 'unit-2' ||
      paramUnitId === 'unit-3' ||
      paramUnitId === 'all'
    ) {
      return paramUnitId;
    }
    return defaultUnit;
  }, [paramUnitId, defaultUnit]);

  const unitScope: GuideUnitKey | 'all' = resolvedInitialUnit;

  const visibleTopics = useMemo(() => getTopicsForUnit(unitScope), [unitScope]);

  const [selectedTopic, setSelectedTopic] = useState<MasteryTopic>(() => {
    const unitPool = getTopicsForUnit(resolvedInitialUnit);
    const targetId = resolveTopicId(paramTopicId || defaultTopicId);
    if (targetId) {
      const found = unitPool.find((t) => t.id === targetId);
      if (found) return found;
    }
    return unitPool[0] || ALL_MASTERY_TOPICS[0];
  });

  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(
    () => new Set([selectedTopic.id])
  );
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileTopBarHidden, setIsMobileTopBarHidden] = useState(false);

  const [isCompleted, setIsCompleted] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [trackerTick, setTrackerTick] = useState(0);
  const articleScrollRef = useRef<HTMLDivElement>(null);
  const lastArticleTopRef = useRef<number>(0);
  const lastMobileToggleRef = useRef<number>(0);

  // Sync topic strictly within the active unit when URL param or unit changes
  useEffect(() => {
    const list = getTopicsForUnit(resolvedInitialUnit);
    const targetId = resolveTopicId(paramTopicId || defaultTopicId);
    if (targetId) {
      const found = list.find((t) => t.id === targetId);
      if (found) {
        setSelectedTopic(found);
        setExpandedTopics((prev) => new Set([...prev, found.id]));
        return;
      }
    }
    if (list.length > 0 && !list.some((t) => t.id === selectedTopic.id)) {
      setSelectedTopic(list[0]);
      setExpandedTopics(new Set([list[0].id]));
    }
  }, [paramTopicId, defaultTopicId, resolvedInitialUnit]);

  // Load persistence & update AI context
  useEffect(() => {
    setIsCompleted(Boolean(localStorage.getItem(`aptitude_completed_${selectedTopic.id}`)));
    setIsBookmarked(Boolean(localStorage.getItem(`aptitude_bookmark_${selectedTopic.id}`)));
    setIsMobileTopBarHidden(false);
    lastArticleTopRef.current = 0;
    articleScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    const unitMeta = getUnitMeta(selectedTopic.unitId);
    setPageContext({
      category: unitMeta.shortTitle,
      chapter: `${unitMeta.title} (${selectedTopic.partLabel})`,
      topic: selectedTopic.shortTitle,
      lessonId: selectedTopic.id,
      difficulty: selectedTopic.difficulty,
    });
  }, [selectedTopic, setPageContext]);

  const handleArticleScroll = () => {
    const el = articleScrollRef.current;
    if (!el) return;
    const currentTop = el.scrollTop;
    const delta = currentTop - lastArticleTopRef.current;
    lastArticleTopRef.current = currentTop;

    const now = performance.now();
    if (currentTop <= 18) {
      if (isMobileTopBarHidden) {
        lastMobileToggleRef.current = now;
        setIsMobileTopBarHidden(false);
      }
      return;
    }
    if (now - lastMobileToggleRef.current < 360) return;

    if (delta > 8 && currentTop > 44 && !isMobileTopBarHidden) {
      lastMobileToggleRef.current = now;
      setIsMobileTopBarHidden(true);
    } else if (delta < -8 && isMobileTopBarHidden) {
      lastMobileToggleRef.current = now;
      setIsMobileTopBarHidden(false);
    }
  };

  const handleSelectTopic = (topic: MasteryTopic) => {
    setSelectedTopic(topic);
    setExpandedTopics((prev) => new Set([...prev, topic.id]));
    setIsMobileMenuOpen(false);
    navigate(`/student/aptitude/guide/${unitScope}/${topic.id}`, { replace: true });
  };

  const toggleAccordion = (id: string) => {
    setExpandedTopics((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleComplete = () => {
    const next = !isCompleted;
    setIsCompleted(next);
    if (next) localStorage.setItem(`aptitude_completed_${selectedTopic.id}`, 'true');
    else localStorage.removeItem(`aptitude_completed_${selectedTopic.id}`);
    setTrackerTick((t) => t + 1);
  };

  const handleResetUnitProgress = () => {
    visibleTopics.forEach((t) => localStorage.removeItem(`aptitude_completed_${t.id}`));
    setIsCompleted(false);
    setTrackerTick((t) => t + 1);
  };

  const completedInScopeCount = useMemo(
    () => visibleTopics.filter((t) => Boolean(localStorage.getItem(`aptitude_completed_${t.id}`))).length,
    [visibleTopics, trackerTick]
  );

  const handleToggleBookmark = () => {
    const next = !isBookmarked;
    setIsBookmarked(next);
    if (next) localStorage.setItem(`aptitude_bookmark_${selectedTopic.id}`, 'true');
    else localStorage.removeItem(`aptitude_bookmark_${selectedTopic.id}`);
  };

  const scrollToSubtopic = (subId: string) => {
    const el = document.getElementById(subId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const currentIdxInVisible = Math.max(
    0,
    visibleTopics.findIndex((t) => t.id === selectedTopic.id)
  );
  const prevTopic = currentIdxInVisible > 0 ? visibleTopics[currentIdxInVisible - 1] : null;
  const nextTopic =
    currentIdxInVisible < visibleTopics.length - 1
      ? visibleTopics[currentIdxInVisible + 1]
      : null;

  const sidebarTitle =
    unitScope === 'all' ? `All ${ALL_MASTERY_TOPICS.length} Topics` : getUnitMeta(unitScope).shortTitle;
  const sidebarSubtitle =
    unitScope === 'all'
      ? 'Units 1, 2 & 3 Complete Study Material'
      : getUnitMeta(unitScope).badge;

  // ── Sidebar Inner Content ────────────────────────────────────────────────
  const SidebarBody = () => {
    let lastGroupKey = '';

    return (
      <div className="flex flex-col flex-1 min-h-0 bg-white">
        {/* Header */}
        <div className="px-4 py-4 border-b border-sky-100 flex-shrink-0 bg-sky-50/50">
          <div className="text-[10px] font-black uppercase tracking-widest text-sky-600 mb-0.5">
            {unitScope === 'all'
              ? 'Learn Aptitude'
              : `Learn Aptitude · Unit ${getUnitMeta(unitScope).unitNumber}`}
          </div>
          <h2 className="text-base font-black text-slate-900 leading-tight">{sidebarTitle}</h2>
          <p className="text-[11px] text-slate-500 mt-0.5">{sidebarSubtitle}</p>
        </div>

        {/* Topics List with Collapsible Subtopics */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-1">
          {visibleTopics.map((topic) => {
            const isSelected = selectedTopic.id === topic.id;
            const isExpanded = expandedTopics.has(topic.id);
            const isDone = Boolean(localStorage.getItem(`aptitude_completed_${topic.id}`));
            const groupKey = `${topic.unitId} · ${topic.partLabel}`;
            const showGroupHeader = groupKey !== lastGroupKey;
            lastGroupKey = groupKey;

            return (
              <React.Fragment key={topic.id}>
                {showGroupHeader && (
                  <div className="px-2.5 pt-2.5 pb-1 text-[10px] font-black uppercase tracking-wider text-sky-700/80">
                    {unitScope === 'all' ? `${getUnitMeta(topic.unitId).shortTitle} · ` : ''}
                    {topic.partLabel}
                  </div>
                )}

                <div className="rounded-xl overflow-hidden">
                  <div
                    className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl cursor-pointer transition group ${
                      isSelected
                        ? 'bg-sky-100 text-sky-900 font-bold border border-sky-200'
                        : 'text-slate-700 hover:bg-sky-50/80 hover:text-sky-800'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleAccordion(topic.id);
                      }}
                      className="p-1 rounded text-slate-400 hover:text-sky-700 transition"
                      aria-label={isExpanded ? 'Collapse' : 'Expand'}
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectTopic(topic)}
                      className="flex items-center gap-2 flex-1 text-left min-w-0"
                    >
                      <span
                        className={`flex-shrink-0 ${
                          isSelected ? 'text-sky-600' : 'text-slate-400 group-hover:text-sky-600'
                        }`}
                      >
                        {TOPIC_ICONS_BY_ID[topic.id] || TOPIC_ICONS[topic.number] || <Brain className="w-4 h-4" />}
                      </span>
                      <span className="text-xs truncate">{topic.title}</span>
                    </button>

                    {isDone && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                    )}
                  </div>

                  {/* Subtopics Accordion */}
                  <div
                    className={`overflow-hidden transition-all duration-300 ${
                      isExpanded ? 'max-h-[820px] opacity-100' : 'max-h-0 opacity-0'
                    }`}
                  >
                    <div className="pl-9 pr-2 py-1 space-y-0.5 border-l-2 border-sky-100 ml-5 my-0.5">
                      {topic.visual && (
                        <button
                          type="button"
                          onClick={() => {
                            if (selectedTopic.id !== topic.id) {
                              handleSelectTopic(topic);
                              setTimeout(() => scrollToSubtopic('visual-hub'), 150);
                            } else {
                              scrollToSubtopic('visual-hub');
                            }
                          }}
                          className="w-full text-left text-[11px] font-bold text-indigo-700 hover:bg-indigo-50 px-2 py-1.5 rounded-lg truncate transition flex items-center gap-1.5"
                        >
                          <Network className="w-3 h-3 text-indigo-500 flex-shrink-0" />
                          <span className="truncate">Mind Map & Flowchart</span>
                        </button>
                      )}
                      {topic.subtopics.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => {
                            if (selectedTopic.id !== topic.id) {
                              handleSelectTopic(topic);
                              setTimeout(() => scrollToSubtopic(sub.id), 150);
                            } else {
                              scrollToSubtopic(sub.id);
                            }
                          }}
                          className="w-full text-left text-[11px] text-slate-600 hover:text-sky-700 hover:bg-sky-50 px-2 py-1.5 rounded-lg truncate transition flex items-center gap-1.5"
                        >
                          <span className="w-1 h-1 rounded-full bg-sky-400 flex-shrink-0" />
                          <span className="truncate">{sub.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {/* Bottom Practice CTA */}
        <div className="p-3 border-t border-sky-100 bg-sky-50/40">
          <button
            onClick={() => {
              const el = document.getElementById('practice-test');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Award className="w-3.5 h-3.5" />
            <span>Take Practice Test</span>
          </button>
        </div>
      </div>
    );
  };

  const activeUnitMeta = getUnitMeta(selectedTopic.unitId);

  return (
    <div className="flex flex-1 h-full min-h-0 min-w-0 w-full bg-sky-50/50 overflow-hidden font-sans">
      {/* ── Desktop Left Sidebar ─────────────────────────────────────────── */}
      <aside className="hidden lg:flex flex-col min-h-0 w-64 xl:w-72 flex-shrink-0 border-r border-sky-100 bg-white">
        <SidebarBody />
      </aside>

      {/* ── Mobile Slide-out Drawer ───────────────────────────────────────── */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 flex flex-col bg-white border-r border-sky-100 shadow-2xl transition-transform duration-300 lg:hidden ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-sky-100">
          <span className="font-bold text-slate-900 text-sm">Study Chapters</span>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-sky-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <SidebarBody />
      </aside>

      {/* ── Main Center Article ──────────────────────────────────────────── */}
      <div className="flex flex-1 min-h-0 min-w-0 w-full overflow-hidden flex-col">
        {/* Mobile Header Bar — animates out cleanly when scrolling down */}
        <div
          className={`lg:hidden overflow-hidden flex-shrink-0 z-30 transition-[height,opacity] duration-300 ease-out ${
            isMobileTopBarHidden ? 'h-0 opacity-0 pointer-events-none' : 'h-14 opacity-100'
          }`}
        >
          <div
            className={`h-14 flex items-center justify-between px-4 bg-white border-b border-sky-100 transition-transform duration-300 ease-out ${
              isMobileTopBarHidden ? '-translate-y-full' : 'translate-y-0'
            }`}
          >
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 rounded-xl border border-sky-200 text-slate-700 hover:bg-sky-50"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-slate-800 truncate max-w-[200px]">
              {selectedTopic.title}
            </span>
            <Link to="/student/aptitude" className="text-xs text-sky-600 font-semibold">
              Hub
            </Link>
          </div>
        </div>

        <main
          ref={articleScrollRef}
          onScroll={handleArticleScroll}
          className="flex-1 min-h-0 min-w-0 w-full overflow-y-auto overflow-x-hidden"
        >

          <article className="w-full min-w-0 max-w-4xl mx-auto px-4 sm:px-8 lg:px-10 py-6 sm:py-8">
            {/* Breadcrumb row */}
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-6 flex-wrap">
              <Link
                to="/student/aptitude"
                className="hover:text-blue-600 font-medium flex items-center gap-1"
              >
                <ArrowLeft className="w-3 h-3" />
                Aptitude Academy
              </Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-blue-600 font-semibold">{activeUnitMeta.title}</span>
              <ChevronRight className="w-3 h-3" />
              <span className="text-slate-800 font-medium truncate max-w-[260px]">
                {selectedTopic.shortTitle}
              </span>
            </div>

            {/* Topic Header Card */}
            <header className="pb-6 border-b border-sky-100 mb-6 space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                  {unitScope === 'all'
                    ? `Topic ${currentIdxInVisible + 1} of ${ALL_MASTERY_TOPICS.length}`
                    : `Topic ${currentIdxInVisible + 1} of ${visibleTopics.length}`}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-200">
                  {selectedTopic.partLabel}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {selectedTopic.difficulty}
                </span>
              </div>

              <h1 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">
                {selectedTopic.title}
              </h1>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5 pt-2 flex-wrap">
                <button
                  onClick={handleToggleComplete}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition ${
                    isCompleted
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-700'
                      : 'bg-white border-sky-200 text-slate-700 hover:border-emerald-400 hover:text-emerald-700'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isCompleted ? 'Completed ✓' : 'Mark Complete'}</span>
                </button>

                <button
                  onClick={handleToggleBookmark}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
                    isBookmarked
                      ? 'bg-amber-50 border-amber-400 text-amber-700'
                      : 'bg-white border-sky-200 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {isBookmarked ? (
                    <BookmarkCheck className="w-3.5 h-3.5 text-amber-600" />
                  ) : (
                    <Bookmark className="w-3.5 h-3.5" />
                  )}
                  <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
                </button>

                {selectedTopic.visual && (
                  <button
                    type="button"
                    onClick={() => scrollToSubtopic('visual-hub')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200 bg-gradient-to-r from-sky-50 to-indigo-50 text-indigo-800 hover:from-sky-100 hover:to-indigo-100 text-xs font-bold transition"
                  >
                    <Network className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Mind Map & Flowchart</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    askAiTutor(
                      `Explain "${selectedTopic.shortTitle}" clearly with a worked example and shortcut trick.`
                    )
                  }
                  className="ml-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ask AI Tutor</span>
                </button>

                <button
                  onClick={() => {
                    const el = document.getElementById('practice-test');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Practice Test</span>
                </button>
              </div>
            </header>

            {/* Colourful Mind Map, Solving Flowchart & Visual Diagram */}
            {selectedTopic.visual && <TopicVisualShowcase visual={selectedTopic.visual} />}

            {/* Detailed Topic Explanation Content */}
            <MarkdownRenderer markdown={selectedTopic.markdown} />

            {/* Prev / Next Topic Navigation */}
            <div className="mt-10 pt-6 border-t border-sky-100 flex items-center justify-between gap-3">
              {prevTopic ? (
                <button
                  onClick={() => handleSelectTopic(prevTopic)}
                  className="px-4 py-2 rounded-xl bg-white border border-sky-200 text-slate-700 hover:bg-sky-50 text-xs font-semibold transition flex items-center gap-1.5 shadow-xs"
                >
                  <span>← Topic {prevTopic.number}: {prevTopic.shortTitle}</span>
                </button>
              ) : (
                <div />
              )}

              {nextTopic && (
                <button
                  onClick={() => handleSelectTopic(nextTopic)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
                >
                  <span>Topic {nextTopic.number}: {nextTopic.shortTitle} →</span>
                </button>
              )}
            </div>

            {/* Quick Revision Table */}
            <QuickRevisionSection unitScope={unitScope} />

            {/* Interactive Unit Completion Tracker (0/9 for Unit 1, matching 24SD311 p.20) */}
            <div className="mt-8 p-6 rounded-3xl bg-white border border-sky-200 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-wider text-sky-600">
                    {unitScope === 'all' ? 'Complete Guide' : getUnitMeta(unitScope).shortTitle} Completion Tracker
                  </div>
                  <h2 className="text-lg font-black text-slate-900">
                    Your Progress: {completedInScopeCount}/{visibleTopics.length} Topics Completed
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleResetUnitProgress}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset progress</span>
                </button>
              </div>

              <div className="h-2.5 w-full rounded-full bg-sky-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300"
                  style={{
                    width: `${
                      visibleTopics.length
                        ? Math.round((completedInScopeCount / visibleTopics.length) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {visibleTopics.map((t) => {
                  const done = Boolean(localStorage.getItem(`aptitude_completed_${t.id}`));
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleSelectTopic(t)}
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left text-xs font-semibold transition ${
                        done
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                          : 'bg-sky-50/40 border-sky-100 text-slate-700 hover:border-sky-300'
                      }`}
                    >
                      <span className="truncate">{t.title}</span>
                      <CheckCircle2
                        className={`w-3.5 h-3.5 flex-shrink-0 ${
                          done ? 'text-emerald-600' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-slate-600 bg-amber-50/70 border border-amber-200 rounded-xl p-3 font-medium">
                <strong>Study Suggestion:</strong> Don&apos;t just read these notes. Practise each concept until you can explain why an answer is correct and why the other options are incorrect. Aim for 30–50 placement questions per topic.
              </p>
            </div>

            {/* Interactive Practice Test */}
            <InteractivePracticeQuiz activeTopic={selectedTopic} unitScope={unitScope} />

            {/* Study Plan & Golden Rules */}
            <StudyPlanSection unitScope={unitScope} />
          </article>
        </main>
      </div>
    </div>
  );
};

// Preserve named export for LogicalReasoningGuide routes
export const LogicalReasoningGuide: React.FC = () => {
  return <AptitudeMasteryGuide defaultUnit="unit-1" />;
};

// Unified category-route wrapper so /learn/:categoryKey & /explain/:categoryKey share the exact same guide UI
export const CategoryGuidePage: React.FC = () => {
  const { categoryKey, lessonId } = useParams<{
    categoryKey?: string;
    lessonId?: string;
  }>();

  let unit: GuideUnitKey | 'all' = 'unit-1';
  let topicId = lessonId;

  if (categoryKey === 'quantitative') {
    unit = 'unit-2';
  } else if (categoryKey === 'data-interpretation') {
    unit = 'unit-3';
  } else if (categoryKey === 'puzzles') {
    unit = 'unit-1';
    if (!topicId) topicId = 'puzzles';
  } else if (categoryKey === 'verbal') {
    unit = 'all';
  } else if (categoryKey === 'unit-1' || categoryKey === 'unit-2' || categoryKey === 'unit-3') {
    unit = categoryKey;
  }

  return <AptitudeMasteryGuide defaultUnit={unit} defaultTopicId={topicId} />;
};
