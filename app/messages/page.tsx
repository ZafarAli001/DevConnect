'use client'

import React, { useEffect, useState } from 'react'
import { useAuth } from '@/components/auth-provider'
import { messagesService } from '@/lib/messagesService'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function MessagesPage() {
  const { user } = useAuth()
  const [conversations, setConversations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    const fetch = async () => {
      try {
        const res = await messagesService.getConversations(1, 20)
        setConversations(res.data?.data?.conversations || [])
      } catch (err) {
        console.error('Failed to fetch conversations:', err)
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [user])

  if (!user) {
    return <div className="flex justify-center py-20">Sign in to view messages</div>
  }

  if (loading) {
    return <div className="flex justify-center py-20">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Messages</h1>
          <p className="text-muted-foreground">Your conversations</p>
        </div>

        {conversations.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground">No conversations yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {conversations.map((conv) => (
              <Link key={conv._id} href={`/messages/${conv._id}`}>
                <div className="border rounded-lg p-4 hover:bg-muted transition cursor-pointer">
                  <h3 className="font-bold">{conv.title || 'Conversation'}</h3>
                  <p className="text-sm text-muted-foreground">
                    {conv.participants.length} participants
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
