'use client'

import React, { useState, useEffect } from 'react'
import axios from '@/lib/axios'
import { Input } from '@/components/ui/input'
import Link from 'next/link'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!query.trim()) {
      setResults(null)
      return
    }

    const fetch = async () => {
      setLoading(true)
      try {
        const res = await axios.get('/search', { params: { q: query } })
        setResults(res.data?.data || {})
      } catch (err) {
        console.error('Search failed:', err)
      } finally {
        setLoading(false)
      }
    }

    const timer = setTimeout(fetch, 300)
    return () => clearTimeout(timer)
  }, [query])

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Search</h1>
          <Input
            placeholder="Search developers, posts, projects..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="max-w-md"
          />
        </div>

        {loading && <div className="text-center py-20">Searching...</div>}

        {results && (
          <div className="space-y-8">
            {results.users?.length > 0 && (
              <div>
                <h2 className="text-xl font-bold mb-4">Users</h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {results.users.map((user: any) => (
                    <Link
                      key={user._id}
                      href={`/profile/${user.username}`}
                      className="border rounded-lg p-4 hover:shadow-md transition"
                    >
                      <p className="font-bold">{user.name}</p>
                      <p className="text-xs text-muted-foreground">@{user.username}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {results.posts?.length > 0 && (
              <div>
                <h2 className="text-xl font-bold mb-4">Posts</h2>
                <div className="space-y-2">
                  {results.posts.map((post: any) => (
                    <div
                      key={post._id}
                      className="border rounded-lg p-4 hover:shadow-md transition"
                    >
                      <p className="font-semibold">{post.title}</p>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {post.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {!query && (
          <div className="text-center py-20 text-muted-foreground">
            Start typing to search
          </div>
        )}
      </div>
    </div>
  )
}
