import axios from './axios'
import { trendingTech, featuredProjects } from './data'

export async function getExploreOverview() {
  try {
    const resp = await axios.get('/explore/trending')
    const resData = resp.data?.data || resp.data
    if (resData && (resData.techs?.length || resData.communities?.length || resData.projects?.length)) {
      return resData
    }
  } catch (err) {
    // API fallback
  }

  return {
    techs: trendingTech,
    communities: [
      { id: '1', name: 'React & Next.js Developers', description: 'Everything React, Next.js App Router, and Server Components', members: 48200 },
      { id: '2', name: 'Rust Systems Engineering', description: 'Systems programming, WebAssembly, and low-level performance', members: 31700 },
      { id: '3', name: 'AI & LLM Builders', description: 'Building autonomous agents, RAG pipelines, and AI apps', members: 29100 },
    ],
    projects: featuredProjects,
  }
}

export async function getExploreCommunities() {
  try {
    const resp = await axios.get('/explore/communities')
    const list = resp.data?.data?.communities || resp.data?.communities
    if (Array.isArray(list) && list.length > 0) return list
  } catch (err) {}

  return [
    { id: '1', name: 'React & Next.js Developers', description: 'Everything React, Next.js App Router, and Server Components', members: 48200 },
    { id: '2', name: 'Rust Systems Engineering', description: 'Systems programming, WebAssembly, and low-level performance', members: 31700 },
  ]
}

export async function getExploreProjects() {
  try {
    const resp = await axios.get('/explore/projects')
    const list = resp.data?.data?.projects || resp.data?.projects
    if (Array.isArray(list) && list.length > 0) return list
  } catch (err) {}

  return featuredProjects
}
