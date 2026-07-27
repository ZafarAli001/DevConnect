'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Search, Bell, Mail, ChevronDown, Code2, LogOut, User } from 'lucide-react'
import { useAuth } from '@/components/auth-provider'
import { Button } from '@/components/ui/button'
import { UserAvatar } from '@/components/ui/user-avatar'

export function TopNav() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`)
    }
  }

  const avatarUrl = user?.avatar_url || user?.avatar
  const displayName = user?.full_name || user?.username || user?.name || user?.email || 'Developer'

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-4">
        {/* Mobile logo */}
        <Link href="/" className="flex items-center gap-2 lg:hidden">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
            <Code2 className="size-4 text-primary-foreground" strokeWidth={2.5} />
          </div>
        </Link>

        {/* Centered search */}
        <div className="flex flex-1 justify-center">
          <form onSubmit={handleSearch} className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search developers, projects, tags…"
              className="h-11 w-full rounded-2xl border border-border bg-card pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30 focus:outline-none"
            />
          </form>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          <Link href="/messages">
            <Button
              variant="ghost"
              size="icon-lg"
              aria-label="Messages"
              className="relative rounded-xl text-muted-foreground hover:text-foreground"
            >
              <Mail className="size-5" />
            </Button>
          </Link>
          <Link href="/notifications">
            <Button
              variant="ghost"
              size="icon-lg"
              aria-label="Notifications"
              className="relative rounded-xl text-muted-foreground hover:text-foreground"
            >
              <Bell className="size-5" />
            </Button>
          </Link>

          {user ? (
            <div className="relative ml-1">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-2xl border border-transparent py-1 pr-2 pl-1 transition-colors hover:bg-card"
              >
                <UserAvatar
                  src={avatarUrl}
                  name={displayName}
                  username={user.username}
                  className="size-8 rounded-full object-cover"
                />
                <ChevronDown className="hidden size-4 text-muted-foreground sm:block" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-12 z-50 w-48 rounded-2xl border border-border bg-card p-2 shadow-xl">
                  <div className="px-3 py-2 border-b border-border/50">
                    <p className="text-sm font-semibold truncate">{displayName}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                  <Link
                    href="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-background hover:text-foreground"
                  >
                    <User className="size-4" /> Profile
                  </Link>
                  <button
                    onClick={() => {
                      setMenuOpen(false)
                      logout()
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-destructive hover:bg-destructive/10"
                  >
                    <LogOut className="size-4" /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login">
              <Button size="sm" className="rounded-xl px-4 font-semibold">
                Sign In
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
