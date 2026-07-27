'use client'

/**
 * @file feed.tsx
 * @description Developer feed component with infinite scroll for DevConnect.
 *
 * Renders the main post feed — the primary content surface of the application.
 * Handles:
 *  - Paginated data loading via `IntersectionObserver` (infinite scroll)
 *  - Optimistic prepending of new posts via a custom `post:created` DOM event
 *  - Tab navigation (For you / Following / Trending) — UI only; all tabs currently
 *    load the same paginated feed. Tab-specific filtering can be wired up in
 *    `loadPage` once the backend supports it.
 *
 * ## Ref vs State for loading/hasMore/page
 * The `IntersectionObserver` callback runs outside React's render cycle, so
 * reading `loading`, `hasMore`, or `page` state directly would result in stale
 * closures. Refs (`loadingRef`, `hasMoreRef`, `pageRef`) are used as the source
 * of truth inside the observer, while the corresponding state values drive the UI.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import type { Post } from '@/lib/data'
import { PostComposer } from '@/components/post-composer'
import { PostCard } from '@/components/post-card'
import { getPosts } from '@/lib/postsService'

/** Feed tab labels. `as const` preserves literal types for `useState`. */
const TABS = ['For you', 'Following', 'Trending'] as const

/**
 * Feed — Infinite-scroll developer post feed.
 *
 * Loads posts 10 at a time using `IntersectionObserver` on a sentinel `<div>`
 * at the bottom of the list. When the sentinel enters the viewport, the next
 * page is fetched automatically.
 *
 * New posts are pushed to the top of the list without a full re-fetch by
 * listening for the `post:created` custom DOM event dispatched by `PostComposer`.
 */
export function Feed() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('For you')
  const [items, setItems] = useState<Post[]>([])
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)

  /** Sentinel element ref — watched by IntersectionObserver to trigger next-page load. */
  const sentinelRef = useRef<HTMLDivElement>(null)

  // Refs mirror the state values so the IntersectionObserver callback always
  // reads the current value without stale closure issues.
  const loadingRef = useRef(false)
  const hasMoreRef = useRef(true)
  const pageRef = useRef(1)

  /**
   * Fetches a single page of posts and appends them to the feed.
   *
   * Guards against concurrent calls with `loadingRef`. Sets `hasMore` to false
   * when the server returns fewer than the page limit (last page) or an error.
   *
   * @param p - The 1-based page number to fetch.
   */
  const loadPage = useCallback(async (p: number) => {
    if (loadingRef.current) return
    loadingRef.current = true
    setLoading(true)
    try {
      const rawData = await getPosts(p, 10)
      const data = Array.isArray(rawData) ? rawData : []
      if (data.length === 0) {
        // Empty response means we've reached the last page
        hasMoreRef.current = false
        setHasMore(false)
        return
      }
      setItems((prev) => [...prev, ...data])
      if (data.length < 10) {
        // Partial page means this is the last one
        hasMoreRef.current = false
        setHasMore(false)
      }
      pageRef.current = p
      setPage(p)
    } catch (e) {
      // On error, stop pagination to avoid infinite retry loops
      hasMoreRef.current = false
      setHasMore(false)
    } finally {
      loadingRef.current = false
      setLoading(false)
    }
  }, [])

  /** Load the first page on mount. */
  useEffect(() => {
    loadPage(1)
  }, [loadPage])

  /**
   * Listens for `post:created` events dispatched by PostComposer after a
   * successful post submission. Prepends the new post to the top of the feed
   * immediately (optimistic UI — no re-fetch needed).
   */
  useEffect(() => {
    const handler = (e: Event) => {
      // @ts-ignore — CustomEvent detail is typed as `any` here for flexibility
      const post = e?.detail
      if (post) setItems((prev) => [post, ...(prev || [])])
    }
    window.addEventListener('post:created', handler)
    return () => window.removeEventListener('post:created', handler)
  }, [])

  /**
   * Sets up an IntersectionObserver on the sentinel element.
   * Loads the next page when the sentinel scrolls into view, but only if:
   *  - The component is not already fetching (`loadingRef.current === false`)
   *  - There are more pages to load (`hasMoreRef.current === true`)
   *
   * `rootMargin: '200px'` pre-fetches the next page 200px before the user
   * actually reaches the bottom, providing a seamless scroll experience.
   */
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
      {/* Feed tabs — clicking updates `tab` state; data filtering is a future enhancement */}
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

      {/* Sentinel element — IntersectionObserver target for infinite scroll trigger */}
      <div ref={sentinelRef} className="flex items-center justify-center py-8">
        {loading && <Loader2 className="size-6 animate-spin text-muted-foreground" />}
        {!hasMore && !loading && (
          <p className="text-sm text-muted-foreground">You&apos;re all caught up ✦</p>
        )}
      </div>
    </main>
  )
}
