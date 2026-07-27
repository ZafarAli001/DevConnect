'use client'

import { useRef, useState } from 'react'
import { Code2, ImageIcon, FolderGit2, X, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/components/auth-provider'
import { createPost } from '@/lib/postsService'
import { storageService, BUCKETS } from '@/lib/storageService'
import { useRouter } from 'next/navigation'
import { UserAvatar } from '@/components/ui/user-avatar'

export function PostComposer() {
  const auth = useAuth()
  const router = useRouter()
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const [uploadingMedia, setUploadingMedia] = useState(false)
  const [attachedImage, setAttachedImage] = useState<string | null>(null)

  const autoGrow = () => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingMedia(true)
    try {
      const fileName = `${Date.now()}_${file.name.replace(/\s+/g, '_')}`
      await storageService.uploadFile(BUCKETS.POSTS, fileName, file)
      const publicUrl = storageService.getPublicUrl(BUCKETS.POSTS, fileName)
      setAttachedImage(publicUrl)
    } catch (err) {
      console.error('File upload failed:', err)
    } finally {
      setUploadingMedia(false)
    }
  }

  async function handlePost() {
    if (!auth.user) return router.push('/login')
    if (!value.trim() && !attachedImage) return
    setLoading(true)
    try {
      const payload = {
        content: value.trim(),
        tags: [],
        mediaUrls: attachedImage ? [attachedImage] : [],
      }
      const post = await createPost(payload, auth.user)
      try {
        window.dispatchEvent(new CustomEvent('post:created', { detail: post }))
      } catch (e) {}
      setValue('')
      setAttachedImage(null)
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
      }
    } catch (e) {
      console.error('Failed to post:', e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="sticky top-16 z-30 border-b border-border/70 bg-background/70 px-1 py-4 backdrop-blur-xl">
      <div className="rounded-3xl border border-border bg-card p-4">
        <div className="flex gap-3.5">
          <UserAvatar
            src={auth.user?.avatar_url || auth.user?.avatar}
            name={auth.user?.full_name || auth.user?.name}
            username={auth.user?.username}
            className="size-11 shrink-0 rounded-full object-cover"
          />
          <div className="flex-1">
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => {
                setValue(e.target.value)
                autoGrow()
              }}
              rows={1}
              placeholder={auth.user ? "Share code, a project, or what you're building…" : 'Sign in to post…'}
              className="w-full resize-none bg-transparent pt-2 text-[0.95rem] leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
            />

            {uploadingMedia && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
                <Loader2 className="size-4 animate-spin text-primary" /> Uploading image to Supabase Storage...
              </div>
            )}

            {attachedImage && (
              <div className="relative mt-2 max-w-sm rounded-xl overflow-hidden border border-border">
                <img src={attachedImage} alt="Attached upload" className="w-full h-40 object-cover" />
                <button
                  onClick={() => setAttachedImage(null)}
                  className="absolute top-2 right-2 bg-black/70 text-white rounded-full p-1 hover:bg-black"
                >
                  <X className="size-4" />
                </button>
              </div>
            )}

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />

            <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-3">
              <div className="flex items-center gap-0.5">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Add image"
                  title="Upload image to Supabase"
                  className="flex size-9 items-center justify-center rounded-xl text-primary transition-colors hover:bg-primary/10"
                >
                  <ImageIcon className="size-5" />
                </button>
                <button
                  aria-label="Add code"
                  className="flex size-9 items-center justify-center rounded-xl text-primary transition-colors hover:bg-primary/10"
                >
                  <Code2 className="size-5" />
                </button>
                <button
                  aria-label="Attach project"
                  className="flex size-9 items-center justify-center rounded-xl text-primary transition-colors hover:bg-primary/10"
                >
                  <FolderGit2 className="size-5" />
                </button>
              </div>
              <Button
                onClick={handlePost}
                disabled={(!value.trim() && !attachedImage) || loading || uploadingMedia}
                className="h-9 rounded-xl px-5 font-semibold hover:bg-primary/90"
              >
                {loading ? 'Posting…' : 'Post'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
