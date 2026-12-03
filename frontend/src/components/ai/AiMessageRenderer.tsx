import React, { useState, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import {
  AiCitation,
  PracticeBlockQuestion,
  ToolBadge,
  aiApi,
} from '../../services/aiApi';
import {
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  Bookmark,
  RotateCcw,
  FileText,
  BookOpen,
  Zap,
  Wrench,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  Video,
} from 'lucide-react';

interface AiMessageRendererProps {
  messageId?: string;
  content: string;
  citations?: AiCitation[];
  tools?: ToolBadge[];
  interactiveQuestions?: PracticeBlockQuestion[];
  isStreaming?: boolean;
  initialFeedback?: 'UP' | 'DOWN' | null;
  onRetry?: () => void;
  onSaveAsNote?: (content: string, messageId?: string) => void;
  onBookmark?: (content: string, messageId?: string) => void;
  onGenerateVideo?: (content: string, messageId?: string) => void;
  compact?: boolean;
}

function isSafeMarkdownUrl(rawUrl?: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('#') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return true;
  }
  try {
    const parsed = new URL(trimmed, 'https://codeassess-st77.vercel.app');
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:';
  } catch {
    return false;
  }
}

/**
 * Normalize LaTeX \[...\] and \(...\) delimiters outside fenced code blocks
 * so remark-math + rehype-katex renders equations cleanly.
 */
function normalizeLatexDelimiters(md: string): string {
  const parts = (md || '').split(/(```[\s\S]*?```)/g);
  return parts
    .map((segment) => {
      if (segment.startsWith('```')) return segment;
      return segment
        .replace(/\\\[([\s\S]*?)\\\]/g, (_m, inner) => `\n$$\n${inner.trim()}\n$$\n`)
        .replace(/\\\(([\s\S]*?)\\\)/g, (_m, inner) => `$${inner.trim()}$`);
    })
    .join('');
}

