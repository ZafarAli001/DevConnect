const Technology = require('../models/Technology')
const Community = require('../models/Community')
const Project = require('../models/Project')
const User = require('../models/User')
const Post = require('../models/Post')
const Blog = require('../models/Blog')
const Event = require('../models/Event')

async function seedIfEmpty() {
  try {
    const techCount = await Technology.countDocuments()
    const commCount = await Community.countDocuments()
    const projCount = await Project.countDocuments()
    const userCount = await User.countDocuments()
    const postCount = await Post.countDocuments()
    const blogCount = await Blog.countDocuments()
    const eventCount = await Event.countDocuments()

    if (!userCount) {
      console.log('Seeding default user...')
      const bcrypt = require('bcryptjs')
      const hash = await bcrypt.hash('password123', 10)
      await User.create({
        name: 'Maya Developer',
        username: 'maya',
        email: 'maya@example.com',
        passwordHash: hash,
        avatar: '',
        bio: 'Frontend engineer & open source enthusiast',
        role: 'admin',
        verified: true,
        skills: ['React', 'TypeScript', 'Node.js', 'MongoDB'],
        location: 'San Francisco, CA',
        github: 'https://github.com/maya',
        linkedin: 'https://linkedin.com/in/maya',
        experience: [{
          title: 'Senior Frontend Engineer',
          company: 'Tech Corp',
          startDate: new Date('2022-01-01'),
          endDate: null,
          description: 'Leading frontend development team',
        }],
        education: [{
          school: 'MIT',
          degree: 'BS Computer Science',
          field: 'Computer Science',
          startDate: new Date('2014-09-01'),
          endDate: new Date('2018-05-01'),
        }],
      })
    }

    if (!techCount) {
      console.log('Seeding technologies...')
      const techs = [
        { tag: 'react', rank: 1, postsCount: 1200 },
        { tag: 'vite', rank: 2, postsCount: 400 },
        { tag: 'tailwind', rank: 3, postsCount: 850 },
        { tag: 'framer-motion', rank: 4, postsCount: 300 },
        { tag: 'nodejs', rank: 5, postsCount: 900 },
        { tag: 'typescript', rank: 6, postsCount: 750 },
        { tag: 'python', rank: 7, postsCount: 1100 },
        { tag: 'mongodb', rank: 8, postsCount: 500 },
        { tag: 'graphql', rank: 9, postsCount: 350 },
        { tag: 'nextjs', rank: 10, postsCount: 600 },
      ]
      await Technology.insertMany(techs)
    }

    if (!commCount) {
      console.log('Seeding communities...')
      const comms = [
        {
          name: 'Frontend Developers',
          slug: 'frontend-developers',
          description: 'A community for frontend engineers to share tips, projects, and jobs.',
          tags: ['frontend', 'react', 'css', 'javascript'],
          banner: '',
          avatar: '',
          rules: ['Be respectful', 'No spam', 'Stay on topic'],
          memberCount: 1250,
          creatorId: 'default',
        },
        {
          name: 'Open Source',
          slug: 'open-source',
          description: 'Discuss open source projects, contributions, and maintainership.',
          tags: ['opensource', 'community', 'github'],
          memberCount: 820,
          creatorId: 'default',
        },
        {
          name: 'Full Stack Developers',
          slug: 'fullstack-developers',
          description: 'For developers who work across the entire stack.',
          tags: ['fullstack', 'nodejs', 'react', 'database'],
          memberCount: 2100,
          creatorId: 'default',
        },
        {
          name: 'Machine Learning',
          slug: 'machine-learning',
          description: 'AI and ML discussions, projects, and research.',
          tags: ['ai', 'ml', 'python', 'tensorflow'],
          memberCount: 1800,
          creatorId: 'default',
        },
      ]
      await Community.insertMany(comms)
    }

    if (!projCount) {
      console.log('Seeding projects...')
      const projects = [
        {
          title: 'DevConnect',
          description: 'A platform to connect developers, share projects and collaborate.',
          tags: ['react', 'nodejs', 'mongodb', 'typescript'],
          stars: 420,
          featured: true,
          repoUrl: 'https://github.com/devconnect/platform',
          ownerId: 'default',
        },
        {
          title: 'Lightweight UI Kit',
          description: 'A collection of accessible UI components built with React and Tailwind.',
          tags: ['ui', 'components', 'tailwind', 'react'],
          stars: 210,
          featured: false,
          repoUrl: 'https://github.com/ui-kit/lightweight',
          ownerId: 'default',
        },
        {
          title: 'API Gateway',
          description: 'High-performance API gateway with rate limiting and caching.',
          tags: ['nodejs', 'api', 'microservices', 'redis'],
          stars: 580,
          featured: true,
          repoUrl: 'https://github.com/api-gateway/core',
          ownerId: 'default',
        },
        {
          title: 'CLI Tools Collection',
          description: 'Useful CLI tools for developers to boost productivity.',
          tags: ['cli', 'tools', 'productivity', 'nodejs'],
          stars: 340,
          featured: false,
          repoUrl: 'https://github.com/cli-tools/collection',
          ownerId: 'default',
        },
      ]
      await Project.insertMany(projects)
    }

    if (!postCount) {
      console.log('Seeding posts...')
      const posts = [
        {
          author: {
            id: 'default',
            name: 'Maya Developer',
            username: 'maya',
            avatar: '',
          },
          time: '2h ago',
          content: 'Just shipped a new feature in DevConnect! Check out the improved search functionality. #devconnect #react',
          tags: ['devconnect', 'react'],
          likes: 42,
          comments: 8,
          reposts: 5,
        },
        {
          author: {
            id: 'default',
            name: 'Maya Developer',
            username: 'maya',
            avatar: '',
          },
          time: '5h ago',
          content: 'Working on a new open source project. It\'s a CLI tool for managing multiple git repositories. Stay tuned! #opensource #git',
          tags: ['opensource', 'git'],
          likes: 28,
          comments: 12,
          reposts: 3,
        },
        {
          author: {
            id: 'default',
            name: 'Maya Developer',
            username: 'maya',
            avatar: '',
          },
          time: '1d ago',
          content: 'Great discussion in the Frontend Developers community today about CSS Grid vs Flexbox. What do you think? #css #frontend',
          tags: ['css', 'frontend'],
          likes: 56,
          comments: 34,
          reposts: 8,
        },
      ]
      await Post.insertMany(posts)
    }

    if (!blogCount) {
      console.log('Seeding blogs...')
      const blogs = [
        {
          title: 'Getting Started with React Server Components',
          slug: 'getting-started-react-server-components',
          authorId: 'default',
          excerpt: 'Learn how to use React Server Components to build faster applications.',
          content: `# Getting Started with React Server Components

React Server Components are a new feature that allows you to render components on the server. This can lead to better performance and smaller bundle sizes.

## What are Server Components?

Server Components are rendered on the server and sent to the client as HTML. They don't include JavaScript in the client bundle, which means faster initial page loads.

## Benefits

- Reduced bundle size
- Faster initial page load
- Direct access to backend resources
- Better SEO

## Getting Started

To use Server Components, you need to use Next.js 13 or later with the App Router.

\`\`\`tsx
// app/page.tsx
async function getData() {
  const res = await fetch('https://api.example.com/data')
  return res.json()
}

export default async function Page() {
  const data = await getData()
  return <div>{data}</div>
}
\`\`\`

Start building with Server Components today!`,
          tags: ['react', 'nextjs', 'tutorial'],
        },
        {
          title: '10 TypeScript Tips for Better Code',
          slug: 'typescript-tips-better-code',
          authorId: 'default',
          excerpt: 'Improve your TypeScript code with these essential tips and best practices.',
          content: `# 10 TypeScript Tips for Better Code

TypeScript can significantly improve your JavaScript development. Here are 10 tips to write better TypeScript code.

## 1. Use Strict Mode

Always enable strict mode in your tsconfig.json for better type checking.

## 2. Avoid 'any'

Use specific types instead of 'any' to maintain type safety.

## 3. Use Interfaces for Object Shapes

Interfaces are great for defining object shapes.

## 4. Use Type Aliases for Unions

Type aliases work well for union types and complex types.

## 5. Leverage Utility Types

TypeScript provides many utility types like Partial, Pick, and Omit.

Continue reading for more tips...`,
          tags: ['typescript', 'javascript', 'best-practices'],
        },
      ]
      await Blog.insertMany(blogs)
    }

    if (!eventCount) {
      console.log('Seeding events...')
      const now = new Date()
      const events = [
        {
          title: 'React Conference 2026',
          description: 'The biggest React conference of the year featuring talks from core team members and community leaders.',
          start: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
          end: new Date(now.getTime() + 32 * 24 * 60 * 60 * 1000),
          location: 'San Francisco, CA',
          tags: ['react', 'conference', 'webdev'],
        },
        {
          title: 'Open Source Summit',
          description: 'A summit for open source contributors and maintainers to collaborate and share knowledge.',
          start: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000),
          end: new Date(now.getTime() + 47 * 24 * 60 * 60 * 1000),
          location: 'Virtual',
          tags: ['opensource', 'community', 'collaboration'],
        },
        {
          title: 'JavaScript Meetup - Advanced Patterns',
          description: 'Monthly meetup discussing advanced JavaScript patterns and best practices.',
          start: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
          end: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
          location: 'New York, NY',
          tags: ['javascript', 'meetup', 'patterns'],
        },
      ]
      await Event.insertMany(events)
    }

    console.log('Seeding complete')
  } catch (err) {
    console.error('Seeding error', err)
  }
}

module.exports = { seedIfEmpty }
