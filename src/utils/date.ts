import { TaskStatus } from '../types/task'

export type DeadlineUrgency = 'normal' | 'due_soon' | 'overdue'

/**
 * Compute days remaining from local today (00:00:00) to deadline YYYY-MM-DD.
 * Returns null if deadline is invalid.
 */
export function getDaysUntilDeadline(deadline: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return null
  const [y, m, d] = deadline.split('-').map(Number)
  const target = new Date(y, m - 1, d)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diffMs = target.getTime() - today.getTime()
  return Math.round(diffMs / (1000 * 60 * 60 * 24))
}

export function getDeadlineUrgency(deadline: string, status: TaskStatus): DeadlineUrgency {
  if (status === 'done') return 'normal'
  const days = getDaysUntilDeadline(deadline)
  if (days === null) return 'normal'
  if (days < 0) return 'overdue'
  if (days <= 2) return 'due_soon'
  return 'normal'
}

export function getTodayDateString(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
