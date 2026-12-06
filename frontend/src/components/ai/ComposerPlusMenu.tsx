import React, { useEffect, useRef, useState } from 'react';
import { TeachingMode, AiPageContext } from '../../contexts/AiContext';
import {
  Paperclip,
  FolderOpen,
  Image as ImageIcon,
  Globe,
  Layers,
  Compass,
  PenTool,
  Brain,
  LayoutGrid,
  ChevronRight,
  Check,
  Code2,
  Zap,
  HelpCircle,
  BookOpen,
  Video,
} from 'lucide-react';

interface ComposerPlusMenuProps {
  isOpen: boolean;
  onClose: () => void;
  activeMode: TeachingMode;
  onSelectMode: (mode: TeachingMode) => void;
  onTriggerFileUpload: () => void;
  onOpenLibrary: () => void;
  onOpenSketch: () => void;
  onOpenVideoGenerator?: () => void;
  onApplyPromptTemplate: (promptText: string, mode?: TeachingMode) => void;
  onSelectTrack: (ctx: AiPageContext | null, label: string) => void;
  activeTrackLabel?: string | null;
  compact?: boolean;
}

const THINKING_SUBMODES: { id: TeachingMode; label: string; desc: string; icon: React.ReactNode }[] = [
  { id: 'STEP_BY_STEP', label: 'Step-by-Step', desc: 'Detailed numbered derivation', icon: <Brain className="w-3.5 h-3.5 text-indigo-600" /> },
  { id: 'SHORTCUT', label: 'Exam Shortcut', desc: 'Fast mental-math & Vedic tricks', icon: <Zap className="w-3.5 h-3.5 text-amber-600" /> },
  { id: 'DEBUG', label: 'Code Debugger', desc: 'Find bugs & Big-O complexity', icon: <Code2 className="w-3.5 h-3.5 text-emerald-600" /> },
  { id: 'HINT', label: 'Hint Mode', desc: 'Progressive nudge without spoilers', icon: <HelpCircle className="w-3.5 h-3.5 text-sky-600" /> },
  { id: 'PRACTICE', label: 'Practice Quiz', desc: 'Interactive verified MCQs', icon: <BookOpen className="w-3.5 h-3.5 text-violet-600" /> },
];

const QUICK_TRACKS: { label: string; ctx: AiPageContext | null }[] = [
  { label: 'Universal (All Subjects)', ctx: null },
  { label: 'Quantitative Aptitude', ctx: { category: 'Quantitative Aptitude', topic: 'Percentages & Arithmetic', difficulty: 'Intermediate' } },
  { label: 'Logical Reasoning', ctx: { category: 'Logical Reasoning', topic: 'Coding, Syllogisms & Puzzles', difficulty: 'Intermediate' } },
  { label: 'Programming & DSA', ctx: { category: 'Programming & DSA', topic: 'Algorithms & Complexity', difficulty: 'Intermediate' } },
  { label: 'Core CS (DBMS / OS / CN)', ctx: { category: 'Core Computer Science', topic: 'DBMS, OS & Networking', difficulty: 'Intermediate' } },
  { label: 'Company & Interview Prep (TCS / Infosys)', ctx: { category: 'Company & Interview Prep', topic: 'TCS NQT & Placement Rounds', difficulty: 'Intermediate' } },
];

