import React, { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { PlacementMathText } from './PlacementMathText';

interface ParsedGuideMcq {
  index: number;
  stem: string;
  options: { key: string; text: string }[];
}

function parseEmbeddedStudyMcqs(markdown: string): {
  cleanedMarkdown: string;
  mcqs: ParsedGuideMcq[];
} {
  const src = (markdown || '').trim();
  if (!src) return { cleanedMarkdown: '', mcqs: [] };

  const blockRegex =
    /(?:^|\n)\s*(?:Q\.?\s*)?(\d{1,3})[\.\)]\s+([\s\S]*?)\n\s*\(?[Aa][\.\)]+\s*([\s\S]*?)(?:\n+|\s{2,})\(?[Bb][\.\)]+\s*([\s\S]*?)(?:\n+|\s{2,})\(?[Cc][\.\)]+\s*([\s\S]*?)(?:\n+|\s{2,})\(?[Dd][\.\)]+\s*([\s\S]*?)(?=(?:\n\s*(?:Q\.?\s*)?\d{1,3}[\.\)]\s+|\n\s*(?:Directions|Answer\s*[:\-]|$)|$))/g;

  const mcqs: ParsedGuideMcq[] = [];
  let cleaned = src;
  const matches = Array.from(src.matchAll(blockRegex));

  if (matches.length > 0) {
    let offset = 0;
    const parts: string[] = [];
    let cursor = 0;
    for (const m of matches) {
      if (m.index === undefined) continue;
      const stem = (m[2] || '').replace(/\s+/g, ' ').trim();
      const opts = [m[3], m[4], m[5], m[6]].map((o) => (o || '').replace(/\s+/g, ' ').trim());
      if (stem.length < 6 || opts.some((o) => !o)) continue;

      offset += 1;
      mcqs.push({
        index: offset,
        stem,
        options: opts.map((text, idx) => ({ key: String.fromCharCode(65 + idx), text })),
      });
      parts.push(src.slice(cursor, m.index));
      cursor = m.index + m[0].length;
    }
    parts.push(src.slice(cursor));
    if (mcqs.length > 0) {
      cleaned = parts.join('\n').replace(/\n{3,}/g, '\n\n').trim();
    }
  }

  return { cleanedMarkdown: cleaned, mcqs };
}

export const PlacementStudyGuideBody: React.FC<{ contentMarkdown: string }> = ({
  contentMarkdown,
}) => {
  const { cleanedMarkdown, mcqs } = useMemo(
    () => parseEmbeddedStudyMcqs(contentMarkdown),
    [contentMarkdown]
  );
  const [picked, setPicked] = useState<Record<number, string>>({});

  return (
    <div className="space-y-4 w-full min-w-0 max-w-full">
      {cleanedMarkdown && <PlacementMathText content={cleanedMarkdown} />}

      {mcqs.length > 0 && (
        <div className="space-y-4 pt-2 border-t border-sky-100 dark:border-slate-800">
          <div className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-sky-300">
            Interactive Practice Questions ({mcqs.length})
          </div>
          {mcqs.map((q, idx) => {
            const selectedKey = picked[q.index];
            return (
              <div
                key={q.index}
                className="rounded-xl border border-sky-200 dark:border-slate-700 bg-sky-50/40 dark:bg-slate-900/70 p-4 space-y-3 min-w-0"
              >
                <div className="flex items-start gap-2.5">
                  <span className="px-2.5 py-0.5 rounded-lg bg-blue-600 text-white keep-white text-xs font-bold flex-shrink-0">
                    Q{idx + 1}
                  </span>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed min-w-0 break-words">
                    <PlacementMathText content={q.stem} inline />
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Choose the best option:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {q.options.map((opt) => {
                      const isChosen = selectedKey === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setPicked((prev) => ({ ...prev, [q.index]: opt.key }))}
                          className={`w-full min-w-0 flex items-center gap-2.5 p-3 rounded-xl border text-left text-xs sm:text-sm transition cursor-pointer ${
                            isChosen
                              ? 'bg-blue-50 dark:bg-blue-950/40 border-2 border-blue-600 text-blue-950 dark:text-blue-200 font-semibold'
                              : 'bg-white dark:bg-slate-900 border-sky-200 dark:border-slate-700 hover:border-blue-400 text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          <span
                            className={`w-6 h-6 rounded-lg font-bold text-xs flex items-center justify-center flex-shrink-0 ${
                              isChosen
                                ? 'bg-blue-600 text-white keep-white'
                                : 'bg-sky-100 dark:bg-slate-800 text-blue-800 dark:text-sky-300 border border-sky-200'
                            }`}
                          >
                            {opt.key}
                          </span>
                          <span className="flex-1 min-w-0 break-words leading-snug">
                            <PlacementMathText content={opt.text} inline />
                          </span>
                          {isChosen && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-600 text-white keep-white text-[10px] font-bold flex-shrink-0">
                              <Check className="w-3 h-3" /> Selected
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

