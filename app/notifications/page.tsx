'use client'

import React, { useEffect, useState } from 'react'
import { useAuth } from '@/components/auth-provider'
import axios from '@/lib/axios'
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

  if (!user) {
    return <div className="flex justify-center py-20">Sign in to view notifications</div>
  }

  if (loading) {
    return <div className="flex justify-center py-20">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Notifications</h1>
          </div>
          {notifications.length > 0 && (
            <Button variant="outline">Mark all as read</Button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground">No notifications</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((notif) => (
              <div
                key={notif._id}
                className="border rounded-lg p-4 hover:bg-muted transition"
              >
                <p className="font-semibold">{notif.type}</p>
                <p className="text-sm text-muted-foreground">{notif.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
