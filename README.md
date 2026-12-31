This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Admin data

Use Node 24, install with `npm ci`, and set `BACKEND_URL` to the quiz server origin
(e.g. `http://localhost:5000`). Configure `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and
`CLERK_SECRET_KEY` for the same Clerk instance. Keep the secret server-side.
Grant trusted administrators the private metadata field `{"role":"admin"}`
in Clerk. User search and ban/unban operate across the entire Clerk instance.

Subjects are available to signed-in users. Only admins can add or rename them.
Use a persistent writable file for `SUBJECTS_DB_PATH` (default `subjects.sqlite`
in the app working directory). This SQLite setup is for a single persistent
server. Quiz categories store names, so renaming a subject does not migrate quizzes.

Run `node --test tests/*.test.mjs` for local API tests without live credentials.

### Client fetchers

Import from `@/lib/fetchers` in client components. Pass Clerk's `getToken`
from `useAuth()` to `quizApi(getToken)`. That client provides `health`,
`getQuizzes`, `getQuizById`, `createQuiz`, `updateQuiz`, and `deleteQuiz`.

The following named exports use the current same-origin Clerk session.

- `getUsers(query, page)`, `getUserById(id)`, and `setUserBanned(id, banned)`
- `getSubjects()`, `getSubjectById(id)`, `createSubject(name)`,
  `updateSubject(id, name)`, and `deleteSubject(id)`

Deleting a subject removes it from the local catalog. Existing quizzes keep
their category strings.
