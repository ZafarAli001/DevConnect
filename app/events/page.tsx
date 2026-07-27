'use client'

import React, { useEffect, useState } from 'react'
import { eventsService } from '@/lib/eventsService'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function EventsPage() {
  const [events, setEvents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await eventsService.getEvents(1, 20)
        setEvents(res.data?.data?.events || [])
      } catch (err) {
        console.error('Failed to fetch events:', err)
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
            <h1 className="text-3xl font-bold">Events</h1>
            <p className="text-muted-foreground">Discover developer events</p>
          </div>
          <Link href="/events/create">
            <Button>Create Event</Button>
          </Link>
        </div>

        {events.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground">No upcoming events</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <div
                key={event._id}
                className="border rounded-lg p-6 hover:shadow-md transition"
              >
                <h3 className="font-bold text-lg mb-2">{event.title}</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {event.description}
                </p>
                <div className="text-xs text-muted-foreground mb-4">
                  {new Date(event.start).toLocaleDateString()}
                </div>
                <Link href={`/events/${event._id}`}>
                  <Button variant="outline" className="w-full">
                    View Event
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
