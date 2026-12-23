# Monolith

A full-stack starter for shipping an idea as a single app. Frontend, API and database schema live in one repository and deploy as one unit. It aims to stay small and easy to read: take what's useful, delete what isn't.

**Stack:** Next.js (pages router) · React · TypeScript · Prisma · PostgreSQL · NextAuth · MUI · Jest

<!-- Screenshot: save it as public/screenshot.png, then replace this comment with ![The Monolith home page](public/screenshot.png) -->

## What's included

| | |
|---|---|
| **Database** | PostgreSQL with Prisma, migrations and a typed client. Docker for local development |
| **Sign-in** | Google through NextAuth. Users are saved to the database when they sign in |
| **API routes** | A `withAuth` guard, response helpers, and a `useFetch` hook for the client |
| **UI** | MUI with a small set of design tokens, light and dark mode |
| **Logging** | Structured JSON logs to the console, ready to point at another provider |
| **Integrations** | An example of how to wrap a third-party API |

**Only a stub:** `src/backend/pubsub.ts` is an interface to build on. It accepts messages and drops them.

**Not included:** email/password sign-in, user roles, request validation and CI.

## Quick start

You need Docker and Node 20.19+, 22.12+ or 24+.

Click **Use this template** on GitHub and clone your new repository. Then, in its folder:

```bash
bash setup.sh
```

```bash
npm run dev
```

