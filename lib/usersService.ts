import { supabase } from './supabase'
import axios from './axios'

export const usersService = {
  getProfileByUsername: async (username: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single()

      if (!error && data) {
        return { data: { data: { user: data } } }
      }
    } catch (e) {}

    try {
      return await axios.get(`/users/${username}`)
    } catch (e) {
      return { data: { data: { user: null } } }
    }
  },

  updateProfile: async (data: any) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: updated, error } = await supabase
          .from('profiles')
          .update({
            full_name: data.full_name || data.name,
            bio: data.bio,
            location: data.location,
            website: data.website,
            github_url: data.github_url || data.githubUrl,
            twitter_url: data.twitter_url || data.twitterUrl,
            linkedin_url: data.linkedin_url || data.linkedinUrl,
            skills: data.skills || [],
            updated_at: new Date().toISOString(),
          })
          .eq('id', user.id)
          .select()
          .single()

        if (!error && updated) return { data: updated }
      }
    } catch (e) {}

    return axios.put('/users/me', data)
  },

  searchUsers: async (q: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .ilike('username', `%${q}%`)

      if (!error && data) return { data: { users: data } }
    } catch (e) {}

    return axios.get('/users/search', { params: { q } })
  },
}
