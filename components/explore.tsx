'use client'

import { useEffect, useState } from 'react'
import { TrendingUp, Users, Star, ArrowUpRight } from 'lucide-react'
import { getExploreOverview } from '@/lib/exploreService'
import { Button } from '@/components/ui/button'

export function ExploreContent() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    getExploreOverview()
      .then((d) => {
        if (mounted) setData(d)
      })
      .finally(() => mounted && setLoading(false))
    return () => {
      mounted = false
    }
  }, [])

  if (loading) {
    return (
      <main className="min-h-svh w-full max-w-xl flex-1 border-x border-border/70 p-6">
        <p className="text-sm text-muted-foreground">Loading explore…</p>
      </main>
    )
  }

  const trending = data?.techs ?? data?.trendingTech ?? []
  const communities = data?.communities ?? []
  const projects = data?.projects ?? data?.featuredProjects ?? []

  return (
    <main className="min-h-svh w-full max-w-xl flex-1 border-x border-border/70 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Explore</h1>
        <Button variant="ghost" size="sm" className="hidden sm:inline">
          Discover
        </Button>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <section className="rounded-3xl border border-border bg-card p-4">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
            <TrendingUp className="size-4 text-primary" /> Trending technologies
          </h3>
          <ul className="flex flex-col">
            {trending.map((t: any) => (
              <li key={t.tag} className="py-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">#{t.tag}</p>
                    <p className="text-xs text-muted-foreground">{t.posts}</p>
                  </div>
                  <span className="text-sm text-muted-foreground">#{t.rank}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl border border-border bg-card p-4">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Users className="size-4 text-primary" /> Communities
          </h3>
          <ul className="flex flex-col gap-2">
            {communities.map((c: any) => (
              <li key={c.id} className="flex items-center justify-between rounded-xl px-2 py-2 hover:bg-background">
                <div>
                  <p className="text-sm font-medium text-foreground">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.description}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-foreground">{c.members.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">members</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="col-span-2 rounded-3xl border border-border bg-card p-4">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Star className="size-4 text-primary" /> Featured projects
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            {projects.map((p: any) => (
              <a key={p.id} href="#" className="group flex flex-col gap-2 rounded-2xl border border-border p-3 hover:border-primary/40">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-foreground">{p.title}</h4>
                  <ArrowUpRight className="size-4 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground">{p.description}</p>
                <div className="mt-2 flex items-center gap-2">
                  {p.tags?.slice(0, 3).map((tag: string) => (
                    <span key={tag} className="rounded-lg bg-background px-2 py-1 text-[10px] font-medium text-primary/90">#{tag}</span>
                  ))}
                  <span className="ml-auto text-xs text-muted-foreground">⭐ {p.stars}</span>
                </div>
              </a>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
