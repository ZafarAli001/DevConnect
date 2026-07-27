'use client'

import React, { useEffect, useState } from 'react'
import axios from '@/lib/axios'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function BlogsPage() {
  const [blogs, setBlogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get('/blogs')
        setBlogs(res.data?.data?.blogs || [])
      } catch (err) {
        console.error('Failed to fetch blogs:', err)
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  if (loading) {
    return <div className="flex justify-center py-20">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Blogs</h1>
            <p className="text-muted-foreground">Read and share developer insights</p>
          </div>
          <Link href="/blogs/create">
            <Button>Write Blog</Button>
          </Link>
        </div>

        {blogs.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground">No blogs yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {blogs.map((blog) => (
              <Link key={blog._id} href={`/blogs/${blog.slug}`}>
                <div className="border rounded-lg p-6 hover:shadow-md transition cursor-pointer">
                  <h3 className="text-xl font-bold mb-2">{blog.title}</h3>
                  <p className="text-muted-foreground mb-3 line-clamp-2">
                    {blog.excerpt || blog.content?.slice(0, 150)}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{blog.author?.name}</span>
                    <span>•</span>
                    <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
