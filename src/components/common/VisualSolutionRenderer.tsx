import React, { useEffect, useRef, useState, useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import {
  Zap,
  Sparkles,
  Table as TableIcon,
  GitBranch,
  BookOpen,
  Copy,
  Check,
  AlertCircle,
} from 'lucide-react';

interface VisualSolutionRendererProps {
  text?: string | null;
  className?: string;
}

let mermaidInitialized = false;

async function getMermaidInstance() {
  const mermaidModule = await import('mermaid');
  const mermaid = mermaidModule.default;
  if (!mermaidInitialized) {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'neutral',
      securityLevel: 'loose',
      fontFamily: 'Inter, system-ui, sans-serif',
      flowchart: {
        htmlLabels: true,
        curve: 'basis',
        useMaxWidth: true,
      },
    });
    mermaidInitialized = true;
  }
  return mermaid;
}

/**
 * Mermaid Diagram Component
 */
const MermaidDiagram: React.FC<{ code: string }> = ({ code }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgHtml, setSvgHtml] = useState<string>('');
  const [renderError, setRenderError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function renderDiagram() {
      if (!code.trim()) return;
      try {
        const mermaid = await getMermaidInstance();
        const id = `mermaid-svg-${Math.round(Math.random() * 1e9)}`;
        const { svg } = await mermaid.render(id, code.trim());
        if (isMounted) {
          setSvgHtml(svg);
          setRenderError(null);
        }
      } catch (err: any) {
        if (isMounted) {
          console.warn('[Mermaid] Diagram render error:', err.message);
          setRenderError(err.message || 'Syntax error in Mermaid flowchart definition.');
        }
      }
    }

    renderDiagram();
    return () => {
      isMounted = false;
    };
  }, [code]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 sm:p-4 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-200/80 text-[11px] font-bold text-slate-700">
        <div className="flex items-center gap-1.5 text-[#6C63FF]">
          <GitBranch className="w-3.5 h-3.5" />
          <span>Interactive Visual Process Diagram / Flowchart</span>
        </div>
        <button
          type="button"
          onClick={handleCopyCode}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 hover:text-slate-900 text-[10px] transition-colors"
          title="Copy Mermaid Code"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy Code'}</span>
        </button>
      </div>

      {renderError ? (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
          <div className="flex items-center gap-1.5 font-bold mb-1">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
            <span>Diagram Definition (Preview Mode)</span>
          </div>
          <pre className="font-mono text-[11px] overflow-x-auto p-2 bg-white/80 rounded-lg border border-amber-200">
            {code}
          </pre>
        </div>
      ) : svgHtml ? (
        <div
          ref={containerRef}
          className="mermaid-svg-container flex justify-center items-center overflow-x-auto py-2 [&_svg]:max-w-full [&_svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: svgHtml }}
        />
      ) : (
        <div className="py-6 text-center text-xs text-slate-400 animate-pulse flex items-center justify-center gap-2">
          <GitBranch className="w-4 h-4 text-[#6C63FF] animate-spin" />
          <span>Rendering Visual Flowchart...</span>
        </div>
      )}
    </div>
  );
};

/**
 * Render Markdown formatted text with KaTeX formulas
 */
function renderMarkdownWithKaTeX(raw: string): string {
  if (!raw) return '';

  const mathRegex = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$(?:\\.|[^$\\])+\$|\\\([\s\S]+?\\\))/g;

  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');

  const formatTextDecorations = (str: string) => {
    let res = escapeHtml(str);
    res = res.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    res = res.replace(/\*(.+?)\*/g, '<em>$1</em>');
    res = res.replace(/__(.+?)__/g, '<u>$1</u>');
    res = res.replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 bg-slate-100 text-slate-800 rounded font-mono text-[11px]">$1</code>');
    return res;
  };

  const parts = raw.split(mathRegex);

  return parts
    .map((part) => {
      if (!part) return '';

      const isDisplayDollar = part.startsWith('$$') && part.endsWith('$$') && part.length > 4;
      const isDisplayBracket = part.startsWith('\\[') && part.endsWith('\\]') && part.length > 4;
      const isInlineDollar = !isDisplayDollar && part.startsWith('$') && part.endsWith('$') && part.length > 2;
      const isInlineParen = part.startsWith('\\(') && part.endsWith('\\)') && part.length > 4;

      if (isDisplayDollar || isDisplayBracket || isInlineDollar || isInlineParen) {
        const displayMode = isDisplayDollar || isDisplayBracket;
        const formula = isDisplayDollar || isDisplayBracket || isInlineParen ? part.slice(2, -2) : part.slice(1, -1);

        try {
          return katex.renderToString(formula.trim(), {
            displayMode,
            throwOnError: false,
            output: 'html',
            strict: false,
          });
        } catch {
          return `<code class="px-1 py-0.5 bg-red-50 text-red-600 rounded text-xs">${escapeHtml(part)}</code>`;
        }
      }

      return formatTextDecorations(part);
    })
    .join('');
}

