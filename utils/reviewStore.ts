// Spaced-repetition state, stored in localStorage (works with static export).
export type Rating = 'again' | 'good' | 'easy'

export interface ReviewCard {
  due: number // local epoch-day when next review is due
  interval: number // days
  ease: number
  reps: number
  last: number // epoch-day of last review
}

export type ReviewState = Record<string, ReviewCard>

const KEY = 'review-v1'
const EVENT = 'review-change'

export const today = () => {
  const d = new Date()
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000)
}

export const dayToDate = (day: number) => new Date(day * 86400000).toISOString().slice(0, 10)

export function loadState(): ReviewState {
  if (typeof window === 'undefined') return {}
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}')
  } catch {
    return {}
  }
}

export function saveState(state: ReviewState) {
  localStorage.setItem(KEY, JSON.stringify(state))
  window.dispatchEvent(new Event(EVENT))
}

export function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb)
  window.addEventListener('storage', cb)
  return () => {
    window.removeEventListener(EVENT, cb)
    window.removeEventListener('storage', cb)
  }
}

export function rate(path: string, rating: Rating): ReviewCard {
  const state = loadState()
  const prev = state[path] ?? { due: 0, interval: 0, ease: 2.5, reps: 0, last: 0 }
  let { interval, ease, reps } = prev
  if (rating === 'again') {
    reps = 0
    interval = 1
    ease = Math.max(1.3, ease - 0.2)
  } else {
    interval = reps === 0 ? 1 : reps === 1 ? 3 : Math.round(interval * ease)
    if (rating === 'easy') {
      interval = Math.max(interval + 1, Math.round(interval * 1.3))
      ease += 0.15
    }
    reps += 1
  }
  const t = today()
  const card = { due: t + interval, interval, ease, reps, last: t }
  state[path] = card
  saveState(state)
  return card
}

export function reviewStreak(state: ReviewState): number {
  const days = new Set(Object.values(state).map((c) => c.last))
  let t = today()
  if (!days.has(t)) t -= 1
  let n = 0
  while (days.has(t)) {
    n++
    t--
  }
  return n
}
