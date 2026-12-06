import React, { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Check, Copy } from 'lucide-react';

function isSafeUrl(rawUrl?: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('#') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) return true;
  try {
    const parsed = new URL(trimmed, 'https://codeassess-st77.vercel.app');
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function normalizeMathMarkdown(raw: string): string {
  const parts = (raw || '').split(/(```[\s\S]*?```)/g);
  return parts
    .map((segment) => {
      if (segment.startsWith('```')) return segment;
      return segment
        .replace(/\\\[([\s\S]*?)\\\]/g, (_m, inner) => `\n$$\n${inner.trim()}\n$$\n`)
        .replace(/\\\(([\s\S]*?)\\\)/g, (_m, inner) => `$${inner.trim()}$`);
    })
    .join('');
}

const CodeFence: React.FC<{ className?: string; children: React.ReactNode }> = ({ className, children }) => {
  const [copied, setCopied] = useState(false);
  const langMatch = /language-(\w+)/.exec(className || '');
  const codeText = String(children).replace(/\n$/, '');

  if (!langMatch && !codeText.includes('\n')) {
    return (
      <code className="px-1.5 py-0.5 rounded bg-sky-100/80 dark:bg-slate-800 text-blue-800 dark:text-sky-300 font-mono text-[0.86em]">
        {children}
      </code>
    );
  }

  return (
    <div className="my-2.5 rounded-xl overflow-hidden border border-sky-200 dark:border-slate-700 bg-slate-950 text-slate-100">
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-[11px] font-mono text-slate-300">
        <span>{langMatch ? langMatch[1].toUpperCase() : 'CODE'}</span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard.writeText(codeText);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
          className="inline-flex items-center gap-1 text-sky-300 hover:text-white cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-xs font-mono leading-relaxed whitespace-pre-wrap break-words max-w-full">
        <code>{codeText}</code>
      </pre>
    </div>
  );
};

export const PlacementMathText: React.FC<{ content: string; className?: string }> = ({ content, className = '' }) => {
  const md = useMemo(() => normalizeMathMarkdown(content || ''), [content]);

  return (
    <div
      className={`prose prose-slate dark:prose-invert w-full min-w-0 max-w-full overflow-x-hidden text-sm sm:text-[15px] leading-[1.8] [word-spacing:0.03em] break-words [overflow-wrap:anywhere] [&>p]:my-2 [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5 [&>table]:w-full [&>table]:border-collapse [&>table]:my-2 ${className}`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          a: ({ href, children }) =>
            isSafeUrl(href) ? (
              <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
                {children}
              </a>
            ) : (
              <span>{children}</span>
            ),
          img: ({ src, alt }) =>
            isSafeUrl(src) ? (
              <img src={src} alt={alt || 'Diagram'} className="max-w-full rounded-lg border border-sky-200 my-2" loading="lazy" />
            ) : null,
          code: ({ className: cName, children }) => <CodeFence className={cName}>{children}</CodeFence>,
          th: ({ children }) => (
            <th className="border border-sky-200 dark:border-slate-700 bg-sky-50 dark:bg-slate-800 px-2.5 py-1.5 text-left text-xs font-bold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border border-sky-100 dark:border-slate-700 px-2.5 py-1.5 text-xs">{children}</td>
          ),
        }}
      >
        {md}
      </ReactMarkdown>
    </div>
  );
};