/**
 * Markdown Table Renderer Component with KaTeX cell support
 */
const MarkdownTable: React.FC<{ rawTable: string }> = ({ rawTable }) => {
  const parsed = useMemo(() => {
    const lines = rawTable.trim().split('\n').filter((l) => l.trim().startsWith('|'));
    if (lines.length < 2) return null;

    const parseRow = (line: string) =>
      line
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((c) => c.trim());

    const headers = parseRow(lines[0]);
    // Skip separator line (line 1 e.g. | :--- | :--- |)
    const bodyRows = lines.slice(2).map(parseRow);

    return { headers, bodyRows };
  }, [rawTable]);

  if (!parsed) return null;

  return (
    <div className="overflow-x-auto my-3 rounded-2xl border border-slate-200/90 shadow-sm bg-white">
      <table className="w-full text-left text-xs border-collapse">
        <thead className="bg-slate-100/80 text-slate-900 font-bold border-b border-slate-200">
          <tr>
            {parsed.headers.map((h, idx) => (
              <th
                key={idx}
                className="px-3.5 py-2.5 text-[11px] uppercase tracking-wider text-slate-700 border-r border-slate-200/60 last:border-r-0"
                dangerouslySetInnerHTML={{ __html: renderMarkdownWithKaTeX(h) }}
              />
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {parsed.bodyRows.map((row, rIdx) => {
            const rowText = row.join(' ').toLowerCase();
            const isCorrectRow = rowText.includes('correct') || rowText.includes('सही उत्तर') || rowText.includes('✅');

            return (
              <tr
                key={rIdx}
                className={`transition-colors ${
                  isCorrectRow
                    ? 'bg-emerald-50/50 hover:bg-emerald-50 text-emerald-950 font-medium'
                    : 'hover:bg-slate-50/70 text-slate-700'
                }`}
              >
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className="px-3.5 py-2.5 border-r border-slate-100 last:border-r-0 leading-relaxed text-xs"
                    dangerouslySetInnerHTML={{ __html: renderMarkdownWithKaTeX(cell) }}
                  />
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

type BlockToken =
  | { type: 'MERMAID'; code: string }
  | { type: 'TABLE'; rawTable: string }
  | { type: 'CALLOUT_SHORT_TRICK'; title: string; content: string }
  | { type: 'CALLOUT_MEMORY'; title: string; content: string }
  | { type: 'HEADING'; level: number; title: string }
  | { type: 'PARAGRAPH'; text: string };

/**
 * Tokenize markdown string into structured blocks
 */
function parseSolutionBlocks(rawText: string): BlockToken[] {
  if (!rawText) return [];

  const tokens: BlockToken[] = [];
  const lines = rawText.split(/\r?\n/);
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // 1. Mermaid code block: ```mermaid ... ```
    if (line.trim().startsWith('```mermaid')) {
      const mermaidLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        mermaidLines.push(lines[i]);
        i++;
      }
      tokens.push({ type: 'MERMAID', code: mermaidLines.join('\n') });
      i++;
      continue;
    }

    // 2. Markdown Table block: lines starting with "|"
    if (line.trim().startsWith('|') && line.includes('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      if (tableLines.length >= 2) {
        tokens.push({ type: 'TABLE', rawTable: tableLines.join('\n') });
        continue;
      }
    }

    // 3. Exam Short Trick Callout (### ⚡ or Short Trick)
    if (
      line.match(/^###?\s*(?:⚡|Exam Short Trick|परीक्षा शॉर्ट ट्रिक|शॉर्ट ट्रिक|Quick Trick)/i) ||
      line.includes('⚡ Exam Short Trick') ||
      line.includes('परीक्षा शॉर्ट ट्रिक')
    ) {
      const title = line.replace(/^#+\s*/, '').trim();
      const contentLines: string[] = [];
      i++;
      while (
        i < lines.length &&
        !lines[i].startsWith('#') &&
        !lines[i].trim().startsWith('```') &&
        !lines[i].trim().startsWith('|')
      ) {
        contentLines.push(lines[i]);
        i++;
      }
      tokens.push({
        type: 'CALLOUT_SHORT_TRICK',
        title,
        content: contentLines.join('\n').trim(),
      });
      continue;
    }

    // 4. Memory Trick Callout (### 🧠 or Memory Trick or Mnemonic)
    if (
      line.match(/^###?\s*(?:🧠|Memory Trick|याद रखने की ट्रिक|स्मृति सूत्र|Mnemonic)/i) ||
      line.includes('🧠 Memory Trick') ||
      line.includes('याद रखने की ट्रिक')
    ) {
      const title = line.replace(/^#+\s*/, '').trim();
      const contentLines: string[] = [];
      i++;
      while (
        i < lines.length &&
        !lines[i].startsWith('#') &&
        !lines[i].trim().startsWith('```') &&
        !lines[i].trim().startsWith('|')
      ) {
        contentLines.push(lines[i]);
        i++;
      }
      tokens.push({
        type: 'CALLOUT_MEMORY',
        title,
        content: contentLines.join('\n').trim(),
      });
      continue;
    }

    // 5. General Markdown Headings (### Title)
    if (line.startsWith('#')) {
      const match = line.match(/^(#+)\s*(.+)$/);
      if (match) {
        tokens.push({
          type: 'HEADING',
          level: match[1].length,
          title: match[2].trim(),
        });
        i++;
        continue;
      }
    }

    // 6. Regular text line or list item
    if (line.trim().length > 0) {
      const textLines: string[] = [line];
      i++;
      while (
        i < lines.length &&
        lines[i].trim().length > 0 &&
        !lines[i].startsWith('#') &&
        !lines[i].trim().startsWith('```') &&
        !lines[i].trim().startsWith('|') &&
        !lines[i].includes('⚡ Exam Short Trick') &&
        !lines[i].includes('🧠 Memory Trick')
      ) {
        textLines.push(lines[i]);
        i++;
      }
      tokens.push({ type: 'PARAGRAPH', text: textLines.join('\n') });
      continue;
    }

    i++;
  }

  return tokens;
}

/**
 * Main Visual Solution Renderer Component
 * Renders KaTeX math ($...$), Mermaid diagrams (```mermaid), Markdown tables,
 * and highlighted callouts for Short Tricks & Memory Tips.
 */
export const VisualSolutionRenderer: React.FC<VisualSolutionRendererProps> = ({
  text,
  className = '',
}) => {
  if (!text || !text.trim()) {
    return <span className="text-slate-400 italic text-xs">No explanation provided.</span>;
  }

  const tokens = useMemo(() => parseSolutionBlocks(text), [text]);

  return (
    <div className={`visual-solution-studio space-y-3 text-slate-800 ${className}`}>
      {tokens.map((token, idx) => {
        switch (token.type) {
          case 'MERMAID':
            return <MermaidDiagram key={idx} code={token.code} />;

          case 'TABLE':
            return <MarkdownTable key={idx} rawTable={token.rawTable} />;

          case 'CALLOUT_SHORT_TRICK':
            return (
              <div
                key={idx}
                className="my-3 p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-50 to-orange-500/10 border-2 border-amber-300/80 shadow-sm space-y-2 text-amber-950"
              >
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-800">
                  <div className="w-6 h-6 rounded-lg bg-amber-500 text-white flex items-center justify-center shadow-xs">
                    <Zap className="w-3.5 h-3.5 fill-current" />
                  </div>
                  <span>{token.title || '⚡ Exam Speed Short Trick / परीक्षा शॉर्ट ट्रिक'}</span>
                </div>
                <div
                  className="text-xs leading-relaxed text-amber-900/90 pl-8 font-medium space-y-1 [&_p]:mb-1"
                  dangerouslySetInnerHTML={{
                    __html: renderMarkdownWithKaTeX(token.content).replace(/\n/g, '<br />'),
                  }}
                />
              </div>
            );

          case 'CALLOUT_MEMORY':
            return (
              <div
                key={idx}
                className="my-3 p-4 rounded-2xl bg-gradient-to-r from-purple-500/10 via-indigo-50 to-violet-500/10 border-2 border-purple-300/80 shadow-sm space-y-2 text-purple-950"
              >
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-purple-800">
                  <div className="w-6 h-6 rounded-lg bg-[#6C63FF] text-white flex items-center justify-center shadow-xs">
                    <Sparkles className="w-3.5 h-3.5 fill-current" />
                  </div>
                  <span>{token.title || '🧠 Memory Trick & High-Yield Mnemonic / याद रखने की ट्रिक'}</span>
                </div>
                <div
                  className="text-xs leading-relaxed text-purple-900/90 pl-8 font-medium space-y-1 [&_p]:mb-1"
                  dangerouslySetInnerHTML={{
                    __html: renderMarkdownWithKaTeX(token.content).replace(/\n/g, '<br />'),
                  }}
                />
              </div>
            );

          case 'HEADING': {
            const Tag = token.level === 1 ? 'h3' : token.level === 2 ? 'h4' : 'h5';
            return (
              <Tag
                key={idx}
                className={`font-black tracking-tight text-slate-900 ${
                  token.level === 1
                    ? 'text-sm sm:text-base border-b border-slate-200/80 pb-1.5 pt-2'
                    : token.level === 2
                    ? 'text-xs sm:text-sm pt-1'
                    : 'text-xs font-bold text-slate-700'
                }`}
                dangerouslySetInnerHTML={{ __html: renderMarkdownWithKaTeX(token.title) }}
              />
            );
          }

          case 'PARAGRAPH':
          default:
            return (
              <div
                key={idx}
                className="text-xs sm:text-[13px] leading-relaxed text-slate-700"
                dangerouslySetInnerHTML={{
                  __html: renderMarkdownWithKaTeX(token.text).replace(/\n/g, '<br />'),
                }}
              />
            );
        }
      })}
    </div>
  );
};
