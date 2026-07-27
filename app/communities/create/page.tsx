'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import axios from '@/lib/axios'
import { useAuth } from '@/components/auth-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

export default function CreateCommunityPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    tags: '',
    rules: '',
  })

  if (!user) {
    return <div className="flex justify-center py-20">Sign in to create a community</div>
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        tags: formData.tags.split(',').map((t: string) => t.trim()).filter(Boolean),
        rules: formData.rules.split('\n').map((r: string) => r.trim()).filter(Boolean),
      }
      const res = await axios.post('/communities', payload)
      const slug = res.data?.data?.community?.slug
      if (slug) {
        router.push(`/communities/${slug}`)
      }
    } catch (err) {
      console.error('Failed to create community:', err)
      alert('Failed to create community')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-10 max-w-2xl">
        <h1 className="text-3xl font-bold mb-8">Create Community</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="text-sm font-bold block mb-2">Community Name</label>
            <Input
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter community name"
              required
            />
          </div>

          <div>
            <label className="text-sm font-bold block mb-2">Description</label>
            <Textarea
              value={formData.description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe your community"
              rows={4}
              required
            />
          </div>

          <div>
            <label className="text-sm font-bold block mb-2">Tags (comma-separated)</label>
            <Input
              value={formData.tags}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="react, javascript, webdev"
            />
          </div>

          <div>
            <label className="text-sm font-bold block mb-2">Rules (one per line)</label>
            <Textarea
              value={formData.rules}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({ ...formData, rules: e.target.value })}
              placeholder="Be respectful&#10;No spam&#10;Stay on topic"
              rows={4}
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Creating...' : 'Create Community'}
          </Button>
        </form>
      </div>
    </div>
  )
}
