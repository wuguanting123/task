import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileEdit,
  GripVertical,
  Pencil,
  Trash2,
} from 'lucide-react'
import { useState } from 'react'
import { MEMBER_BADGE_STYLES, STATUS_COLUMNS, isDispatcher } from '../constants/team'
import { TaskItem, TaskStatus, TeamMember } from '../types/task'
import { getDeadlineUrgency } from '../utils/date'

interface TaskCardProps {
  task: TaskItem
  currentUser: TeamMember
  onStatusChange: (taskId: string, nextStatus: TaskStatus) => void
  onEdit: (task: TaskItem) => void
  onEditCompletion: (task: TaskItem) => void
  onDelete: (taskId: string) => void
  onDragStart: (taskId: string) => void
  onDragEnd: () => void
  isDragging: boolean
}

export function TaskCard({
  task,
  currentUser,
  onStatusChange,
  onEdit,
  onEditCompletion,
  onDelete,
  onDragStart,
  onDragEnd,
  isDragging,
}: TaskCardProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const canManageAll = isDispatcher(currentUser)
  const canUpdateStatus = canManageAll || task.assignee === currentUser
  const urgency = getDeadlineUrgency(task.deadline, task.status)
  const hasCompletionReport = Boolean(task.completion_note || task.completion_url)

  return (
    <article
      draggable={canUpdateStatus}
      onDragStart={(e) => {
        if (!canUpdateStatus) {
          e.preventDefault()
          return
        }
        e.dataTransfer.setData('text/plain', task.id)
        e.dataTransfer.effectAllowed = 'move'
        onDragStart(task.id)
      }}
      onDragEnd={onDragEnd}
      className={`card bg-base-100 border border-base-300 shadow-sm transition-all ${
        canUpdateStatus
          ? 'cursor-grab active:cursor-grabbing hover:shadow-md hover:border-primary/40'
          : 'opacity-95'
      } ${isDragging ? 'opacity-50 scale-[0.98] ring-2 ring-primary' : ''}`}
    >
      <div className="card-body p-3.5 gap-2.5">
        {/* Top row: Drag handle + Title + Dispatcher Edit/Delete */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-1.5 min-w-0">
            {canUpdateStatus && (
              <GripVertical className="w-4 h-4 text-base-content/30 shrink-0 mt-0.5" />
            )}
            <h3 className="font-semibold text-sm sm:text-base text-base-content leading-snug break-words">
              {task.title}
            </h3>
          </div>

          {canManageAll && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onEdit(task)}
                className="btn btn-ghost btn-xs btn-square text-base-content/60 hover:text-primary"
                title="編輯任務"
                aria-label="編輯任務"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete((prev) => !prev)}
                className="btn btn-ghost btn-xs btn-square text-base-content/60 hover:text-error"
                title="刪除任務"
                aria-label="刪除任務"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Inline delete confirmation */}
        {canManageAll && confirmingDelete && (
          <div className="bg-error/10 border border-error/30 rounded-lg p-2 flex items-center justify-between gap-2 text-xs">
            <span className="text-error font-medium">確定刪除此任務？</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="btn btn-ghost btn-xs"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => onDelete(task.id)}
                className="btn btn-error btn-xs"
              >
                確認刪除
              </button>
            </div>
          </div>
        )}

        {/* Description */}
        {task.description && (
          <p className="text-xs sm:text-sm text-base-content/70 whitespace-pre-line break-words leading-relaxed">
            {task.description}
          </p>
        )}

        {/* Metadata row: Assignee + Deadline + Urgency badge */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span
            className={`badge badge-sm border font-medium ${
              MEMBER_BADGE_STYLES[task.assignee]
            }`}
          >
            {task.assignee}
          </span>

          <span className="inline-flex items-center gap-1 text-xs text-base-content/70 bg-base-200/70 px-2 py-0.5 rounded-md">
            <Calendar className="w-3 h-3" />
            <span>{task.deadline}</span>
          </span>

          {urgency === 'due_soon' && (
            <span className="badge badge-warning badge-sm gap-1 font-medium">
              <Clock className="w-3 h-3" />
              即將到期
            </span>
          )}

          {urgency === 'overdue' && (
            <span className="badge badge-error badge-sm gap-1 font-medium">
              <AlertTriangle className="w-3 h-3" />
              已逾期
            </span>
          )}
        </div>

        {/* Related URL button */}
        {task.url && (
          <div>
            <a
              href={task.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-xs gap-1.5 border-base-300 hover:border-primary hover:bg-primary/5 text-base-content/80"
            >
              <ExternalLink className="w-3 h-3" />
              <span>開啟相關網址</span>
            </a>
          </div>
        )}

        {/* Completion report section */}
        {task.status === 'done' && (hasCompletionReport || canUpdateStatus) && (
          <div className="rounded-lg bg-emerald-50/90 border border-emerald-200 p-2.5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                完成回報
              </span>
              {canUpdateStatus && (
                <button
                  type="button"
                  onClick={() => onEditCompletion(task)}
                  className="btn btn-ghost btn-xs h-6 min-h-0 px-2 text-emerald-700 hover:bg-emerald-100 gap-1"
                >
                  <FileEdit className="w-3 h-3" />
                  <span>編輯成果</span>
                </button>
              )}
            </div>

            {task.completion_note && (
              <p className="text-xs sm:text-sm text-emerald-950/90 whitespace-pre-line break-words leading-relaxed">
                {task.completion_note}
              </p>
            )}

            {task.completion_url && (
              <div>
                <a
                  href={task.completion_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-success btn-xs text-white gap-1.5 shadow-xs"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>檢視成果連結</span>
                </a>
              </div>
            )}
          </div>
        )}

        {/* Quick status switcher (for mobile/trackpad convenience) */}
        {canUpdateStatus && (
          <div className="pt-2 border-t border-base-200 flex items-center justify-between gap-1">
            <span className="text-[11px] text-base-content/50 shrink-0">
              切換狀態：
            </span>
            <div className="join">
              {STATUS_COLUMNS.map((col) => {
                const isCurrent = task.status === col.id
                return (
                  <button
                    key={col.id}
                    type="button"
                    disabled={isCurrent}
                    onClick={() => onStatusChange(task.id, col.id)}
                    className={`join-item btn btn-xs px-2 ${
                      isCurrent
                        ? 'btn-neutral !opacity-100 cursor-default'
                        : 'btn-ghost bg-base-200/60 hover:bg-base-300/70'
                    }`}
                  >
                    {col.label}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </article>
  )
}
