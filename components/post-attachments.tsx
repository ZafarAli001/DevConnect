import { Star, GitFork, ArrowUpRight, FolderGit2 } from 'lucide-react'
import type { ProjectCard as ProjectCardType, RepoCard as RepoCardType } from '@/lib/data'

function GithubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.09 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.17 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 3-.4c1.02 0 2.05.14 3 .4 2.28-1.55 3.29-1.23 3.29-1.23.66 1.65.25 2.87.12 3.17.77.84 1.24 1.91 1.24 3.22 0 4.61-2.8 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12.01 12.01 0 0 0 24 12.5C24 5.87 18.63.5 12 .5Z" />
    </svg>
  )
}

export function ProjectCard({ project }: { project: ProjectCardType }) {
  return (
    <a
      href="#"
      className="group mt-3 block rounded-2xl border border-border bg-[#0d0d0d] p-4 transition-colors hover:border-primary/40"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/15">
            <FolderGit2 className="size-5 text-primary" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-foreground">{project.title}</h4>
            <p className="font-mono text-xs text-muted-foreground">{project.href}</p>
          </div>
        </div>
        <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{project.description}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-lg bg-card px-2 py-0.5 text-xs text-muted-foreground"
          >
            {tag}
          </span>
        ))}
        <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
          <Star className="size-3.5 text-yellow-400" />
          {project.stars.toLocaleString()}
        </span>
      </div>
    </a>
  )
}

export function RepoCard({ repo }: { repo: RepoCardType }) {
  return (
    <a
      href="#"
      className="group mt-3 block rounded-2xl border border-border bg-[#0d0d0d] p-4 transition-colors hover:border-primary/40"
    >
      <div className="flex items-center gap-2 text-sm">
        <GithubMark className="size-4 text-muted-foreground" />
        <span className="text-muted-foreground">{repo.owner}/</span>
        <span className="font-semibold text-foreground">{repo.name}</span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{repo.description}</p>
      <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span
            className="size-3 rounded-full"
            style={{ backgroundColor: repo.languageColor }}
          />
          {repo.language}
        </span>
        <span className="flex items-center gap-1">
          <Star className="size-3.5" /> {repo.stars}
        </span>
        <span className="flex items-center gap-1">
          <GitFork className="size-3.5" /> {repo.forks}
        </span>
      </div>
    </a>
  )
}

export function ImageAttachment({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="mt-3 overflow-hidden rounded-2xl border border-border">
      <img src={src || '/placeholder.svg'} alt={alt} className="w-full object-cover" />
    </div>
  )
}
