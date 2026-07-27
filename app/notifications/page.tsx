'use client'

import React, { useEffect, useState } from 'react'
import { useAuth } from '@/components/auth-provider'
import axios from '@/lib/axios'
import { TopNav } from '@/components/top-nav'
import { LeftSidebar } from '@/components/left-sidebar'
import { RightSidebar } from '@/components/right-sidebar'
import { Button } from '@/components/ui/button'

export default function NotificationsPage() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    const fetch = async () => {
      try {
        const res = await axios.get('/notifications')
        setNotifications(res.data?.data?.notifications || [])
      } catch (err) {
        console.error('Failed to fetch notifications:', err)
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
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Notifications</h1>
              <p className="text-sm text-muted-foreground">Stay updated on your interactions</p>
            </div>
            {notifications.length > 0 && (
              <Button variant="outline" size="sm" className="rounded-xl">
                Mark all as read
              </Button>
            )}
          </div>

          {!user ? (
            <div className="flex justify-center py-20 text-sm text-muted-foreground">
              Sign in to view notifications
            </div>
          ) : loading ? (
            <div className="flex justify-center py-20 text-sm text-muted-foreground">
              Loading notifications...
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-border rounded-2xl">
              <p className="text-sm text-muted-foreground">No notifications right now ✦</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notif) => (
                <div
                  key={notif._id}
                  className="border border-border bg-card rounded-2xl p-4 hover:border-primary/40 transition"
                >
                  <p className="font-semibold text-sm">{notif.type}</p>
                  <p className="text-xs text-muted-foreground mt-1">{notif.message}</p>
                </div>
              ))}
            </div>
          )}
        </main>
        <RightSidebar />
      </div>
    </div>
  )
}