export const ComposerPlusMenu: React.FC<ComposerPlusMenuProps> = ({
  isOpen,
  onClose,
  activeMode,
  onSelectMode,
  onTriggerFileUpload,
  onOpenLibrary,
  onOpenSketch,
  onOpenVideoGenerator,
  onApplyPromptTemplate,
  onSelectTrack,
  activeTrackLabel,
  compact = false,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [subView, setSubView] = useState<'MAIN' | 'THINKING' | 'TRACKS' | 'TEMPLATES'>('MAIN');

  useEffect(() => {
    if (!isOpen) {
      setSubView('MAIN');
      return;
    }
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={menuRef}
      className={`absolute left-0 bottom-full mb-2.5 z-50 ${
        compact ? 'w-[300px]' : 'w-[340px] sm:w-[375px]'
      } rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-sky-200 dark:border-slate-700 shadow-2xl shadow-blue-900/15 p-1.5 animate-popover-inside-out`}
    >
      {subView === 'MAIN' && (
        <div className="space-y-0.5">
          {/* 1. Add photos & files */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onTriggerFileUpload();
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 text-left transition cursor-pointer group"
          >
            <span className="w-7 h-7 rounded-lg bg-sky-100/80 text-blue-600 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition">
              <Paperclip className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-bold text-slate-900 dark:text-white">Add photos & files</span>{' '}
              <span className="text-[11px] text-slate-500">Upload PDF, DOCX or images</span>
            </div>
          </button>

          {/* 2. Add from library */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenLibrary();
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 text-left transition cursor-pointer group"
          >
            <span className="w-7 h-7 rounded-lg bg-indigo-100/80 text-indigo-600 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition">
              <FolderOpen className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-bold text-slate-900 dark:text-white">Add from library</span>{' '}
              <span className="text-[11px] text-slate-500">Browse notes & bookmarks</span>
            </div>
          </button>

          <div className="my-1 border-t border-sky-100 dark:border-slate-800" />

          {/* 3a. Generate Whiteboard Video */}
          {onOpenVideoGenerator && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenVideoGenerator();
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl bg-sky-50/70 hover:bg-blue-50 dark:hover:bg-slate-800 text-left transition cursor-pointer group"
            >
              <span className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition">
                <Video className="w-3.5 h-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <span className="text-xs font-bold text-blue-900 dark:text-white">Generate Whiteboard Video</span>{' '}
                <span className="text-[11px] text-blue-600">HD video for any question</span>
              </div>
            </button>
          )}

          {/* 3. Visual concept / diagram */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onApplyPromptTemplate(
                'Visualize the concept step-by-step with a clear ASCII diagram/table and worked numeric example for: ',
                'EXPLAIN'
              );
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 text-left transition cursor-pointer group"
          >
            <span className="w-7 h-7 rounded-lg bg-cyan-100/80 text-cyan-700 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition">
              <ImageIcon className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-bold text-slate-900 dark:text-white">Create visual walkthrough</span>{' '}
              <span className="text-[11px] text-slate-500">Tables, traces & flowcharts</span>
            </div>
          </button>

          {/* 4. Knowledge base search */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onApplyPromptTemplate('Search CodeAssess knowledge base & formulas for: ', 'EXPLAIN');
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 text-left transition cursor-pointer group"
          >
            <span className="w-7 h-7 rounded-lg bg-blue-100/80 text-blue-600 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition">
              <Globe className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-bold text-slate-900 dark:text-white">Knowledge search</span>{' '}
              <span className="text-[11px] text-slate-500">Retrieve formulas & guides</span>
            </div>
          </button>

          {/* 5. Work in a study track */}
          <button
            type="button"
            onClick={() => setSubView('TRACKS')}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-sky-50/70 hover:bg-sky-100/80 dark:bg-slate-800/60 dark:hover:bg-slate-800 text-left transition cursor-pointer group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-7 h-7 rounded-lg bg-violet-100 text-violet-600 flex items-center justify-center flex-shrink-0">
                <Layers className="w-3.5 h-3.5" />
              </span>
              <div className="min-w-0 truncate">
                <span className="text-xs font-bold text-slate-900 dark:text-white">Work in a study track</span>{' '}
                <span className="text-[11px] text-slate-500">
                  {activeTrackLabel ? `· ${activeTrackLabel}` : 'Focus topic scope'}
                </span>
              </div>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          </button>

          {/* 6. Deep research */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onSelectMode('REVISION');
              onApplyPromptTemplate(
                'Provide a comprehensive deep-dive study sheet with key formulas, worked examples, and common mistakes on: ',
                'REVISION'
              );
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 text-left transition cursor-pointer group"
          >
            <span className="w-7 h-7 rounded-lg bg-sky-100 text-blue-700 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition">
              <Compass className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-bold text-slate-900 dark:text-white">Deep research</span>{' '}
              <span className="text-[11px] text-slate-500">Get a detailed study guide</span>
            </div>
          </button>

          {/* 7. Sketch */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSketch();
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 text-left transition cursor-pointer group"
          >
            <span className="w-7 h-7 rounded-lg bg-teal-100 text-teal-600 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition">
              <PenTool className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-bold text-slate-900 dark:text-white">Sketch</span>{' '}
              <span className="text-[11px] text-slate-500">Draw diagram & attach image</span>
            </div>
          </button>

          {/* 8. Thinking / Tutor Mode */}
          <button
            type="button"
            onClick={() => setSubView('THINKING')}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 text-left transition cursor-pointer group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0">
                <Brain className="w-3.5 h-3.5" />
              </span>
              <div className="min-w-0 truncate">
                <span className="text-xs font-bold text-slate-900 dark:text-white">Thinking & Modes</span>{' '}
                <span className="text-[11px] text-slate-500">For step-by-step & quiz</span>
              </div>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          </button>

          {/* 9. Template Creator */}
          <button
            type="button"
            onClick={() => setSubView('TEMPLATES')}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 text-left transition cursor-pointer group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0">
                <LayoutGrid className="w-3.5 h-3.5" />
              </span>
              <div className="min-w-0 truncate">
                <span className="text-xs font-bold text-slate-900 dark:text-white">Template Creator</span>{' '}
                <span className="text-[11px] text-slate-500">Study plans & cheat sheets</span>
              </div>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          </button>
        </div>
      )}

      {subView === 'THINKING' && (
        <div className="p-1.5 space-y-1">
          <div className="flex items-center justify-between px-2 py-1 border-b border-sky-100 mb-1">
            <span className="text-[11px] font-black uppercase tracking-wider text-blue-700">Select Thinking Mode</span>
            <button type="button" onClick={() => setSubView('MAIN')} className="text-[11px] font-bold text-slate-500 hover:text-blue-600 cursor-pointer">
              Back
            </button>
          </div>
          {THINKING_SUBMODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                onSelectMode(m.id);
                onClose();
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left transition cursor-pointer ${
                activeMode === m.id ? 'bg-blue-50 border border-blue-200' : 'hover:bg-sky-50'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {m.icon}
                <div>
                  <div className="text-xs font-bold text-slate-900">{m.label}</div>
                  <div className="text-[10px] text-slate-500">{m.desc}</div>
                </div>
              </div>
              {activeMode === m.id && <Check className="w-4 h-4 text-blue-600 flex-shrink-0" />}
            </button>
          ))}
        </div>
      )}

      {subView === 'TRACKS' && (
        <div className="p-1.5 space-y-1">
          <div className="flex items-center justify-between px-2 py-1 border-b border-sky-100 mb-1">
            <span className="text-[11px] font-black uppercase tracking-wider text-blue-700">Choose Study Track</span>
            <button type="button" onClick={() => setSubView('MAIN')} className="text-[11px] font-bold text-slate-500 hover:text-blue-600 cursor-pointer">
              Back
            </button>
          </div>
          {QUICK_TRACKS.map((tr) => (
            <button
              key={tr.label}
              type="button"
              onClick={() => {
                onSelectTrack(tr.ctx, tr.ctx ? tr.label : '');
                onClose();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-sky-50 text-xs font-semibold text-slate-800 cursor-pointer"
            >
              <span>{tr.label}</span>
              {activeTrackLabel === tr.label && <Check className="w-3.5 h-3.5 text-blue-600" />}
            </button>
          ))}
        </div>
      )}

      {subView === 'TEMPLATES' && (
        <div className="p-1.5 space-y-1">
          <div className="flex items-center justify-between px-2 py-1 border-b border-sky-100 mb-1">
            <span className="text-[11px] font-black uppercase tracking-wider text-blue-700">Reusable Study Templates</span>
            <button type="button" onClick={() => setSubView('MAIN')} className="text-[11px] font-bold text-slate-500 hover:text-blue-600 cursor-pointer">
              Back
            </button>
          </div>
          {[
            { label: '7-Day Placement Roadmap', text: 'Analyze my progress and weak topics, and create a personalized 7-day study plan.', mode: 'EXPLAIN' as TeachingMode },
            { label: '60-Second Formula Cheat Sheet', text: 'Create a quick revision formula sheet and common exam traps for Percentages & Time-Work.', mode: 'REVISION' as TeachingMode },
            { label: 'Coding Interview Walkthrough', text: 'Give an interview-ready Two Sum solution in Python with edge cases and follow-up.', mode: 'INTERVIEW' as TeachingMode },
            { label: 'Quick Diagnostic Mini-Quiz', text: 'Test me with verified practice questions on Aptitude and Logical Reasoning.', mode: 'TEST_ME' as TeachingMode },
          ].map((tpl) => (
            <button
              key={tpl.label}
              type="button"
              onClick={() => {
                onClose();
                onApplyPromptTemplate(tpl.text, tpl.mode);
              }}
              className="w-full text-left px-3 py-2 rounded-xl hover:bg-sky-50 transition cursor-pointer"
            >
              <div className="text-xs font-bold text-slate-900">{tpl.label}</div>
              <div className="text-[10px] text-slate-500 truncate">{tpl.text}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