`setup.sh` installs dependencies, writes `.env.local`, starts Postgres in Docker, runs the migrations and asks for your Google keys (you can skip those). Then open [http://localhost:3000](http://localhost:3000).

<details>
<summary>Manual setup</summary>

1. `npm install`
2. Create `.env.local`:
   ```env
   DATABASE_URL=postgresql://monolith:monolith@localhost:5432/monolith
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=   # openssl rand -base64 32
   GOOGLE_ID=
   GOOGLE_SECRET=
   ```
3. `npm run db:up` to start Postgres, then `npm run migrate:dev` to apply the migrations.
4. `npm run dev`

</details>

## Make it yours

- [ ] **Name:** set `TITLE` in `src/config/constants.ts` and `name` in `package.json`.
- [ ] **Look:** change the brand colour, corner radius, font and grey scale at the top of `src/styles/theme.ts`. The whole app follows.
- [ ] **Logo and icon:** edit `src/components/Logo.tsx` and replace `public/favicon.ico`.
- [ ] **Pages:** replace the text in `src/pages/index.tsx` and `src/pages/about.tsx`, and update the links in `src/components/Navbar.tsx`.
- [ ] **Sign-in page:** it mentions Terms and a Privacy Policy that don't exist yet. Add them, or remove the line from `src/components/auth/LoginBox.tsx`.
- [ ] **Sign-in:** [set up Google](#google-sign-in), or hide its button.
- [ ] **Local database (optional):** to rename it, change `docker-compose.yml`, `setup.sh` and `DATABASE_URL` in `.env.local` together.
- [ ] **Delete what you don't need:** `src/backend/integrations/example/`, `src/backend/pubsub.ts` and `src/mocks/` aren't used by the app.

## Project structure

```
src/
├── pages/                 Routes. Each file is a page; _app.tsx wires up theme, session and navbar
│   └── api/               API routes (auth, health, users)
├── components/            Shared UI: Navbar, Logo, LoginBox, SessionWrapper, ColorModeToggle
├── styles/theme.ts        Design tokens and MUI theme (light + dark)
├── services/apiService.ts Client-side fetch functions and the useFetch hook
├── config/                App title and which sign-in methods are enabled
├── backend/
│   ├── auth/withAuth.ts   Guard for API routes that need a signed-in user
│   ├── controllers/       Request handling shared by API routes
│   ├── services/          Database and domain logic
│   ├── database/          Prisma schema, migrations, client (generated/ is git-ignored)
│   ├── integrations/      One folder per third-party API, with an example
│   ├── pubsub.ts          Publish/subscribe interface (stub)
│   └── logging.ts         Structured logger
├── utils/                 Small helpers (API responses, redirects, errors, time)
├── mocks/                 Sample data
└── tests/                 Jest tests
```

Configuration lives at the root: `prisma.config.ts` (schema and migration paths), `docker-compose.yml` (local Postgres) and `.env.local` (secrets, not committed).

## Development

### Commands

| Command | Does |
|---|---|
| `npm run dev` | Starts the app on [http://localhost:3000](http://localhost:3000) |
| `npm run db:up` | Starts the local Postgres |
| `npm run migrate:dev` | Applies migrations locally, and creates one if the schema changed |
| `npx prisma generate` | Updates the typed database client after a schema change |
| `npm test` | Runs the Jest tests in `src/tests` |
| `npm run lint` | Runs ESLint |
| `npm run build` | Type-checks and builds for production |

### Adding a feature

1. **Data:** edit `src/backend/database/schema.prisma`, then create a migration and update the client:
   ```bash
   npm run migrate:dev -- --name add_projects && npx prisma generate
   ```
   Commit the new folder in `src/backend/database/migrations/`; migrations are part of the code.
2. **Logic:** put database and domain logic in `src/backend/services/`.
3. **API:** add a route in `src/pages/api/`. This one is `src/pages/api/users/current.ts`, slightly shortened:
   ```ts
   export default withAuth(async (req, res, {user}) => {
       if (req.method !== "GET") return methodNotAllowed405(res);
       return ok200(res, await findUserByEmail(user.email));
   });
   ```
4. **Client:** add a fetch function in `src/services/apiService.ts`:
   ```ts
   export function fetchUser(): Promise<User> {
       return fetchJson<User>("/api/users/current");
   }
   ```
5. **UI:** add a page in `src/pages/` and load the data with `useFetch`:
   ```tsx
   export default function Profile() {
       const {data, error, isLoading} = useFetch(fetchUser, {fetchOnMount: true});
       if (isLoading) return <PageLoading />;
       if (error) return <p>{error.message}</p>;
       return <p>{data?.email}</p>;
   }
   ```

### Protecting pages and API routes

Everything is public by default. **Protect the data, not just the page.**

- **API routes:** wrap the handler in `withAuth`. Signed-out requests get a 401 and your code never runs.
- **Pages:** set `requireAuth` to show the sign-in box to signed-out visitors:
  ```tsx
  Profile.requireAuth = true;
  ```
  This only changes what the browser shows. It doesn't protect data returned from `getServerSideProps`, so check the session there too:
  ```ts
  export const getServerSideProps: GetServerSideProps = async ({req, res}) => {
      const session = await getServerSession(req, res, authOptions);
      if (!session) return {redirect: {destination: "/login", permanent: false}};
      return {props: {}};
  };
  ```

`withAuth` checks that someone is signed in, not what they may access. Check ownership in your own code, for example by filtering on the user's ID.

## Google sign-in

The app runs without it, but the Google button won't work until you add keys. To hide the button, set `googleLogin` to `false` in `src/config/auth.ts`.

1. In the [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create an **OAuth client ID** of type *Web application*.
2. Add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI. Add the same path on your public URL when you deploy.
3. Put the client ID and secret in `GOOGLE_ID` and `GOOGLE_SECRET` in `.env.local`.

To add Apple or Facebook, register the provider in `src/pages/api/auth/[...nextauth].ts` and switch on the matching flag in `src/config/auth.ts`. Users are matched by email alone, so only add providers that verify email addresses.

## Deploying

Any Node host works; Vercel is the simplest. You also need a hosted Postgres, such as Neon or Supabase.

1. Set the variables from `.env.local` on your host, with production values: `NEXTAUTH_URL` is your public URL, and `NEXTAUTH_SECRET` is a new secret.
2. Apply migrations as part of the build:
   ```bash
   npm run migrate:deploy && npm run build
   ```

> [!WARNING]
> Give preview deployments their own `DATABASE_URL`. If they share the production one, building an unmerged branch migrates your production database.

To migrate production from your machine instead, put its variables in `.env.production` and run `npm run migrate:deploy:production`. Never run `migrate:dev` against production.
