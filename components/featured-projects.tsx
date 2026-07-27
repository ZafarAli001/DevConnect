import { Star, GitFork, ArrowUpRight, Pin } from 'lucide-react'
import { featuredProjects } from '@/lib/data'

export function FeaturedProjects() {
  return (
    <section>
      <div className="mb-3 flex items-center gap-2 px-1">
        <Pin className="size-4 text-primary" />
        <h2 className="text-base font-semibold">Featured Projects</h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {featuredProjects.map((p) => (
          <a
            key={p.title}
            href="#"
            className="group flex flex-col rounded-3xl border border-border bg-card/50 p-5 transition-colors hover:border-primary/40 hover:bg-card"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-semibold text-foreground">{p.title}</h3>
              <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
            </div>
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
              {p.description}
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {p.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-lg bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: p.languageColor }}
                />
                {p.language}
              </span>
              <span className="inline-flex items-center gap-1">
                <Star className="size-3.5" />
                {p.stars}
              </span>
              <span className="inline-flex items-center gap-1">
                <GitFork className="size-3.5" />
                {p.forks}
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
