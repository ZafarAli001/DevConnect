import { supabase } from './supabase'
import axios from './axios'

export const bookmarksService = {
  getBookmarks: async (page = 1, limit = 20) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data, error } = await supabase
          .from('bookmarks')
          .select('*, posts(*, profiles(*))')
          .eq('user_id', user.id)

        if (!error && data) {
          return { data: { data: { bookmarks: data } } }
        }
      }
    } catch (e) {}

    try {
      return await axios.get('/bookmarks', { params: { page, limit } })
    } catch (e) {
      return { data: { data: { bookmarks: [] } } }
    }
  },

  toggleBookmark: async (postId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: existing } = await supabase
          .from('bookmarks')
          .select('*')
          .eq('user_id', user.id)
          .eq('post_id', postId)

        if (existing && existing.length > 0) {
          await supabase.from('bookmarks').delete().match({ user_id: user.id, post_id: postId })
          return { bookmarked: false }
        } else {
          await supabase.from('bookmarks').insert({ user_id: user.id, post_id: postId })
          return { bookmarked: true }
        }
      }
    } catch (e) {}

    return axios.post(`/bookmarks/${postId}`)
  },
}