const CodeBlockWithCopy: React.FC<{ className?: string; children: React.ReactNode }> = ({
  className,
  children,
}) => {
  const [copied, setCopied] = useState(false);
  const langMatch = /language-(\w+)/.exec(className || '');
  const codeText = String(children).replace(/\n$/, '');

  if (!langMatch && !codeText.includes('\n')) {
    return (
      <code className="px-1.5 py-0.5 rounded bg-sky-100/80 dark:bg-slate-800 text-blue-800 dark:text-sky-300 font-mono text-[0.85em]">
        {children}
      </code>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(codeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-3 rounded-2xl overflow-hidden border border-sky-200 dark:border-slate-700 bg-[#f6faff] dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs">
      <div className="flex items-center justify-between px-3.5 py-2 bg-sky-100/80 dark:bg-slate-800 border-b border-sky-200 dark:border-slate-700 text-[11px] font-mono font-bold text-blue-800 dark:text-slate-300">
        <span>{langMatch ? langMatch[1].toUpperCase() : 'CODE'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 text-blue-700 hover:text-blue-900 dark:hover:text-white transition cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-xs font-mono leading-relaxed bg-[#f6faff] text-slate-900 dark:bg-slate-900 dark:text-slate-100">
        <code className="!bg-transparent !text-inherit">{codeText}</code>
      </pre>
    </div>
  );
};

const InteractivePracticeCard: React.FC<{ q: PracticeBlockQuestion }> = ({ q }) => {
  const [selected, setSelected] = useState<string | null>(null);
  const [evalResult, setEvalResult] = useState<any | null>(null);
  const [evaluating, setEvaluating] = useState(false);

  const handleChoose = async (optId: string) => {
    if (evalResult || evaluating) return;
    setSelected(optId);
    setEvaluating(true);
    try {
      const res = await aiApi.evaluatePractice(q.id, optId);
      if (res.success) setEvalResult(res.data);
    } catch (_) {
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="mt-3 p-4 rounded-2xl bg-sky-50/70 dark:bg-slate-800/70 border border-sky-200 dark:border-slate-700 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-indigo-500/20 dark:text-indigo-300">
          {q.subCategory} · {q.difficulty}
        </span>
        {evalResult && (
          <span
            className={`text-xs font-bold flex items-center gap-1 ${
              evalResult.isCorrect ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {evalResult.isCorrect ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
            {evalResult.isCorrect ? 'Correct!' : `Answer: ${evalResult.correctOption}`}
          </span>
        )}
      </div>

      <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-relaxed whitespace-pre-line">
        {q.question}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {q.options.map((opt) => {
          const isChosen = selected === opt.id;
          const isCorrect = evalResult && opt.id === evalResult.correctOption;
          let cls =
            'bg-white dark:bg-slate-900 border-sky-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400';
          if (evalResult) {
            if (isCorrect) cls = 'bg-emerald-50 border-emerald-400 text-emerald-800 font-bold';
            else if (isChosen) cls = 'bg-rose-50 border-rose-300 text-rose-700';
          }
          return (
            <button
              key={opt.id}
              type="button"
              disabled={Boolean(evalResult) || evaluating}
              onClick={() => handleChoose(opt.id)}
              className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs text-left transition cursor-pointer ${cls}`}
            >
              <span className="w-5 h-5 rounded bg-sky-100 text-sky-800 flex items-center justify-center font-bold text-[10px] flex-shrink-0">
                {opt.id}
              </span>
              <span>{opt.text}</span>
            </button>
          );
        })}
      </div>

      {evalResult && (
        <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-700 text-xs space-y-1.5">
          {evalResult.explanation && (
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              <strong>Explanation:</strong> {evalResult.explanation}
            </p>
          )}
          {evalResult.shortcutMethod && (
            <p className="text-amber-700 dark:text-amber-300 flex items-start gap-1.5">
              <Zap className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Shortcut:</strong> {evalResult.shortcutMethod}
              </span>
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export const AiMessageRenderer: React.FC<AiMessageRendererProps> = ({
  messageId,
  content,
  citations = [],
  tools = [],
  interactiveQuestions = [],
  isStreaming = false,
  initialFeedback = null,
  onRetry,
  onSaveAsNote,
  onBookmark,
  onGenerateVideo,
  compact = false,
}) => {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<'UP' | 'DOWN' | null>(initialFeedback);
  const [showCitations, setShowCitations] = useState(false);

  const normalizedMarkdown = useMemo(() => normalizeLatexDelimiters(content), [content]);

  const handleCopyAll = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleFeedback = async (rating: 'UP' | 'DOWN') => {
    if (!messageId) return;
    setFeedback(rating);
    try {
      await aiApi.submitFeedback(messageId, rating);
    } catch (_) {}
  };

  return (
    <div className="space-y-2.5">
      {/* Tool Execution Pills */}
      {tools.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-1">
          {tools.map((t, idx) => (
            <span
              key={idx}
              title={t.summary}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-50 dark:bg-slate-800 border border-sky-200 dark:border-slate-700 text-sky-700 dark:text-sky-300"
            >
              <Wrench className="w-2.5 h-2.5" />
              <span>{t.toolName.replace(/_/g, ' ')}</span>
              {t.success ? <Check className="w-2.5 h-2.5 text-emerald-500" /> : null}
            </span>
          ))}
        </div>
      )}

      {/* Markdown + KaTeX Content */}
      <div
        className={`prose prose-slate dark:prose-invert max-w-none ${
          compact ? 'text-xs' : 'text-xs sm:text-sm'
        } leading-relaxed break-words [&>p]:my-2 [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5 [&>h1]:text-base [&>h1]:font-bold [&>h2]:text-sm [&>h2]:font-bold [&>h3]:text-xs [&>h3]:font-bold [&>blockquote]:border-l-4 [&>blockquote]:border-blue-400 [&>blockquote]:pl-3 [&>blockquote]:italic [&>table]:w-full [&>table]:border-collapse [&>table]:my-3`}
      >
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeKatex]}
          components={{
            a: ({ href, children }) =>
              isSafeMarkdownUrl(href) ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 dark:text-sky-400 underline hover:text-blue-800"
                >
                  {children}
                </a>
              ) : (
                <span>{children}</span>
              ),
            img: ({ src, alt }) =>
              isSafeMarkdownUrl(src) ? (
                <img src={src} alt={alt || ''} className="max-w-full rounded-lg my-2" loading="lazy" />
              ) : null,
            code: ({ className, children }) => (
              <CodeBlockWithCopy className={className}>{children}</CodeBlockWithCopy>
            ),
            th: ({ children }) => (
              <th className="border border-sky-200 dark:border-slate-700 bg-sky-100/70 dark:bg-slate-800 px-3 py-1.5 text-left text-xs font-bold">
                {children}
              </th>
            ),
            td: ({ children }) => (
              <td className="border border-sky-100 dark:border-slate-700 px-3 py-1.5 text-xs">
                {children}
              </td>
            ),
          }}
        >
          {normalizedMarkdown || (isStreaming ? 'Thinking...' : '')}
        </ReactMarkdown>
      </div>

      {/* Interactive Practice Cards if generated by agent */}
      {interactiveQuestions.length > 0 && (
        <div className="space-y-2">
          {interactiveQuestions.map((q) => (
            <InteractivePracticeCard key={q.id} q={q} />
          ))}
        </div>
      )}

      {/* RAG Source Citations Drawer */}
      {citations.length > 0 && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowCitations((p) => !p)}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>
              {citations.length} CodeAssess Reference Source{citations.length > 1 ? 's' : ''}
            </span>
            {showCitations ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          {showCitations && (
            <div className="mt-2 grid grid-cols-1 gap-2">
              {citations.map((c, idx) => (
                <div
                  key={c.chunkId || idx}
                  className="p-2.5 rounded-xl bg-sky-50/80 dark:bg-slate-800/80 border border-sky-200 dark:border-slate-700 text-[11px] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 font-bold text-slate-800 dark:text-slate-100">
                    <span className="flex items-center gap-1.5 truncate">
                      <FileText className="w-3 h-3 text-blue-600 flex-shrink-0" />
                      <span className="truncate">{c.title}</span>
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] flex-shrink-0">
                      {Math.round(c.score * 100)}% match
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {c.category} {c.topic ? `• ${c.topic}` : ''}{' '}
                    {c.pageNumber ? `• Page ${c.pageNumber}` : ''}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 line-clamp-2">{c.snippet}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Action Toolbar */}
      {!isStreaming && content && (
        <div className="flex flex-wrap items-center gap-1 pt-1.5 border-t border-sky-100/80 dark:border-slate-800 text-[11px] text-slate-500">
          <button
            type="button"
            onClick={handleCopyAll}
            className="px-2 py-1 rounded-lg hover:bg-sky-50 dark:hover:bg-slate-800 hover:text-blue-600 flex items-center gap-1 transition cursor-pointer"
            title="Copy response"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="px-2 py-1 rounded-lg hover:bg-sky-50 dark:hover:bg-slate-800 hover:text-blue-600 flex items-center gap-1 transition cursor-pointer"
              title="Regenerate response"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          )}

          {onSaveAsNote && (
            <button
              type="button"
              onClick={() => onSaveAsNote(content, messageId)}
              className="px-2 py-1 rounded-lg hover:bg-sky-50 dark:hover:bg-slate-800 hover:text-blue-600 flex items-center gap-1 transition cursor-pointer"
              title="Save explanation to Notes"
            >
              <FileText className="w-3 h-3" />
              <span>Save Note</span>
            </button>
          )}

          {onBookmark && (
            <button
              type="button"
              onClick={() => onBookmark(content, messageId)}
              className="px-2 py-1 rounded-lg hover:bg-sky-50 dark:hover:bg-slate-800 hover:text-amber-600 flex items-center gap-1 transition cursor-pointer"
              title="Bookmark answer"
            >
              <Bookmark className="w-3 h-3" />
              <span>Save</span>
            </button>
          )}

          {onGenerateVideo && (
            <button
              type="button"
              onClick={() => onGenerateVideo(content, messageId)}
              className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-blue-600 text-blue-700 hover:text-white border border-sky-200 font-semibold flex items-center gap-1 transition cursor-pointer"
              title="Generate animated whiteboard video explanation"
            >
              <Video className="w-3 h-3" />
              <span>Video Explain</span>
            </button>
          )}

          {messageId && (
            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleFeedback('UP')}
                className={`p-1 rounded-lg transition cursor-pointer ${
                  feedback === 'UP'
                    ? 'text-emerald-600 bg-emerald-50'
                    : 'hover:bg-sky-50 dark:hover:bg-slate-800'
                }`}
                title="Helpful"
              >
                <ThumbsUp className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => handleFeedback('DOWN')}
                className={`p-1 rounded-lg transition cursor-pointer ${
                  feedback === 'DOWN'
                    ? 'text-rose-600 bg-rose-50'
                    : 'hover:bg-sky-50 dark:hover:bg-slate-800'
                }`}
                title="Needs improvement"
              >
                <ThumbsDown className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
