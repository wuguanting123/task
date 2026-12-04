import { DISPATCHER_NAME, TEAM_MEMBERS, TaskItem, TaskStatus, TeamMember } from '../types/task'

export { DISPATCHER_NAME, TEAM_MEMBERS }

export const STORAGE_KEYS = {
  CURRENT_USER: 'team_kanban_current_user',
  LOCAL_TASKS: 'team_kanban_local_tasks_v1',
} as const

export const STATUS_COLUMNS: Array<{
  id: TaskStatus
  label: string
  badgeClass: string
  headerAccent: string
}> = [
  {
    id: 'todo',
    label: '待辦',
    badgeClass: 'badge-ghost',
    headerAccent: 'border-t-slate-400',
  },
  {
    id: 'in_progress',
    label: '進行中',
    badgeClass: 'badge-info',
    headerAccent: 'border-t-info',
  },
  {
    id: 'done',
    label: '已完成',
    badgeClass: 'badge-success',
    headerAccent: 'border-t-success',
  },
]

export const MEMBER_BADGE_STYLES: Record<TeamMember, string> = {
  吳冠霆: 'bg-primary/15 text-primary border-primary/30',
  吳岳庭: 'bg-secondary/15 text-secondary border-secondary/30',
  楊國恩: 'bg-accent/15 text-accent border-accent/30',
  潘辰宇: 'bg-info/15 text-info border-info/30',
  鄭翼: 'bg-warning/20 text-amber-800 border-warning/40',
}

export function isDispatcher(member: TeamMember): boolean {
  return member === DISPATCHER_NAME
}

export function isValidTeamMember(name: string | null): name is TeamMember {
  return !!name && (TEAM_MEMBERS as readonly string[]).includes(name)
}

function formatOffsetDate(daysOffset: number): string {
  const d = new Date()
  d.setDate(d.getDate() + daysOffset)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function createSampleTasks(): TaskItem[] {
  const now = new Date().toISOString()
  return [
    {
      id: 'sample-task-1',
      title: '專題期中簡報大綱撰寫',
      description: '整理目前專題進度、系統架構圖與下階段目標，準備週會討論。',
      assignee: '吳岳庭',
      deadline: formatOffsetDate(1),
      url: 'https://hackmd.io',
      status: 'todo',
      completion_note: null,
      completion_url: null,
      completed_at: null,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'sample-task-2',
      title: '系統架構與介面原型設計',
      description: '完成主要操作流程與資料表欄位確認，並同步更新到團隊文件。',
      assignee: '吳冠霆',
      deadline: formatOffsetDate(5),
      url: 'https://github.com',
      status: 'in_progress',
      completion_note: null,
      completion_url: null,
      completed_at: null,
      created_at: now,
      updated_at: now,
    },
    {
      id: 'sample-task-3',
      title: '初版需求規格與時程確認',
      description: '五位組員已共同確認本學期專題交付項目與各階段里程碑。',
      assignee: '楊國恩',
      deadline: formatOffsetDate(-2),
      url: '',
      status: 'done',
      completion_note: '已完成五人分工表與各週期中目標整理，已同步更新至 HackMD 團隊共筆。',
      completion_url: 'https://hackmd.io/@team/spec-v1',
      completed_at: now,
      created_at: now,
      updated_at: now,
    },
  ]
}
