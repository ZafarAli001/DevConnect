import { supabase } from './supabase'

export const BUCKETS = {
  AVATARS: 'avatars',
  POSTS: 'posts',
  PROJECTS: 'projects',
  COMMUNITY_IMAGES: 'community-images',
} as const

export type BucketType = typeof BUCKETS[keyof typeof BUCKETS]

export const storageService = {
  async uploadFile(bucket: BucketType, path: string, file: File | Blob) {
    const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
      upsert: true,
    })
    if (error) {
      console.error(`Storage upload error (${bucket}/${path}):`, error)
      throw error
    }
    return data
  },

  async deleteFile(bucket: BucketType, path: string) {
    const { data, error } = await supabase.storage.from(bucket).remove([path])
    if (error) {
      console.error(`Storage delete error (${bucket}/${path}):`, error)
      throw error
    }
    return data
  },

  getPublicUrl(bucket: BucketType, path: string) {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path)
    return data.publicUrl
  },

  async getSignedUrl(bucket: BucketType, path: string, expiresIn = 3600) {
    const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn)
    if (error) {
      console.error(`Storage signed URL error (${bucket}/${path}):`, error)
      throw error
    }
    return data.signedUrl
  },
}
