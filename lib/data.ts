export type Author = {
  name: string
  username: string
  avatar: string
  verified?: boolean
}

export type CodeBlock = {
  type: 'code'
  language: string
  filename?: string
  code: string
}

export type ProjectCard = {
  type: 'project'
  title: string
  description: string
  tags: string[]
  stars: number
  href: string
}

export type RepoCard = {
  type: 'repo'
  owner: string
  name: string
  description: string
  language: string
  languageColor: string
  stars: string
  forks: string
}

export type ImageBlock = {
  type: 'image'
  src: string
  alt: string
}

export type PostAttachment = CodeBlock | ProjectCard | RepoCard | ImageBlock

export type Post = {
  id: string
  author: Author
  time: string
  content: string
  tags: string[]
  attachment?: PostAttachment
  likes: number
  comments: number
  reposts: number
  liked?: boolean
  bookmarked?: boolean
}

export const currentUser: Author = {
  name: 'Alex Rivera',
  username: 'alexrivera',
  avatar: '/avatars/dev-5.png',
  verified: true,
}

export const posts: Post[] = [
  {
    id: '1',
    author: {
      name: 'Maya Chen',
      username: 'mayacodes',
      avatar: '/avatars/dev-2.png',
      verified: true,
    },
    time: '2h',
    content:
      'Finally shipped a tiny hook that debounces any value without the usual re-render headaches. Clean, typed, and zero dependencies. Sharing it below 👇',
    tags: ['React', 'TypeScript', 'Hooks'],
    attachment: {
      type: 'code',
      language: 'ts',
      filename: 'use-debounced-value.ts',
      code: `import { useEffect, useState } from "react"

export function useDebouncedValue<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])

  return debounced
}`,
    },
    likes: 1248,
    comments: 86,
    reposts: 142,
    liked: true,
  },
  {
    id: '2',
    author: {
      name: 'Jordan Blake',
      username: 'jblake',
      avatar: '/avatars/dev-1.png',
      verified: true,
    },
    time: '4h',
    content:
      'Been heads down for three weeks building this. Introducing Fluxel — a self-hostable, real-time analytics engine that ingests a million events a second on a single node. Would love feedback from the community.',
    tags: ['Rust', 'Analytics', 'OpenSource'],
    attachment: {
      type: 'project',
      title: 'Fluxel Analytics',
      description:
        'Blazing-fast, self-hostable real-time analytics. Privacy-first, single binary, no external dependencies.',
      tags: ['Rust', 'WebAssembly', 'ClickHouse'],
      stars: 3420,
      href: 'github.com/jblake/fluxel',
    },
    likes: 2890,
    comments: 214,
    reposts: 388,
  },
  {
    id: '3',
    author: {
      name: 'Priya Nair',
      username: 'priyabuilds',
      avatar: '/avatars/dev-6.png',
    },
    time: '6h',
    content:
      'Redesigned my analytics dashboard over the weekend. Went all-in on a dark, spacious layout with a single accent color. Sometimes less really is more.',
    tags: ['Design', 'Frontend', 'UI'],
    attachment: {
      type: 'image',
      src: '/posts/dashboard-ui.png',
      alt: 'A modern dark-mode analytics dashboard with charts and metric cards',
    },
    likes: 964,
    comments: 47,
    reposts: 51,
    bookmarked: true,
  },
  {
    id: '4',
    author: {
      name: 'Dev Sharma',
      username: 'devsharma',
      avatar: '/avatars/dev-3.png',
      verified: true,
    },
    time: '9h',
    content:
      'If you are building agents in 2026 and not streaming tool calls, you are leaving so much UX on the table. Star this repo — it is the cleanest reference implementation I have found.',
    tags: ['AI', 'Agents', 'TypeScript'],
    attachment: {
      type: 'repo',
      owner: 'vercel',
      name: 'ai',
      description:
        'The AI Toolkit for TypeScript. Build AI-powered applications with React, Svelte, Vue, and Node.js.',
      language: 'TypeScript',
      languageColor: '#3178c6',
      stars: '11.2k',
      forks: '1.8k',
    },
    likes: 1720,
    comments: 133,
    reposts: 296,
  },
  {
    id: '5',
    author: {
      name: 'Sofia Meyer',
      username: 'sofiam',
      avatar: '/avatars/dev-4.png',
    },
    time: '12h',
    content:
      'Reminder: your git history is documentation. Write commit messages your future self will thank you for. "fix stuff" is not a commit message.',
    tags: ['Git', 'BestPractices'],
    likes: 4103,
    comments: 512,
    reposts: 901,
  },
  {
    id: '6',
    author: {
      name: 'Maya Chen',
      username: 'mayacodes',
      avatar: '/avatars/dev-2.png',
      verified: true,
    },
    time: '1d',
    content:
      'Hot take: the best performance optimization is the code you never write. Measure first, then optimize the one thing that actually matters.',
    tags: ['Performance', 'Engineering'],
    likes: 2044,
    comments: 178,
    reposts: 233,
  },
]

export const trendingTech = [
  { rank: 1, tag: 'Next.js 16', posts: '48.2k posts' },
  { rank: 2, tag: 'Rust', posts: '31.7k posts' },
  { rank: 3, tag: 'AI Agents', posts: '29.1k posts' },
  { rank: 4, tag: 'TypeScript', posts: '22.5k posts' },
  { rank: 5, tag: 'WebGPU', posts: '14.8k posts' },
]

export const suggestedDevs: Author[] = [
  { name: 'Lena Vasquez', username: 'lenacodes', avatar: '/avatars/dev-4.png', verified: true },
  { name: 'Omar Farid', username: 'omarf', avatar: '/avatars/dev-3.png' },
  { name: 'Grace Liu', username: 'graceliu', avatar: '/avatars/dev-2.png', verified: true },
]

