import axios from './axios'

export const aiService = {
  profileAssistant: (prompt: string) =>
    axios.post('/ai/profile-assistant', { prompt }),

  readmeGenerator: (projectDescription: string) =>
    axios.post('/ai/readme-generator', { projectDescription }),

  documentationGenerator: (code: string) =>
    axios.post('/ai/documentation-generator', { code }),

  roadmapGenerator: (goal: string) =>
    axios.post('/ai/roadmap-generator', { goal }),

  blogGenerator: (topic: string) =>
    axios.post('/ai/blog-generator', { topic }),

  getHistory: (page = 1, limit = 20) =>
    axios.get('/ai/history', { params: { page, limit } }),
}
