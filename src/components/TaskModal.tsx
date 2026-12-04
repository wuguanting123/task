import { X } from 'lucide-react'
import { FormEvent, useEffect, useState } from 'react'
import { STATUS_COLUMNS, TEAM_MEMBERS } from '../constants/team'
import { TaskFormInput, TaskItem, TaskStatus, TeamMember } from '../types/task'
import { getTodayDateString } from '../utils/date'
import { normalizeOptionalUrl } from '../utils/url'

interface TaskModalProps {
  isOpen: boolean
  editingTask: TaskItem | null
  onClose: () => void
  onSubmit: (input: TaskFormInput) => Promise<{ ok: boolean; error?: string }>
}

export function TaskModal({
  isOpen,
  editingTask,
  onClose,
  onSubmit,
}: TaskModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [assignee, setAssignee] = useState<TeamMember>('吳冠霆')
  const [deadline, setDeadline] = useState(getTodayDateString())
  const [url, setUrl] = useState('')
  const [status, setStatus] = useState<TaskStatus>('todo')
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    if (editingTask) {
      setTitle(editingTask.title)
      setDescription(editingTask.description)
      setAssignee(editingTask.assignee)
      setDeadline(editingTask.deadline)
      setUrl(editingTask.url)
      setStatus(editingTask.status)
    } else {
      setTitle('')
      setDescription('')
      setAssignee('吳冠霆')
      setDeadline(getTodayDateString())
      setUrl('')
      setStatus('todo')
    }
    setFormError(null)
    setSubmitting(false)
  }, [isOpen, editingTask])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    if (!title.trim()) {
      setFormError('請輸入任務名稱')
      return
    }
    if (!deadline) {
      setFormError('請選擇截止日期')
      return
    }

    const normalizedUrl = normalizeOptionalUrl(url)
    if (!normalizedUrl.valid) {
      setFormError('相關網址格式不正確，請輸入有效網址（例如 https://github.com/...）')
      return
    }

    setSubmitting(true)
    const result = await onSubmit({
      title: title.trim(),
      description: description.trim(),
      assignee,
      deadline,
      url: normalizedUrl.value,
      status,
    })
    setSubmitting(false)

    if (!result.ok) {
      setFormError(result.error || '儲存失敗，請稍後再試')
      return
    }

    onClose()
  }

  return (
    <div className="modal modal-open z-50">
      <div className="modal-box max-w-lg w-full">
        <div className="flex items-center justify-between pb-3 border-b border-base-200">
          <h3 className="font-bold text-lg">
            {editingTask ? '編輯任務' : '派發新任務'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-sm btn-circle"
            aria-label="關閉視窗"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
          {formError && (
            <div className="alert alert-error text-sm py-2.5">
              <span>{formError}</span>
            </div>
          )}

          {/* 1. 任務名稱 */}
          <label className="form-control w-full">
            <div className="label py-1">
              <span className="label-text font-medium">
                任務名稱 <span className="text-error">*</span>
              </span>
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：完成專題系統架構圖"
              className="input input-bordered w-full"
              required
              autoFocus
            />
          </label>

          {/* 2. 任務說明 */}
          <label className="form-control w-full">
            <div className="label py-1">
              <span className="label-text font-medium">任務說明（選填）</span>
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="補充需求細節、驗收方式或注意事項..."
              className="textarea textarea-bordered w-full min-h-[88px]"
            />
          </label>

          {/* 3. 負責人 + 4. 截止日期 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="form-control w-full">
              <div className="label py-1">
                <span className="label-text font-medium">
                  負責人 <span className="text-error">*</span>
                </span>
              </div>
              <select
                value={assignee}
                onChange={(e) => setAssignee(e.target.value as TeamMember)}
                className="select select-bordered w-full"
                required
              >
                {TEAM_MEMBERS.map((member) => (
                  <option key={member} value={member}>
                    {member}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-control w-full">
              <div className="label py-1">
                <span className="label-text font-medium">
                  截止日期 <span className="text-error">*</span>
                </span>
              </div>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="input input-bordered w-full"
                required
              />
            </label>
          </div>

          {/* 5. 相關網址 */}
          <label className="form-control w-full">
            <div className="label py-1">
              <span className="label-text font-medium">相關網址（選填）</span>
            </div>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="例如：github.com/... 或 https://hackmd.io/..."
              className="input input-bordered w-full"
            />
            <div className="label py-1">
              <span className="label-text-alt text-base-content/60">
                若未填寫 https:// 將自動為您補齊
              </span>
            </div>
          </label>

          {/* Status selector when editing */}
          {editingTask && (
            <label className="form-control w-full">
              <div className="label py-1">
                <span className="label-text font-medium">任務狀態</span>
              </div>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="select select-bordered w-full"
              >
                {STATUS_COLUMNS.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.label}
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="modal-action mt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost"
              disabled={submitting}
            >
              取消
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? '儲存中...' : editingTask ? '儲存變更' : '派發任務'}
            </button>
          </div>
        </form>
      </div>
      <div className="modal-backdrop bg-black/40" onClick={onClose} />
    </div>
  )
}
