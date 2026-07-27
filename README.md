# DevConnect 🚀

> A modern, high-performance social & collaboration platform built for software developers, open-source maintainers, and tech communities.

![Next.js 16](https://img.shields.io/badge/Next.js-16.2.6-black?style=flat-square&logo=next.js)
![React 19](https://img.shields.io/badge/React-19.0-61dafb?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4.0-06b6d4?style=flat-square&logo=tailwindcss)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%20%2B%20Realtime-3ecf8e?style=flat-square&logo=supabase)

---

## ✨ Features

- 📜 **Developer Feed**: Post code snippets with syntax highlighting, project showcases, and repo attachments.
- 👥 **Community Hubs**: Sub-feeds, community creation, member moderation, and role promotions (`owner`, `moderator`, `member`).
- 📂 **Project Showcase**: Showcase open-source repos with live demo links, star counts, and tech stack tags.
- 💬 **Real-time Messaging**: Instant chat, typing indicators, read receipts, and online presence powered by Supabase Realtime.
- 🖼️ **Media Storage**: Upload images directly to Supabase Storage Buckets (`avatars`, `posts`, `projects`, `community-images`).
- ✍️ **Technical Blogs & Events**: Write markdown technical blogs and host developer hackathons/meetups.
- 👤 **Developer Portfolios**: Dynamic profiles featuring skill matrices, contribution heatmaps, GitHub/LeetCode stats, and social links.
- 🔍 **Unified Search**: Cross-entity search across Users, Posts, Projects, Communities, and Technologies.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript 5.7, Tailwind CSS v4, `shadcn/ui`, Lucide Icons
- **Backend & Database**: Supabase PostgreSQL, Supabase Realtime, Supabase Storage
- **REST Fallback**: Express.js API Server (`server/src/server.js`)
- **HTTP & Auth**: Axios with Bearer token interceptor, Context API (`AuthProvider`)

---

## ⚡ Quickstart Guide

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/your-org/dev-connect.git
cd dev-connect
npm install
```

### 2. Configure Environment Variables

Create `.env.local` in the project root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 3. Setup Supabase Database

1. Go to your [Supabase Project Dashboard](https://supabase.com/dashboard).
2. Open the **SQL Editor** tab.
3. Paste the contents of `supabase/schema.sql` and click **Run**.

### 4. Run Development Server

```bash
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser to start using DevConnect!

---

## 📚 Documentation

For complete technical specifications, database architecture, service methods, and API references, see [PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md).

---

## 📄 License

MIT © 2026 DevConnect
