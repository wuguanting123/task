export const TEAM_MEMBERS = [
  '吳冠霆',
  '吳岳庭',
  '楊國恩',
  '潘辰宇',
  '鄭翼',
] as const

export type TeamMember = (typeof TEAM_MEMBERS)[number]

export const DISPATCHER_NAME: TeamMember = '吳冠霆'

export type TaskStatus = 'todo' | 'in_progress' | 'done'

export interface TaskItem {
  id: string
  title: string
  description: string
  assignee: TeamMember
  deadline: string // YYYY-MM-DD
  url: string
  status: TaskStatus
  completion_note: string | null
  completion_url: string | null
  completed_at: string | null
  created_at: string
  updated_at: string
}

export interface TaskFormInput {
  title: string
  description: string
  assignee: TeamMember
  deadline: string
  url: string
  status?: TaskStatus
}

export interface TaskCompletionInput {
  completion_note: string | null
  completion_url: string | null
}

export type SyncMode = 'local' | 'connecting' | 'realtime' | 'error'
