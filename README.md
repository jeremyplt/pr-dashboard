# PR Dashboard

A lightweight Next.js dashboard to review all open PRs across your GitHub repositories in one place.

## Features

- View all open PRs across multiple repos
- Filter by repository
- Search by title or PR number
- Color-coded repo badges
- Shows additions/deletions/changed files
- Time-ago timestamps
- One-click to open PR on GitHub

## Setup

```bash
npm install
cp .env.example .env.local
# Add your GitHub token to .env.local
npm run dev
```

## Deploy to Vercel

1. Push to GitHub
2. Import in Vercel
3. Add `GITHUB_TOKEN` environment variable
4. Deploy

## Configuration

Edit `src/app/api/prs/route.ts` to add/remove repos from the `REPOS` array.
