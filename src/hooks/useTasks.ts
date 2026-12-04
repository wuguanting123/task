import { useCallback, useEffect, useState } from 'react'
import { STORAGE_KEYS, createSampleTasks } from '../constants/team'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import {
  SyncMode,
  TaskCompletionInput,
  TaskFormInput,
  TaskItem,
  TaskStatus,
} from '../types/task'

function normalizeTask(raw: TaskItem): TaskItem {
  return {
    ...raw,
    completion_note: raw.completion_note ?? null,
    completion_url: raw.completion_url ?? null,
    completed_at: raw.completed_at ?? null,
  }
}

function readLocalTasks(): TaskItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LOCAL_TASKS)
    if (!raw) {
      const samples = createSampleTasks()
      localStorage.setItem(STORAGE_KEYS.LOCAL_TASKS, JSON.stringify(samples))
      return samples
    }
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.map((item) => normalizeTask(item as TaskItem))
    }
  } catch {
    // Ignore parse errors and re-seed sample tasks
  }
  const samples = createSampleTasks()
  localStorage.setItem(STORAGE_KEYS.LOCAL_TASKS, JSON.stringify(samples))
  return samples
}

function writeLocalTasks(tasks: TaskItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.LOCAL_TASKS, JSON.stringify(tasks))
  } catch {
    // Ignore storage quota errors
  }
}

