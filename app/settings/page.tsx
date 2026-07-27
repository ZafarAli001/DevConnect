'use client'

import React, { useState, useEffect } from 'react'
import { useAuth } from '@/components/auth-provider'
import { usersService } from '@/lib/usersService'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

export default function SettingsPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    email: '',
  })

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        bio: user.bio || '',
        email: user.email || '',
      })
    }
  }, [user])

  if (!user) {
    return <div className="flex justify-center py-20">Sign in to access settings</div>
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      await usersService.updateProfile(formData)
      alert('Profile updated successfully')
    } catch (err) {
      console.error('Failed to update profile:', err)
      alert('Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-10 max-w-2xl">
        <h1 className="text-3xl font-bold mb-8">Settings</h1>

        <div className="space-y-6">
          <div>
            <label className="text-sm font-bold block mb-2">Name</label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Your name"
            />
          </div>

          <div>
            <label className="text-sm font-bold block mb-2">Bio</label>
            <Textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder="Tell us about yourself"
              rows={4}
            />
          </div>

          <div>
            <label className="text-sm font-bold block mb-2">Email</label>
            <Input
              value={formData.email}
              disabled
              type="email"
              placeholder="Your email"
            />
          </div>

          <Button
            onClick={handleSave}
            disabled={loading}
            className="w-full"
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>

          <hr className="my-8" />

          <div>
            <h2 className="text-xl font-bold mb-4">Account Settings</h2>
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                Change Password
              </Button>
              <Button variant="outline" className="w-full justify-start">
                Appearance
              </Button>
              <Button variant="outline" className="w-full justify-start">
                Privacy & Security
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
