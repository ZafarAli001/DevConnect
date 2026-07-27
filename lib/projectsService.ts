import { supabase } from './supabase'
import axios from './axios'
import { featuredProjects as mockProjects } from './data'

export const projectsService = {
  getProjects: async (page = 1, limit = 20) => {
    try {
      const from = (page - 1) * limit
      const to = from + limit - 1
      const { data, error } = await supabase
        .from('projects')
        .select('*, profiles(username, avatar_url)')
        .range(from, to)

      if (!error && data && data.length > 0) {
        return { data: { data: { projects: data } } }
      }
    } catch (e) {}

    try {
      return await axios.get('/projects', { params: { page, limit } })
    } catch (e) {}

    return { data: { data: { projects: mockProjects } } }
  },

  getProject: async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*, profiles(*)')
        .eq('id', id)
        .single()

      if (!error && data) {
        return { data: { data: { project: data } } }
      }
    } catch (e) {}

    try {
      return await axios.get(`/projects/${id}`)
    } catch (e) {}

    const match = mockProjects.find((p: any) => p.id === id) || mockProjects[0]
    return { data: { data: { project: match } } }
  },

  createProject: async (data: any) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: proj, error } = await supabase.from('projects').insert({
          owner_id: user.id,
          title: data.title,
          description: data.description,
          repo_url: data.repo_url || data.githubUrl,
          demo_url: data.demo_url || data.liveUrl,
          tech_stack: data.tech_stack || data.tags || [],
        }).select().single()

        if (!error && proj) return { data: proj }
      }
    } catch (e) {}

    return axios.post('/projects', data)
  },

  updateProject: (id: string, data: any) => axios.put(`/projects/${id}`, data),
  deleteProject: (id: string) => axios.delete(`/projects/${id}`),
  searchProjects: (q: string) => axios.get('/projects/search', { params: { q } }),
  getTrending: () => axios.get('/projects/trending'),
}