export function useTasks() {
  const [tasks, setTasks] = useState<TaskItem[]>([])
  const [loading, setLoading] = useState(true)
  const [syncMode, setSyncMode] = useState<SyncMode>(
    isSupabaseConfigured ? 'connecting' : 'local',
  )
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setTasks(readLocalTasks())
      setSyncMode('local')
      setLoading(false)
      return
    }

    let isMounted = true
    const client = supabase

    async function loadInitialTasks() {
      setLoading(true)
      setSyncMode('connecting')
      const { data, error } = await client
        .from('tasks')
        .select('*')
        .order('deadline', { ascending: true })
        .order('created_at', { ascending: true })

      if (!isMounted) return

      if (error) {
        console.error('Supabase fetch error, falling back to localStorage:', error)
        setErrorMessage('雲端連線失敗，已暫時切換為本地預覽資料')
        setTasks(readLocalTasks())
        setSyncMode('error')
        setLoading(false)
        return
      }

      setTasks(((data as TaskItem[]) ?? []).map(normalizeTask))
      setErrorMessage(null)
      setLoading(false)
    }

    loadInitialTasks()

    const channel = client
      .channel('team-kanban-tasks-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tasks' },
        (payload) => {
          if (!isMounted) return

          if (payload.eventType === 'INSERT') {
            const newTask = normalizeTask(payload.new as TaskItem)
            setTasks((prev) =>
              prev.some((t) => t.id === newTask.id) ? prev : [...prev, newTask],
            )
          } else if (payload.eventType === 'UPDATE') {
            const updated = normalizeTask(payload.new as TaskItem)
            setTasks((prev) =>
              prev.map((t) => (t.id === updated.id ? updated : t)),
            )
          } else if (payload.eventType === 'DELETE') {
            const deletedId = (payload.old as { id?: string }).id
            if (deletedId) {
              setTasks((prev) => prev.filter((t) => t.id !== deletedId))
            }
          }
        },
      )
      .subscribe((status) => {
        if (!isMounted) return
        if (status === 'SUBSCRIBED') {
          setSyncMode('realtime')
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setSyncMode('error')
        }
      })

    return () => {
      isMounted = false
      client.removeChannel(channel)
    }
  }, [])

  const createTask = useCallback(async (input: TaskFormInput) => {
    const now = new Date().toISOString()
    const payload = {
      title: input.title.trim(),
      description: input.description.trim(),
      assignee: input.assignee,
      deadline: input.deadline,
      url: input.url.trim(),
      status: input.status ?? ('todo' as TaskStatus),
      completion_note: null,
      completion_url: null,
      completed_at: null,
    }

    if (!isSupabaseConfigured || !supabase || syncMode === 'error') {
      const newTask: TaskItem = {
        id: crypto.randomUUID(),
        ...payload,
        created_at: now,
        updated_at: now,
      }
      setTasks((prev) => {
        const next = [...prev, newTask]
        writeLocalTasks(next)
        return next
      })
      return { ok: true as const }
    }

    const { data, error } = await supabase
      .from('tasks')
      .insert(payload)
      .select()
      .single()

    if (error) {
      return { ok: false as const, error: error.message }
    }

    const inserted = data as TaskItem
    setTasks((prev) =>
      prev.some((t) => t.id === inserted.id) ? prev : [...prev, inserted],
    )
    return { ok: true as const }
  }, [syncMode])

  const updateTask = useCallback(
    async (id: string, input: Partial<TaskFormInput>) => {
      const now = new Date().toISOString()

      if (!isSupabaseConfigured || !supabase || syncMode === 'error') {
        setTasks((prev) => {
          const next = prev.map((t) =>
            t.id === id ? { ...t, ...input, updated_at: now } : t,
          )
          writeLocalTasks(next)
          return next
        })
        return { ok: true as const }
      }

      const { data, error } = await supabase
        .from('tasks')
        .update({ ...input, updated_at: now })
        .eq('id', id)
        .select()
        .single()

      if (error) {
        return { ok: false as const, error: error.message }
      }

      const updated = data as TaskItem
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
      return { ok: true as const }
    },
    [syncMode],
  )

  const updateTaskStatus = useCallback(
    async (id: string, status: TaskStatus) => {
      // Optimistic update for responsive drag & drop; keep completion_note/completion_url intact
      const previousTasks = tasks
      const existing = tasks.find((t) => t.id === id)
      const now = new Date().toISOString()
      const nextCompletedAt =
        status === 'done' ? (existing?.completed_at ?? now) : null

      setTasks((prev) => {
        const next = prev.map((t) =>
          t.id === id
            ? {
                ...t,
                status,
                completed_at: nextCompletedAt,
                updated_at: now,
              }
            : t,
        )
        if (!isSupabaseConfigured || !supabase || syncMode === 'error') {
          writeLocalTasks(next)
        }
        return next
      })

      if (!isSupabaseConfigured || !supabase || syncMode === 'error') {
        return { ok: true as const }
      }

      const { error } = await supabase
        .from('tasks')
        .update({ status, completed_at: nextCompletedAt, updated_at: now })
        .eq('id', id)

      if (error) {
        setTasks(previousTasks)
        return { ok: false as const, error: error.message }
      }

      return { ok: true as const }
    },
    [syncMode, tasks],
  )

  const completeTask = useCallback(
    async (id: string, input: TaskCompletionInput) => {
      const previousTasks = tasks
      const existing = tasks.find((t) => t.id === id)
      const now = new Date().toISOString()
      const completedAt =
        existing?.status === 'done' && existing.completed_at
          ? existing.completed_at
          : now

      const completionPatch = {
        status: 'done' as TaskStatus,
        completion_note: input.completion_note,
        completion_url: input.completion_url,
        completed_at: completedAt,
        updated_at: now,
      }

      if (!isSupabaseConfigured || !supabase || syncMode === 'error') {
        setTasks((prev) => {
          const next = prev.map((t) =>
            t.id === id ? { ...t, ...completionPatch } : t,
          )
          writeLocalTasks(next)
          return next
        })
        return { ok: true as const }
      }

      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...completionPatch } : t)),
      )

      const { data, error } = await supabase
        .from('tasks')
        .update(completionPatch)
        .eq('id', id)
        .select()
        .single()

      if (error) {
        setTasks(previousTasks)
        return { ok: false as const, error: error.message }
      }

      const updated = normalizeTask(data as TaskItem)
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
      return { ok: true as const }
    },
    [syncMode, tasks],
  )

  const deleteTask = useCallback(
    async (id: string) => {
      if (!isSupabaseConfigured || !supabase || syncMode === 'error') {
        setTasks((prev) => {
          const next = prev.filter((t) => t.id !== id)
          writeLocalTasks(next)
          return next
        })
        return { ok: true as const }
      }

      const { error } = await supabase.from('tasks').delete().eq('id', id)
      if (error) {
        return { ok: false as const, error: error.message }
      }

      setTasks((prev) => prev.filter((t) => t.id !== id))
      return { ok: true as const }
    },
    [syncMode],
  )

  return {
    tasks,
    loading,
    syncMode,
    errorMessage,
    createTask,
    updateTask,
    updateTaskStatus,
    completeTask,
    deleteTask,
  }
}
