import { Code2, Star, GitFork, Terminal } from 'lucide-react'

const snippets = [
  {
    className: 'top-[12%] left-[8%] rotate-[-4deg]',
    filename: 'deploy.ts',
    lines: [
      ['const', ' app ', '=', ' await deploy('],
      ['  ', 'region', ': ', '"iad1"'],
      [')'],
    ],
  },
  {
    className: 'top-[38%] right-[6%] rotate-[3deg]',
    filename: 'hook.tsx',
    lines: [
      ['function', ' useNow() {'],
      ['  ', 'return', ' Date.now()'],
      ['}'],
    ],
  },
  {
    className: 'top-[56%] right-[14%] rotate-[2deg]',
    filename: 'query.sql',
    lines: [
      ['SELECT', ' * ', 'FROM', ' devs'],
      ['WHERE', ' shipping ', '=', ' true'],
    ],
  },
]

export function LoginShowcase() {
  return (
    <section className="relative hidden overflow-hidden border-r border-border bg-card lg:flex lg:flex-col lg:justify-between lg:p-12">
      {/* subtle grid backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.4]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-primary/20 blur-[120px]"
      />

      {/* Logo */}
      <div className="relative flex items-center gap-2.5">
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary">
          <Code2 className="size-5 text-primary-foreground" strokeWidth={2.5} />
        </div>
        <span className="text-lg font-semibold tracking-tight">DevConnect</span>
      </div>

      {/* Floating code snippets */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {snippets.map((s, idx) => (
          <div key={s.filename} className={`absolute ${s.className} w-56`}>
          <div
            className="animate-[float_6s_ease-in-out_infinite] rounded-2xl border border-border bg-background/80 p-4 font-mono text-xs shadow-2xl shadow-black/40 backdrop-blur"
            style={{ animationDelay: `${idx * 0.8}s` }}
          >
            <div className="mb-2.5 flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-rose-400/70" />
              <span className="size-2.5 rounded-full bg-amber-400/70" />
              <span className="size-2.5 rounded-full bg-emerald-400/70" />
              <span className="ml-2 text-[10px] text-muted-foreground">{s.filename}</span>
            </div>
            <div className="space-y-1">
              {s.lines.map((line, i) => (
                <div key={i} className="whitespace-pre">
                  {line.map((tok, j) => (
                    <span
                      key={j}
                      className={
                        j === 0
                          ? 'text-primary'
                          : /".*"/.test(tok)
                            ? 'text-emerald-400'
                            : 'text-foreground/70'
                      }
                    >
                      {tok}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
          </div>
        ))}
      </div>

      {/* Headline + stats */}
      <div className="relative max-w-md">
        <h2 className="text-pretty text-3xl font-semibold leading-tight tracking-tight">
          Where developers connect, build, and ship together.
        </h2>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          Join millions of engineers sharing code, showcasing projects, and finding their next
          collaboration.
        </p>

        <div className="mt-8 flex gap-6">
          <Stat icon={Terminal} value="2.4M+" label="Developers" />
          <Stat icon={Star} value="18M+" label="Projects" />
          <Stat icon={GitFork} value="90M+" label="Contributions" />
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </section>
  )
}

function Stat({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof Star
  value: string
  label: string
}) {
  return (
    <div className="flex flex-col gap-1">
      <Icon className="size-4 text-primary" />
      <span className="text-xl font-semibold">{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  )
}
