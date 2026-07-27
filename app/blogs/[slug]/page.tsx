'use client'

import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import axios from '@/lib/axios'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/components/auth-provider'

interface Blog {
  _id: string
  title: string
  slug: string
  excerpt: string
  content: string
  tags: string[]
  authorId: string
  author?: {
    name: string
    username: string
    avatar: string
  }
  createdAt: string
}

export default function BlogDetailPage() {
  const { slug } = useParams()
  const { user } = useAuth()
  const [blog, setBlog] = useState<Blog | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const res = await axios.get(`/blogs/${slug}`)
        setBlog(res.data?.data?.blog)
      } catch (err) {
        console.error('Failed to fetch blog:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchBlog()
  }, [slug])

  if (loading) {
    return <div className="flex justify-center py-20">Loading...</div>
  }

  if (!blog) {
    return <div className="flex justify-center py-20">Blog not found</div>
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-10 max-w-4xl">
        <article>
          <header className="mb-8">
            <h1 className="text-4xl font-bold mb-4">{blog.title}</h1>
            {blog.excerpt && (
              <p className="text-xl text-muted-foreground mb-4">{blog.excerpt}</p>
            )}
            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
              {blog.author && (
                <span>By {blog.author.name}</span>
              )}
              <span>•</span>
              <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
            </div>
            {blog.tags && blog.tags.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {blog.tags.map((tag: string) => (
                  <span key={tag} className="bg-muted px-3 py-1 rounded-full text-sm">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </header>

          <div className="prose prose-invert max-w-none">
            <div className="whitespace-pre-wrap">{blog.content}</div>
          </div>
        </article>

        {user && blog.authorId === user.id && (
          <div className="mt-8 flex gap-4">
            <Button variant="outline">Edit Blog</Button>
            <Button variant="destructive">Delete Blog</Button>
          </div>
        )}
      </div>
    </div>
  )
}
