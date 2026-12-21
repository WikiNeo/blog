'use client'

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import Link from '@/components/Link'
import {
  loadState,
  subscribe,
  today,
  dayToDate,
  rate,
  reviewStreak,
  saveState,
  saveSettings,
  settingsSnapshot,
  parseSettings,
  doneToday,
  Rating,
} from '@/utils/reviewStore'

interface Post {
  path: string
  title: string
  tags: string[]
}

export default function ReviewClient({ posts }: { posts: Post[] }) {
  const raw = useSyncExternalStore(
    subscribe,
    () => JSON.stringify(loadState()),
    () => '{}'
  )
  const state = useMemo(() => JSON.parse(raw), [raw])
  const settingsRaw = useSyncExternalStore(subscribe, settingsSnapshot, () => '')
  const settings = useMemo(() => parseSettings(settingsRaw), [settingsRaw])
  const [tag, setTag] = useState('')
  const [seed, setSeed] = useState(0)
  const [order, setOrder] = useState<string[] | null>(null)
  useEffect(() => {
    const paths = posts.map((p) => p.path)
    for (let i = paths.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[paths[i], paths[j]] = [paths[j], paths[i]]
    }
    setOrder(paths)
  }, [posts, seed])
  const t = today()

  const byPath = useMemo(() => new Map(posts.map((p) => [p.path, p])), [posts])
  const tags = useMemo(() => Array.from(new Set(posts.flatMap((p) => p.tags))).sort(), [posts])
  const pool = posts.filter((p) => !tag || p.tags.includes(tag))
  const done = doneToday(state)
  const dueAll = pool
    .filter((p) => state[p.path] && state[p.path].due <= t)
    .sort((a, b) => state[a.path].due - state[b.path].due)
  const reviewsLeft = Math.max(0, settings.reviewsPerDay - done.reviewed)
  const newLeft = Math.max(0, settings.newPerDay - done.added)
  const due = dueAll.slice(0, reviewsLeft)
  // Shuffle after mount only: Math.random() during render breaks hydration.
  const fresh = (order ?? [])
    .map((path) => byPath.get(path))
    .filter((p): p is Post => !!p && !state[p.path] && (!tag || p.tags.includes(tag)))
  const learned = Object.keys(state).length
  const upcoming = pool
    .filter((p) => state[p.path] && state[p.path].due > t)
    .sort((a, b) => state[a.path].due - state[b.path].due)
    .slice(0, 10)

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'review-backup.json'
    a.click()
  }
  const importData = async (file?: File) => {
    if (!file) return
    try {
      saveState(JSON.parse(await file.text()))
    } catch {
      alert('Invalid backup file')
    }
  }

  const row = (p: Post, rating = true) => (
    <li key={p.path} className="flex flex-wrap items-center justify-between gap-2 py-3">
      <div>
        <Link href={`/${p.path}`} className="text-primary-500 font-medium">
          {p.title}
        </Link>
        <span className="ml-2 text-xs text-gray-500">{p.tags.join(', ')}</span>
        {state[p.path] && (
          <span className="ml-2 text-xs text-gray-400">due {dayToDate(state[p.path].due)}</span>
        )}
      </div>
      {rating && (
        <div className="flex gap-1">
          {(['again', 'good', 'easy'] as Rating[]).map((r) => (
            <button
              key={r}
              onClick={() => rate(p.path, r)}
              className="rounded-full border border-gray-300 px-3 py-1 text-xs hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-800"
            >
              {r === 'again' ? 'Forgot' : r === 'good' ? 'Remembered' : 'Easy'}
            </button>
          ))}
        </div>
      )}
    </li>
  )

  return (
    <div className="space-y-8 pt-6 pb-8">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Review</h1>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          ['Due total', dueAll.length],
          ['In schedule', learned],
          ['Not started', posts.length - learned],
          ['Day streak', reviewStreak(state)],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
            <div className="text-2xl font-bold">{v}</div>
            <div className="text-sm text-gray-500">{k}</div>
          </div>
        ))}
      </div>

      <select
        value={tag}
        onChange={(e) => setTag(e.target.value)}
        className="rounded border border-gray-300 bg-transparent px-2 py-1 text-sm dark:border-gray-600"
      >
        <option value="">All tags</option>
        {tags.map((x) => (
          <option key={x} value={x}>
            {x}
          </option>
        ))}
      </select>

      <section>
        <h2 className="text-xl font-bold">Due for review</h2>
        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
          {due.length ? (
            due.map((p) => row(p))
          ) : (
            <li className="py-3 text-gray-500">
              {dueAll.length ? 'Daily review limit reached.' : 'All caught up 🎉'}
            </li>
          )}
        </ul>
        {dueAll.length > due.length && (
          <p className="mt-2 text-sm text-gray-500">
            {dueAll.length - due.length} more due, carried over to the next days.
          </p>
        )}
      </section>

      <section>
        <h2 className="flex items-center gap-3 text-xl font-bold">
          Learn something new
          <button
            onClick={() => setSeed(seed + 1)}
            className="text-primary-500 text-sm font-normal"
          >
            shuffle
          </button>
        </h2>
        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
          {fresh.slice(0, newLeft).map((p) => row(p))}
          {newLeft === 0 && (
            <li className="py-3 text-gray-500">
              Daily limit of new posts reached. See you tomorrow.
            </li>
          )}
        </ul>
      </section>

      {upcoming.length > 0 && (
        <section>
          <h2 className="text-xl font-bold">Coming up</h2>
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {upcoming.map((p) => row(p, false))}
          </ul>
        </section>
      )}

      <section className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
        <span>
          Today: {done.added}/{settings.newPerDay} new, {done.reviewed}/{settings.reviewsPerDay}{' '}
          reviews
        </span>
        {(
          [
            ['newPerDay', 'New per day'],
            ['reviewsPerDay', 'Reviews per day'],
          ] as const
        ).map(([k, label]) => (
          <label key={k} className="flex items-center gap-1">
            {label}
            <input
              type="number"
              min={0}
              max={200}
              value={settings[k]}
              onChange={(e) =>
                saveSettings({ ...settings, [k]: Math.max(0, Number(e.target.value) || 0) })
              }
              className="w-16 rounded border border-gray-300 bg-transparent px-2 py-0.5 dark:border-gray-600"
            />
          </label>
        ))}
      </section>

      <section className="flex gap-4 text-sm text-gray-500">
        <span>Progress is stored in this browser only.</span>
        <button onClick={exportData} className="text-primary-500">
          Export
        </button>
        <label className="text-primary-500 cursor-pointer">
          Import
          <input
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => importData(e.target.files?.[0])}
          />
        </label>
      </section>
    </div>
  )
}
