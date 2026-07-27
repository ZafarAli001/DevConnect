# Contributing to DevConnect

Thank you for your interest in contributing to DevConnect! We welcome all kinds of contributions — bug fixes, new features, documentation improvements, and UI enhancements.

Please take a moment to read this guide before submitting your first pull request. Following it helps maintainers review and merge contributions faster.

---

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Project Architecture Overview](#project-architecture-overview)
- [Development Setup](#development-setup)
- [Branching Strategy](#branching-strategy)
- [Making Changes](#making-changes)
  - [Frontend (Next.js)](#frontend-nextjs)
  - [Backend (Express Server)](#backend-express-server)
  - [Adding a New Service](#adding-a-new-service)
- [Coding Standards](#coding-standards)
- [Commit Message Convention](#commit-message-convention)
- [Submitting a Pull Request](#submitting-a-pull-request)
- [Issue Reporting](#issue-reporting)
- [Good First Issues](#good-first-issues)

---

## Code of Conduct

DevConnect is committed to fostering a welcoming and respectful community. By participating, you agree to treat all contributors with respect and professionalism. Harassment, discrimination, or hostile behavior of any kind will not be tolerated.

---

## Project Architecture Overview

Before contributing, understanding the **dual-backend** architecture is essential:

```
Frontend (Next.js App Router)
    └── lib/ Service Layer
            ├── 1st: Supabase SDK (primary — PostgreSQL + Realtime + Storage)
            ├── 2nd: Axios → Express.js API (fallback at localhost:4000)
            └── 3rd: Mock data from lib/data.ts (final fallback — UI never breaks)
```

- **`lib/`** — All data-fetching logic lives here as individual service modules. Each follows the Supabase-first, Express-fallback, mock-data pattern.
- **`components/`** — React client components. Keep them focused and free of raw `fetch` calls; always go through a service in `lib/`.
- **`app/`** — Next.js App Router pages. Server components are preferred where possible; use `'use client'` only where interactivity or browser APIs are required.
- **`server/src/`** — The optional Express.js REST fallback. This is a layered MVC architecture: `routes → controllers → services → repositories → models`.

---

## Development Setup

### 1. Fork and Clone

```bash
git clone https://github.com/<your-username>/DevConnect.git
cd DevConnect/dev-connect
```

### 2. Install Dependencies

```bash
# Frontend
npm install

# Express server (optional, only if working on server/)
cd server && npm install && cd ..
```

### 3. Configure Environment

```bash
cp .env.example .env.local
```

Fill in your Supabase credentials in `.env.local`. See [README.md](./README.md#environment-setup) for detailed instructions.

### 4. Run the Development Server

```bash
npm run dev          # Next.js on http://localhost:3000

# Optional: run Express server in a separate terminal
cd server && npm run dev   # Express on http://localhost:4000
```

### 5. Verify Setup

Open `http://localhost:3000`. You should see the DevConnect feed. If Supabase is not configured, mock data from `lib/data.ts` will be displayed automatically — this is expected and intentional.

---

## Branching Strategy

| Branch | Purpose |
|--------|---------|
| `main` | Production-ready code. Protected — PRs only. |
| `feature/<name>` | New features (e.g., `feature/bookmark-folders`) |
| `fix/<name>` | Bug fixes (e.g., `fix/feed-infinite-scroll`) |
| `docs/<name>` | Documentation-only changes (e.g., `docs/readme-update`) |
| `chore/<name>` | Maintenance tasks (e.g., `chore/upgrade-supabase-sdk`) |

Always branch off from `main`:

```bash
git checkout main
git pull origin main
git checkout -b feature/your-feature-name
```

---

## Making Changes

### Frontend (Next.js)

**Adding a new page:**

1. Create the page directory under `app/` following Next.js App Router conventions.
2. Use Server Components (`async function Page()`) where no interactivity or browser APIs are needed.
3. Add `'use client'` only when you need React state, effects, or event handlers.
4. Connect to data via the existing service in `lib/` (or create a new one — see below).

**Adding a new component:**

1. Place it in `components/` (or `components/ui/` for primitive design-system elements).
2. Components must never call Supabase or `fetch` directly — use `lib/` services.
3. Follow the existing naming pattern: `kebab-case.tsx` filenames, `PascalCase` exported function names.
4. Add a JSDoc comment block to the exported component describing its props and purpose.

**Example component structure:**

```tsx
'use client'

/**
 * MyComponent — Brief description of what this component does.
 *
 * @param title - The heading text to display.
 * @param onAction - Callback fired when the primary action button is clicked.
 */
export function MyComponent({ title, onAction }: { title: string; onAction: () => void }) {
  // ...
}
```

### Backend (Express Server)

The Express server (`server/src/`) follows a strict layered MVC pattern. **Always** respect the layer boundaries:

```
routes/ → controllers/ → services/ → repositories/ → models/
```

- **Routes** (`routes/`): Define HTTP method + path, apply validators, call the controller.
- **Controllers** (`controllers/`): Extract request data, call the service, send response. No business logic.
- **Services** (`services/`): All business logic. Calls repositories. No Express `req`/`res` objects.
- **Repositories** (`repositories/`): All database queries. Returns plain data objects.
- **Models** (`models/`): Mongoose schema definitions only.

**Adding a new endpoint:**

1. Create/update a schema in `models/`.
2. Add query methods in `repositories/`.
3. Write the business logic in `services/`.
4. Write the request handler in `controllers/`.
5. Register the route in `routes/` with appropriate validators.
6. Mount the new router in `server.js`.

### Adding a New Service (`lib/`)

New `lib/` services must follow the **Supabase-first, Express-fallback** pattern:

```typescript
/**
 * MyEntity service — manages CRUD operations for myEntity.
 *
 * Tries Supabase first, falls back to the Express REST API,
 * and finally returns safe mock data if both are unavailable.
 */
import { supabase } from './supabase'
import axios from './axios'

export async function getMyEntities() {
  // 1. Primary: Supabase
  try {
    const { data, error } = await supabase.from('my_table').select('*')
    if (!error && data && data.length > 0) return data
  } catch (e) {}

  // 2. Fallback: Express API
  try {
    const resp = await axios.get('/my-entities')
    if (Array.isArray(resp.data)) return resp.data
  } catch (e) {}

  // 3. Final fallback: static mock data
  return []
}
```

---

## Coding Standards

### TypeScript

- Enable strict mode is already configured in `tsconfig.json` — do not loosen it.
- Avoid `any` types. Use `unknown` and narrow with type guards instead.
- Export explicit types for all public API shapes (parameters and return values).
- Prefer `interface` for object shapes that may be extended; use `type` for unions and mapped types.

### React & Components

- Prefer functional components with hooks over class components.
- Keep components small and focused — if a component exceeds ~150 lines, consider splitting it.
- Use `useCallback` and `useMemo` only when there is a measurable performance reason.
- Never call browser APIs (`window`, `localStorage`, `document`) at module scope — guard with `typeof window !== 'undefined'` or inside `useEffect`.

### CSS & Styling

- Use Tailwind CSS utility classes. Avoid inline `style` props unless absolutely necessary.
- Follow the existing design token conventions (e.g., `bg-card`, `text-muted-foreground`, `border-border/70`).
- Use `tw-animate-css` for any entry/exit animations.

### Imports

Keep imports organized in this order (no blank lines between groups unless using an auto-formatter):

1. External packages (`react`, `next`, etc.)
2. Internal absolute imports (`@/components/...`, `@/lib/...`)
3. Relative imports (`./utils`, `../types`)

---

## Commit Message Convention

DevConnect uses the [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) specification.

**Format:**

```
<type>(<scope>): <short description>

[optional body]

[optional footer]
```

**Types:**

| Type | When to use |
|------|------------|
| `feat` | A new feature |
| `fix` | A bug fix |
| `docs` | Documentation-only changes |
| `style` | Formatting, whitespace — no logic change |
| `refactor` | Code restructure with no feature/fix |
| `perf` | Performance improvement |
| `test` | Adding or updating tests |
| `chore` | Build system, dependency updates, config |

**Examples:**

```
feat(feed): add infinite scroll with IntersectionObserver

fix(auth): prevent duplicate getCurrentUser calls on token refresh

docs(readme): update database setup instructions

refactor(postsService): extract post shape mapper to helper function

chore(deps): upgrade @supabase/supabase-js to 2.111.0
```

---

## Submitting a Pull Request

1. **Ensure your branch is up to date:**
   ```bash
   git fetch origin
   git rebase origin/main
   ```

2. **Run the linter** and fix any errors:
   ```bash
   npm run lint
   ```

3. **Build the app** to catch TypeScript and compilation errors:
   ```bash
   npm run build
   ```

4. **Push your branch** and open a pull request against `main`:
   ```bash
   git push origin feature/your-feature-name
   ```

5. **Fill in the PR template** fully:
   - Describe the problem being solved or the feature being added.
   - List any related issue numbers (`Closes #123`).
   - Include screenshots or screen recordings for any UI changes.
   - Describe how you tested the change (Supabase connected, Express fallback, mock data).

6. **Request a review** — PRs require at least one approval before merging.

### PR Checklist

Before marking your PR as ready for review, confirm:

- [ ] Code follows the TypeScript and React standards in this guide
- [ ] All new public functions and components have JSDoc comments
- [ ] No `console.log` statements left in production code paths
- [ ] No `.env` secrets or API keys committed
- [ ] UI changes tested in both light and dark mode
- [ ] The app builds without errors (`npm run build`)
- [ ] Linter passes (`npm run lint`)

---

## Issue Reporting

Found a bug or want to request a feature? Open an issue on [GitHub Issues](https://github.com/ZafarAli001/DevConnect/issues).

**For bugs, please include:**

- A clear title and description
- Steps to reproduce the problem
- Expected vs. actual behavior
- Your environment (OS, Node.js version, browser)
- Screenshots or error messages if applicable

**For feature requests, please include:**

- The problem you are trying to solve
- A description of your proposed solution
- Any alternative approaches you considered

---

## Good First Issues

New to the codebase? Look for issues tagged with
[**`good first issue`**](https://github.com/ZafarAli001/DevConnect/labels/good%20first%20issue)
on GitHub. These are scoped tasks that are well-suited for first-time contributors and don't require deep knowledge of the full architecture.

---

Thank you for helping make DevConnect better for the entire developer community! 🎉
