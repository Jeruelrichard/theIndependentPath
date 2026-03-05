# The Independent Path|Jeruel Richard

Dark-mode personal website that mirrors your Substack publication for SEO.

## What this does

- Pulls posts from your Substack RSS feed.
- Shows all posts on the homepage as cards (title, date, excerpt).
- Creates a dedicated page per article at `/articles/[slug]`.
- Renders the full Substack article content on each article page.
- Adds canonical tags pointing to your own article URL for domain SEO.
- Uses ISR (`revalidate: 900`) so the site refreshes automatically.
- Includes your Substack subscribe embed on:
  - the homepage header
  - each article page footer

## Tech stack

- Next.js (Pages Router)
- React
- Plain CSS (dark mode only)
- `rss-parser` for RSS ingestion

## Local setup

1. Install dependencies:
```bash
npm install
```

2. Start dev server:
```bash
npm run dev
```

3. Open:
```text
http://localhost:3000
```

## Environment variables

Defaults are already set in `.env.local`:

- `SUBSTACK_FEED_URL=https://jeruelrichard.substack.com/feed`
- `SUBSTACK_EMBED_URL=https://jeruelrichard.substack.com/embed`
- `SITE_URL=https://your-vercel-url.vercel.app`
- `SITE_NAME=The Independent Path|Jeruel Richard`
- `SITE_DESCRIPTION=A guide to reclaiming high agency, questioning norms, and trading narrow pursuits for a life's mission that is bigger than yourself.`

After deploying to Vercel, update `SITE_URL` to your real Vercel domain.

## Deploy (when you are ready)

```bash
npm run build
```

Then import the repo into Vercel and set the same environment variables in the Vercel dashboard.
