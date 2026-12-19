import React from 'react';
import katex from 'katex';

/**
 * Render LaTeX cleanly via KaTeX without throwing parse errors to the UI.
 */
export function renderKatexHtml(latex: string, displayMode: boolean): string {
  const cleaned = (latex || '').trim();
  if (!cleaned) return '';
  return katex.renderToString(cleaned, {
    displayMode,
    throwOnError: false,
    strict: false,
    trust: false,
  });
}

export const KatexBlock: React.FC<{ latex: string; className?: string }> = ({
  latex,
  className = '',
}) => {
  const html = renderKatexHtml(latex, true);
  return (
    <div
      className={`katex-display-card px-4 py-3.5 rounded-xl bg-sky-50/90 dark:bg-emerald-950/30 border border-sky-200 dark:border-emerald-500/30 text-slate-900 dark:text-emerald-50 text-center text-base sm:text-[17px] shadow-2xs overflow-x-auto max-w-full leading-relaxed ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export const KatexInline: React.FC<{ latex: string; className?: string }> = ({
  latex,
  className = '',
}) => {
  const html = renderKatexHtml(latex, false);
  return (
    <span
      className={`inline-block align-middle px-0.5 text-inherit ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

/**
 * Convert ASCII math operators (arrows, inequalities, sqrt, multiplication) into
 * crisp mathematical typography while leaving non-math prose untouched.
 */
export function normalizePlainMathSymbols(text: string): string {
  if (!text) return '';
  return text
    .replace(/<->/g, '↔')
    .replace(/-->/g, '→')
    .replace(/->/g, '→')
    .replace(/(\s)=>(\s)/g, '$1⇒$2')
    .replace(/<=/g, '≤')
    .replace(/>=/g, '≥')
    .replace(/!=/g, '≠')
    .replace(/\bsqrt\(([a-zA-Z0-9])\)/g, '√$1')
    .replace(/\bsqrt\(/g, '√(')
    .replace(/([\d)%])\s*\*\s*(?=[(]|\d)/g, '$1 × ')
    .replace(/(\d)\*(?=[a-zA-Z]\^)/g, '$1·')
    .replace(/(\^[0-9a-zA-Z]+)\*(?=[a-zA-Z]\^)/g, '$1·');
}

function findMatchingParen(str: string, openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < str.length; i++) {
    if (str[i] === '(') depth++;
    else if (str[i] === ')') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

const VALID_BASE_CHAR = /[A-Za-z0-9)\]}₀-₉ₐ-ₜᵃ-ᶻⁿ⁰-⁹]/;

/**
 * Parse plain/ASCII exponent notation (e.g. 4^75, 81^(3/4), (2^4)^4, O(n^2), a^φ(n))
 * into clean React nodes with real <sup> exponents and proper mathematical symbols.
 */
export function renderTextWithPowers(
  rawText: string,
  keyPrefix = 'm'
): React.ReactNode {
  const text = normalizePlainMathSymbols(rawText);
  if (!text.includes('^')) {
    return text;
  }

  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  let i = 0;

  while (i < text.length) {
    if (text[i] === '^' && i > 0 && VALID_BASE_CHAR.test(text[i - 1])) {
      // Avoid regex negated character classes like [^abc]
      if (text[i - 1] === '[') {
        i++;
        continue;
      }

      const after = text.slice(i + 1);
      let expContent = '';
      let endIdx = -1;

      if (after.startsWith('(')) {
        const closeIdx = findMatchingParen(text, i + 1);
        if (closeIdx > i + 1) {
          expContent = text.slice(i + 2, closeIdx);
          endIdx = closeIdx + 1;
        }
      } else {
        const simpleMatch = after.match(
          /^(φ\([^)]+\)|[−-]?\d+(?:\.\d+)?|[A-Za-z]\b)/
        );
        if (simpleMatch) {
          expContent = simpleMatch[1];
          endIdx = i + 1 + expContent.length;
        }
      }

      if (expContent && endIdx > i + 1) {
        if (i > cursor) {
          nodes.push(text.slice(cursor, i));
        }
        nodes.push(
          <sup key={`${keyPrefix}-sup-${i}`} className="text-[0.74em] font-semibold leading-none">
            {renderTextWithPowers(expContent, `${keyPrefix}-${i}`)}
          </sup>
        );
        cursor = endIdx;
        i = endIdx;
        continue;
      }
    }
    i++;
  }

  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }

  return nodes.length === 1 && typeof nodes[0] === 'string' ? nodes[0] : <>{nodes}</>;
}

/**
 * Determine whether an inline `$...$` span is genuine mathematical LaTeX rather than
 * currency (like `$100` ... `$200`) or binary symbol-puzzle strings (like `$**$`).
 */
export function isLikelyInlineLatex(inner: string): boolean {
  if (!inner || /^\s|\s$/.test(inner)) return false;
  if (/^[\s*]+$/.test(inner)) return false;
  if (/^\d[\d,.\s]*(?:[kKmMbB]|lakhs?|crores?|million|billion)?\b/i.test(inner)) {
    return false;
  }
  return /\\[^\s]|[_^{}]/.test(inner);
}

const MATH_TOKEN_REGEX =
  /(\\\[[\s\S]+?\\\]|\$\$[\s\S]+?\$\$|\\\([\s\S]+?\\\)|\$[^$\n]{1,140}?\$)/g;

/**
 * Render mixed plain text, ASCII powers/symbols, and LaTeX (`\[...\]`, `$$...$$`, `\(...\)`, safe `$...$`)
 * crisply using KaTeX and semantic superscripts.
 */
export const FormattedMath: React.FC<{
  text?: string | null;
  className?: string;
  inlineDisplayMath?: boolean;
}> = ({ text, className = '', inlineDisplayMath = true }) => {
  if (!text) return null;

  const segments = text.split(MATH_TOKEN_REGEX);
  const rendered = segments.map((seg, idx) => {
    if (!seg) return null;

    if (
      (seg.startsWith('\\[') && seg.endsWith('\\]')) ||
      (seg.startsWith('$$') && seg.endsWith('$$'))
    ) {
      const inner = seg.slice(2, -2).trim();
      return inlineDisplayMath ? (
        <KatexInline key={idx} latex={inner} />
      ) : (
        <KatexBlock key={idx} latex={inner} />
      );
    }

    if (seg.startsWith('\\(') && seg.endsWith('\\)')) {
      const inner = seg.slice(2, -2).trim();
      return <KatexInline key={idx} latex={inner} />;
    }

    if (seg.startsWith('$') && seg.endsWith('$') && seg.length >= 3) {
      const inner = seg.slice(1, -1);
      if (isLikelyInlineLatex(inner)) {
        return <KatexInline key={idx} latex={inner} />;
      }
    }

    return (
      <React.Fragment key={idx}>
        {renderTextWithPowers(seg, `seg-${idx}`)}
      </React.Fragment>
    );
  });

  return className ? <span className={className}>{rendered}</span> : <>{rendered}</>;
};
