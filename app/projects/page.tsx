'use client'

import React, { useEffect, useState } from 'react'
import { projectsService } from '@/lib/projectsService'
import { TopNav } from '@/components/top-nav'
import { LeftSidebar } from '@/components/left-sidebar'
import { RightSidebar } from '@/components/right-sidebar'
import { Button } from '@/components/ui/button'
import { ExternalLink, Star } from 'lucide-react'

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await projectsService.getProjects(1, 20)
        setProjects(res.data?.data?.projects || [])
      } catch (err) {
        console.error('Failed to fetch projects:', err)
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  return (
    <div className="min-h-svh bg-background">
      <TopNav />
      <div className="mx-auto flex w-full max-w-[1600px] gap-6 px-0 sm:px-4">
        <LeftSidebar />
        <main className="min-h-svh w-full max-w-2xl flex-1 border-x border-border/70 p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold">Projects</h1>
              <p className="text-sm text-muted-foreground">Discover open source projects built by the community.</p>
            </div>
          </div>

          {loading ? (
            <div className="py-20 text-center text-sm text-muted-foreground">
              Loading projects…
            </div>
          ) : projects.length === 0 ? (
            <div className="py-20 text-center text-sm text-muted-foreground">
              No projects found ✦
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {projects.map((proj: any, idx: number) => (
                <div
                  key={proj.id || proj._id || idx}
                  className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 hover:border-primary/40 transition"
                >
                  <h3 className="font-semibold text-foreground">{proj.title}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                    {proj.description}
                  </p>
                  <div className="mt-auto flex items-center justify-between pt-2 text-xs">
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Star className="size-3.5 text-amber-400 fill-amber-400" />
                      {proj.upvotes_count || proj.stars || 0}
                    </span>
                    {proj.repo_url && (
                      <a
                        href={proj.repo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 text-primary hover:underline font-medium"
                      >
                        View Repo <ExternalLink className="size-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
        <RightSidebar />
      </div>
    </div>
  )
}
