'use client'

import { useState } from 'react'
import {
  BadgeCheck,
  MapPin,
  LinkIcon,
  CalendarDays,
  Briefcase,
  Bell,
  MoreHorizontal,
  Sparkles,
  Handshake,
  Link,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { profile as defaultProfile } from '@/lib/data'
import { UserAvatar } from '@/components/ui/user-avatar'
import { ProfileIntegrationsModal } from '@/components/profile-integrations-modal'

export function ProfileHeader({ user }: { user?: any }) {
  const [following, setFollowing] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const profile = user || defaultProfile

  return (
    <section className="overflow-hidden rounded-3xl border border-border bg-card/50">
      <ProfileIntegrationsModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

      {/* Cover */}
      <div className="relative h-40 sm:h-52">
        <img
          src={profile.cover || '/placeholder.jpg'}
          alt=""
          className="size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent" />
      </div>

      <div className="px-5 pb-5 sm:px-6 sm:pb-6">
        {/* Avatar + actions row */}
        <div className="flex items-end justify-between">
          <UserAvatar
            src={profile.avatar_url || profile.avatar}
            name={profile.name}
            username={profile.username}
            className="-mt-12 size-24 rounded-full border-4 border-card object-cover sm:-mt-14 sm:size-28"
          />
          <div className="flex items-center gap-2 pt-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsModalOpen(true)}
              className="h-10 rounded-full border-border px-4 text-xs font-semibold hover:bg-card hover:text-foreground flex items-center gap-1.5"
            >
              <Link className="size-3.5 text-primary" /> Integrate Profiles
            </Button>
            <button
              aria-label="More options"
              className="flex size-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
            >
              <MoreHorizontal className="size-5" />
            </button>
            <button
              aria-label="Notify me"
              className="flex size-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
            >
              <Bell className="size-5" />
            </button>
            <Button
              onClick={() => setFollowing((v) => !v)}
              size="lg"
              variant={following ? 'outline' : 'default'}
              className={cn(
                'h-10 rounded-full px-6 text-sm font-semibold',
                !following && 'shadow-lg shadow-primary/20 hover:bg-primary/90',
              )}
            >
              {following ? 'Following' : 'Follow'}
            </Button>
          </div>
        </div>

        {/* Identity */}
        <div className="mt-4">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">{profile.name}</h1>
            {profile.verified && <BadgeCheck className="size-5 text-primary" />}
            <span className="text-sm text-muted-foreground">{profile.pronouns}</span>
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">@{profile.username}</p>
        </div>

        {/* Availability badges */}
        <div className="mt-4 flex flex-wrap gap-2">
          {profile.openToWork && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
              <Sparkles className="size-3.5" />
              Open to Work
            </span>
          )}
          {profile.openToCollab && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <Handshake className="size-3.5" />
              Open to Collaboration
            </span>
          )}
        </div>

        {/* Bio */}
        <p className="mt-4 text-[0.95rem] leading-relaxed text-foreground/90">{profile.bio}</p>

        {/* Meta */}
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Briefcase className="size-4" />
            {profile.role} · {profile.company}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-4" />
            {profile.location}
          </span>
          <a href="#" className="inline-flex items-center gap-1.5 text-primary hover:underline">
            <LinkIcon className="size-4" />
            {profile.website}
          </a>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-4" />
            {profile.joined}
          </span>
        </div>

        {/* Follow stats */}
        <div className="mt-4 flex gap-6 text-sm">
          <span>
            <span className="font-semibold text-foreground">{profile.following}</span>{' '}
            <span className="text-muted-foreground">Following</span>
          </span>
          <span>
            <span className="font-semibold text-foreground">{profile.followers}</span>{' '}
            <span className="text-muted-foreground">Followers</span>
          </span>
          <span>
            <span className="font-semibold text-foreground">{profile.posts}</span>{' '}
            <span className="text-muted-foreground">Posts</span>
          </span>
        </div>
      </div>
    </section>
  )
}
