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

/**
 * Normalize LaTeX delimiters while protecting symbol-code tokens (e.g. `$**$`),
 * standalone `$` operators (`A $ B`), and currency values (`$6600`) from broken math parsing.
 */
export function normalizeMathMarkdown(raw: string, inline = false): string {
  const parts = (raw || '').split(/(```[\s\S]*?```|`[^`\n]+`)/g);
  return parts
    .map((segment) => {
      if (segment.startsWith('`')) return segment;

      const stashed: string[] = [];
      const stash = (val: string) => {
        const key = `@@MATHSTASH_${stashed.length}@@`;
        stashed.push(val);
        return key;
      };

      // 1. Convert \[...\] and \(...\) into stashed KaTeX delimiters immediately
      let out = segment
        .replace(/\\\[([\s\S]*?)\\\]/g, (_m, inner) =>
          stash(inline ? `$${inner.trim()}$` : `\n$$\n${inner.trim()}\n$$\n`)
        )
        .replace(/\\\(([\s\S]*?)\\\)/g, (_m, inner) => stash(`$${inner.trim()}$`));

      // 2. Stash genuine $$...$$ display math BEFORE handling symbol-encoding `$*` puzzles
      out = out.replace(/\$\$([\s\S]+?)\$\$/g, (full, inner) => {
        const trimmed = inner.trim();
        if (
          !trimmed ||
          trimmed.includes('$') ||
          /^[*]+$/.test(trimmed) ||
          /^\*/.test(trimmed) ||
          /\*$/.test(trimmed) ||
          !/[a-zA-Z0-9\\{}]/.test(trimmed)
        ) {
          return full;
        }
        return stash(inline ? `$${trimmed}$` : `\n$$\n${trimmed}\n$$\n`);
      });

      // 3. Stash genuine inline $...$ LaTeX while leaving currency (`$6600 ... $120`) and symbol puzzles (`$**$`) untouched
      out = out.replace(/(?<!\\)\$([^$\n]{1,180}?)(?<!\\)\$/g, (full, inner) => {
        if (!inner || /^\s|\s$/.test(inner) || inner.includes('*')) {
          return full;
        }
        const trimmed = inner.trim();
        if (/\\[^\s]|[_^{}]/.test(trimmed)) {
          return stash(full);
        }
        if (/^[a-zA-Z]{1,4}$/.test(trimmed)) {
          return stash(full);
        }
        if (/^\d/.test(trimmed) && !/=/.test(trimmed)) {
          return full;
        }
        // Short algebraic expressions / equations / lists like `a : b = x : y`, `x%, y%`, `= 360`
        const wordCount = (trimmed.match(/\b[a-zA-Z]{3,}\b/g) || []).length;
        if (wordCount <= 2 && /[=<>+\-/:,()]/.test(trimmed)) {
          return stash(full);
        }
        return full;
      });

      // 4. Protect binary/symbol-encoding strings built from `$` and `*` (like `$**$$**$$$` or `$*`)
      //    and escape any remaining literal `$` (currency `$6600`, coded operator `A $ B`, `X$Y`)
      out = out
        .replace(/(\*+\$[\s$*]*|\$+[\s*]*\*[\s$*]*)/g, (tok) =>
          tok.replace(/\\/g, '\\\\').replace(/\$/g, '\\$').replace(/\*/g, '\\*')
        )
        .replace(/(?<!\\)\$/g, '\\$');

      // 5. Beautify remaining plain-text ASCII math/symbols outside KaTeX stashes
      out = out
        .replace(/<->/g, '↔')
        .replace(/-->/g, '→')
        .replace(/->/g, '→')
        .replace(/(\s)=>(\s)/g, '$1⇒$2')
        .replace(/<=/g, '≤')
        .replace(/>=/g, '≥')
        .replace(/!=/g, '≠')
        .replace(/([0-9a-zA-Z)\]])\*(?=[0-9a-zA-Z(])/g, '$1 · ')
        .replace(/\bsqrt\(([a-zA-Z0-9])\)/g, '√$1')
        .replace(/\bsqrt\(/g, '√(')
        .replace(/\[([^[\]\n]{1,50})\]\^(\d+)\b/g, (_m, inner, e) => stash(`$[${inner}]^{${e}}$`))
        .replace(/\(([^()\n]{1,40})\)\^(\d+)\b/g, (_m, inner, e) => stash(`$(${inner})^{${e}}$`))
        .replace(/\b(\d+)\^(\d+(?:\.\d+)?)\b/g, (_m, b, e) => stash(`$${b}^{${e}}$`))
        .replace(/(\d*)([a-zA-Z])\^(\d+)\b/g, (_m, coef, v, e) => stash(`$${coef}${v}^{${e}}$`));

      // Restore stashed math blocks
      out = out.replace(/@@MATHSTASH_(\d+)@@/g, (_m, idx) => stashed[Number(idx)] || '');

      return out;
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

export const PlacementMathText: React.FC<{
  content: string;
  className?: string;
  inline?: boolean;
}> = ({ content, className = '', inline = false }) => {
  const md = useMemo(() => normalizeMathMarkdown(content || '', inline), [content, inline]);

  const wrapperCls = inline
    ? `inline leading-[1.65] [word-spacing:0.03em] break-words [overflow-wrap:anywhere] [&>p]:inline [&>p]:m-0 ${className}`
    : `prose prose-slate dark:prose-invert w-full min-w-0 max-w-full overflow-x-hidden text-sm sm:text-[15px] leading-[1.8] [word-spacing:0.03em] break-words [overflow-wrap:anywhere] [&>p]:my-2 [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5 [&>table]:w-full [&>table]:border-collapse [&>table]:my-2 ${className}`;

  return (
    <div className={wrapperCls}>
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
