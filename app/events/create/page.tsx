'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import axios from '@/lib/axios'
import { useAuth } from '@/components/auth-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

export default function CreateEventPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    start: '',
    end: '',
    tags: '',
  })

  if (!user) {
    return <div className="flex justify-center py-20">Sign in to create an event</div>
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        location: formData.location,
        start: new Date(formData.start).toISOString(),
        end: formData.end ? new Date(formData.end).toISOString() : undefined,
        tags: formData.tags.split(',').map((t: string) => t.trim()).filter(Boolean),
      }
      const res = await axios.post('/events', payload)
      const id = res.data?.data?.event?._id
      if (id) {
        router.push(`/events/${id}`)
      }
    } catch (err) {
      console.error('Failed to create event:', err)
      alert('Failed to create event')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-10 max-w-2xl">
        <h1 className="text-3xl font-bold mb-8">Create Event</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="text-sm font-bold block mb-2">Event Title</label>
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Enter event title"
              required
            />
          </div>

          <div>
            <label className="text-sm font-bold block mb-2">Description</label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe your event"
              rows={4}
              required
            />
          </div>

          <div>
            <label className="text-sm font-bold block mb-2">Location</label>
            <Input
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="Event location or online"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-bold block mb-2">Start Date & Time</label>
              <Input
                type="datetime-local"
                value={formData.start}
                onChange={(e) => setFormData({ ...formData, start: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="text-sm font-bold block mb-2">End Date & Time</label>
              <Input
                type="datetime-local"
                value={formData.end}
                onChange={(e) => setFormData({ ...formData, end: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-bold block mb-2">Tags (comma-separated)</label>
            <Input
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="conference, meetup, workshop"
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Creating...' : 'Create Event'}
          </Button>
        </form>
      </div>
    </div>
  )
}
