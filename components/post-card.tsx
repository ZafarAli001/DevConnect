'use client'

import { memo, useState } from 'react'
import {
  Heart,
  MessageCircle,
  Repeat2,
  Share,
  Bookmark,
  MoreHorizontal,
  BadgeCheck,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Post } from '@/lib/data'
import { CodeBlock } from '@/components/code-block'
import { ProjectCard, RepoCard, ImageAttachment } from '@/components/post-attachments'

function formatCount(n: number) {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k'
  return n.toString()
}

function PostCardInner({ post }: { post: Post }) {
  const [liked, setLiked] = useState(!!post.liked)
  const [bookmarked, setBookmarked] = useState(!!post.bookmarked)
  const [reposted, setReposted] = useState(false)

  const likeCount = post.likes + (liked && !post.liked ? 1 : !liked && post.liked ? -1 : 0)
  const repostCount = post.reposts + (reposted ? 1 : 0)

  return (
    <article className="rounded-3xl border border-border bg-card p-5 transition-colors hover:border-border/80">
      <div className="flex gap-3.5">
        <img
          src={post.author.avatar || '/placeholder.svg'}
          alt={post.author.name}
          className="size-11 shrink-0 rounded-full object-cover"
          loading="lazy"
        />

        <div className="min-w-0 flex-1">
          {/* Header */}
          <div className="flex items-center gap-1.5">
            <span className="truncate font-semibold text-foreground">{post.author.name}</span>
            {post.author.verified && <BadgeCheck className="size-4 shrink-0 text-primary" />}
            <span className="truncate text-sm text-muted-foreground">
              @{post.author.username}
            </span>
            <span className="text-muted-foreground">·</span>
            <span className="shrink-0 text-sm text-muted-foreground">{post.time}</span>
            <button
              aria-label="More options"
              className="ml-auto flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
            >
              <MoreHorizontal className="size-5" />
            </button>
          </div>

          {/* Content */}
          <p className="mt-1.5 text-[0.95rem] leading-relaxed whitespace-pre-wrap text-foreground/90">
            {post.content}
          </p>

          {/* Attachment */}
          {post.attachment?.type === 'code' && (
            <CodeBlock
              code={post.attachment.code}
              language={post.attachment.language}
              filename={post.attachment.filename}
            />
          )}
          {post.attachment?.type === 'project' && <ProjectCard project={post.attachment} />}
          {post.attachment?.type === 'repo' && <RepoCard repo={post.attachment} />}
          {post.attachment?.type === 'image' && (
            <ImageAttachment src={post.attachment.src} alt={post.attachment.alt} />
          )}

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg bg-background px-2.5 py-1 text-xs font-medium text-primary/90 transition-colors hover:bg-primary/10"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="mt-4 flex items-center justify-between text-muted-foreground">
            <button
              onClick={() => setLiked((v) => !v)}
              className={cn(
                'group flex items-center gap-2 text-sm transition-colors hover:text-rose-400',
                liked && 'text-rose-400',
              )}
            >
              <span className="flex size-8 items-center justify-center rounded-full transition-colors group-hover:bg-rose-400/10">
                <Heart className={cn('size-[18px]', liked && 'fill-rose-400')} />
              </span>
              {formatCount(likeCount)}
            </button>

            <button className="group flex items-center gap-2 text-sm transition-colors hover:text-primary">
              <span className="flex size-8 items-center justify-center rounded-full transition-colors group-hover:bg-primary/10">
                <MessageCircle className="size-[18px]" />
              </span>
              {formatCount(post.comments)}
            </button>

            <button
              onClick={() => setReposted((v) => !v)}
              className={cn(
                'group flex items-center gap-2 text-sm transition-colors hover:text-emerald-400',
                reposted && 'text-emerald-400',
              )}
            >
              <span className="flex size-8 items-center justify-center rounded-full transition-colors group-hover:bg-emerald-400/10">
                <Repeat2 className="size-[18px]" />
              </span>
              {formatCount(repostCount)}
            </button>

            <button className="group flex items-center gap-2 text-sm transition-colors hover:text-foreground">
              <span className="flex size-8 items-center justify-center rounded-full transition-colors group-hover:bg-background">
                <Share className="size-[18px]" />
              </span>
            </button>

            <button
              onClick={() => setBookmarked((v) => !v)}
              className={cn(
                'group flex items-center transition-colors hover:text-primary',
                bookmarked && 'text-primary',
              )}
              aria-label="Bookmark"
            >
              <span className="flex size-8 items-center justify-center rounded-full transition-colors group-hover:bg-primary/10">
                <Bookmark className={cn('size-[18px]', bookmarked && 'fill-primary')} />
              </span>
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

// Memoize to prevent re-renders when parent Feed re-renders during pagination
export const PostCard = memo(PostCardInner)
