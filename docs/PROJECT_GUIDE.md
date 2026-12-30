# Project guide

How this project works, what every file does, and how to add to it.

- [1. Run the project](#1-run-the-project)
- [2. The big picture](#2-the-big-picture)
- [3. How login works](#3-how-login-works)
- [4. The access token](#4-the-access-token)
- [5. How pages and APIs are protected](#5-how-pages-and-apis-are-protected)
- [6. How logout and expiry work](#6-how-logout-and-expiry-work)
- [7. The database](#7-the-database)
- [8. The dashboard](#8-the-dashboard)
- [9. Every file explained](#9-every-file-explained)
- [10. How to add things](#10-how-to-add-things)
- [11. API reference](#11-api-reference)
- [12. Common problems](#12-common-problems)
- [13. Not finished yet](#13-not-finished-yet)

**New here?** Read sections 2 to 4 with [auth-service.ts](../src/services/auth-service.ts) and [session.ts](../src/lib/session.ts) open. Those two files hold most of the login logic.

## 1. Run the project

1. Run `npm install`.
2. Copy `.env.example` to `.env.local` and fill it in:

   | Setting | Meaning |
   | --- | --- |
   | `DB_SERVER`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Database connection |
   | `SESSION_SECRET` | Secret key that signs the access tokens |
   | `SITE_URL` | Public address of the site, used in SEO links |

3. Run `npm run dev` and open <http://localhost:3000/login>.

The terminal should show `Database connected successfully`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Checks types and builds for production |
| `npm start` | Runs the production build |
| `npm run lint` | Checks code quality |

Never commit `.env.local`. Git already ignores it.

## 2. The big picture

A request passes through these layers. Each layer has one job.

```
Browser      login-form.tsx           shows the form, checks for empty fields
   |
   v
API          api/login/route.ts       reads the request, sends the response
   |
   v
Service      auth-service.ts          talks to the database
   |
   v
Database     usp_UserLogin            checks the username and password
```

`session.ts` works beside the API layer. It creates, reads and deletes the access token.

**Server and browser code.** Files that start with `"use client"` also run in the browser, so they must never contain secrets. Files that import `"server-only"` make the build fail if browser code tries to use them. That protects the database password and the token secret.

| Tool | Used for |
| --- | --- |
| Next.js, React | Pages and API endpoints |
| TypeScript | Type checking |
| Tailwind CSS | Styling |
| `mssql` | SQL Server connection |
| `jose` | Creating and checking tokens |
| `zod` | Checking form input |
| `react-icons` | Icons |

## 3. How login works

1. **The form checks the input.** [login-form.tsx](../src/components/forms/login-form.tsx) uses `loginSchema` to make sure both fields are filled in. If not, it shows a message under the field and stops.
2. **The form calls the API.** It sends `{ username, password }` to `POST /api/login`.
3. **The API checks the input again.** [login/route.ts](../src/app/api/login/route.ts) uses the same `loginSchema`, because anyone can call an API without using the form.
4. **The database checks the password.** `loginUser()` in [auth-service.ts](../src/services/auth-service.ts) runs `usp_UserLogin`. If the details are right, the procedure:
   - creates a random refresh token
   - adds a row to `loginHistory`
   - returns `Success = 1`, the `UserId` and the refresh token
5. **The service finds the new row.** A second query reads the `sessionId` of that `loginHistory` row and the refresh token's expiry time.
6. **The access token is created.** `createSession()` in [session.ts](../src/lib/session.ts) signs the token and saves it in a cookie.
7. **The expiry time is saved.** `saveSessionExpiry()` writes it to `loginHistory.sessionExpiresOn`.
8. **The dashboard opens.** The API returns the response, and the form goes to `/loginDashboard`.

A failed login also returns a row, with `Success = 0`. That is why the code checks the value of `Success`, not just whether a row came back.

## 4. The access token

The access token proves who the user is, so they don't have to send their password with every request. It is a JWT (JSON Web Token).

### What it looks like

A JWT has three parts separated by dots: `header.payload.signature`.

| Part | Contains |
| --- | --- |
| Header | The signing method, `HS256` |
| Payload | The user's data |
| Signature | Proof that nobody changed the first two parts |

The payload looks like this:

```json
{
  "userId": 1,
  "username": "admin",
  "sessionId": "6F9619FF-8B86-D011-B42D-00C04FC964FF",
  "exp": 1798211199
}
```

- `sessionId` is the matching row in `loginHistory`. Logout uses it.
- `exp` is the expiry time, in seconds since 1 January 1970.

**The payload is signed, not encrypted.** Anyone who has the token can read it, so never put a password or private data in it.

### How it is created

From `createSession()` in [session.ts](../src/lib/session.ts):

```ts
const expiresAt = Math.floor(Date.now() / 1000) + MAX_AGE; // now + 8 hours

const accessToken = await new SignJWT({ ...user }) // userId, username, sessionId
  .setProtectedHeader({ alg: "HS256" })            // signing method
  .setExpirationTime(expiresAt)                    // adds "exp"
  .sign(getKey());                                 // signs with SESSION_SECRET
```

The signature is calculated from the header, the payload and `SESSION_SECRET`. If someone changes `userId` from 1 to 2, the signature no longer matches and the token is rejected. Without the secret, they can't make a new signature.

This is why `SESSION_SECRET` must stay private. Anyone who has it can create a token for any user. Changing it logs everyone out.

### Where it is stored

It is stored in a cookie named `session`:

| Cookie option | Why |
| --- | --- |
| `httpOnly` | JavaScript in the browser can't read it |
| `secure` | Sent only over HTTPS in production |
| `sameSite: "lax"` | Not sent with POST requests from other websites |
| `maxAge` | Removed after 8 hours |

The browser sends the cookie automatically, so your own pages don't need to handle the token.

### How it is read

`getSession()` looks for the token in this order:

1. The `Authorization: Bearer <token>` header, for tools such as Postman or a mobile app
2. The `session` cookie, for the browser

It then checks the signature and the expiry time. It returns `{ userId, username, sessionId, expiresAt }`, or `null` if anything is wrong.

### See it yourself

1. Open the browser's developer tools and choose the **Network** tab.
2. Log in, click the `login` request and copy `accessToken` from the response.
3. In the **Console** tab, run:

```js
const token = "PASTE_THE_TOKEN_HERE";
JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
```

Don't paste real tokens into websites. A token works like a password until it expires.

### The refresh token

`usp_UserLogin` also creates a refresh token: 32 random bytes written as 64 characters, valid for 7 days. The database stores only its SHA-256 hash, so the real value can't be read from the table.

It is returned at login, but **nothing uses it yet**. Its normal job is to get a new access token without logging in again.

## 5. How pages and APIs are protected

Use one of two functions from [session.ts](../src/lib/session.ts):

| Function | Use it in | If the user isn't logged in |
| --- | --- | --- |
| `requireSession()` | Pages and server components | Opens `/login` |
| `getSession()` | API endpoints | Returns `null`, so you send a 401 |

Two rules keep data safe:

- **Check in every page and every API.** Putting a page inside `(dashboard)` gives it the sidebar, but doesn't protect its data.
- **Take `userId` from the session, never from the request.** Otherwise a user could send someone else's ID.

## 6. How logout and expiry work

### The user clicks Log out

1. [user-menu.tsx](../src/components/layout/user-menu.tsx) calls `POST /api/logout`.
2. [logout/route.ts](../src/app/api/logout/route.ts) reads `userId` and `sessionId` from the token.
3. `usp_UserLogout` updates that one `loginHistory` row. Logins on other devices stay active.
4. The cookie is deleted and the login page opens.

If the database can't be reached, the user is still logged out in the browser.

### The 8 hours run out

- **In the browser:** [session-timer.tsx](../src/components/layout/session-timer.tsx) opens the login page when the time is up.
- **On the server:** [instrumentation.ts](../src/instrumentation.ts) runs `closeExpiredSessions()` when the server starts and then every minute. This works even if the browser was closed.

### What is saved in `loginHistory`

| Column | Log out clicked | Time ran out |
| --- | --- | --- |
| `logoutOn` | Time of the click | The expiry time |
| `logoutType` | `USER` | `EXPIRED` |
| `isActive` | `0` | `0` |

All times are in UTC. India is 5 hours 30 minutes ahead.

## 7. The database

[db.ts](../src/lib/db.ts) has one function, `getDb()`. It returns a **connection pool**: a set of open connections that requests share. Opening a connection to the remote server takes a few seconds, so sharing them saves time.

| Table | Contains |
| --- | --- |
| `UserMaster` | Users and their details |
| `loginHistory` | One row for each successful login |
| `NavigationMaster` | One row for each sub-menu on the Navigation Pane page |
| `NavbarListMaster` | Portfolio menu names; not used by the code yet |
| `PickListMaster` | Choices for lists, such as `gender`, `skillGroup` and `contactType` |
| `ContactMaster` | One row for each contact; `contactTypeId` points to `PickListMaster` |
| `EducationMaster` | One row for each degree or course; `endYear` is empty while still studying |
| `ExperienceMaster` | One row for each job; `endDate` is empty for the current job |
| `WorkMaster` | One row for each project |
| `ObjectiveMaster` | One row for each objective |
| `BasicDetailsMaster` | Personal details; `genderId` points to `PickListMaster`; `photo` is a small JPEG saved as text |
| `PortfolioDesignMaster` | One row for each of the 40 portfolio designs |
| `PortfolioSelectionMaster` | The design each user chose |
| `SkillMaster` | One row for each skill; `skillGroupId` points to `PickListMaster` |

| Stored procedure | Job |
| --- | --- |
| [usp_UserLogin](../database/procedures/usp_UserLogin.sql) | Checks the login and adds a `loginHistory` row |
| [usp_UserLogout](../database/procedures/usp_UserLogout.sql) | Marks one login as logged out |
| [usp_GetPickList](../database/procedures/usp_GetPickList.sql) | Returns the choices of one list |
| [usp_GetSkill](../database/procedures/usp_GetSkill.sql) | Returns one skill, or all of them |
| [usp_SaveSkill](../database/procedures/usp_SaveSkill.sql) | Saves a skill: `@SkillId = 0` creates, above 0 updates |
| [usp_SaveSkillSequence](../database/procedures/usp_SaveSkillSequence.sql) | Saves the order of all skills after drag and drop |
| [usp_GetContact](../database/procedures/usp_GetContact.sql) | Returns one contact, or all of them |
| [usp_SaveContact](../database/procedures/usp_SaveContact.sql) | Saves a contact: `@ContactId = 0` creates, above 0 updates |
| [usp_GetUser](../database/procedures/usp_GetUser.sql) | Returns one user, or all of them, without the password |
| [usp_SaveUser](../database/procedures/usp_SaveUser.sql) | Saves a user: `@UserId = 0` creates, above 0 updates. A new user gets the sidebar of the admin, without User Master |
| [usp_GetEducation](../database/procedures/usp_GetEducation.sql) | Returns one education row, or all of them |
| [usp_GetExperience](../database/procedures/usp_GetExperience.sql) | Returns one experience row, or all of them |
| [usp_GetWork](../database/procedures/usp_GetWork.sql) | Returns one project, or all of them |
| [usp_GetObjective](../database/procedures/usp_GetObjective.sql) | Returns one objective, or all of them |
| [usp_GetBasicDetails](../database/procedures/usp_GetBasicDetails.sql) | Returns one row of personal details, or all of them |
| [usp_SaveEducation](../database/procedures/usp_SaveEducation.sql) | Saves education: `@EducationId = 0` creates, above 0 updates |
| [usp_SaveExperience](../database/procedures/usp_SaveExperience.sql) | Saves experience: `@ExperienceId = 0` creates, above 0 updates |
| [usp_SaveWork](../database/procedures/usp_SaveWork.sql) | Saves work: `@WorkId = 0` creates, above 0 updates |
| [usp_GetWorkImage](../database/procedures/usp_GetWorkImage.sql) | Returns one picture of a project |
| [usp_SaveObjective](../database/procedures/usp_SaveObjective.sql) | Saves objective: `@ObjectiveId = 0` creates, above 0 updates |
| [usp_SaveBasicDetails](../database/procedures/usp_SaveBasicDetails.sql) | Saves details: `@BasicDetailsId = 0` creates, above 0 updates |
| [usp_GetDashboard](../database/procedures/usp_GetDashboard.sql) | Returns the number of rows in each section and the 8 latest changes of one user |
| [usp_GetPortfolioDesign](../database/procedures/usp_GetPortfolioDesign.sql) | Returns all designs and marks the one the user chose |
| [usp_SavePortfolioDesign](../database/procedures/usp_SavePortfolioDesign.sql) | Saves the design the user chose |
| [usp_GetNavigation](../database/procedures/usp_GetNavigation.sql) | Returns one sub-menu, or all of them |
| [usp_SaveNavigation](../database/procedures/usp_SaveNavigation.sql) | Saves a sub-menu: `@NavigationId = 0` creates, above 0 updates |
| [usp_SaveNavigationSequence](../database/procedures/usp_SaveNavigationSequence.sql) | Saves the order of all sub-menus after drag and drop |

`NavigationMaster`, `SkillMaster`, `ContactMaster`, `EducationMaster`, `ExperienceMaster`, `WorkMaster`, `ObjectiveMaster` and `BasicDetailsMaster` have a `sequence` column: the position on the page, from 1. Saving a row at position 3 moves it there, and the save procedure numbers the other rows again, so there are no gaps or repeats. The sidebar uses the sequence of `NavigationMaster`. Skills are listed group by group: the group with the lowest skill sequence comes first.

The same tables have a `userId` column: each row belongs to one user, who is the only one able to see or change it. The server takes the `userId` from the access token, never from the request body. The admin (`adminUserId` in `config/site.ts`) can choose another user in the top bar: `getSession()` then returns that user as `userId`, so every page and save uses it, while `loginUserId` stays the admin. The choice is a cookie that is ignored for everyone else and cleared at each login. Names, links and sequences are counted per user, so two users can both have a skill called React. `PickListMaster` is shared by everyone.

Every table has a `uniqueId` column. SQL Server fills it with a random id (`NEWID()`), so no two rows share one, even across tables.

The files in `database/` are copies. Editing one doesn't change the database until you run it there.

**Always pass values with `.input()`:**

```ts
// Safe: the value is sent separately from the SQL
db.request().input("userId", sql.Int, userId).query("... WHERE userId = @userId");

// Dangerous: allows SQL injection
db.request().query(`... WHERE userName = '${name}'`);
```

## 8. The dashboard

```
(dashboard)/layout.tsx
└── DashboardShell            top bar, page frame, open/closed state
    ├── Sidebar               menu and search
    ├── UserArea              needs the session
    │   ├── SessionTimer      opens the login page when the time is up
    │   └── UserMenu          name and Log out
    └── the page
        └── GreetingCard      greeting, date, wallet
```

- **Sidebar:** `DashboardShell` stores whether it is open. On large screens it shrinks to icons. On small screens it slides in over the page.
- **Search:** filters the menu by name.
- **Greeting:** uses the current time in India, from [date.ts](../src/lib/date.ts).
- **`<Suspense>`:** parts that need the session are wrapped in it. The rest of the page appears immediately while those parts load.

### The public portfolio

The home page, `/`, is the portfolio. It needs no login.

- **Data:** `getPortfolio()` in [portfolio-service.ts](../src/services/portfolio-service.ts) loads the active rows of one user, set by `portfolioUserId` in [config/portfolio.ts](../src/config/portfolio.ts). Date of birth and gender are left out.
- **Order of sections:** the sequence in Navigation Pane. The menu name is the section heading, and `isVisible` shows (1) or hides (0) its heading and content: the **Is Visible** switch in each row, or **Visible on portfolio** in the edit form. A section with its own rows needs at least one active row. Navigation Pane shows links to the sections, Dashboard the number of entries, Portfolio Design the design in use, and a sub-menu you add shows its heading. The status (`isActive`) only controls the admin sidebar. When Basic Details is hidden or inactive, the name and photo at the top stay. A section is matched by its URL in `config/sections.ts`.
- **Order inside a section:** the sequence set on that section's admin page.
- **Updates:** each save API calls `refreshPortfolio()`. An open page checks for changes every 10 seconds. Changes made directly in the database can take a little over a minute.
- **Designs:** the Portfolio Design page, `/loginPortfolioDesign`, shows 40 designs: 20 animated and 20 classic. The chosen one is saved in the database and used on the home page. Until one is chosen, the home page uses `defaultDesign` in `config/portfolio.ts`.
- **First section:** shows the contacts and the address. Contacts with a web address are buttons.
- **Copyright section:** the last section of every design, with the initials, name, designation and current year. The shared layout is in `public/portfolio/copyright.css`; each design sets its colors, corners and movement with `--cp-` variables at the end of its own CSS file.
- **Technical Skills section:** each group name with its skills below it, in the order set with **Change Sequence**. One row for each group with small tiles (icon, name, level and years); the shared layout is in `public/portfolio/skills.css`.
- **Objective section:** three card colors that repeat. The shared layout is in `public/portfolio/objective.css`; each design sets the background with `--o-bg`, its heading with `--o-ink` and the cards with `--o1` to `--o3` and `--t1` to `--t3` (text) at the end of its own CSS file.
- **Photo:** added on the Basic Details page. The browser cuts it to a 480 x 480 JPEG before saving. The portfolio loads it from `/api/photo`. Without a photo, a dummy icon is shown.
- **Project images:** up to 5 for each project, added on the Work page and kept in `WorkMaster.images`. The browser makes them 1200 pixels at most before saving. The portfolio shows them one after another, 4 seconds each (`PAUSE` in `project-images.tsx`), and stops while the pointer is on them. The shared layout is in `public/portfolio/images.css`. Without images, animated designs show a drawing.
- **Project overlay:** in every design each project slides over the one before it, which moves back and darkens (`public/portfolio/projects.css`). Phones and windows lower than 560 pixels show a plain list.
- **Export and Schedule a meeting:** two buttons in the bottom right corner of every design (`portfolio-actions.tsx`). They do nothing yet.
- **Hide a design:** set `isActive` to 0 in `PortfolioDesignMaster`.
- **Design files:** the code of a design, such as `orbit`, is its name in `config/portfolio.ts`, its CSS file in `public/portfolio/animated` or `public/portfolio/classic`, and its picture in `public/portfolio/previews`.

## 9. Every file explained

### `src/app`: pages and endpoints

The folder path becomes the URL. Folders in brackets, such as `(auth)`, only group files and don't appear in the URL.

| File | Job |
| --- | --- |
| [layout.tsx](../src/app/layout.tsx) | Wraps every page: fonts, global styles, default SEO |
| [(portfolio)/page.tsx](<../src/app/(portfolio)/page.tsx>) | Home page, `/`: the public portfolio |
| [(portfolio)/portfolio/](<../src/app/(portfolio)/portfolio>) | Preview of one design, `/portfolio/<design>` |
| [globals.css](../src/app/globals.css) | Tailwind, plus the shared `.input-field` and `.save-btn` styles |
| [(auth)/login/page.tsx](<../src/app/(auth)/login/page.tsx>) | Login page, `/login` |
| [(dashboard)/layout.tsx](<../src/app/(dashboard)/layout.tsx>) | Adds the sidebar and top bar to every dashboard page |
| [(dashboard)/loginDashboard/page.tsx](<../src/app/(dashboard)/loginDashboard/page.tsx>) | Dashboard, `/loginDashboard`: greeting, a card for each section and the latest changes |
| [(dashboard)/loginNavigationPane/page.tsx](<../src/app/(dashboard)/loginNavigationPane/page.tsx>) | Navigation Pane, `/loginNavigationPane` |
| [(dashboard)/loginTechnicalSkills/page.tsx](<../src/app/(dashboard)/loginTechnicalSkills/page.tsx>) | Technical Skills, `/loginTechnicalSkills` |
| [(dashboard)/loginContacts/page.tsx](<../src/app/(dashboard)/loginContacts/page.tsx>) | Contacts, `/loginContacts` |
| [(dashboard)/userMaster/page.tsx](<../src/app/(dashboard)/userMaster/page.tsx>) | User Master, `/userMaster`; only for `adminUserId` in `config/site.ts` |
| [(dashboard)/loginEducation/page.tsx](<../src/app/(dashboard)/loginEducation/page.tsx>) | Education, `/loginEducation` |
| [(dashboard)/loginExperience/page.tsx](<../src/app/(dashboard)/loginExperience/page.tsx>) | Experience, `/loginExperience` |
| [(dashboard)/loginWork/page.tsx](<../src/app/(dashboard)/loginWork/page.tsx>) | Work, `/loginWork` |
| [(dashboard)/loginObjective/page.tsx](<../src/app/(dashboard)/loginObjective/page.tsx>) | Objective, `/loginObjective` |
| [(dashboard)/loginBasicDetails/page.tsx](<../src/app/(dashboard)/loginBasicDetails/page.tsx>) | Basic Details, `/loginBasicDetails` |
| [(dashboard)/[...slug]/page.tsx](<../src/app/(dashboard)/[...slug]/page.tsx>) | One page for every sub-menu, such as `/projects`. The header comes from `NavigationMaster` |
| [api/login/route.ts](../src/app/api/login/route.ts) | `POST /api/login` |
| [api/logout/route.ts](../src/app/api/logout/route.ts) | `POST /api/logout` |
| [api/navigation/route.ts](../src/app/api/navigation/route.ts) | `POST /api/navigation` |
| [api/skills/route.ts](../src/app/api/skills/route.ts) | `POST /api/skills` |
| [api/skills/sequence/route.ts](../src/app/api/skills/sequence/route.ts) | `POST /api/skills/sequence` |
| [api/contacts/route.ts](../src/app/api/contacts/route.ts) | `POST /api/contacts` |
| [api/users/route.ts](../src/app/api/users/route.ts) | `POST /api/users` |
| [api/education/route.ts](../src/app/api/education/route.ts) | `POST /api/education` |
| [api/experience/route.ts](../src/app/api/experience/route.ts) | `POST /api/experience` |
| [api/work/route.ts](../src/app/api/work/route.ts) | `POST /api/work` |
| [api/objective/route.ts](../src/app/api/objective/route.ts) | `POST /api/objective` |
| [api/basic-details/route.ts](../src/app/api/basic-details/route.ts) | `POST /api/basic-details` |
| [api/navigation/sequence/route.ts](../src/app/api/navigation/sequence/route.ts) | `POST /api/navigation/sequence` |
| [api/portfolio-design/route.ts](../src/app/api/portfolio-design/route.ts) | `POST /api/portfolio-design` |
| [api/photo/route.ts](../src/app/api/photo/route.ts) | `GET /api/photo`: the photo on the public portfolio |
| [api/work-image/route.ts](../src/app/api/work-image/route.ts) | `GET /api/work-image`: one picture of a project |
| [(dashboard)/loginPortfolioDesign/page.tsx](<../src/app/(dashboard)/loginPortfolioDesign/page.tsx>) | Portfolio Design, `/loginPortfolioDesign` |
| [loading.tsx](../src/app/loading.tsx) | Spinner for any page without its own loading view |
| [(portfolio)/loading.tsx](<../src/app/(portfolio)/loading.tsx>) | Shimmer shaped like the portfolio, for the home page and design previews |
| [robots.ts](../src/app/robots.ts) | Creates `/robots.txt` for search engines |
| [sitemap.ts](../src/app/sitemap.ts) | Creates `/sitemap.xml`, the list of public pages |

### `src/components`: parts of the screen

| File | Job |
| --- | --- |
| [forms/login-form.tsx](../src/components/forms/login-form.tsx) | Login form, error messages, show/hide password |
| [forms/contact-form.tsx](../src/components/forms/contact-form.tsx) | Create and update form for Contacts |
| [forms/user-form.tsx](../src/components/forms/user-form.tsx) | Create and update form for User Master |
| [forms/education-form.tsx](../src/components/forms/education-form.tsx) | Create and update form for Education |
| [forms/experience-form.tsx](../src/components/forms/experience-form.tsx) | Create and update form for Experience |
| [forms/work-form.tsx](../src/components/forms/work-form.tsx) | Create and update form for Work |
| [forms/objective-form.tsx](../src/components/forms/objective-form.tsx) | Create and update form for Objective |
| [forms/basic-details-form.tsx](../src/components/forms/basic-details-form.tsx) | Create and update form for basic details |
| [forms/skill-form.tsx](../src/components/forms/skill-form.tsx) | Create and update form for Skills |
| [forms/navigation-form.tsx](../src/components/forms/navigation-form.tsx) | Create and update form for Navigation Pane |
| [layout/dashboard-shell.tsx](../src/components/layout/dashboard-shell.tsx) | Top bar and page frame; opens and closes the sidebar |
| [layout/page-header.tsx](../src/components/layout/page-header.tsx) | Page title, breadcrumb and optional search; use it at the top of every dashboard page |
| [layout/sidebar.tsx](../src/components/layout/sidebar.tsx) | Menu search and links: the fixed ones from `config/navigation.ts`, then the active sub-menus from `NavigationMaster` |
| [layout/user-area.tsx](../src/components/layout/user-area.tsx) | Right side of the top bar |
| [layout/session-timer.tsx](../src/components/layout/session-timer.tsx) | Opens the login page when the login time runs out |
| [layout/user-menu.tsx](../src/components/layout/user-menu.tsx) | User name and Log out |
| [layout/user-select.tsx](../src/components/layout/user-select.tsx) | User list in the top bar, only for the admin |
| [sections/greeting-card.tsx](../src/components/sections/greeting-card.tsx) | Greeting card on the dashboard |
| [sections/dashboard-summary.tsx](../src/components/sections/dashboard-summary.tsx) | Section cards and latest changes on the dashboard |
| [sections/contact-manager.tsx](../src/components/sections/contact-manager.tsx) | Contacts page: type buttons, table and drawer |
| [sections/user-manager.tsx](../src/components/sections/user-manager.tsx) | User Master page: table and drawer |
| [sections/education-manager.tsx](../src/components/sections/education-manager.tsx) | Education page: table and drawer |
| [sections/experience-manager.tsx](../src/components/sections/experience-manager.tsx) | Experience page: table and drawer |
| [sections/work-manager.tsx](../src/components/sections/work-manager.tsx) | Work page: table and drawer |
| [sections/objective-manager.tsx](../src/components/sections/objective-manager.tsx) | Objective page: table and drawer |
| [sections/basic-details-manager.tsx](../src/components/sections/basic-details-manager.tsx) | Basic Details page: table and drawer |
| [sections/skill-manager.tsx](../src/components/sections/skill-manager.tsx) | Skills page: group buttons, table and drawer |
| [sections/navigation-manager.tsx](../src/components/sections/navigation-manager.tsx) | Navigation Pane: list of sub-menus on the left, details or form on the right. Saves through `POST /api/navigation` |
| [portfolio/](../src/components/portfolio) | Public portfolio: the animated and classic pages, first section contacts, artwork, motion and automatic refresh |
| [sections/portfolio-design-manager.tsx](../src/components/sections/portfolio-design-manager.tsx) | Portfolio Design page: cards to preview and choose a design |
| [ui/sequence-list.tsx](../src/components/ui/sequence-list.tsx) | Rows to drag, or move with arrow buttons, into a new order; used by **Change Sequence** on Navigation Pane and Technical Skills |
| [ui/photo-field.tsx](../src/components/ui/photo-field.tsx) | Add, change or remove a photo in a form |
| [ui/images-field.tsx](../src/components/ui/images-field.tsx) | Add or remove the pictures of a project |
| [ui/user-photo.tsx](../src/components/ui/user-photo.tsx) | Square photo, or a dummy icon |
| [skeletons/](../src/components/skeletons) | Shimmer placeholder for each page, shown while its data loads |
| [ui/sequence-field.tsx](../src/components/ui/sequence-field.tsx) | Sequence number in every form |
| [ui/skeleton.tsx](../src/components/ui/skeleton.tsx), [ui/spinner.tsx](../src/components/ui/spinner.tsx) | One shimmering block; one spinner |
| [ui/record-table.tsx](../src/components/ui/record-table.tsx) | Table used by Navigation Pane, Skills, Contacts, Education, Experience, Work, Objective and Basic Details |
| [ui/filter-buttons.tsx](../src/components/ui/filter-buttons.tsx) | Row of buttons that filters the table |
| [ui/drawer.tsx](../src/components/ui/drawer.tsx) | Panel on the right, or a bottom sheet on small screens |
| [ui/record-details.tsx](../src/components/ui/record-details.tsx) | Details, status switch and edit button inside the drawer |
| [ui/icon-button.tsx](../src/components/ui/icon-button.tsx) | Button with only an icon |
| [ui/button.tsx](../src/components/ui/button.tsx) | Reusable button, `primary` or `secondary` |
| [ui/input-field.tsx](../src/components/ui/input-field.tsx) | Reusable label, hint and error around an input |
| [ui/status-toggle.tsx](../src/components/ui/status-toggle.tsx) | Switch with a text, Active/Inactive by default |

### The rest of `src`

| File | Job |
| --- | --- |
| [config/navigation.ts](../src/config/navigation.ts) | Sidebar menu items |
| [config/site.ts](../src/config/site.ts) | Site name, description and address |
| [config/skills.ts](../src/config/skills.ts) | Names of skill levels 1 to 5 |
| [hooks/use-record-manager.ts](../src/hooks/use-record-manager.ts) | List, drawer and save logic shared by Navigation Pane, Skills, Contacts, Education, Experience, Work, Objective and Basic Details |
| [config/sections.ts](../src/config/sections.ts) | Name, link and icon of each dashboard card. Change a link here too when you change a page URL |
| [data/dashboard.ts](../src/data/dashboard.ts) | Placeholder role and wallet balance |
| [lib/db.ts](../src/lib/db.ts) | Database connection |
| [lib/session.ts](../src/lib/session.ts) | Creates, reads and deletes the access token |
| [lib/date.ts](../src/lib/date.ts) | India time and minutes left |
| [lib/fonts.ts](../src/lib/fonts.ts) | Geist fonts |
| [services/auth-service.ts](../src/services/auth-service.ts) | All database work for login and logout |
| [services/navigation-service.ts](../src/services/navigation-service.ts) | Loads and saves sub-menus |
| [services/dashboard-service.ts](../src/services/dashboard-service.ts) | Loads the dashboard numbers and latest changes |
| [services/contact-service.ts](../src/services/contact-service.ts) | Loads and saves contacts |
| [services/user-service.ts](../src/services/user-service.ts) | Loads and saves users |
| [services/education-service.ts](../src/services/education-service.ts) | Loads and saves education |
| [services/experience-service.ts](../src/services/experience-service.ts) | Loads and saves experience |
| [config/portfolio.ts](../src/config/portfolio.ts) | Whose portfolio is shown, the designs and the default one |
| [services/portfolio-service.ts](../src/services/portfolio-service.ts) | Loads everything the public portfolio shows |
| [services/portfolio-design-service.ts](../src/services/portfolio-design-service.ts) | Loads the designs and saves the chosen one |
| [services/work-service.ts](../src/services/work-service.ts) | Loads and saves work |
| [services/objective-service.ts](../src/services/objective-service.ts) | Loads and saves objective |
| [services/basic-details-service.ts](../src/services/basic-details-service.ts) | Loads and saves basic details |
| [services/skill-service.ts](../src/services/skill-service.ts) | Loads and saves skills |
| [services/pick-list-service.ts](../src/services/pick-list-service.ts) | Loads one list from `PickListMaster` |
| [types/auth.ts](../src/types/auth.ts) | Types for the token data and the login result |
| [types/skill.ts](../src/types/skill.ts), [types/contact.ts](../src/types/contact.ts), [types/pick-list.ts](../src/types/pick-list.ts) | Types of a skill, a contact and a list choice |
| [types/education.ts](../src/types/education.ts) | Types of an education row |
| [types/experience.ts](../src/types/experience.ts) | Types of an experience row |
| [types/work.ts](../src/types/work.ts) | Types of a project |
| [types/objective.ts](../src/types/objective.ts) | Types of an objective |
| [types/basic-details.ts](../src/types/basic-details.ts) | Types of the personal details |
| [types/navigation.ts](../src/types/navigation.ts) | Type of one Navigation Pane item |
| [validation/login-schema.ts](../src/validation/login-schema.ts) | Login form rules and messages |
| [validation/sequence.ts](../src/validation/sequence.ts) | Rule for the sequence number |
| [validation/contact-schema.ts](../src/validation/contact-schema.ts) | Contact form rules and messages |
| [validation/user-schema.ts](../src/validation/user-schema.ts) | User form rules and messages |
| [validation/education-schema.ts](../src/validation/education-schema.ts) | Education form rules and messages |
| [validation/experience-schema.ts](../src/validation/experience-schema.ts) | Experience form rules and messages |
| [validation/work-schema.ts](../src/validation/work-schema.ts) | Work form rules and messages |
| [validation/objective-schema.ts](../src/validation/objective-schema.ts) | Objective form rules and messages |
| [validation/basic-details-schema.ts](../src/validation/basic-details-schema.ts) | Basic Details form rules and messages |
| [validation/skill-schema.ts](../src/validation/skill-schema.ts) | Skill form rules and messages |
| [validation/navigation-schema.ts](../src/validation/navigation-schema.ts) | Navigation Pane form rules and messages |
| [instrumentation.ts](../src/instrumentation.ts) | Runs when the server starts: database check and expired logins |
| `hooks/` | Empty, for your own React hooks |

### Project root

| File | Job |
| --- | --- |
| `database/procedures/` | SQL of the stored procedures |
| `database/data/` | SQL that adds the skill groups and contact types to `PickListMaster`; also sample projects and objectives |
| `database/tables/` | SQL that created `NavigationMaster`, `SkillMaster`, `ContactMaster`, `EducationMaster`, `ExperienceMaster`, `WorkMaster`, `ObjectiveMaster` and `BasicDetailsMaster`, added `uniqueId` to the older tables, added `sequence`, added `userId`, added `photo`, and created the two portfolio design tables |
| `public/` | Images and other static files |
| `.env.local` | Your private settings, not in Git |
| `.env.example` | List of the settings, without values |
| `next.config.ts` | Next.js settings. `serverExternalPackages: ["mssql"]` is required: without it, login fails |
| `tsconfig.json` | TypeScript settings. Makes `@/` mean `src/` |
| `eslint.config.mjs` | Code quality rules |
| `package.json` | Commands and packages |
| `AGENTS.md` | Instructions for AI coding tools |

## 10. How to add things

This example adds a profile feature that reads and updates the logged-in user's own data.

### Step 1: database code

`src/services/profile-service.ts`

```ts
import "server-only";
import sql from "mssql";
import { getDb } from "@/lib/db";

export async function getProfile(userId: number) {
  const db = await getDb();
  const result = await db
    .request()
    .input("userId", sql.Int, userId)
    .query<{ firstName: string; email: string }>(
      "SELECT firstName, email FROM dbo.UserMaster WHERE userId = @userId",
    );
  return result.recordset[0];
}

export async function updateEmail(userId: number, email: string) {
  const db = await getDb();
  await db
    .request()
    .input("userId", sql.Int, userId)
    .input("email", sql.VarChar(100), email)
    .query("UPDATE dbo.UserMaster SET email = @email WHERE userId = @userId");
}
```

### Step 2: input rules

`src/validation/profile-schema.ts`

```ts
import { z } from "zod";

export const profileSchema = z.object({
  email: z.email("Enter a valid email").max(100),
});
```

### Step 3: API endpoint

`src/app/api/profile/route.ts`

```ts
import { getSession } from "@/lib/session";
import { getProfile, updateEmail } from "@/services/profile-service";
import { profileSchema } from "@/validation/profile-schema";

export async function GET() {
  const user = await getSession();
  if (!user) return Response.json({ message: "Please log in" }, { status: 401 });

  return Response.json(await getProfile(user.userId));
}

export async function PATCH(request: Request) {
  const user = await getSession();
  if (!user) return Response.json({ message: "Please log in" }, { status: 401 });

  const parsed = profileSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ message: "Enter a valid email" }, { status: 400 });
  }

  await updateEmail(user.userId, parsed.data.email);
  return Response.json({ success: true });
}
```

### Step 4: page

`src/app/(dashboard)/profile/page.tsx`

```tsx
import { Suspense } from "react";
import { requireSession } from "@/lib/session";
import { getProfile } from "@/services/profile-service";

async function ProfileDetails() {
  const { userId } = await requireSession();
  const profile = await getProfile(userId);
  return <p>{profile.firstName}: {profile.email}</p>;
}

export default function Profile() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <ProfileDetails />
    </Suspense>
  );
}
```

Code that reads the session must be inside `<Suspense>`, or the build fails. A page can call the service directly, so it doesn't need the API.

### Step 5: sidebar link

In `src/config/navigation.ts`, import an icon and add an item to `menuItems`:

```ts
{ label: "My Profile", href: "/profile", icon: FaUser },
```

A page added from **Navigation Pane** needs no code: it appears in the sidebar and opens with its own header. To give it real content, create a folder for its URL, such as `src/app/(dashboard)/projects/page.tsx`. That page then replaces the general one.

### Small changes

| To change | Edit |
| --- | --- |
| How long a login lasts | `MAX_AGE` in `lib/session.ts` |
| Data inside the token | `SessionUser` in `types/auth.ts`, `createSession()` in `api/login/route.ts` and `getSession()` in `lib/session.ts` |
| Login rules or messages | `validation/login-schema.ts` |
| Button or input style | `.save-btn` or `.input-field` in `app/globals.css` |
| Site name and description | `config/site.ts` |
| Design of the home page | Portfolio Design page in the admin panel |

## 11. API reference

### `POST /api/login`

Request:

```json
{ "username": "admin", "password": "your-password" }
```

Response, status 200:

```json
{
  "success": true,
  "message": "Login successful",
  "user": { "userId": 1, "userName": "admin" },
  "tokenType": "Bearer",
  "accessToken": "eyJhbGciOi...",
  "accessTokenExpiresOn": "2026-12-25T15:02:15.000Z",
  "refreshToken": "9F2C...",
  "refreshTokenExpiresOn": "2027-01-01T07:00:40.000Z"
}
```

A failed login returns `{ "success": false, "message": "..." }`:

| Status | Meaning |
| --- | --- |
| 400 | Username or password is missing |
| 401 | Wrong username or password, or the user isn't active |
| 500 | Server or database problem; see the terminal |

### `POST /api/logout`

Needs no body. Send the cookie or an `Authorization: Bearer <token>` header. It always returns `{ "success": true }`.

### `POST /api/navigation`

Needs a login. Creates a sub-menu when `id` is 0 and updates it when `id` is above 0.

```json
{ "id": 0, "title": "Projects", "url": "/projects", "active": true, "visible": true, "sequence": 1 }
```
`visible` shows the sub-menu on the portfolio. 
`sequence` is the position in the list. Returns `success`, `message`, the saved `id` and `items`, which holds every row because their order may have changed. Status codes: `400` wrong data, `401` not logged in, `409` URL already used or sub-menu not found, `500` server or database problem.

### `POST /api/skills`

Works like `POST /api/navigation`, for skills. `groupId` is a `pickListId` from the `skillGroup` list and `level` is 1 to 5, or `null` when not given.

```json
{ "id": 0, "name": "React", "groupId": 8, "level": 5, "years": 4, "description": "", "active": true, "sequence": 1 }
```

### `POST /api/contacts`

Works the same way, for contacts. `typeId` is a `pickListId` from the `contactType` list.

```json
{ "id": 0, "typeId": 20, "value": "me@example.com", "active": true, "sequence": 1 }
```

### `POST /api/users`

Works the same way, for users, but without `sequence`, and only for the admin; others get `403`. A new user needs a `password`; leave it out, or empty, to keep the password of an existing one.

```json
{ "id": 0, "username": "asha", "password": "your-password", "firstName": "Asha", "middleName": "", "lastName": "", "gender": "Female", "dateOfBirth": null, "contact": "", "email": "", "address": "", "github": "", "linkedIn": "", "active": true }
```

### `POST /api/education`

Works the same way, for education. `endYear` is `null` while still studying.

```json
{ "id": 0, "degree": "B.Tech", "fieldOfStudy": "Computer Science", "institution": "Example University", "startYear": 2018, "endYear": 2022, "grade": "8.5 CGPA", "active": true, "sequence": 1 }
```

### `POST /api/experience`

Works the same way, for work experience. Months look like `2024-06`, and `endMonth` is `null` for the current job.

```json
{ "id": 0, "jobTitle": "Software Engineer", "company": "Example Ltd", "location": "Remote", "startMonth": "2024-06", "endMonth": null, "description": "", "active": true, "sequence": 1 }
```

### `POST /api/work`

Works the same way, for projects. Links are optional and start with `http://` or `https://`. `images` holds 5 at most: the address of a saved picture to keep it, or a new one as a JPEG data URL.

```json
{ "id": 0, "projectName": "Portfolio website", "role": "Full-stack developer", "technologies": "React, SQL Server", "liveUrl": "https://example.com", "codeUrl": "", "description": "", "images": [], "active": true, "sequence": 1 }
```

### `POST /api/objective`

Works the same way, for objectives.

```json
{ "id": 0, "title": "Career objective", "description": "Build useful web applications.", "active": true, "sequence": 1 }
```

### `POST /api/basic-details`

Works the same way, for personal details. `genderId` is a `pickListId` from the `gender` list. It and `dateOfBirth` can be `null`. `photo` is a JPEG data URL, or empty for no photo.

```json
{ "id": 0, "fullName": "Your Name", "designation": "Software Engineer", "dateOfBirth": "2000-08-15", "genderId": null, "address": "", "about": "", "photo": "", "active": true, "sequence": 1 }
```

### `POST /api/navigation/sequence`

Saves the order of the menu. `ids` holds every `navigationId` of the user, in the new order. Needs a login.

```json
{ "ids": [3, 1, 2] }
```

### `POST /api/skills/sequence`

Works the same way, for skills. `ids` holds every `skillId` of the user, group by group.

### `POST /api/portfolio-design`

Sets the design of the home page. `id` is a `portfolioDesignId`. Needs a login.

```json
{ "id": 5 }
```

## 12. Common problems

| Problem | What to do |
| --- | --- |
| `Database settings are missing in .env.local` | Fill in the `DB_` settings and restart the server |
| `Database connection failed` | Check the password, and that remote access is turned on in the MonsterASP panel |
| The password is right but the connection fails | If the password contains `#`, wrap it in single quotes. Write `$` as `\$` |
| `SESSION_SECRET is missing` | Add a long random value to `.env.local` and restart |
| `Validation failed for parameter` | Check that `mssql` is still in `serverExternalPackages` in `next.config.ts` |
| `Cannot apply unknown utility class` | A class used with `@apply` in `globals.css` doesn't exist |
| Build error about data outside `<Suspense>` | Move the code that calls `requireSession()` into a component inside `<Suspense>` |
| A change to `instrumentation.ts` has no effect | Restart the server |

## 13. Not finished yet

**Fix before real users sign up**

- **Passwords are stored as plain text** in `UserMaster`. They should be stored as hashes, for example with bcrypt.
- **Login attempts aren't limited**, so someone could keep guessing passwords.

**Know about**

- **A copied token works until it expires**, even after logout. Stopping this means checking `loginHistory.isActive` on each request.
- **The refresh token isn't used.**
- **The expiry check needs a server that keeps running.** On serverless hosting such as Vercel, use a scheduled job instead.

**Placeholders**

- Role, wallet balance, Wallet button and notification bell
- Site name and description
