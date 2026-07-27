'use client'

import React, { useEffect, useState, useRef } from 'react'
import { useParams } from 'next/navigation'
import axios from '@/lib/axios'
import { useAuth } from '@/components/auth-provider'
import { realtimeService } from '@/lib/realtimeService'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Send, CheckCheck, Circle } from 'lucide-react'

export default function ConversationDetailPage() {
  const params = useParams()
  const id = params?.id as string
  const { user } = useAuth()
  const [conversation, setConversation] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [newMessage, setNewMessage] = useState('')
  const [typingUser, setTypingUser] = useState<string | null>(null)
  const [isOnline, setIsOnline] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    if (!id) return
    const fetchConversation = async () => {
      try {
        const res = await axios.get(`/messages/conversations/${id}`)
        setConversation(res.data?.data?.conversation || { _id: id, title: 'Chat Room', participants: [] })
        setMessages(res.data?.data?.messages || [])
      } catch (err) {
        console.error('Failed to fetch conversation:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchConversation()

    // Real-time message subscription
    const messageSub = realtimeService.subscribeToMessages(id, (msg) => {
      setMessages((prev) => [...prev, msg])
      scrollToBottom()
    })

    // Typing subscription
    const typingHelper = realtimeService.subscribeToTyping(id, (typingPayload) => {
      if (typingPayload.id !== user?.id) {
        setTypingUser(typingPayload.username || 'Someone')
        if (typingTimerRef.current) clearTimeout(typingTimerRef.current)
        typingTimerRef.current = setTimeout(() => setTypingUser(null), 3000)
      }
    })

    // Presence subscription
    const presenceSub = user
      ? realtimeService.subscribeToPresence(
          `presence:${id}`,
          { id: user.id, username: user.email || 'user' },
          (state) => {
            setIsOnline(Object.keys(state).length > 1)
          }
        )
      : null

    return () => {
      messageSub.unsubscribe()
      if (presenceSub) presenceSub.unsubscribe()
    }
  }, [id, user])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value)
    if (user && id) {
      const helper = realtimeService.subscribeToTyping(id, () => {})
      helper.sendTyping({ id: user.id, username: user.email || 'User' })
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim()) return

    const messageContent = newMessage
    setNewMessage('')

    try {
      const res = await axios.post(`/messages/conversations/${id}/messages`, {
        content: messageContent,
      })
      const sentMsg = res.data?.data?.message || {
        _id: Date.now().toString(),
        senderId: user?.id,
        content: messageContent,
        createdAt: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, sentMsg])
    } catch (err) {
      console.error('Failed to send message:', err)
    }
  }

  if (!user) {
    return <div className="flex justify-center py-20 text-muted-foreground">Sign in to view messages</div>
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-4xl mx-auto space-y-4 animate-pulse">
          <div className="h-10 bg-muted rounded w-1/4"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Chat Header */}
        <div className="flex items-center justify-between p-4 rounded-t-2xl border border-border bg-card">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="size-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center">
                {conversation?.title?.[0]?.toUpperCase() || 'C'}
              </div>
              <Circle
                className={`absolute bottom-0 right-0 size-3 fill-current ${
                  isOnline ? 'text-emerald-500' : 'text-zinc-400'
                }`}
              />
            </div>
            <div>
              <h1 className="font-bold text-base tracking-tight">{conversation?.title || 'Direct Message'}</h1>
              <span className="text-xs text-muted-foreground">
                {isOnline ? 'Online now' : 'Offline'}
              </span>
            </div>
          </div>
        </div>

        {/* Chat Messages Body */}
        <div className="border-x border-border bg-card/50 flex flex-col h-[calc(100vh-280px)] p-4 overflow-y-auto space-y-3">
          {messages.length === 0 ? (
            <div className="m-auto text-center text-xs text-muted-foreground">
              No messages yet. Send a message to start chatting!
            </div>
          ) : (
            messages.map((message, idx) => {
              const isMe = message.senderId === user.id || message.sender_id === user.id
              return (
                <div key={message._id || message.id || idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                      isMe ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-muted text-foreground rounded-bl-none'
                    }`}
                  >
                    <p>{message.content}</p>
                    <div className="flex items-center justify-end gap-1 mt-1 text-[10px] opacity-75">
                      <span>{new Date(message.createdAt || message.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      {isMe && <CheckCheck className="size-3" />}
                    </div>
                  </div>
                </div>
              )
            })
          )}

          {typingUser && (
            <div className="text-xs text-muted-foreground italic px-2 animate-pulse">
              {typingUser} is typing...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input */}
        <form onSubmit={handleSendMessage} className="p-3 rounded-b-2xl border border-border bg-card">
          <div className="flex gap-2">
            <Input
              value={newMessage}
              onChange={handleInputChange}
              placeholder="Type a message..."
              className="flex-1 rounded-xl"
            />
            <Button type="submit" disabled={!newMessage.trim()} className="rounded-xl px-4">
              <Send className="size-4" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
