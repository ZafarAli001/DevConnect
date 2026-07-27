# Supabase Integration & Database Setup

This guide details the database tables, Row Level Security (RLS) policies, storage buckets, and realtime triggers for DevConnect.

## 1. Relational Database Schema (`public`)

The PostgreSQL schema is defined in [`supabase/schema.sql`](file:///c:/Users/aliza/Downloads/DevConnect/dev-connect/supabase/schema.sql).

### Key Highlights & Security Hardening:
- **`pgcrypto` Extension**: Ensures UUID generation functions are available across all PostgreSQL setups.
- **Explicit Role Grants**: `GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;` and `GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;` to allow Supabase Data API (PostgREST) interaction.
- **Strict RLS Scope**: Write policies explicitly specify `TO authenticated` and contain both `USING` and `WITH CHECK` clauses where appropriate.
- **`conversations` & `community_members` RLS**: Dedicated RLS policies for chat conversations (`auth.uid() = ANY(participant_ids)`) and community memberships.
- **Hardened Trigger (`handle_new_user`)**: Uses `SET search_path = ''` to prevent search path injection attacks, handles empty/null emails, and includes unique constraint fallback exception handling for usernames.
- **Storage Object RLS Policies**: Configured for public reads and authenticated uploads across `avatars`, `posts`, `projects`, and `community-images` storage buckets.

### Tables:
- **`public.profiles`**: Extends `auth.users` with user metadata (`username`, `full_name`, `avatar_url`, `bio`, `skills`, `socials`, `followers_count`, `following_count`).
- **`public.communities`**: Stores community metadata (`name`, `slug`, `description`, `avatar_url`, `banner_url`, `owner_id`, `members_count`).
- **`public.community_members`**: Junction table for community memberships (`community_id`, `user_id`, `role`).
- **`public.projects`**: Developer projects (`title`, `description`, `repo_url`, `demo_url`, `tech_stack`, `banner_url`, `upvotes_count`).
- **`public.posts`**: Feed posts (`author_id`, `community_id`, `content`, `code_snippet`, `language`, `media_urls`, `likes_count`, `comments_count`).
- **`public.comments`**: Post comments (`post_id`, `author_id`, `content`).
- **`public.likes`**: User post likes (`user_id`, `post_id`).
- **`public.bookmarks`**: Saved posts (`user_id`, `post_id`).
- **`public.conversations`**: Direct messaging channels (`participant_ids`).
- **`public.messages`**: Direct chat messages (`conversation_id`, `sender_id`, `content`, `is_read`).
- **`public.notifications`**: User notifications (`user_id`, `title`, `message`, `link`, `read`).

---

## 2. Storage Buckets & Policies

DevConnect requires 4 public storage buckets in Supabase:

1. **`avatars`**: User profile picture uploads.
2. **`posts`**: Post media attachments.
3. **`projects`**: Project screenshots and banner images.
4. **`community-images`**: Community icons and header banners.

---

## 3. Applying the Schema to Supabase

To apply this schema:
1. Go to your **Supabase Dashboard** > **SQL Editor**.
2. Copy the entire contents of [`supabase/schema.sql`](file:///c:/Users/aliza/Downloads/DevConnect/dev-connect/supabase/schema.sql).
3. Paste into the SQL Editor and click **Run**.
