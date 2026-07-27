<div align="center">

# DevConnect 🚀

**A modern social & collaboration platform built for developers, by developers.**

*Share code. Showcase projects. Build communities. In real time.*

[![Next.js](https://img.shields.io/badge/Next.js-16.2.6-black?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19.0-61dafb?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4.0-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-Realtime%20%2B%20Storage-3ecf8e?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](./LICENSE)

[Live Demo](https://dev-connect-omega-lime.vercel.app/) · [Documentation](./PROJECT_DOCUMENTATION.md) · [Report a Bug](https://github.com/ZafarAli001/DevConnect/issues) · [Request Feature](https://github.com/ZafarAli001/DevConnect/issues)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Setup](#environment-setup)
  - [Database Setup](#database-setup)
  - [Running the App](#running-the-app)
- [Project Structure](#project-structure)
- [API Reference](#api-reference)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

DevConnect is a full-stack social platform purpose-built for the developer community. Think of it as a hybrid of GitHub, Twitter/Threads, and Discord — tailored specifically to the needs of software engineers and open-source contributors.

Developers can publish code-rich posts with syntax highlighting, showcase open-source projects, join technology communities, engage in real-time direct messaging, host technical blogs and events, and build a dynamic developer portfolio — all from a single, unified platform.

> **Architecture Note:** DevConnect uses a dual-backend strategy. The primary data layer is **Supabase** (PostgreSQL + Realtime + Storage). An **Express.js** server (`server/`) acts as an optional REST API fallback for environments where a full Node.js backend is preferred. Every service in `lib/` attempts Supabase first, then falls back to the Express API, and finally to safe mock data — ensuring the UI is never broken regardless of backend availability.

---

## Key Features

### 🗞️ Developer Feed
- Paginated infinite-scroll post feed with `IntersectionObserver`
- Rich post composer with auto-growing textarea and real-time image upload to Supabase Storage
- Syntax-highlighted embedded code snippets (`code_snippet` + `language` fields)
- Tab navigation: **For You**, **Following**, **Trending**
- New posts prepended instantly via a custom `post:created` browser event (zero-latency optimistic UI)

### 👥 Community Hubs
- Create, join, and leave developer communities
- Community sub-feeds filtered by `community_id`
- Full role-based moderation: `owner`, `moderator`, `member`
- Member management: promote, demote, and remove members
- Community analytics dashboard and content reporting

### 📂 Project Showcase
- Publish open-source projects with repo URL, live demo link, tech stack tags, and banner images
- Upvote system with real-time count updates
- Browse, filter, and search the community project directory

### 💬 Real-Time Messaging
- One-on-one direct message conversations
- Live message delivery via `postgres_changes` on the `messages` table
- Broadcast typing indicators (`typing` channel events)
- User online/offline presence via Supabase Presence API

### 🖼️ Media Storage
- Drag-and-drop or click-to-upload images
- Uploaded to dedicated Supabase Storage buckets:
  - `avatars` — User profile pictures
  - `posts` — Post media attachments
  - `projects` — Project banners and screenshots
  - `community-images` — Community avatars and banners

### ✍️ Blogs & Events
- Write and publish markdown-formatted technical blog posts
- Create and RSVP to developer hackathons, meetups, and online conferences

### 👤 Developer Profiles
- Skill matrices and technology tags
- GitHub contribution heatmap visualization
- Social links: GitHub, Twitter/X, LinkedIn, personal website
- Experience, education, and certifications timeline

### 🔍 Unified Search
- Cross-entity full-text search across Users, Posts, Projects, Communities, and Technologies

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Next.js 16 Frontend                         │
│              (App Router · React 19 · TypeScript)               │
│                                                                 │
│  ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌──────────────┐  │
│  │  Feed    │  │Communities│  │ Projects │  │  Messages    │  │
│  │  Pages   │  │  Pages    │  │  Pages   │  │  Pages       │  │
│  └──────────┘  └───────────┘  └──────────┘  └──────────────┘  │
│                                                                 │
│  lib/ Service Layer (Supabase-first, Express fallback)          │
│  ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌──────────────┐  │
│  │  posts   │  │communities│  │ storage  │  │  realtime    │  │
│  │ Service  │  │  Service  │  │ Service  │  │  Service     │  │
│  └──────────┘  └───────────┘  └──────────┘  └──────────────┘  │
└────────────────────┬────────────────────┬────────────────────────┘
                     │                    │
           ┌─────────▼──────┐  ┌──────────▼────────┐
           │   Supabase     │  │  Express.js API    │
           │  (Primary)     │  │  (Fallback)        │
           │                │  │                    │
           │ · PostgreSQL   │  │ · /auth            │
           │ · Realtime     │  │ · /posts           │
           │ · Storage      │  │ · /communities     │
           │ · Auth         │  │ · /projects        │
           └────────────────┘  └────────────────────┘
```

### Data Flow

1. **Service Layer** (`lib/*.ts`) tries Supabase SDK first.
2. On failure, retries via the Axios instance pointing to `NEXT_PUBLIC_API_BASE_URL` (default: `http://localhost:4000`).
3. On both failures, returns safe mock/fallback data from `lib/data.ts`.
4. **AuthProvider** wraps the entire application, managing session state, JWT refresh, and Supabase `onAuthStateChange` events.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [Next.js 16](https://nextjs.org) (App Router) |
| **Language** | [TypeScript 5.7](https://www.typescriptlang.org) |
| **UI Library** | [React 19](https://react.dev) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com), `tw-animate-css` |
| **Components** | [shadcn/ui](https://ui.shadcn.com), `@base-ui/react`, `lucide-react` |
| **Database** | [Supabase PostgreSQL](https://supabase.com) |
| **Realtime** | Supabase Realtime (Broadcast + Presence + postgres_changes) |
| **File Storage** | Supabase Storage |
| **Auth** | Supabase Auth (JWT) |
| **HTTP Client** | [Axios](https://axios-http.com) with auto-retry interceptor |
| **Fallback API** | [Express.js 4](https://expressjs.com), `helmet`, `jsonwebtoken`, `mongoose` |
| **Package Manager** | npm / pnpm |

---

## Getting Started

### Prerequisites

- **Node.js** `>= 18.x`
- **npm** `>= 9.x` (or **pnpm** `>= 8.x`)
- A free [Supabase](https://supabase.com) project

### Installation

```bash
# Clone the repository
git clone https://github.com/ZafarAli001/DevConnect.git
cd DevConnect/dev-connect

# Install frontend dependencies
npm install

# (Optional) Install Express server dependencies
cd server && npm install && cd ..
```

### Environment Setup

Copy the example environment file and fill in your values:

```bash
cp .env.example .env.local
```

Open `.env.local` and configure:

```env
# ── Supabase ──────────────────────────────────────────────────────
# Your project URL from: Supabase Dashboard → Settings → API
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co

# Public anon key (safe to expose in the browser)
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Service role key — NEVER expose this in the browser
# Only needed for admin operations (optional)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# ── Express Fallback API ───────────────────────────────────────────
# URL of the Express.js server (leave as-is for local development)
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```

> **Security:** Never commit `.env.local` to version control. It is already listed in `.gitignore`.

### Database Setup

1. Open your [Supabase Dashboard](https://supabase.com/dashboard) and select your project.
2. Navigate to the **SQL Editor** tab.
3. Copy the contents of [`supabase/schema.sql`](./supabase/schema.sql) and click **Run**.

This will create all tables, Row Level Security (RLS) policies, and triggers needed to run DevConnect.

> **Storage Buckets:** In your Supabase dashboard, go to **Storage** and create four public buckets named exactly: `avatars`, `posts`, `projects`, `community-images`.

### Running the App

**Frontend only (recommended for most contributors):**

```bash
npm run dev
# App available at http://localhost:3000
```

**With the Express.js fallback server:**

```bash
# Terminal 1 — Next.js
npm run dev

# Terminal 2 — Express API
cd server
npm run dev
# Server available at http://localhost:4000
```

**Build for production:**

```bash
npm run build
npm start
```

---

## Project Structure

```
dev-connect/
├── app/                          # Next.js 16 App Router pages
│   ├── layout.tsx                # Root layout (AuthProvider wrapper)
│   ├── page.tsx                  # Home — developer feed
│   ├── admin/                    # Platform admin overview
│   ├── ai-studio/                # AI features page
│   ├── blogs/                    # Technical blog list, detail & editor
│   ├── bookmarks/                # Saved posts
│   ├── communities/              # Community discovery, detail & moderation
│   ├── dashboard/                # User stats & analytics dashboard
│   ├── events/                   # Hackathons, meetups, RSVPs
│   ├── explore/                  # Trending tech, repos & communities
│   ├── login/ & signup/          # Auth forms
│   ├── messages/                 # DM conversations & live chat
│   ├── notifications/            # Realtime notification center
│   ├── profile/                  # Developer profile ([username] route)
│   ├── projects/                 # Project showcase & submission
│   ├── search/                   # Unified search results
│   └── settings/                 # Account & profile settings
│
├── components/                   # Reusable React components
│   ├── auth-provider.tsx         # Auth context, session guard & JWT refresh
│   ├── feed.tsx                  # Infinite-scroll post feed
│   ├── post-card.tsx             # Individual post card with interactions
│   ├── post-composer.tsx         # Rich post composer with media upload
│   ├── left-sidebar.tsx          # Main navigation sidebar
│   ├── right-sidebar.tsx         # Trending & suggestions panel
│   ├── top-nav.tsx               # Top navigation bar
│   ├── code-block.tsx            # Syntax-highlighted code display
│   ├── contribution-heatmap.tsx  # GitHub-style activity heatmap
│   ├── profile-header.tsx        # Profile banner & avatar header
│   ├── protected-route.tsx       # Auth guard HOC
│   └── ui/                       # Base design system primitives
│
├── lib/                          # Service & utility layer
│   ├── supabase.ts               # Supabase singleton client + admin client
│   ├── axios.ts                  # Axios instance with auth & token-refresh interceptor
│   ├── authService.ts            # Login, register, logout, session cache
│   ├── postsService.ts           # CRUD for feed posts & likes
│   ├── communitiesService.ts     # Community CRUD, membership & moderation
│   ├── projectsService.ts        # Project showcase CRUD
│   ├── realtimeService.ts        # Supabase Realtime subscriptions
│   ├── storageService.ts         # Supabase Storage upload/download helpers
│   ├── messagesService.ts        # DM conversation & message APIs
│   ├── eventsService.ts          # Events API
│   ├── exploreService.ts         # Explore/trending API
│   ├── bookmarksService.ts       # Bookmark toggle & listing
│   ├── usersService.ts           # User profile & search API
│   ├── aiService.ts              # AI feature integrations
│   ├── utils.ts                  # Shared utility functions
│   └── data.ts                   # Fallback mock datasets
│
├── server/                       # Express.js fallback REST API
│   └── src/
│       ├── server.js             # Server entry point & middleware setup
│       ├── app.js                # Express app factory
│       ├── config/               # Environment & DB connection
│       ├── controllers/          # Route handler functions
│       ├── middleware/           # Auth guard, error handler
│       ├── models/               # Mongoose schemas (MongoDB fallback)
│       ├── repositories/         # Data access layer
│       ├── routes/               # REST route definitions
│       ├── services/             # Business logic layer
│       ├── validators/           # express-validator rules
│       ├── utils/                # Server utilities
│       └── seed/                 # Database seed scripts
│
├── supabase/
│   └── schema.sql                # Full PostgreSQL schema + RLS policies
│
├── public/                       # Static assets
├── .env.example                  # Environment variable template
├── next.config.mjs               # Next.js configuration
├── tsconfig.json                 # TypeScript configuration
└── package.json
```

---

## API Reference

The Express.js fallback server exposes the following REST endpoints, all mounted at `http://localhost:4000`:

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/auth/register` | Create a new user account |
| `POST` | `/auth/login` | Authenticate and receive JWT |
| `POST` | `/auth/logout` | Invalidate session |
| `POST` | `/auth/refresh` | Refresh access token (uses HTTP-only cookie) |
| `GET` | `/auth/me` | Get current authenticated user |
| `GET` | `/posts` | List posts (supports `?page=&limit=`) |
| `POST` | `/posts` | Create a new post |
| `GET` | `/posts/:id` | Get a single post |
| `GET` | `/communities` | List communities |
| `POST` | `/communities` | Create a community |
| `GET` | `/communities/:slug` | Get community details |
| `POST` | `/communities/:slug/join` | Join a community |
| `POST` | `/communities/:slug/leave` | Leave a community |
| `GET` | `/projects` | List project showcase |
| `POST` | `/projects` | Submit a project |
| `GET` | `/search` | Unified search (`?q=`) |
| `GET` | `/notifications` | List user notifications |
| `GET` | `/messages` | List conversations |
| `GET` | `/bookmarks` | List bookmarked posts |
| `POST` | `/bookmarks/:id` | Toggle bookmark on a post |
| `GET` | `/health` | Server health check |

> **Note:** When Supabase is configured, the frontend service layer (`lib/`) calls Supabase directly and bypasses these endpoints entirely.

---

## Contributing

We welcome contributions from the community! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) for:

- Code style and commit message conventions
- How to set up your local development environment
- How to submit a pull request
- Our code of conduct

---

## License

Distributed under the **MIT License**. See [`LICENSE`](./LICENSE) for full details.

---

<div align="center">

Built with ❤️ Gulam Zafar Ali · [⭐ Star us on GitHub](https://github.com/ZafarAli001/DevConnect)

</div>
