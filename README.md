# Portfolio CMS

A personal portfolio website with its own admin panel. The owner logs in, fills in their details (skills, experience, projects and so on), picks one of 40 designs, and the public home page shows that content in that design. No code changes are needed to update the portfolio.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS 4** and **Microsoft SQL Server**.

> **Looking for file-by-file detail?** [docs/PROJECT_GUIDE.md](docs/PROJECT_GUIDE.md) explains every file, every stored procedure and every API body. This README covers the workflow, the reasoning behind the design, and where the project can go next.

## Contents

1. [What the project does](#1-what-the-project-does)
2. [Tech stack](#2-tech-stack)
3. [Getting started](#3-getting-started)
4. [Project structure](#4-project-structure)
5. [Architecture](#5-architecture)
6. [Workflows](#6-workflows)
7. [Database](#7-database)
8. [Security model](#8-security-model)
9. [Deployment](#9-deployment)
10. [Development workflow](#10-development-workflow)
11. [Theory: why it is built this way](#11-theory-why-it-is-built-this-way)
12. [How it can be improved](#12-how-it-can-be-improved)

---

## 1. What the project does

The project has two faces:

| Part | URL | Who uses it | What it does |
| --- | --- | --- | --- |
| **Public portfolio** | `/` | Visitors, recruiters | Shows one user's details in the chosen design. No login. |
| **Design preview** | `/portfolio/<design>` | Anyone | Shows the same content in any of the 40 designs. |
| **Admin panel** | `/login`, `/loginDashboard`, ... | The portfolio owner, the admin | Add, edit, hide and reorder everything the portfolio shows. |

### Admin panel sections

| Page | Manages |
| --- | --- |
| Dashboard | Greeting, a count for each section and the 8 latest changes |
| Navigation Pane | The sections of the portfolio: their names, order and visibility |
| Basic Details | Name, designation, about text, address and photo |
| Objective | Career objectives |
| Technical Skills | Skills grouped by category, with level and years |
| Experience | Jobs |
| Education | Degrees and courses |
| Work | Projects, with links and up to 5 images each |
| Contacts | Email, phone, LinkedIn, GitHub and similar |
| Portfolio Design | Which of the 40 designs (20 animated, 20 classic) the home page uses |
| User Master | Create and manage users (admin only) |

Every list supports **create, edit, active/inactive** and a **sequence** (position), and Navigation Pane and Technical Skills also support **drag-and-drop reordering**.

---

## 2. Tech stack

| Layer | Technology | Role |
| --- | --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) | Routing, server rendering, API endpoints, caching |
| UI | React 19 | Components, Server Components, Suspense |
| Language | TypeScript 5 | Type safety across client, server and database rows |
| Styling | Tailwind CSS 4 + plain CSS per design | Admin panel styling; each portfolio design has its own CSS file |
| Database | Microsoft SQL Server, via `mssql` | Data storage, stored procedures |
| Auth | `jose` (JWT, HS256) + httpOnly cookie | Stateless access tokens |
| Validation | `zod` 4 | Same rules on the form and in the API |
| Icons | `react-icons` | Sidebar, skills and contact icons |
| Hosting | MonsterASP (IIS + `httpPlatformHandler`) | Runs the standalone Node.js build |

---

## 3. Getting started

### Requirements

- Node.js 20 or later
- A SQL Server database (local, Docker, or hosted, e.g. MonsterASP)

### Steps

```bash
# 1. Install packages
npm install

# 2. Create your private settings
cp .env.example .env.local     # then fill in the values

# 3. Create the database objects (see "Setting up the database" below)

# 4. Start the development server
npm run dev
```

Open <http://localhost:3000> for the portfolio and <http://localhost:3000/login> for the admin panel. The terminal prints `Database connected successfully` when the connection works.

### Environment variables

| Variable | Meaning |
| --- | --- |
| `SITE_URL` | Public address of the site, used in `sitemap.xml`, `robots.txt` and canonical links |
| `DB_SERVER`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | SQL Server connection. Wrap the password in single quotes if it contains `#`; write `$` as `\$` |
| `SESSION_SECRET` | Long random value that signs the access tokens. Create one with `openssl rand -hex 32` |

`.env.local` is ignored by Git. Never commit it.

### Setting up the database

The `database/` folder holds the SQL source. Run it on your database in this order:

1. `database/tables/*.sql`: the `*Master.sql` files first, then the `add-*.sql` migrations
2. `database/procedures/*.sql`: all stored procedures
3. `database/data/*.sql`: pick-list values (skill groups, contact types), the 40 designs and sample rows

Editing a file in `database/` does not change the database. Run it there after every edit.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-checks and builds for production (`.next/standalone`) |
| `npm start` | Runs the production build |
| `npm run lint` | ESLint checks |

---

## 4. Project structure

```
database/
├── tables/              CREATE TABLE scripts and ALTER migrations
├── procedures/          Stored procedures (usp_Get*, usp_Save*, login/logout)
└── data/                Seed data: pick lists, designs, samples
docs/
└── PROJECT_GUIDE.md     Detailed guide to every file
public/
└── portfolio/
    ├── animated/        One CSS file per animated design + base.css
    ├── classic/         One CSS file per classic design + base.css
    ├── previews/        Preview picture of each design
    └── *.css            Shared section layouts (skills, objective, projects, images, copyright)
src/
├── app/                 Routes only
│   ├── (auth)/          /login
│   ├── (dashboard)/     Admin pages, all behind a login
│   ├── (portfolio)/     Public home page and design previews
│   ├── api/             JSON endpoints, one folder per resource
│   ├── robots.ts        /robots.txt
│   └── sitemap.ts       /sitemap.xml
├── components/
│   ├── forms/           One create/edit form per resource
│   ├── layout/          Dashboard shell, sidebar, top bar, session timer
│   ├── portfolio/       Public site: animated and classic pages, motion, images
│   ├── sections/        One "manager" per admin page (table + drawer)
│   ├── skeletons/       Loading placeholders
│   └── ui/              Reusable pieces: table, drawer, buttons, sequence list
├── config/              Site settings, sidebar menu, designs, portfolio owner
├── data/                Placeholder content
├── hooks/               use-record-manager: shared list/drawer/save logic
├── lib/                 db pool, session (JWT), dates, fonts
├── services/            All database access, one file per resource
├── types/               Shared TypeScript types
├── validation/          zod schemas, shared by forms and APIs
└── instrumentation.ts   Runs at server start: DB check, expired-session job
```

Folders in brackets, such as `(dashboard)`, group routes without appearing in the URL.

---

## 5. Architecture

### Layers

Every feature follows the same four layers. Each layer has one job and only talks to the layer below it.

```
┌──────────────────────────────────────────────────────────────┐
│ Browser       components/forms, components/sections          │  shows UI, validates with zod
└───────────────┬──────────────────────────────────────────────┘
                │ fetch POST /api/<resource>   (cookie sent automatically)
┌───────────────▼──────────────────────────────────────────────┐
│ API route     app/api/<resource>/route.ts                    │  getSession(), zod parse, status codes
└───────────────┬──────────────────────────────────────────────┘
                │ function call
┌───────────────▼──────────────────────────────────────────────┐
│ Service       services/<resource>-service.ts  ("server-only")│  parameterised SQL / stored procedure
└───────────────┬──────────────────────────────────────────────┘
                │ mssql connection pool (lib/db.ts)
┌───────────────▼──────────────────────────────────────────────┐
│ Database      SQL Server: *Master tables, usp_* procedures   │  business rules, sequencing, audit
└──────────────────────────────────────────────────────────────┘
```

Server Components (admin pages, the portfolio) skip the API layer and call services directly, because they already run on the server.

### Rendering model

| Part | How it renders |
| --- | --- |
| Admin pages | Server Components read the session and data inside `<Suspense>`; interactive parts (`"use client"`) handle forms and drawers |
| Public portfolio | Data is loaded by cached functions (`"use cache"` + `cacheTag`) and rendered on the server |
| Loading states | Skeleton components shaped like each page, shown while data streams in |

`next.config.ts` turns on `cacheComponents` and `partialPrefetching`, so static parts of a page are sent at once and dynamic parts stream in.

---

## 6. Workflows

### 6.1 Login

```
login-form ──zod──▶ POST /api/login ──zod──▶ auth-service.loginUser()
                                              │
                                              ▼
                                       usp_UserLogin
                                       • checks username/password
                                       • creates refresh token (stores SHA-256 hash)
                                       • inserts loginHistory row
                                              │
                    ◀── createSession(): signs JWT {userId, username, sessionId},
                        sets httpOnly "session" cookie (8 h), saves expiry
                                              │
                                    browser goes to /loginDashboard
```

### 6.2 Every protected request

1. The browser sends the `session` cookie (or a tool sends `Authorization: Bearer <token>`).
2. `getSession()` verifies the signature and expiry with `SESSION_SECRET`.
3. Pages call `requireSession()` (redirects to `/login`); APIs call `getSession()` (return `401`).
4. **`userId` always comes from the token, never from the request body.** That is what keeps each user's data private.

### 6.3 Saving a record (create / update)

1. The user opens the drawer on an admin page and submits the form.
2. The form validates with the resource's zod schema, then sends `POST /api/<resource>` with `id: 0` (create) or `id > 0` (update).
3. The API validates again (anyone can call an API directly), then calls the service.
4. The service runs `usp_Save<Resource>`. The procedure inserts or updates, then **renumbers the sequence** of the user's other rows so there are no gaps or duplicates.
5. The API calls `refreshPortfolio()`, which expires the portfolio cache tag.
6. The API returns the full, reordered list; `use-record-manager` replaces the table rows.

### 6.4 Reordering (drag and drop)

**Change Sequence** opens `sequence-list.tsx`. After the user drags rows, the client sends every id in the new order to `POST /api/<resource>/sequence`, and `usp_Save<Resource>Sequence` writes positions 1..n in one call.

### 6.5 Public portfolio

```
GET /
 └─ LivePortfolio
     ├─ getPortfolio(portfolioUserId)   cached, tag "portfolio", revalidate 60 s
     │    loads active rows of every section, ordered by sequence
     ├─ chosen design from PortfolioSelectionMaster (or defaultDesign)
     ├─ AnimatedPage or ClassicPage + /portfolio/<type>/<design>.css
     └─ AutoRefresh: checks for changes every 10 s
```

- Section order and headings come from **Navigation Pane**; `isVisible` hides a section.
- An admin save updates the open portfolio within about 10 seconds. A change made directly in the database appears within about a minute (cache revalidation).
- Photos and project images are resized in the browser before upload, stored as JPEG data, and served by `GET /api/photo` and `GET /api/work-image`.

### 6.6 Logout and expiry

| Event | What happens | `loginHistory` |
| --- | --- | --- |
| User clicks **Log out** | `usp_UserLogout` closes that one session; cookie deleted | `logoutType = USER` |
| 8 hours pass (browser open) | `session-timer.tsx` sends the user to `/login` | — |
| 8 hours pass (browser closed) | `instrumentation.ts` runs `closeExpiredSessions()` every minute | `logoutType = EXPIRED` |

### 6.7 Admin acting as another user

The admin (`adminUserId` in `config/site.ts`) can pick a user in the top bar. `getSession()` then returns that user as `userId` (data owner) and keeps the admin as `loginUserId` (permissions). The choice lives in a cookie that is ignored for everyone else and cleared at each login.

---

## 7. Database

### Main tables

| Table | Contains |
| --- | --- |
| `UserMaster` | Users |
| `loginHistory` | One row per login: session id, refresh-token hash, expiry, logout type |
| `NavigationMaster` | Portfolio sections and admin sub-menus |
| `BasicDetailsMaster`, `ObjectiveMaster`, `SkillMaster`, `ExperienceMaster`, `EducationMaster`, `WorkMaster`, `ContactMaster` | Portfolio content, one table per section |
| `PickListMaster` | Shared choice lists: gender, skill group, contact type |
| `PortfolioDesignMaster` | The 40 designs |
| `PortfolioSelectionMaster` | The design each user chose |

### Shared conventions

Every content table has:

| Column | Purpose |
| --- | --- |
| `<name>Id` | Integer primary key |
| `uniqueId` | `NEWID()` GUID, unique across all tables |
| `userId` | Owner; every query filters by it |
| `sequence` | Position on the page, kept gap-free by the save procedure |
| `isActive` | Shown (1) or hidden (0) |
| audit columns | Who and when created / last changed (feeds "latest changes" on the dashboard) |

### Stored procedure naming

| Pattern | Job |
| --- | --- |
| `usp_Get<Resource>` | `@Id = 0` returns all rows of the user, otherwise one |
| `usp_Save<Resource>` | `@Id = 0` creates, `@Id > 0` updates, then renumbers sequences |
| `usp_Save<Resource>Sequence` | Saves a full new order in one call |
| `usp_UserLogin`, `usp_UserLogout` | Session lifecycle |

All values are passed with `request().input(...)`, never string-concatenated, which prevents SQL injection.

---

## 8. Security model

| Concern | How it is handled |
| --- | --- |
| Who is the user? | HS256-signed JWT; tampering breaks the signature |
| Token theft by scripts | Cookie is `httpOnly`, `secure` in production, `sameSite: lax` |
| Data isolation | `userId` comes from the token only; every query filters by it |
| Admin-only pages/APIs | Checked against `loginUserId`, returns `403` otherwise |
| Secrets in the browser | Services and `lib/` import `"server-only"`, so the build fails if client code imports them |
| SQL injection | Parameterised queries and stored procedures only |
| Invalid input | zod on the client **and** the server |

Known gaps are listed in [section 12](#12-how-it-can-be-improved).

---

## 9. Deployment

The project builds to a **standalone** Node.js server (`output: "standalone"`) and runs on **MonsterASP** (Windows / IIS):

1. `npm run build`
2. Copy `.next/standalone/` to the host, with `.next/static/` into `.next/static` and `public/` into `public`.
3. Upload `web.config`. It starts `node server.js` through `httpPlatformHandler` and caps memory (`--max-old-space-size=96`) to fit the free plan's 256 MB.
4. Set the environment variables (`DB_*`, `SESSION_SECRET`, `SITE_URL`) on the host.
5. In the MonsterASP panel, allow remote access to the database.

`mssql` is listed in `serverExternalPackages` so one shared copy holds the connection pool. Removing it breaks login.

> **Serverless hosts (e.g. Vercel):** the expired-session job in `instrumentation.ts` needs a long-running server. Use a scheduled job (cron) instead.

---

## 10. Development workflow

### Git

1. Branch from `main`: `git checkout -b feat/<short-name>` (or `fix/`, `docs/`).
2. Commit small, focused changes with clear messages (`feat: ...`, `fix: ...`, `docs: ...`).
3. Run `npm run lint` and `npm run build` before pushing.
4. Open a pull request to `main`, review, then merge.
5. If the change touches `database/`, run the SQL on the database as part of the release.

### Adding a new resource (checklist)

| Step | File |
| --- | --- |
| 1. Table | `database/tables/<Name>Master.sql` (include `userId`, `uniqueId`, `sequence`, `isActive`) |
| 2. Procedures | `database/procedures/usp_Get<Name>.sql`, `usp_Save<Name>.sql` |
| 3. Type | `src/types/<name>.ts` |
| 4. Validation | `src/validation/<name>-schema.ts` |
| 5. Service | `src/services/<name>-service.ts` (`import "server-only"`) |
| 6. API | `src/app/api/<name>/route.ts`: `getSession()`, parse, save, `refreshPortfolio()` |
| 7. Form + manager | `src/components/forms/<name>-form.tsx`, `src/components/sections/<name>-manager.tsx` using `use-record-manager` |
| 8. Page | `src/app/(dashboard)/login<Name>/page.tsx`: `requireSession()` inside `<Suspense>` |
| 9. Menu & card | `src/config/navigation.ts`, `src/config/sections.ts` |
| 10. Portfolio | Load it in `portfolio-service.ts` and render it in `components/portfolio/` |

### Adding a portfolio design

1. Add a row to `PortfolioDesignMaster`.
2. Add its key, fonts and layout to `src/config/portfolio.ts`.
3. Create `public/portfolio/<animated|classic>/<code>.css`, setting the shared `--cp-`, `--o-` and similar variables at the end.
4. Add a preview picture to `public/portfolio/previews/`.
5. Raise `stylesVersion` in `config/portfolio.ts` so browsers fetch the new CSS.

Full examples are in [docs/PROJECT_GUIDE.md §10](docs/PROJECT_GUIDE.md#10-how-to-add-things).

---

## 11. Theory: why it is built this way

### Why a CMS-style portfolio instead of a static page?

A hand-coded portfolio goes stale because every update needs a code change and a deploy. Separating **content** (database) from **presentation** (designs) means the owner updates text in a form, and can change the whole look with one click. This is the same idea behind WordPress or headless CMSs, scaled down to one purpose. Because every row carries a `userId`, the same codebase can host portfolios for several people.

### Why Next.js with the App Router?

- **One codebase for UI and API.** Route handlers replace a separate Express server.
- **Server Components** run database calls on the server and send only HTML, so the public page is fast and good for SEO, and secrets never reach the browser.
- **Streaming with Suspense** shows the page frame immediately while slower data loads.
- **Built-in caching** (`"use cache"`, `cacheTag`, `revalidateTag`) lets the public page be served from cache and refreshed only when the admin saves.
- **File-based routing and route groups** keep auth, dashboard and portfolio pages apart without affecting URLs.

### Why SQL Server and stored procedures?

- The data is **relational**: users own skills, skills belong to groups, designs are selected per user. Foreign keys and constraints keep it consistent.
- **Stored procedures** keep the rules that must always hold (sequence renumbering, unique names per user, audit columns, login history) in one place next to the data, in one round trip, and inside one transaction.
- They also reduce SQL-injection risk and let the database cache execution plans.
- SQL Server fits the hosting choice (MonsterASP offers it on the free plan).

### Why JWT in an httpOnly cookie?

- A signed JWT is **stateless**: the server checks it with the secret and does not need a database lookup on every request, which matters on a slow, remote database.
- Storing it in an **httpOnly** cookie stops JavaScript (and XSS) from reading it, while the browser still sends it automatically.
- Accepting `Authorization: Bearer` as well lets tools like Postman or a future mobile app use the same API.
- `loginHistory` adds an audit trail on top, so the owner can see logins, logouts and expiries.

### Why zod on both sides?

Client validation is for **user experience** (instant messages). Server validation is for **security**, because anyone can call the API without the form. Sharing one schema means the rules never drift apart.

### Why a layered architecture (route → service → database)?

**Separation of concerns.** Routes handle HTTP, services handle data, and the database enforces rules. Each piece can be read, tested and changed alone; a service can be reused by both an API route and a Server Component; and `"server-only"` makes the boundary between browser and server code a build-time guarantee.

### Why a sequence column?

Users care about order: their newest job first, their strongest skill first. Storing an explicit position (rather than sorting by date or name) gives full control, and renumbering on every save keeps positions clean (1, 2, 3 ...) so drag-and-drop stays simple.

### Why one CSS file per design?

Designs share the same HTML structure and differ only in styling. Keeping each design in its own CSS file, with shared layouts driven by CSS variables (`--o-bg`, `--cp-...`), means a new design is mostly a new stylesheet, and only the chosen design's CSS is downloaded.

### Why a connection pool on `globalThis`?

Opening a connection to a remote SQL Server takes seconds. A **pool** keeps connections open and shares them between requests. Storing it on `globalThis` stops development hot reloads from opening a new pool on every file save.

---

## 12. How it can be improved

### Security (do these first)

| Improvement | Why |
| --- | --- |
| **Hash passwords** (bcrypt or Argon2) in `UserMaster` | Passwords are currently stored as plain text; a database leak would expose them |
| **Rate-limit `/api/login`** and lock accounts after repeated failures | Prevents password guessing |
| **Check `loginHistory.isActive` on each request**, or keep a short access token plus refresh | A copied token works until it expires, even after logout |
| **Use the refresh token**: short access token (15 min) + `/api/refresh` with rotation | Shorter exposure if a token leaks, without asking users to log in more often |
| **CSRF token** or `sameSite: "strict"` for state-changing APIs | Extra protection beyond `lax` |
| **Security headers** (CSP, `X-Frame-Options`, `Referrer-Policy`) in `next.config.ts` | Hardens the public site |
| **Validate image uploads on the server** (type, size, dimensions) | The browser resizes images, but the API should not trust that |

### Architecture and performance

| Improvement | Why |
| --- | --- |
| Move images to **object storage** (Azure Blob, S3, Cloudinary) and store URLs | Base64 images in the database inflate rows, backups and memory |
| Use `next/image` for project images and photos | Automatic sizes, modern formats, lazy loading |
| Replace 10-second polling with **Server-Sent Events** or simply rely on cache revalidation | Fewer requests while a visitor has the page open |
| Move the expired-session job to a **database job or cron** | Works on serverless hosts and with several server instances |
| Add a **migration tool** (e.g. a numbered `migrations/` folder run by a script, or DbUp / Flyway) | Today SQL files are run by hand, and it is easy to miss one |
| Generate **TypeScript types from the database** schema | Keeps `types/` in sync with the tables |

### Quality and developer experience

| Improvement | Why |
| --- | --- |
| **Unit tests** for zod schemas and services (Vitest) | Catch regressions in rules and queries |
| **End-to-end tests** for login, save and reorder (Playwright) | Prove the main workflows still work |
| **CI pipeline** (GitHub Actions): lint, type-check, build, tests on every PR | No broken code reaches `main` |
| **Prettier** and a pre-commit hook (lint-staged) | Consistent formatting without review comments |
| **Docker Compose** with SQL Server + seed data | A new developer can run the project in one command |
| **Structured logging and error monitoring** (e.g. Sentry) | Today errors only appear in the server terminal |

### Features

| Improvement | Why |
| --- | --- |
| Finish **Export** (PDF résumé generated from the same data) and **Schedule a meeting** (Calendly or similar) | The buttons exist but do nothing yet |
| **Self-service sign-up** and a portfolio per user at `/<username>` | Turns it into a multi-user portfolio platform; `userId` scoping is already in place |
| **Contact form** with email delivery and spam protection | Visitors can reach the owner without exposing an email address |
| **Analytics** (page views, design popularity, link clicks) | Shows what recruiters look at |
| **Per-section SEO** and Open Graph images generated from the data | Better link previews on LinkedIn and search results |
| **Dark/light toggle and accessibility audit** (keyboard navigation, colour contrast, screen readers) | Some designs use strong colours and motion; `prefers-reduced-motion` is already handled, the rest has not been audited |
| **Internationalisation** | Portfolio content in more than one language |
| Replace dashboard **placeholders** (role, wallet, notifications) with real data or remove them | Avoid confusing users |

---

## Further reading

- [docs/PROJECT_GUIDE.md](docs/PROJECT_GUIDE.md): every file, the full API reference and common problems
- [Next.js documentation](https://nextjs.org/docs)
- [`mssql` package](https://www.npmjs.com/package/mssql) · [`jose`](https://github.com/panva/jose) · [`zod`](https://zod.dev)
