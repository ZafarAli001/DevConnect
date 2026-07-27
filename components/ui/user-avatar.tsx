'use client'

import React, { useState } from 'react'
import { cn } from '@/lib/utils'

interface UserAvatarProps {
  src?: string | null
  name?: string | null
  username?: string | null
  className?: string
  fallbackClassName?: string
}

export function getInitials(name?: string | null, username?: string | null): string {
  if (name && name.trim().length > 0) {
    const parts = name.trim().split(/\s+/)
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    }
    return parts[0].slice(0, 2).toUpperCase()
  }
  if (username && username.trim().length > 0) {
    return username.trim().slice(0, 2).toUpperCase()
  }
  return 'DC'
}

export function UserAvatar({
  src,
  name,
  username,
  className = 'size-10 rounded-full',
  fallbackClassName,
}: UserAvatarProps) {
  const [imageError, setImageError] = useState(false)
  const initials = getInitials(name, username)

  if (src && !imageError && !src.includes('placeholder')) {
    return (
      <img
        src={src}
        alt={name || username || 'User'}
        onError={() => setImageError(true)}
        className={cn('object-cover', className)}
      />
    )
  }

  return (
    <div
      className={cn(
        'flex items-center justify-center font-bold text-white shadow-sm bg-gradient-to-br from-primary via-indigo-600 to-violet-700 shrink-0 select-none',
        className,
        fallbackClassName
      )}
      title={name || username || 'User'}
    >
      <span className="text-[0.8em] tracking-wider">{initials}</span>
    </div>
  )
}
