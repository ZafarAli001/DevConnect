'use client'

import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import axios from '@/lib/axios'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/components/auth-provider'

interface Project {
  _id: string
  title: string
  description: string
  tags: string[]
  stars: number
  repoUrl: string
  featured: boolean
  ownerId: string
}

export default function ProjectDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const res = await axios.get(`/projects/${id}`)
        setProject(res.data?.data?.project)
      } catch (err) {
        console.error('Failed to fetch project:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchProject()
  }, [id])

  if (loading) {
    return <div className="flex justify-center py-20">Loading...</div>
  }

  if (!project) {
    return <div className="flex justify-center py-20">Project not found</div>
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-10">
        <div className="mb-8">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold mb-2">{project.title}</h1>
              <p className="text-muted-foreground">{project.description}</p>
            </div>
            {project.featured && (
              <span className="bg-yellow-500/20 text-yellow-500 px-3 py-1 rounded-full text-sm">
                Featured
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
            <span>⭐ {project.stars} stars</span>
            {project.tags && project.tags.length > 0 && (
              <div className="flex gap-2">
                {project.tags.map((tag: string) => (
                  <span key={tag} className="bg-muted px-2 py-1 rounded">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
            >
              View Repository
            </a>
          )}
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-xl font-bold mb-4">About</h2>
            <div className="border rounded-lg p-6">
              <p className="text-muted-foreground">
                {project.description || 'No description provided.'}
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4">Contributors</h2>
            <div className="border rounded-lg p-6 text-center text-muted-foreground">
              Contributors will be listed here
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
