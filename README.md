# GitLab Access Audit

Enter a GitLab **Group ID** and get a per-user audit of access across the whole
group tree (root group + all nested subgroups) and every project in it.

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Server
Actions and Zod. Uses the **GitLab REST API** only.

## Setup

```bash
pnpm install
cp .env.example .env.local   # then fill in GITLAB_TOKEN
pnpm dev
```

```env
GITLAB_TOKEN=          # personal/group access token with read_api scope
GITLAB_BASE_URL=https://gitlab.com/api/v4
```

The token is validated and read in [`src/env.ts`](src/env.ts) via `getEnv()`,
which imports `server-only`, so it can never end up in the client bundle. It is
swapped by editing `.env.local` only — never passed as an argument. All GitLab
communication runs server-side through the server action
[`src/app/actions.ts`](src/app/actions.ts).

## How it works

1. `getAllGroups` — BFS over `/groups/:id/subgroups` for the full tree.
2. `getAllProjects` — `/groups/:id/projects` per group, in parallel.
3. `buildAuditReport` — fetches `/groups/:id/members` and `/projects/:id/members`,
   deduplicates users into a `Map<number, UserReport>`, resolves access levels to
   labels, and sorts users by name / memberships by path.

Only **direct** members (`/members`, not `/members/all`) are listed, so a user's
groups/projects reflect explicit membership inside the requested tree rather than
inherited access.

Pagination is handled once in `fetchAllPages`, which follows the `X-Next-Page`
response header with `per_page=100`.

## Scaling & performance

A real instance can have ~500 projects, so requests are not fired all at once.
[`mapSettled`](src/lib/concurrency.ts) runs them through a bounded pool
(`CONCURRENCY = 15` in [`audit.ts`](src/lib/audit.ts)) — fast, but without
tripping GitLab rate limits or exhausting sockets.

- **Resilience:** the pool keeps `allSettled` semantics, so one failing
  group/project never breaks the whole report.
- **Rate limiting:** `gitlabFetch` retries on HTTP `429`, honouring the
  `Retry-After` header (with exponential backoff as a fallback).
- **Visibility:** anything that still could not be loaded is surfaced in the
  report as `warnings: { failedGroups, failedProjects }` and shown in the UI, so
  a partial report is never mistaken for a complete one.