export const hackathons = [
  { name: 'AI Agents Global', date: 'Aug 2', prize: '$50k', tag: 'Online' },
  { name: 'Rust Systems Jam', date: 'Aug 14', prize: '$25k', tag: 'Hybrid' },
  { name: 'Frontend Masters', date: 'Sep 1', prize: '$15k', tag: 'In person' },
]

export const leaderboard = [
  { rank: 1, name: 'Maya Chen', username: 'mayacodes', avatar: '/avatars/dev-2.png', points: 9820 },
  { rank: 2, name: 'Jordan Blake', username: 'jblake', avatar: '/avatars/dev-1.png', points: 8710 },
  { rank: 3, name: 'Dev Sharma', username: 'devsharma', avatar: '/avatars/dev-3.png', points: 8140 },
]

export const trendingRepos = [
  { owner: 'shadcn', name: 'ui', stars: '2.1k', language: 'TypeScript', color: '#3178c6' },
  { owner: 'oven-sh', name: 'bun', stars: '1.4k', language: 'Zig', color: '#ec915c' },
  { owner: 'huggingface', name: 'transformers', stars: '980', language: 'Python', color: '#3572A5' },
]

// ---- Profile page data ----

export const profile = {
  name: 'Maya Chen',
  username: 'mayacodes',
  avatar: '/avatars/dev-2.png',
  cover: '/profile/cover.png',
  verified: true,
  pronouns: 'she/her',
  role: 'Staff Software Engineer',
  company: 'Vercel',
  location: 'San Francisco, CA',
  website: 'mayachen.dev',
  joined: 'Joined March 2019',
  bio: 'Staff engineer building developer tools and design systems. I write about TypeScript, performance, and the craft of shipping software. Ex-Stripe. Open source maintainer.',
  followers: '48.2k',
  following: '892',
  posts: '2,140',
  openToWork: true,
  openToCollab: true,
  skills: [
    'TypeScript',
    'React',
    'Next.js',
    'Rust',
    'Node.js',
    'PostgreSQL',
    'GraphQL',
    'Systems Design',
    'Performance',
    'Design Systems',
  ],
  techStack: [
    { name: 'TypeScript', color: '#3178c6' },
    { name: 'React', color: '#61dafb' },
    { name: 'Rust', color: '#dea584' },
    { name: 'Go', color: '#00add8' },
    { name: 'PostgreSQL', color: '#336791' },
    { name: 'Python', color: '#3572A5' },
  ],
  github: {
    username: 'mayacodes',
    repos: 142,
    stars: '18.4k',
    followers: '9.2k',
    contributions: '3,847',
  },
  leetcode: {
    rating: 2340,
    rank: 'Guardian',
    solved: 812,
  },
  hackerrank: {
    stars: 5,
    badge: 'Gold',
    rank: 'Top 1%',
  },
  socials: [
    { label: 'GitHub', handle: 'mayacodes', kind: 'github' as const, href: '#' },
    { label: 'LinkedIn', handle: 'in/mayachen', kind: 'linkedin' as const, href: '#' },
    { label: 'X', handle: '@mayacodes', kind: 'x' as const, href: '#' },
    { label: 'Website', handle: 'mayachen.dev', kind: 'link' as const, href: '#' },
  ],
}

export const featuredProjects = [
  {
    title: 'Fluxel Analytics',
    description:
      'A blazing-fast, self-hostable real-time analytics engine. Privacy-first, single binary, ingests 1M events/sec.',
    tags: ['Rust', 'WebAssembly', 'ClickHouse'],
    stars: '3.4k',
    forks: '288',
    language: 'Rust',
    languageColor: '#dea584',
  },
  {
    title: 'type-safe-router',
    description:
      'End-to-end type-safe routing for React apps. Zero-config, tiny footprint, full inference across params and search.',
    tags: ['TypeScript', 'React', 'DX'],
    stars: '5.1k',
    forks: '412',
    language: 'TypeScript',
    languageColor: '#3178c6',
  },
  {
    title: 'ds-tokens',
    description:
      'A design token pipeline that syncs Figma variables to CSS, Tailwind, and native platforms in one command.',
    tags: ['Design Systems', 'Node.js', 'CLI'],
    stars: '2.2k',
    forks: '176',
    language: 'TypeScript',
    languageColor: '#3178c6',
  },
]

export const certifications = [
  { title: 'AWS Certified Solutions Architect', issuer: 'Amazon Web Services', year: '2024' },
  { title: 'Google Cloud Professional', issuer: 'Google Cloud', year: '2023' },
  { title: 'Certified Kubernetes Administrator', issuer: 'CNCF', year: '2023' },
]

// Pre-computed contribution heatmap: 53 weeks x 7 days
// Computed once at build time — avoids repeated Math.sin calls on every import
function _buildContributionData(): number[][] {
  const result: number[][] = []
  for (let w = 0; w < 53; w++) {
    const week: number[] = []
    for (let d = 0; d < 7; d++) {
      const seed = (w * 7 + d) * 2654435761
      const pseudo = (seed % 100) / 100
      const wave = Math.sin(w / 6) * 0.5 + 0.5
      const v = pseudo * wave
      if (v < 0.25) week.push(0)
      else if (v < 0.45) week.push(1)
      else if (v < 0.65) week.push(2)
      else if (v < 0.82) week.push(3)
      else week.push(4)
    }
    result.push(week)
  }
  return result
}

export const contributionData: number[][] = _buildContributionData()
