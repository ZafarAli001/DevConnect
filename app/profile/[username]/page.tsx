'use client'

import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { usersService } from '@/lib/usersService'
import { LeftSidebar } from '@/components/left-sidebar'
import { ProfileHeader } from '@/components/profile-header'
import { ProfileContent } from '@/components/profile-content'
import { ProfileSidebar } from '@/components/profile-sidebar'

export default function UserProfilePage() {
  const params = useParams()
  const username = params?.username as string
  const [userData, setUserData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!username) return
    const fetchUser = async () => {
      try {
        const res = await usersService.getProfileByUsername(username)
        setUserData(res.data?.data?.user || res.data?.user || res.data)
      } catch (err) {
        console.error('Failed to fetch user profile:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchUser()
  }, [username])

  if (loading) {
    return (
      <div className="mx-auto flex w-full max-w-[1400px]">
        <LeftSidebar />
        <main className="min-w-0 flex-1 border-x border-border px-4 py-6 sm:px-6">
          <div className="animate-pulse space-y-4">
            <div className="h-32 bg-muted rounded-2xl"></div>
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="h-4 bg-muted rounded w-2/3"></div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-[1400px]">
      <LeftSidebar />
      <main className="min-w-0 flex-1 border-x border-border px-4 py-6 sm:px-6">
        <ProfileHeader user={userData} />
        <ProfileContent username={username} />
      </main>
      <aside className="sticky top-0 hidden h-svh w-80 shrink-0 overflow-y-auto px-5 py-6 xl:block">
        <ProfileSidebar />
      </aside>
    </div>
  )
}
