'use client'

import React, { useEffect, useState } from 'react'
import { useAuth } from '@/components/auth-provider'
import { bookmarksService } from '@/lib/bookmarksService'
import { TopNav } from '@/components/top-nav'
import { LeftSidebar } from '@/components/left-sidebar'
import { RightSidebar } from '@/components/right-sidebar'
import { PostCard } from '@/components/post-card'

export default function BookmarksPage() {
  const { user } = useAuth()
  const [bookmarks, setBookmarks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    const fetch = async () => {
      try {
        const res = await bookmarksService.getBookmarks(1, 20)
        const list = res.data?.data?.bookmarks || []
        setBookmarks(list)
      } catch (err) {
        console.error('Failed to fetch bookmarks:', err)
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [user])

  return (
    <div className="min-h-svh bg-background">
      <TopNav />
      <div className="mx-auto flex w-full max-w-[1600px] gap-6 px-0 sm:px-4">
        <LeftSidebar />
        <main className="min-h-svh w-full max-w-xl flex-1 border-x border-border/70 p-6">
          <h1 className="text-2xl font-semibold mb-6">Bookmarks</h1>

          {!user ? (
            <div className="py-20 text-center text-sm text-muted-foreground">
              Please sign in to view your saved bookmarks.
            </div>
          ) : loading ? (
            <div className="py-20 text-center text-sm text-muted-foreground">
              Loading bookmarks…
            </div>
          ) : bookmarks.length === 0 ? (
            <div className="py-20 text-center text-sm text-muted-foreground">
              No saved bookmarks yet ✦
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {bookmarks.map((bm: any, idx: number) => {
                const post = bm.posts || bm
                return <PostCard key={post.id || idx} post={post} />
              })}
            </div>
          )}
        </main>
        <RightSidebar />
      </div>
    </div>
  )
}
