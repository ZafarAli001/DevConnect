/**
 * @file crashLogger.ts
 * @description In-browser crash logger for DevConnect debugging.
 *
 * Captures:
 *  - Auth state change events from Supabase with timestamps
 *  - React render counts per component (via window.__renderCounts)
 *  - Unhandled promise rejections
 *  - Console.error calls
 *  - Memory & CPU proxy (performance.memory where available)
 *
 * Usage:
 *   import { initCrashLogger, logAuthEvent, logRender, dumpLog } from '@/lib/crashLogger'
 *   initCrashLogger()   ← call once in AuthProvider or layout
 *   dumpLog()           ← paste in DevTools console to see all events
 *
 * Log is stored in window.__devConnectLog (survives hot reloads, lost on full reload).
 */

export type LogEntry = {
  ts: number          // Date.now()
  type: string        // 'auth' | 'render' | 'error' | 'promise' | 'info'
  label: string
  data?: any
}

declare global {
  interface Window {
    __devConnectLog: LogEntry[]
    __renderCounts: Record<string, number>
    dumpLog: () => void
    clearLog: () => void
  }
}

function stamp(type: string, label: string, data?: any) {
  if (typeof window === 'undefined') return
  if (!window.__devConnectLog) window.__devConnectLog = []
  const entry: LogEntry = { ts: Date.now(), type, label, data }
  window.__devConnectLog.push(entry)

  // Keep log bounded at 1 000 entries to avoid memory pressure
  if (window.__devConnectLog.length > 1000) {
    window.__devConnectLog.splice(0, window.__devConnectLog.length - 1000)
  }

  // Also write to console with a colour prefix so DevTools timeline shows it
  const color = type === 'error' ? 'color:red' : type === 'auth' ? 'color:orange' : 'color:teal'
  console.log(`%c[DC-LOG][${type}] ${label}`, color, data ?? '')
}

let _initialized = false

export function initCrashLogger() {
  if (typeof window === 'undefined' || _initialized) return
  _initialized = true

  // ── Global state ────────────────────────────────────────────────────────────
  if (!window.__devConnectLog) window.__devConnectLog = []
  if (!window.__renderCounts) window.__renderCounts = {}

  // ── Expose helpers to DevTools console ─────────────────────────────────────
  window.dumpLog = () => {
    const log = window.__devConnectLog ?? []
    console.group(`[DevConnect CrashLog] — ${log.length} entries`)
    log.forEach((e) => {
      const t = new Date(e.ts).toISOString().slice(11, 23) // HH:MM:SS.mmm
      console.log(`${t}  [${e.type.padEnd(7)}]  ${e.label}`, e.data ?? '')
    })
    console.groupEnd()
    return log
  }
  window.clearLog = () => {
    window.__devConnectLog = []
    console.log('[DevConnect CrashLog] cleared')
  }

  // ── Unhandled promise rejections ───────────────────────────────────────────
  window.addEventListener('unhandledrejection', (e) => {
    stamp('error', 'unhandledrejection', {
      reason: String(e.reason),
      stack: e.reason?.stack,
    })
  })

  // ── Unhandled errors ───────────────────────────────────────────────────────
  window.addEventListener('error', (e) => {
    stamp('error', 'window.onerror', {
      message: e.message,
      filename: e.filename,
      lineno: e.lineno,
      colno: e.colno,
      stack: e.error?.stack,
    })
  })

  // ── Patch console.error ────────────────────────────────────────────────────
  const _origError = console.error.bind(console)
  console.error = (...args: any[]) => {
    stamp('error', 'console.error', args.map(String).join(' '))
    _origError(...args)
  }

  // ── Memory snapshot every 5 s (Chrome only, others ignored) ────────────────
  const memTimer = setInterval(() => {
    const mem = (performance as any).memory
    if (!mem) { clearInterval(memTimer); return }
    stamp('info', 'memory-snapshot', {
      usedJSHeapSize: (mem.usedJSHeapSize / 1048576).toFixed(1) + ' MB',
      totalJSHeapSize: (mem.totalJSHeapSize / 1048576).toFixed(1) + ' MB',
      limit: (mem.jsHeapSizeLimit / 1048576).toFixed(1) + ' MB',
    })
  }, 5000)

  stamp('info', 'crashLogger:init', { userAgent: navigator.userAgent })
}

/** Call inside auth state change handlers to record every event + timing. */
export function logAuthEvent(event: string, hasSession: boolean, userId?: string) {
  stamp('auth', `authStateChange:${event}`, { hasSession, userId })
}

/** Call at the top of a React component to track render frequency. */
export function logRender(componentName: string) {
  if (typeof window === 'undefined') return
  if (!window.__renderCounts) window.__renderCounts = {}
  window.__renderCounts[componentName] = (window.__renderCounts[componentName] ?? 0) + 1
  // Only log every 10th render to avoid spam
  if (window.__renderCounts[componentName] % 10 === 1) {
    stamp('render', `${componentName}:render#${window.__renderCounts[componentName]}`, null)
  }
}

/** One-shot info log — use anywhere for arbitrary breadcrumbs. */
export function logInfo(label: string, data?: any) {
  stamp('info', label, data)
}
