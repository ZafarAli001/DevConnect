'use client'

import { useEffect, useState } from 'react'
import { Star, GitFork, Users, FolderGit2, Award, Trophy, Code2, ExternalLink, Globe } from 'lucide-react'
import { profile, certifications } from '@/lib/data'
import { getStoredIntegrations, ProfileIntegrations } from '@/components/profile-integrations-modal'

function LinkedinMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.8 0 0 .77 0 1.73v20.54C0 23.22.8 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  )
}

function GithubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.09 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.17 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 3-.4c1.02 0 2.05.14 3 .4 2.28-1.55 3.29-1.23 3.29-1.23.66 1.65.25 2.87.12 3.17.77.84 1.24 1.91 1.24 3.22 0 4.61-2.8 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12.01 12.01 0 0 0 24 12.5C24 5.87 18.63.5 12 .5Z" />
    </svg>
  )
}

function Card({ children }: { children: React.ReactNode }) {
  return <section className="rounded-3xl border border-border bg-card/50 p-5">{children}</section>
}

export function ProfileSidebar() {
  const [integrations, setIntegrations] = useState<ProfileIntegrations>({})

  useEffect(() => {
    setIntegrations(getStoredIntegrations())
    const handleUpdate = (e: Event) => {
      const detail = (e as CustomEvent).detail
      if (detail) setIntegrations(detail)
    }
    window.addEventListener('integrations:updated', handleUpdate)
    return () => window.removeEventListener('integrations:updated', handleUpdate)
  }, [])

  const githubUser = integrations.github || profile.github.username
  const leetcodeUser = integrations.leetcode

  return (
    <div className="flex flex-col gap-5">
      {/* GitHub stats */}
      <Card>
        <div className="mb-4 flex items-center gap-2">
          <GithubMark className="size-4" />
          <h2 className="text-sm font-semibold">GitHub Stats</h2>
          <span className="ml-auto text-xs text-muted-foreground">@{githubUser}</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <StatTile icon={FolderGit2} value={profile.github.repos} label="Repositories" />
          <StatTile icon={Star} value={profile.github.stars} label="Total Stars" />
          <StatTile icon={Users} value={profile.github.followers} label="Followers" />
          <StatTile icon={GitFork} value={profile.github.contributions} label="Contributions" />
        </div>
      </Card>

      {/* Coding profiles */}
      <Card>
        <h2 className="mb-4 text-sm font-semibold">Coding Profiles</h2>
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-background/60 p-3.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <Code2 className="size-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">LeetCode</p>
              <p className="text-xs text-muted-foreground">
                {leetcodeUser ? `@${leetcodeUser}` : `${profile.leetcode.solved} solved · ${profile.leetcode.rank}`}
              </p>
            </div>
            <span className="text-sm font-semibold text-amber-400">{profile.leetcode.rating}</span>
          </div>

          {integrations.codeforces && (
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-background/60 p-3.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
                <Globe className="size-[18px]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">Codeforces</p>
                <p className="text-xs text-muted-foreground">@{integrations.codeforces}</p>
              </div>
              <span className="text-xs font-semibold text-purple-400">Specialist</span>
            </div>
          )}

          <div className="flex items-center gap-3 rounded-2xl border border-border bg-background/60 p-3.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Trophy className="size-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">HackerRank</p>
              <p className="text-xs text-muted-foreground">
                {integrations.hackerrank ? `@${integrations.hackerrank}` : profile.hackerrank.rank}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-400">
              <Star className="size-3 fill-emerald-400" />
              {profile.hackerrank.stars} · {profile.hackerrank.badge}
            </span>
          </div>
        </div>
      </Card>

      {/* Skills */}
      <Card>
        <h2 className="mb-4 text-sm font-semibold">Skills</h2>
        <div className="flex flex-wrap gap-2">
          {profile.skills.map((s) => (
            <span
              key={s}
              className="rounded-lg bg-background px-2.5 py-1 text-xs font-medium text-foreground/80 transition-colors hover:bg-primary/10 hover:text-primary"
            >
              {s}
            </span>
          ))}
        </div>
      </Card>

      {/* Tech stack */}
      <Card>
        <h2 className="mb-4 text-sm font-semibold">Tech Stack</h2>
        <div className="flex flex-wrap gap-2">
          {profile.techStack.map((t) => (
            <span
              key={t.name}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1.5 text-xs font-medium"
            >
              <span className="size-2.5 rounded-full" style={{ backgroundColor: t.color }} />
              {t.name}
            </span>
          ))}
        </div>
      </Card>

      {/* Certifications */}
      <Card>
        <h2 className="mb-4 text-sm font-semibold">Certifications</h2>
        <div className="flex flex-col gap-3">
          {certifications.map((c) => (
            <div key={c.title} className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Award className="size-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium leading-snug">{c.title}</p>
                <p className="text-xs text-muted-foreground">
                  {c.issuer} · {c.year}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Social links */}
      <Card>
        <h2 className="mb-4 text-sm font-semibold">Connect</h2>
        <div className="flex flex-col gap-2">
          <a
            href={integrations.github ? `https://github.com/${integrations.github}` : '#'}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center gap-3 rounded-2xl border border-border bg-background/60 p-3 transition-colors hover:border-primary/40 hover:bg-card"
          >
            <GithubMark className="size-4 text-muted-foreground transition-colors group-hover:text-foreground" />
            <span className="text-sm font-medium">GitHub</span>
            <span className="ml-auto text-xs text-muted-foreground">@{githubUser}</span>
          </a>

          {integrations.linkedin && (
            <a
              href={`https://linkedin.com/${integrations.linkedin}`}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-3 rounded-2xl border border-border bg-background/60 p-3 transition-colors hover:border-primary/40 hover:bg-card"
            >
              <LinkedinMark className="size-4 text-muted-foreground transition-colors group-hover:text-foreground" />
              <span className="text-sm font-medium">LinkedIn</span>
              <span className="ml-auto text-xs text-muted-foreground">{integrations.linkedin}</span>
            </a>
          )}
        </div>
      </Card>
    </div>
  )
}

function StatTile({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof Star
  value: string | number
  label: string
}) {
  return (
    <div className="rounded-2xl border border-border bg-background/60 p-3.5">
      <Icon className="size-4 text-muted-foreground" />
      <p className="mt-2 text-lg font-semibold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}
