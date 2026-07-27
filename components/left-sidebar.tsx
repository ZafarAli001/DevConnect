'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Home,
  Compass,
  Users,
  FolderGit2,
  Mail,
  Bell,
  Bookmark,
  User,
  Settings,
  Plus,
  Code2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

const navItems = [
  { label: 'Home', icon: Home, href: '/' },
  { label: 'Explore', icon: Compass, href: '/explore' },
  { label: 'Communities', icon: Users, href: '/communities' },
  { label: 'Projects', icon: FolderGit2, href: '/projects' },
  { label: 'Messages', icon: Mail, href: '/messages' },
  { label: 'Notifications', icon: Bell, href: '/notifications' },
  { label: 'Bookmarks', icon: Bookmark, href: '/bookmarks' },
  { label: 'Profile', icon: User, href: '/profile' },
  { label: 'Settings', icon: Settings, href: '/settings' },
]

export function LeftSidebar({ onCreate }: { onCreate?: () => void }) {
  const pathname = usePathname()

  return (
    <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col gap-1 px-3 py-5 lg:flex xl:w-72">
      <Link href="/" className="flex items-center gap-2.5 px-3 pb-6">
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary">
          <Code2 className="size-5 text-primary-foreground" strokeWidth={2.5} />
        </div>
        <span className="text-lg font-semibold tracking-tight">DevConnect</span>
      </Link>

      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href)

          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                'group flex items-center gap-4 rounded-2xl px-3.5 py-3 text-[0.95rem] font-medium transition-all',
                isActive
                  ? 'bg-card text-foreground font-semibold'
                  : 'text-muted-foreground hover:bg-card/60 hover:text-foreground',
              )}
            >
              <span className="relative">
                <Icon
                  className={cn(
                    'size-6 transition-transform group-hover:scale-105',
                    isActive && 'text-primary',
                  )}
                  strokeWidth={2}
                />
              </span>
              <span className="hidden xl:inline">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <Button
        onClick={() => {
          if (onCreate) {
            onCreate()
          } else if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }
        }}
        size="lg"
        className="mt-3 h-12 w-full gap-2 rounded-2xl text-sm font-semibold shadow-lg shadow-primary/20 hover:bg-primary/90"
      >
        <Plus className="size-5" strokeWidth={2.5} />
        <span className="hidden xl:inline">Create Post</span>
      </Button>
    </aside>
  )
}
