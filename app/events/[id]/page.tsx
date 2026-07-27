'use client'

import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import axios from '@/lib/axios'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/components/auth-provider'

interface Event {
  _id: string
  title: string
  description: string
  start: string
  end: string
  location: string
  tags: string[]
  createdAt: string
}

export default function EventDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await axios.get(`/events/${id}`)
        setEvent(res.data?.data?.event)
      } catch (err) {
        console.error('Failed to fetch event:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchEvent()
  }, [id])

  if (loading) {
    return <div className="flex justify-center py-20">Loading...</div>
  }

  if (!event) {
    return <div className="flex justify-center py-20">Event not found</div>
  }

  const startDate = new Date(event.start)
  const endDate = event.end ? new Date(event.end) : null

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-10 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">{event.title}</h1>
          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
            <span>📅 {startDate.toLocaleDateString()}</span>
            {startDate.toLocaleTimeString() !== endDate?.toLocaleTimeString() && (
              <>
                <span>•</span>
                <span>{startDate.toLocaleTimeString()}</span>
              </>
            )}
            {endDate && endDate > startDate && (
              <>
                <span>-</span>
                <span>{endDate.toLocaleDateString()}</span>
                {endDate.toLocaleTimeString() !== startDate.toLocaleTimeString() && (
                  <span>{endDate.toLocaleTimeString()}</span>
                )}
              </>
            )}
          </div>
          {event.location && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
              <span>📍</span>
              <span>{event.location}</span>
            </div>
          )}
          {event.tags && event.tags.length > 0 && (
            <div className="flex gap-2 flex-wrap mb-6">
              {event.tags.map((tag: string) => (
                <span key={tag} className="bg-muted px-3 py-1 rounded-full text-sm">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="border rounded-lg p-6 mb-8">
          <h2 className="text-xl font-bold mb-4">About this event</h2>
          <p className="text-muted-foreground whitespace-pre-wrap">
            {event.description || 'No description provided.'}
          </p>
        </div>

        {user && (
          <div className="flex gap-4">
            <Button>Register for Event</Button>
            <Button variant="outline">Add to Calendar</Button>
          </div>
        )}
      </div>
    </div>
  )
}
