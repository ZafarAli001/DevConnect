'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import axios from '@/lib/axios'
import { useAuth } from '@/components/auth-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

export default function CreateBlogPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    excerpt: '',
    content: '',
    tags: '',
  })

  if (!user) {
    return <div className="flex justify-center py-20">Sign in to write a blog</div>
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        title: formData.title,
        excerpt: formData.excerpt,
        content: formData.content,
        tags: formData.tags.split(',').map((t: string) => t.trim()).filter(Boolean),
      }
      const res = await axios.post('/blogs', payload)
      const slug = res.data?.data?.blog?.slug
      if (slug) {
        router.push(`/blogs/${slug}`)
      }
    } catch (err) {
      console.error('Failed to create blog:', err)
      alert('Failed to create blog')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-10 max-w-4xl">
        <h1 className="text-3xl font-bold mb-8">Write Blog</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="text-sm font-bold block mb-2">Title</label>
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Enter blog title"
              required
            />
          </div>

          <div>
            <label className="text-sm font-bold block mb-2">Excerpt</label>
            <Textarea
              value={formData.excerpt}
              onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
              placeholder="Short summary of your blog"
              rows={2}
            />
          </div>

          <div>
            <label className="text-sm font-bold block mb-2">Content</label>
            <Textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="Write your blog content here..."
              rows={15}
              required
            />
          </div>

          <div>
            <label className="text-sm font-bold block mb-2">Tags (comma-separated)</label>
            <Input
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="react, javascript, tutorial"
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Publishing...' : 'Publish Blog'}
          </Button>
        </form>
      </div>
    </div>
  )
}
