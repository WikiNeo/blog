# Review features and roadmap

Last updated: 2026-12-21

## Implemented

### Spaced-repetition review
- `utils/reviewStore.ts`: SM-2-style scheduler. State lives in `localStorage` (key `review-v1`), keyed by post path, so it works with static export. Ratings: `again` (reset, 1 day), `good`, `easy` (intervals 1 → 3 → interval × ease).
- `components/ReviewButtons.tsx`: Forgot / Remembered / Easy panel at the bottom of each post (rendered in `layouts/PostLayout.tsx`). Shows next due date.
- `app/review/` (`page.tsx`, `ReviewClient.tsx`): `/review` page with stats (due, in schedule, not started, day streak), tag filter, due list, 5 shuffleable new posts, upcoming list, JSON export/import of progress. Linked from `data/headerNavLinks.ts`.
- Limitation: progress is per-browser, no cross-device sync (use Export/Import).

### Related posts
- `components/RelatedPosts.tsx`: up to 5 posts ranked by shared-tag count, computed in `app/blog/[...slug]/page.tsx` and passed to `PostLayout`.

### Dependency updates (2026-12-21)
- All patch/minor bumps applied via `yarn up` (next 16.5.3, react 19.3, tailwindcss 4.3.5, etc.). `yarn build` passes.
- Upstream (timlrx/tailwind-nextjs-starter-blog) latest commit is Feb 2026 dependency update, already reflected here. Nothing to merge.

## Planned

### Major dependency upgrades
Low risk, try on a branch (run `yarn build` + lint):
- `@next/bundle-analyzer` 15.2.4 → 16.x (match Next)
- `lint-staged` 17 (check Node requirement)
- `esbuild` 0.28, `prettier-plugin-tailwindcss` 0.8

Wait until ecosystem support is confirmed:
- `eslint` / `@eslint/js` 10: needs `eslint-config-next`, `eslint-plugin-prettier`, `@typescript-eslint` to declare support.
- `typescript` 7 (native compiler): needs Next type-check and typescript-eslint support.

### Feature ideas
- Random post within a tag (extend `/api/random-blog?tag=` and add a button on tag pages).
- Per-post "my notes" field (localStorage, included in export).
- Cloze / quiz mode generated from headings.
- Stale-posts view using `lastmod`.
- Optional cross-device sync of review progress.
