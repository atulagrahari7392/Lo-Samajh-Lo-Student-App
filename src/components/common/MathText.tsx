import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathTextProps {
  text?: string | null;
  className?: string;
  inline?: boolean;
}

/**
 * Renders text mixed with LaTeX math expressions ($...$, $$...$$, \(...\), \[...\])
 * using KaTeX. Safely escapes non-math HTML and preserves line breaks.
 */
export const MathText: React.FC<MathTextProps> = ({ text, className = '', inline = false }) => {
  const renderedHtml = useMemo(() => {
    if (!text) return '';

    const raw = String(text);

    // Tokenize display math ($$...$$ or \[...\]) and inline math ($...$ or \(...\))
    const mathRegex = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$(?:\\.|[^$\\])+\$|\\\([\s\S]+?\\\))/g;

    const escapeHtml = (str: string) =>
      str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

    const formatBasicMarkdown = (str: string) => {
      let escaped = escapeHtml(str);
      // Bold **text**
      escaped = escaped.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      // Italic *text*
      escaped = escaped.replace(/\*(.+?)\*/g, '<em>$1</em>');
      // Underline __text__
      escaped = escaped.replace(/__(.+?)__/g, '<u>$1</u>');
      // Line breaks
      escaped = escaped.replace(/\n/g, '<br />');
      return escaped;
    };

    const parts = raw.split(mathRegex);

    return parts
      .map((part) => {
        if (!part) return '';

        const isDisplayDollar = part.startsWith('$$') && part.endsWith('$$') && part.length > 4;
        const isDisplayBracket = part.startsWith('\\[') && part.endsWith('\\]') && part.length > 4;
        const isInlineDollar =
          !isDisplayDollar && part.startsWith('$') && part.endsWith('$') && part.length > 2;
        const isInlineParen = part.startsWith('\\(') && part.endsWith('\\)') && part.length > 4;

        if (isDisplayDollar || isDisplayBracket || isInlineDollar || isInlineParen) {
          const displayMode = isDisplayDollar || isDisplayBracket;
          const formula =
            isDisplayDollar || isDisplayBracket || isInlineParen
              ? part.slice(2, -2)
              : part.slice(1, -1);

          try {
            return katex.renderToString(formula.trim(), {
              displayMode,
              throwOnError: false,
              output: 'html',
              strict: false,
            });
          } catch {
            return `<code class="px-1 py-0.5 bg-red-50 text-red-600 rounded text-xs">${escapeHtml(
              part
            )}</code>`;
          }
        }

        return formatBasicMarkdown(part);
      })
      .join('');
  }, [text]);

  if (!text) return null;

  const Component = inline ? 'span' : 'div';

  return (
    <Component
      className={`math-text-content leading-relaxed ${className}`}
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
};

interface MathToolbarProps {
  onInsert: (snippet: string) => void;
  className?: string;
}

const QUICK_MATH_SNIPPETS = [
  { label: 'x²', snippet: '$x^2$', title: 'Superscript / Power' },
  { label: 'xₙ', snippet: '$x_n$', title: 'Subscript' },
  { label: 'a/b', snippet: '$\\frac{a}{b}$', title: 'Fraction' },
  { label: '√x', snippet: '$\\sqrt{x}$', title: 'Square Root' },
  { label: 'ⁿ√x', snippet: '$\\sqrt[n]{x}$', title: 'Nth Root' },
  { label: '∑', snippet: '$\\sum_{i=1}^{n}$', title: 'Summation' },
  { label: '∫', snippet: '$\\int_{a}^{b}$', title: 'Integral' },
  { label: 'π', snippet: '$\\pi$', title: 'Pi' },
  { label: 'θ', snippet: '$\\theta$', title: 'Theta' },
  { label: '±', snippet: '$\\pm$', title: 'Plus-Minus' },
  { label: '×', snippet: '$\\times$', title: 'Multiply' },
  { label: '÷', snippet: '$\\div$', title: 'Divide' },
  { label: '≤', snippet: '$\\leq$', title: 'Less than or equal' },
  { label: '≥', snippet: '$\\geq$', title: 'Greater than or equal' },
  { label: '≠', snippet: '$\\neq$', title: 'Not equal' },
  { label: '°', snippet: '$^{\\circ}$', title: 'Degree' },
];

export const MathToolbar: React.FC<MathToolbarProps> = ({ onInsert, className = '' }) => {
  return (
    <div className={`flex items-center gap-1 flex-wrap ${className}`}>
      <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mr-1">
        LaTeX:
      </span>
      {QUICK_MATH_SNIPPETS.map((item) => (
        <button
          key={item.label}
          type="button"
          title={item.title}
          onClick={() => onInsert(item.snippet)}
          className="px-2 py-0.5 text-xs font-medium bg-gray-100 hover:bg-[#6C63FF]/10 text-gray-700 hover:text-[#6C63FF] rounded border border-gray-200 hover:border-[#6C63FF]/30 transition-colors"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
};

export default MathText;
