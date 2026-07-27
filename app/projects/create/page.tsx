'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import axios from '@/lib/axios'
import { useAuth } from '@/components/auth-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

export default function CreateProjectPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    repoUrl: '',
    tags: '',
  })

  if (!user) {
    return <div className="flex justify-center py-20">Sign in to create a project</div>
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        repoUrl: formData.repoUrl,
        tags: formData.tags.split(',').map((t: string) => t.trim()).filter(Boolean),
      }
      const res = await axios.post('/projects', payload)
      const id = res.data?.data?.project?._id
      if (id) {
        router.push(`/projects/${id}`)
      }
    } catch (err) {
      console.error('Failed to create project:', err)
      alert('Failed to create project')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-10 max-w-2xl">
        <h1 className="text-3xl font-bold mb-8">Create Project</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="text-sm font-bold block mb-2">Project Title</label>
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Enter project title"
              required
            />
          </div>

          <div>
            <label className="text-sm font-bold block mb-2">Description</label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe your project"
              rows={4}
              required
            />
          </div>

          <div>
            <label className="text-sm font-bold block mb-2">Repository URL</label>
            <Input
              value={formData.repoUrl}
              onChange={(e) => setFormData({ ...formData, repoUrl: e.target.value })}
              placeholder="https://github.com/username/repo"
            />
          </div>

          <div>
            <label className="text-sm font-bold block mb-2">Tags (comma-separated)</label>
            <Input
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="react, nodejs, mongodb"
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Creating...' : 'Create Project'}
          </Button>
        </form>
      </div>
    </div>
  )
}
