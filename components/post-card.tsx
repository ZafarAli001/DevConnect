'use client'

import { memo, useState, useEffect } from 'react'
import {
  Heart,
  MessageCircle,
  Repeat2,
  Share,
  Bookmark,
  MoreHorizontal,
  BadgeCheck,
  Send,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Post } from '@/lib/data'
import { CodeBlock } from '@/components/code-block'
import { ProjectCard, RepoCard, ImageAttachment } from '@/components/post-attachments'
import { UserAvatar } from '@/components/ui/user-avatar'
import { useAuth } from '@/components/auth-provider'
import { getLocalComments, saveLocalComment } from '@/lib/postsService'

function formatCount(n: number) {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k'
  return n.toString()
}

interface CommentItem {
  id: string
  author: {
    name: string
    username: string
    avatar?: string
  }
  content: string
  time: string
}

function PostCardInner({ post }: { post: Post }) {
  const { user } = useAuth()
  const [liked, setLiked] = useState(!!post.liked)
  const [bookmarked, setBookmarked] = useState(!!post.bookmarked)
  const [reposted, setReposted] = useState(false)
  const [showComments, setShowComments] = useState(false)
  const [commentsList, setCommentsList] = useState<CommentItem[]>([])
  const [commentInput, setCommentInput] = useState('')

  useEffect(() => {
    const stored = getLocalComments(post.id)
    setCommentsList(stored)
  }, [post.id])

  const likeCount = post.likes + (liked && !post.liked ? 1 : !liked && post.liked ? -1 : 0)
  const repostCount = post.reposts + (reposted ? 1 : 0)
  const totalComments = post.comments + commentsList.length

  const handleAddComment = () => {
    if (!commentInput.trim()) return

    const newComment: CommentItem = {
      id: `c_${Date.now()}`,
      author: {
        name: user?.full_name || user?.name || user?.username || 'You',
        username: user?.username || 'user',
        avatar: user?.avatar_url || user?.avatar || '',
      },
      content: commentInput.trim(),
      time: 'Just now',
    }

    saveLocalComment(post.id, newComment)
    setCommentsList((prev) => [...prev, newComment])
    setCommentInput('')
  }

  return (
    <article className="rounded-3xl border border-border bg-card p-5 transition-colors hover:border-border/80">
      <div className="flex gap-3.5">
        <UserAvatar
          src={post.author.avatar}
          name={post.author.name}
          username={post.author.username}
          className="size-11 shrink-0 rounded-full object-cover"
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
          {post.tags && post.tags.length > 0 && (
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

            <button
              onClick={() => setShowComments((prev) => !prev)}
              className={cn(
                'group flex items-center gap-2 text-sm transition-colors hover:text-primary',
                showComments && 'text-primary',
              )}
            >
              <span className="flex size-8 items-center justify-center rounded-full transition-colors group-hover:bg-primary/10">
                <MessageCircle className="size-[18px]" />
              </span>
              {formatCount(totalComments)}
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

          {/* Comments Section */}
          {showComments && (
            <div className="mt-4 border-t border-border/70 pt-4 space-y-3">
              {/* Comment Input */}
              <div className="flex items-center gap-2">
                <UserAvatar
                  src={user?.avatar_url || user?.avatar}
                  name={user?.full_name || user?.name}
                  username={user?.username}
                  className="size-8 rounded-full"
                />
                <input
                  type="text"
                  placeholder="Write a comment..."
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddComment()
                  }}
                  className="flex-1 rounded-full border border-border bg-background px-4 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                />
                <button
                  onClick={handleAddComment}
                  disabled={!commentInput.trim()}
                  className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-50 hover:bg-primary/90"
                >
                  <Send className="size-3.5" />
                </button>
              </div>

              {/* Comment List */}
              {commentsList.length > 0 && (
                <div className="space-y-2 pt-2">
                  {commentsList.map((c) => (
                    <div key={c.id} className="flex gap-2.5 rounded-xl bg-muted/40 p-2.5 text-xs">
                      <UserAvatar
                        src={c.author.avatar}
                        name={c.author.name}
                        username={c.author.username}
                        className="size-7 rounded-full"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-foreground">{c.author.name}</span>
                          <span className="text-[10px] text-muted-foreground">@{c.author.username}</span>
                          <span className="text-[10px] text-muted-foreground">· {c.time}</span>
                        </div>
                        <p className="mt-0.5 text-foreground/90 leading-relaxed">{c.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

export const PostCard = memo(PostCardInner)
