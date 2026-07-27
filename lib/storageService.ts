/**
 * @file storageService.ts
 * @description Supabase Storage helpers for DevConnect.
 *
 * Provides a thin, typed wrapper around the Supabase Storage SDK for the
 * four media buckets used across the application. Consumers should always
 * use this service rather than calling `supabase.storage` directly, so that
 * bucket names are centrally managed and error logging is consistent.
 *
 * ## Buckets
 * | Constant                    | Bucket name        | Content                          |
 * |-----------------------------|--------------------|----------------------------------|
 * | `BUCKETS.AVATARS`           | `avatars`          | User profile pictures            |
 * | `BUCKETS.POSTS`             | `posts`            | Feed post image attachments      |
 * | `BUCKETS.PROJECTS`          | `projects`         | Project banners & screenshots    |
 * | `BUCKETS.COMMUNITY_IMAGES`  | `community-images` | Community avatar & banner images |
 *
 * All four buckets must be created as **public** in the Supabase dashboard
 * before media uploads will work. Public buckets allow unauthenticated reads
 * via CDN-backed public URLs.
 */

import { supabase } from './supabase'

/**
 * Map of all Supabase Storage bucket names used in DevConnect.
 * Centralised here so a bucket rename only requires one change.
 */
export const BUCKETS = {
  AVATARS: 'avatars',
  POSTS: 'posts',
  PROJECTS: 'projects',
  COMMUNITY_IMAGES: 'community-images',
} as const

/** Union type of all valid bucket name strings. */
export type BucketType = typeof BUCKETS[keyof typeof BUCKETS]

export const storageService = {
  /**
   * Uploads a file to the specified Supabase Storage bucket.
   *
   * Uses `upsert: true`, meaning an existing file at the same path will be
   * overwritten silently. This is intentional for profile avatar updates where
   * the user may re-upload to the same filename.
   *
   * @param bucket - The target bucket (use a `BUCKETS.*` constant).
   * @param path   - The storage path within the bucket (e.g., `"1234567890_photo.jpg"`).
   * @param file   - The `File` or `Blob` object to upload.
   * @returns      The Supabase upload response data on success.
   * @throws       Re-throws the Supabase storage error on failure.
   */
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

  /**
   * Deletes a file from the specified Supabase Storage bucket.
   *
   * @param bucket - The target bucket (use a `BUCKETS.*` constant).
   * @param path   - The storage path of the file to delete.
   * @returns      The Supabase delete response data on success.
   * @throws       Re-throws the Supabase storage error on failure.
   */
  async deleteFile(bucket: BucketType, path: string) {
    const { data, error } = await supabase.storage.from(bucket).remove([path])
    if (error) {
      console.error(`Storage delete error (${bucket}/${path}):`, error)
      throw error
    }
    return data
  },

  /**
   * Returns the public CDN URL for a file in a public bucket.
   *
   * This is a synchronous operation — no network request is made. The URL
   * is constructed deterministically from the bucket name and file path.
   *
   * @param bucket - The target bucket (must be configured as public).
   * @param path   - The storage path of the file.
   * @returns      The fully-qualified public URL string.
   */
  getPublicUrl(bucket: BucketType, path: string) {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path)
    return data.publicUrl
  },

  /**
   * Generates a time-limited signed URL for private bucket access.
   *
   * Useful if you ever change a bucket from public to private — signed URLs
   * allow temporary authenticated access without exposing the full path.
   *
   * @param bucket    - The target bucket.
   * @param path      - The storage path of the file.
   * @param expiresIn - Validity duration in seconds (default: 3600 = 1 hour).
   * @returns         The signed URL string.
   * @throws          Re-throws the Supabase storage error on failure.
   */
  async getSignedUrl(bucket: BucketType, path: string, expiresIn = 3600) {
    const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn)
    if (error) {
      console.error(`Storage signed URL error (${bucket}/${path}):`, error)
      throw error
    }
    return data.signedUrl
  },
}
