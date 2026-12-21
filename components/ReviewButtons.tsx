'use client'

import { useSyncExternalStore } from 'react'
import { rate, loadState, subscribe, today, dayToDate, Rating } from '@/utils/reviewStore'

const OPTIONS: { rating: Rating; label: string; cls: string }[] = [
  { rating: 'again', label: 'Forgot', cls: 'bg-red-500 hover:bg-red-600' },
  { rating: 'good', label: 'Remembered', cls: 'bg-primary-500 hover:bg-primary-600' },
  { rating: 'easy', label: 'Easy', cls: 'bg-green-600 hover:bg-green-700' },
]

// Snapshot is a string so useSyncExternalStore sees stable values.
const snap = (path: string) => () => JSON.stringify(loadState()[path] ?? null)

export default function ReviewButtons({ path }: { path: string }) {
  const raw = useSyncExternalStore(subscribe, snap(path), () => 'null')
  const card = JSON.parse(raw)
  const due = card && card.due <= today()

  return (
    <div className="my-8 rounded-lg border border-gray-200 p-4 dark:border-gray-700">
      <p className="mb-3 text-sm text-gray-600 dark:text-gray-400">
        {!card
          ? 'Not in your review schedule yet. How well do you know this?'
          : due
            ? 'Due for review. How well did you remember it?'
            : `Next review ${dayToDate(card.due)} (interval ${card.interval}d). Rate again to reschedule.`}
      </p>
      <div className="flex gap-2">
        {OPTIONS.map((o) => (
          <button
            key={o.rating}
            onClick={() => rate(path, o.rating)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium text-white transition-colors ${o.cls}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}
