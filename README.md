# My Blogs

> Curiosity has its own reason for existing.

A personal learning notebook: I write down what I learn so I can find it again and review it later. It covers software engineering (algorithms, data structures, cloud, databases, tooling), languages (English, Japanese), and classical Chinese texts and poetry.

Built on [timlrx/tailwind-nextjs-starter-blog](https://github.com/timlrx/tailwind-nextjs-starter-blog) (Next.js, Tailwind CSS, Contentlayer, MDX), with additions aimed at reviewing rather than just publishing.

## Features for reviewing

- **Spaced-repetition review** (`/review`): rate any post *Forgot / Remembered / Easy* and it is rescheduled with an SM-2-style interval. The page shows posts due today, new posts to start (shuffleable), upcoming reviews, a day streak, and a tag filter. Progress lives in the browser's `localStorage`; use Export/Import on the page to back it up or move devices.
- **Random post**: the 🎲 button on the home page and posts opens a random post (`/api/random-blog`).
- **Search**: `Ctrl/Cmd+K` command palette (kbar) over all posts, backed by a generated `public/search.json`.
- **Tags**: every tag has its own page (`/tags`), and posts link to the previous/next post in the same tag.
- **Related posts**: each post lists up to 5 posts sharing the most tags.
- **Pinned posts** (`pinned: true` in frontmatter) sort to the top of listings.

From the template: MDX, KaTeX math, syntax highlighting with line numbers, GitHub-style alerts, RSS, sitemap, light/dark theme, SEO metadata.

## Content

Posts are MDX files under `data/blog/<Topic>/`. Frontmatter:

```
---
title: 'AWS Availability Zones'   # required
date: 2023-03-02                  # required
tags: [AWS]
summary: Short description shown in lists and search
lastmod: 2024-01-01               # optional
draft: false                      # optional, drafts are hidden in production
pinned: false                     # optional
---
```

See `contentlayer.config.ts` for the full list of fields.

## Development

```bash
yarn            # install (Yarn 3, node-modules linker)
yarn dev        # dev server at http://localhost:3000
yarn build      # contentlayer + next build + RSS/search index
yarn serve      # serve the production build
yarn lint
```

## Project layout

| Path | What it is |
| --- | --- |
| `data/blog/` | Posts, grouped by topic folder |
| `data/siteMetadata.js` | Site title, description, URL, search config |
| `data/headerNavLinks.ts` | Navigation links |
| `app/` | Routes (`blog`, `tags`, `review`, `api/random-blog`) |
| `app/review/` | Review page |
| `components/ReviewButtons.tsx`, `utils/reviewStore.ts` | Rating buttons and scheduler/storage |
| `components/RelatedPosts.tsx` | Related-post list |
| `layouts/` | Post and listing layouts |
| `contentlayer.config.ts` | Content schema and MDX plugins |
| `docs/` | Notes on features and roadmap |
| `faq/` | Template FAQs (custom MDX components, kbar search, Docker) |

## Deploy

- **GitHub Pages**: the workflow in [`.github/workflows/pages.yml`](.github/workflows/pages.yml) builds a static export. Set `Settings > Pages > Source` to "GitHub Actions".
- **Static export** (S3, Firebase, etc.):

  ```sh
  EXPORT=1 UNOPTIMIZED=1 yarn build   # add BASE_PATH=/myblog if served from a subpath
  ```

  Then deploy `out/`. The `/api/random-blog` route needs a server, so with a static export the 🎲 button won't work unless it is reworked to use `search.json`. The review page works fine, since it is entirely client-side.
- **Vercel / Netlify / Docker**: work out of the box; see [`faq/deploy-with-docker.md`](faq/deploy-with-docker.md).

## Roadmap

See [`docs/review-features-and-roadmap.md`](docs/review-features-and-roadmap.md).

## License

MIT. Based on the template by [Timothy Lin](https://www.timlrx.com).
