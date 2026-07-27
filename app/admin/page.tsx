'use client'

import React, { useEffect, useState } from 'react'
import { useAuth } from '@/components/auth-provider'
import axios from '@/lib/axios'

export default function AdminPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    if (!user) return
    const fetch = async () => {
      try {
        const res = await axios.get('/admin/stats')
        setStats(res.data?.data || {})
      } catch (err) {
        console.error('Failed to fetch admin stats:', err)
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [user])

  if (!user || user.role !== 'admin') {
    return <div className="flex justify-center py-20">Access denied</div>
  }

  if (loading) {
    return <div className="flex justify-center py-20">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-10">
        <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="border rounded-lg p-6">
            <p className="text-sm text-muted-foreground mb-2">Total Users</p>
            <p className="text-3xl font-bold">{stats?.totalUsers || 0}</p>
          </div>
          <div className="border rounded-lg p-6">
            <p className="text-sm text-muted-foreground mb-2">Total Posts</p>
            <p className="text-3xl font-bold">{stats?.totalPosts || 0}</p>
          </div>
          <div className="border rounded-lg p-6">
            <p className="text-sm text-muted-foreground mb-2">Total Communities</p>
            <p className="text-3xl font-bold">{stats?.totalCommunities || 0}</p>
          </div>
        </div>

        <div className="mt-10">
          <h2 className="text-xl font-bold mb-4">Admin Actions</h2>
          <div className="space-y-2">
            <button className="w-full border rounded-lg p-4 text-left hover:bg-muted transition">
              Manage Users
            </button>
            <button className="w-full border rounded-lg p-4 text-left hover:bg-muted transition">
              Manage Communities
            </button>
            <button className="w-full border rounded-lg p-4 text-left hover:bg-muted transition">
              Manage Content
            </button>
            <button className="w-full border rounded-lg p-4 text-left hover:bg-muted transition">
              View Reports
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
