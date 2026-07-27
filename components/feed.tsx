'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import type { Post } from '@/lib/data'
import { PostComposer } from '@/components/post-composer'
import { PostCard } from '@/components/post-card'
import { getPosts } from '@/lib/postsService'

const TABS = ['For you', 'Following', 'Trending'] as const

export function Feed() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('For you')
  const [items, setItems] = useState<Post[]>([])
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const sentinelRef = useRef<HTMLDivElement>(null)
  // Use a ref for loading to avoid stale closure issues in the observer
  const loadingRef = useRef(false)
  const hasMoreRef = useRef(true)
  const pageRef = useRef(1)

  const loadPage = useCallback(async (p: number) => {
    if (loadingRef.current) return
    loadingRef.current = true
    setLoading(true)
    try {
      const rawData = await getPosts(p, 10)
      const data = Array.isArray(rawData) ? rawData : []
      if (data.length === 0) {
        hasMoreRef.current = false
        setHasMore(false)
        return
      }
      setItems((prev) => [...prev, ...data])
      if (data.length < 10) {
        hasMoreRef.current = false
        setHasMore(false)
      }
      pageRef.current = p
      setPage(p)
    } catch (e) {
      hasMoreRef.current = false
      setHasMore(false)
    } finally {
      loadingRef.current = false
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Initial load
    loadPage(1)
  }, [loadPage])

  useEffect(() => {
    const handler = (e: Event) => {
      // @ts-ignore
      const post = e?.detail
      if (post) setItems((prev) => [post, ...(prev || [])])
    }
    window.addEventListener('post:created', handler)
    return () => window.removeEventListener('post:created', handler)
  }, [])

  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        // Only trigger when visible AND not loading AND there is more data
        if (entries[0].isIntersecting && !loadingRef.current && hasMoreRef.current) {
          loadPage(pageRef.current + 1)
        }
      },
      // Reduced rootMargin to avoid triggering too early
      { rootMargin: '200px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
    // Only re-create when loadPage changes (never changes since memoized with [])
  }, [loadPage])

  return (
    <main className="min-h-svh w-full max-w-xl flex-1 border-x border-border/70">
      {/* Feed tabs */}
      <div className="flex border-b border-border/70 bg-background/70 backdrop-blur-xl">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="relative flex-1 py-4 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[active=true]:text-foreground"
            data-active={tab === t}
          >
            {t}
            {tab === t && (
              <span className="absolute bottom-0 left-1/2 h-0.5 w-12 -translate-x-1/2 rounded-full bg-primary" />
            )}
          </button>
        ))}
      </div>

      <PostComposer />

      <div className="flex flex-col gap-4 p-4">
        {items.map((post, idx) => (
          <PostCard key={`${(post as any)._id ?? (post as Post).id ?? 'post'}-${idx}`} post={post as Post} />
        ))}
      </div>

      <div ref={sentinelRef} className="flex items-center justify-center py-8">
        {loading && <Loader2 className="size-6 animate-spin text-muted-foreground" />}
        {!hasMore && !loading && (
          <p className="text-sm text-muted-foreground">You&apos;re all caught up ✦</p>
        )}
      </div>
    </main>
  )
}
