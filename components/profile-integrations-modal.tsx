'use client'

import React, { useState, useEffect } from 'react'
import { X, Code2, Globe, FolderGit2, ExternalLink, Link2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface ProfileIntegrations {
  leetcode?: string
  github?: string
  linkedin?: string
  codeforces?: string
  hackerrank?: string
  codechef?: string
}

const INTEGRATIONS_STORAGE_KEY = 'devconnect_user_integrations'

export function getStoredIntegrations(): ProfileIntegrations {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(INTEGRATIONS_STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch (e) {
    return {}
  }
}

export function saveStoredIntegrations(data: ProfileIntegrations) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(INTEGRATIONS_STORAGE_KEY, JSON.stringify(data))
    window.dispatchEvent(new CustomEvent('integrations:updated', { detail: data }))
  } catch (e) {}
}

interface ModalProps {
  isOpen: boolean
  onClose: () => void
}

export function ProfileIntegrationsModal({ isOpen, onClose }: ModalProps) {
  const [formData, setFormData] = useState<ProfileIntegrations>({})

  useEffect(() => {
    if (isOpen) {
      setFormData(getStoredIntegrations())
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleSave = () => {
    saveStoredIntegrations(formData)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-border/70 pb-3">
          <div>
            <h2 className="text-lg font-bold text-foreground">Integrate Coding Profiles</h2>
            <p className="text-xs text-muted-foreground">Link your LeetCode, GitHub, and social profiles</p>
          </div>
          <button
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="space-y-3.5 max-h-[60vh] overflow-y-auto pr-1">
          <div>
            <label className="text-xs font-semibold flex items-center gap-2 mb-1 text-foreground">
              <Code2 className="size-3.5 text-amber-400" /> LeetCode Username
            </label>
            <input
              type="text"
              placeholder="e.g. alex_rivera"
              value={formData.leetcode || ''}
              onChange={(e) => setFormData({ ...formData, leetcode: e.target.value })}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="text-xs font-semibold flex items-center gap-2 mb-1 text-foreground">
              <FolderGit2 className="size-3.5 text-primary" /> GitHub Username
            </label>
            <input
              type="text"
              placeholder="e.g. octocat"
              value={formData.github || ''}
              onChange={(e) => setFormData({ ...formData, github: e.target.value })}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="text-xs font-semibold flex items-center gap-2 mb-1 text-foreground">
              <Link2 className="size-3.5 text-blue-400" /> LinkedIn Profile / Handle
            </label>
            <input
              type="text"
              placeholder="e.g. in/alexrivera"
              value={formData.linkedin || ''}
              onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="text-xs font-semibold flex items-center gap-2 mb-1 text-foreground">
              <Globe className="size-3.5 text-red-400" /> Codeforces Handle
            </label>
            <input
              type="text"
              placeholder="e.g. tourist"
              value={formData.codeforces || ''}
              onChange={(e) => setFormData({ ...formData, codeforces: e.target.value })}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="text-xs font-semibold flex items-center gap-2 mb-1 text-foreground">
              <ExternalLink className="size-3.5 text-emerald-400" /> HackerRank Handle
            </label>
            <input
              type="text"
              placeholder="e.g. dev_master"
              value={formData.hackerrank || ''}
              onChange={(e) => setFormData({ ...formData, hackerrank: e.target.value })}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border/70 pt-3">
          <Button variant="outline" size="sm" onClick={onClose} className="rounded-xl">
            Cancel
          </Button>
          <Button size="sm" onClick={handleSave} className="rounded-xl font-semibold">
            Save Profiles
          </Button>
        </div>
      </div>
    </div>
  )
}
