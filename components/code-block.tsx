'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

type Token = { text: string; className: string }

const KEYWORDS = new Set([
  'import',
  'from',
  'export',
  'function',
  'const',
  'let',
  'var',
  'return',
  'if',
  'else',
  'for',
  'while',
  'new',
  'await',
  'async',
  'type',
  'interface',
  'extends',
  'default',
])

// Lightweight, dependency-free highlighter good enough for short snippets.
function highlightLine(line: string): Token[] {
  const tokens: Token[] = []
  // Split while keeping delimiters (strings, comments, words, symbols)
  const regex =
    /(\/\/[^\n]*)|("[^"]*"|'[^']*'|`[^`]*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][A-Za-z0-9_$]*)|(\s+)|([^\s])/g
  let match: RegExpExecArray | null
  while ((match = regex.exec(line)) !== null) {
    const [, comment, str, num, word, space, sym] = match
    if (comment) tokens.push({ text: comment, className: 'text-muted-foreground italic' })
    else if (str) tokens.push({ text: str, className: 'text-emerald-400' })
    else if (num) tokens.push({ text: num, className: 'text-orange-400' })
    else if (word) {
      if (KEYWORDS.has(word)) tokens.push({ text: word, className: 'text-primary font-medium' })
      else if (/^[A-Z]/.test(word)) tokens.push({ text: word, className: 'text-yellow-300' })
      else tokens.push({ text: word, className: 'text-foreground/90' })
    } else if (space) tokens.push({ text: space, className: '' })
    else if (sym) tokens.push({ text: sym, className: 'text-muted-foreground' })
  }
  return tokens
}

export function CodeBlock({
  code,
  language,
  filename,
}: {
  code: string
  language: string
  filename?: string
}) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      /* clipboard unavailable */
    }
  }

  const lines = code.split('\n')

  return (
    <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-[#0d0d0d]">
      <div className="flex items-center justify-between border-b border-border/70 px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
          </span>
          <span className="ml-1 font-mono">{filename ?? `snippet.${language}`}</span>
        </div>
        <button
          onClick={copy}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-emerald-400" /> Copied
            </>
          ) : (
            <>
              <Copy className="size-3.5" /> Copy
            </>
          )}
        </button>
      </div>
      <div className="scrollbar-thin overflow-x-auto p-4">
        <pre className="font-mono text-[13px] leading-relaxed">
          <code>
            {lines.map((line, i) => (
              <div key={i} className="flex">
                <span className="mr-4 w-6 shrink-0 text-right text-muted-foreground/50 select-none">
                  {i + 1}
                </span>
                <span className="whitespace-pre">
                  {highlightLine(line).map((t, j) => (
                    <span key={j} className={t.className}>
                      {t.text}
                    </span>
                  ))}
                </span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  )
}
