'use client'

import { useAuth } from '@/components/auth-provider'
import { LeftSidebar } from '@/components/left-sidebar'
import { ProfileHeader } from '@/components/profile-header'
import { ProfileContent } from '@/components/profile-content'
import { ProfileSidebar } from '@/components/profile-sidebar'
import { profile as defaultProfile } from '@/lib/data'

export default function ProfilePage() {
  const { user } = useAuth()

  const currentProfile = user
    ? {
        ...defaultProfile,
        ...user,
        name: user.full_name || user.username || user.name || defaultProfile.name,
        username: user.username || defaultProfile.username,
        avatar: user.avatar_url || user.avatar || defaultProfile.avatar,
        bio: user.bio || defaultProfile.bio,
        location: user.location || defaultProfile.location,
        website: user.website || defaultProfile.website,
      }
    : defaultProfile

  return (
    <div className="mx-auto flex w-full max-w-[1400px]">
      <LeftSidebar />

      <main className="min-w-0 flex-1 border-x border-border px-4 py-6 sm:px-6">
        <ProfileHeader user={currentProfile} />
        <ProfileContent />
      </main>

      <aside className="sticky top-0 hidden h-svh w-80 shrink-0 overflow-y-auto px-5 py-6 xl:block">
        <ProfileSidebar />
      </aside>
    </div>
  )
}
