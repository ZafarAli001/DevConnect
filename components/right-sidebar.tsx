'use client'

import { memo } from 'react'
import {
  Search,
  TrendingUp,
  Trophy,
  Calendar,
  Zap,
  Star,
  BadgeCheck,
  ArrowUpRight,
} from 'lucide-react'
import {
  trendingTech,
  suggestedDevs,
  hackathons,
  leaderboard,
  trendingRepos,
} from '@/lib/data'
import { Button } from '@/components/ui/button'

function Widget({
  title,
  icon: Icon,
  children,
}: {
  title: string
  icon: React.ElementType
  children: React.ReactNode
}) {
  return (
    <section className="rounded-3xl border border-border bg-card p-4">
      <h3 className="mb-3 flex items-center gap-2 px-1 text-sm font-semibold text-foreground">
        <Icon className="size-4 text-primary" />
        {title}
      </h3>
      {children}
    </section>
  )
}

function RightSidebarInner() {
  return (
    <aside className="sticky top-16 hidden h-[calc(100svh-4rem)] w-80 shrink-0 flex-col gap-4 overflow-y-auto py-4 pr-2 xl:flex scrollbar-thin">
      {/* Search developers */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          placeholder="Search developers"
          className="h-11 w-full rounded-2xl border border-border bg-card pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30 focus:outline-none"
        />
      </div>

      {/* Trending technologies */}
      <Widget title="Trending technologies" icon={TrendingUp}>
        <ul className="flex flex-col">
          {trendingTech.map((t) => (
            <li key={t.tag}>
              <a
                href="#"
                className="flex items-center justify-between rounded-xl px-1 py-2 transition-colors hover:bg-background"
              >
                <div className="flex items-center gap-3">
                  <span className="w-4 text-sm font-semibold text-muted-foreground">
                    {t.rank}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">#{t.tag}</p>
                    <p className="text-xs text-muted-foreground">{t.posts}</p>
                  </div>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </Widget>

      {/* Suggested developers */}
      <Widget title="Suggested developers" icon={BadgeCheck}>
        <ul className="flex flex-col gap-1">
          {suggestedDevs.map((d) => (
            <li key={d.username} className="flex items-center gap-3 rounded-xl px-1 py-1.5">
              <img
                src={d.avatar || '/placeholder.svg'}
                alt={d.name}
                className="size-9 rounded-full object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1 truncate text-sm font-medium text-foreground">
                  {d.name}
                  {d.verified && <BadgeCheck className="size-3.5 shrink-0 text-primary" />}
                </p>
                <p className="truncate text-xs text-muted-foreground">@{d.username}</p>
              </div>
              <Button size="sm" className="rounded-lg px-3 hover:bg-primary/90">
                Follow
              </Button>
            </li>
          ))}
        </ul>
      </Widget>

      {/* Upcoming hackathons */}
      <Widget title="Upcoming hackathons" icon={Calendar}>
        <ul className="flex flex-col gap-2">
          {hackathons.map((h) => (
            <li
              key={h.name}
              className="flex items-center justify-between rounded-xl bg-background p-3"
            >
              <div>
                <p className="text-sm font-medium text-foreground">{h.name}</p>
                <p className="text-xs text-muted-foreground">
                  {h.date} · {h.tag}
                </p>
              </div>
              <span className="rounded-lg bg-primary/15 px-2 py-1 text-xs font-semibold text-primary">
                {h.prize}
              </span>
            </li>
          ))}
        </ul>
      </Widget>

      {/* Developer leaderboard */}
      <Widget title="Developer leaderboard" icon={Trophy}>
        <ul className="flex flex-col gap-1">
          {leaderboard.map((d) => (
            <li key={d.username} className="flex items-center gap-3 rounded-xl px-1 py-1.5">
              <span
                className={
                  'w-5 text-center text-sm font-bold ' +
                  (d.rank === 1
                    ? 'text-yellow-400'
                    : d.rank === 2
                      ? 'text-zinc-300'
                      : 'text-amber-600')
                }
              >
                {d.rank}
              </span>
              <img
                src={d.avatar || '/placeholder.svg'}
                alt={d.name}
                className="size-8 rounded-full object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{d.name}</p>
                <p className="truncate text-xs text-muted-foreground">@{d.username}</p>
              </div>
              <span className="text-xs font-semibold text-muted-foreground">
                {d.points.toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      </Widget>

      {/* Daily coding challenge */}
      <section className="overflow-hidden rounded-3xl border border-primary/30 bg-primary/10 p-4">
        <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold text-foreground">
          <Zap className="size-4 text-primary" />
          Daily coding challenge
        </h3>
        <p className="text-sm font-medium text-foreground">Two Sum, but in O(n)</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Solve today&apos;s challenge to keep your 14-day streak alive.
        </p>
        <Button className="mt-3 h-9 w-full rounded-xl font-semibold hover:bg-primary/90">
          Start challenge
        </Button>
      </section>

      {/* GitHub trending repositories */}
      <Widget title="GitHub trending" icon={Star}>
        <ul className="flex flex-col">
          {trendingRepos.map((r) => (
            <li key={`${r.owner}/${r.name}`}>
              <a
                href="#"
                className="group flex items-center justify-between rounded-xl px-1 py-2 transition-colors hover:bg-background"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {r.owner}/{r.name}
                  </p>
                  <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: r.color }}
                      />
                      {r.language}
                    </span>
                    <span className="flex items-center gap-0.5">
                      <Star className="size-3" /> {r.stars} today
                    </span>
                  </p>
                </div>
                <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
              </a>
            </li>
          ))}
        </ul>
      </Widget>

      <p className="px-2 pb-4 text-xs text-muted-foreground">
        © 2026 DevConnect · About · Careers · Privacy · Terms
      </p>
    </aside>
  )
}

export const RightSidebar = memo(RightSidebarInner)
