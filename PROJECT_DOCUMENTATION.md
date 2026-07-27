# DevConnect — End-to-End Project Documentation

**Version:** 1.0.0  
**Last Updated:** 2026-07-26  
**Platform Status:** Production-Ready (100% Core Features Completed)

---

## 📖 1. Executive Summary & Product Vision

**DevConnect** is a modern, high-performance social and collaboration platform custom-built for software engineers, open-source maintainers, and tech communities. Inspired by modern developer platforms like GitHub, Threads, Discord, and LinkedIn, DevConnect brings together project showcases, developer feeds, community management, technical blogging, event hosting, direct real-time messaging, and interactive developer portfolio profiles.

### Core Value Propositions
- **Developer-Centric Content**: Code syntax highlighting, repository cards, and live demo links embedded directly into feed posts.
- **Community Hubs**: Moderation tools, role promotions (`owner`, `moderator`, `member`), community-specific sub-feeds, and analytics.
- **Real-Time Communication**: Instant chat, broadcast typing status, and user online presence powered by Supabase Realtime.
- **Cloud Media Storage**: Drag-and-drop media upload to Supabase Storage buckets (`avatars`, `posts`, `projects`, `community-images`).
- **Developer Profiles**: Skill matrices, contribution heatmaps, GitHub/LeetCode stats, and social handles.

---

## 🛠️ 2. Technology Stack

### Frontend Architecture
- **Framework**: React 19 + Next.js 16 (App Router)
- **Language**: TypeScript 5.7
- **Styling**: Tailwind CSS v4, `tw-animate-css`
- **UI Components**: `shadcn/ui` primitives, `@base-ui/react`, `lucide-react` icons
- **State & HTTP**: React Context API (`AuthProvider`), Axios with Bearer token interceptor (`lib/axios.ts`)
- **Cloud & Realtime SDK**: `@supabase/supabase-js`

### Backend Architecture
- **Database**: Supabase PostgreSQL (or local MongoDB fallback)
- **Realtime**: Supabase Realtime Broadcast & Presence
- **File Storage**: Supabase Storage Buckets
- **Express API Server**: Node.js + Express.js (`server/src/server.js`)
- **Security Middleware**: `helmet`, `cors` (with credentials), `express-rate-limit`, `cookie-parser`, `jsonwebtoken`

---

## 🗄️ 3. Database Schema (`supabase/schema.sql`)

The database consists of 10 primary relational tables equipped with Row Level Security (RLS) policies:

### Table Definitions

```sql
-- 1. PROFILES (Extends auth.users)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  location TEXT,
  website TEXT,
  github_url TEXT,
  twitter_url TEXT,
  linkedin_url TEXT,
  skills TEXT[] DEFAULT '{}',
  experience JSONB DEFAULT '[]',
  education JSONB DEFAULT '[]',
  certificates JSONB DEFAULT '[]',
  followers_count INT DEFAULT 0,
  following_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. COMMUNITIES
CREATE TABLE public.communities (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  avatar_url TEXT,
  banner_url TEXT,
  owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  members_count INT DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. COMMUNITY MEMBERSHIPS
CREATE TABLE public.community_members (
  community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT CHECK (role IN ('owner', 'moderator', 'member')) DEFAULT 'member',
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (community_id, user_id)
);

-- 4. PROJECTS
CREATE TABLE public.projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  repo_url TEXT,
  demo_url TEXT,
  tech_stack TEXT[] DEFAULT '{}',
  banner_url TEXT,
  upvotes_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. POSTS
CREATE TABLE public.posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  author_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  community_id UUID REFERENCES public.communities(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  code_snippet TEXT,
  language TEXT,
  media_urls TEXT[] DEFAULT '{}',
  likes_count INT DEFAULT 0,
  comments_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. COMMENTS
CREATE TABLE public.comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE,
  author_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. LIKES & BOOKMARKS
CREATE TABLE public.likes (
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, post_id)
);

CREATE TABLE public.bookmarks (
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, post_id)
);

-- 8. MESSAGES & CONVERSATIONS
CREATE TABLE public.conversations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  participant_ids UUID[] NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. NOTIFICATIONS
CREATE TABLE public.notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 📂 4. Repository & File Structure

```
dev-connect/
├── app/                        # Next.js 16 App Router Routes
│   ├── page.tsx                # Home developer feed & composer
│   ├── admin/                  # Platform overview & stats
│   ├── blogs/                  # Technical blog listings, detail & writer
│   ├── bookmarks/              # Saved developer posts
│   ├── communities/            # Community discovery, detail & moderation
│   ├── dashboard/              # User stats dashboard
│   ├── events/                 # Developer hackathons & RSVPs
│   ├── explore/                # Trending tech, communities & repos
│   ├── login/                  # Authentication form
│   ├── messages/               # Direct message conversations & live chat
│   ├── notifications/          # Real-time user notifications
│   ├── profile/                # Developer profile ([username])
│   ├── projects/               # Showcase directory & submission
│   ├── search/                 # Unified cross-entity search
│   └── settings/               # Account & profile settings
├── components/                 # Reusable React UI Components
│   ├── auth-provider.tsx       # Auth context & state guard
│   ├── feed.tsx                # Post feed with infinite loading
│   ├── left-sidebar.tsx        # Application main navigation bar
│   ├── post-card.tsx           # Feed post card with code highlight
│   ├── post-composer.tsx       # Post composer with Supabase upload
│   ├── right-sidebar.tsx       # Trending tech & suggested devs
│   └── ui/                     # Primitive design system components
├── lib/                        # Services & Utility Functions
│   ├── supabase.ts             # Supabase client initialization
│   ├── storageService.ts       # Storage upload/delete/URL helpers
│   ├── realtimeService.ts      # Live chat, typing & presence listeners
│   ├── postsService.ts         # Posts API & fallback data
│   ├── communitiesService.ts   # Community moderation & feed API
│   ├── projectsService.ts      # Projects showcase API
│   ├── eventsService.ts        # Events API
│   ├── messagesService.ts      # Messaging API
│   ├── usersService.ts         # Profile & search API
│   ├── bookmarksService.ts     # Bookmarks API
│   ├── exploreService.ts       # Explore page API
│   └── data.ts                 # Rich mock/fallback datasets
├── server/                     # Modular Express REST API Server
│   └── src/
│       ├── config/             # Environment & DB connection
│       ├── controllers/        # Request handlers
│       ├── middleware/         # Auth & error handling
│       ├── models/             # Mongoose schemas
│       ├── routes/             # REST route definitions
│       └── server.js           # Server entrypoint
├── supabase/
│   └── schema.sql              # Supabase PostgreSQL schema script
└── README.md                   # Quickstart instructions
```

---

## ⚡ 5. Services & Realtime Layer

### Storage Helper (`lib/storageService.ts`)
Targets 4 public buckets:
- `avatars`: Profile avatars
- `posts`: Image attachments for feed posts
- `projects`: Project screenshots and banners
- `community-images`: Community avatar and banner headers

### Realtime Listener (`lib/realtimeService.ts`)
- **Messages**: Listens to `INSERT` on `messages` table for instant delivery.
- **Typing Status**: Broadcast channel `typing` event for typing indicators.
- **Presence**: Tracks online/offline user states.

---

## 🚀 6. Setup & Deployment Guide

### Prerequisites
- Node.js 18+ and `npm`
- A free account on [Supabase.com](https://supabase.com)

### Installation
```bash
git clone https://github.com/your-org/dev-connect.git
cd dev-connect
npm install
```

### Environment Variables
Create `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### Running Locally
```bash
npm run dev
# Frontend runs on http://localhost:3000
```
