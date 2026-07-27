'use client'

import React, { useEffect, useState } from 'react'
import { useAuth } from '@/components/auth-provider'
import { messagesService } from '@/lib/messagesService'
import { TopNav } from '@/components/top-nav'
import { LeftSidebar } from '@/components/left-sidebar'
import { RightSidebar } from '@/components/right-sidebar'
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

  return (
    <div className="min-h-svh bg-background">
      <TopNav />
      <div className="mx-auto flex w-full max-w-[1600px] gap-6 px-0 sm:px-4">
        <LeftSidebar />
        <main className="min-h-svh w-full max-w-2xl flex-1 border-x border-border/70 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold">Messages</h1>
            <p className="text-sm text-muted-foreground">Your conversations and discussions</p>
          </div>

          {!user ? (
            <div className="flex justify-center py-20 text-sm text-muted-foreground">
              Sign in to view your messages
            </div>
          ) : loading ? (
            <div className="flex justify-center py-20 text-sm text-muted-foreground">
              Loading conversations...
            </div>
          ) : conversations.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-border rounded-2xl">
              <p className="text-sm text-muted-foreground">No conversations yet ✦</p>
            </div>
          ) : (
            <div className="space-y-3">
              {conversations.map((conv) => (
                <Link key={conv._id} href={`/messages/${conv._id}`}>
                  <div className="border border-border bg-card rounded-2xl p-4 hover:border-primary/40 transition cursor-pointer">
                    <h3 className="font-semibold text-foreground">{conv.title || 'Conversation'}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {conv.participants?.length || 1} participants
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </main>
        <RightSidebar />
      </div>
    </div>
  )
}
