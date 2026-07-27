'use client'

import React, { useEffect, useState } from 'react'
import { useAuth } from '@/components/auth-provider'
import axios from '@/lib/axios'

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    const fetch = async () => {
      try {
        const [postsRes, communitiesRes] = await Promise.all([
          axios.get('/posts'),
          axios.get('/communities'),
        ])
        setStats({
          posts: postsRes.data?.data?.posts?.length || 0,
          communities: communitiesRes.data?.data?.communities?.length || 0,
        })
      } catch (err) {
        console.error('Failed to fetch stats:', err)
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [user])

  if (!user) {
    return <div className="flex justify-center py-20">Sign in to view dashboard</div>
  }

  if (loading) {
    return <div className="flex justify-center py-20">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-10">
        <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="border rounded-lg p-6">
            <p className="text-sm text-muted-foreground mb-2">Posts</p>
            <p className="text-3xl font-bold">{stats?.posts || 0}</p>
          </div>
          <div className="border rounded-lg p-6">
            <p className="text-sm text-muted-foreground mb-2">Communities</p>
            <p className="text-3xl font-bold">{stats?.communities || 0}</p>
          </div>
          <div className="border rounded-lg p-6">
            <p className="text-sm text-muted-foreground mb-2">Member Since</p>
            <p className="text-3xl font-bold">
              {new Date(user.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="mt-10">
          <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
          <div className="border rounded-lg p-6">
            <p className="text-center text-muted-foreground">No recent activity</p>
          </div>
        </div>
      </div>
    </div>
  )
}
