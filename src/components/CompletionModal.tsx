import { CheckCircle2, Link2, X } from 'lucide-react'
import { FormEvent, useEffect, useState } from 'react'
import { TaskCompletionInput, TaskItem } from '../types/task'
import { normalizeOptionalUrl } from '../utils/url'

interface CompletionModalProps {
  isOpen: boolean
  task: TaskItem | null
  onClose: () => void
  onSubmit: (
    taskId: string,
    input: TaskCompletionInput,
  ) => Promise<{ ok: boolean; error?: string }>
}

export function CompletionModal({
  isOpen,
  task,
  onClose,
  onSubmit,
}: CompletionModalProps) {
  const [completionNote, setCompletionNote] = useState('')
  const [completionUrl, setCompletionUrl] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen || !task) return
    setCompletionNote(task.completion_note ?? '')
    setCompletionUrl(task.completion_url ?? '')
    setFormError(null)
    setSubmitting(false)
  }, [isOpen, task])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen || !task) return null

  const hasNote = completionNote.trim().length > 0
  const hasUrl = completionUrl.trim().length > 0
  const isBothEmpty = !hasNote && !hasUrl
  const isEditingDone = task.status === 'done'

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    if (isBothEmpty) {
      setFormError('請至少填寫完成說明或附上成果網址')
      return
    }

    const normalizedUrl = normalizeOptionalUrl(completionUrl)
    if (!normalizedUrl.valid) {
      setFormError(
        '成果網址格式不正確，請輸入有效網址（例如 https://github.com/...）',
      )
      return
    }

    setSubmitting(true)
    const result = await onSubmit(task.id, {
      completion_note: completionNote.trim() || null,
      completion_url: normalizedUrl.value || null,
    })
    setSubmitting(false)

    if (!result.ok) {
      setFormError(result.error || '提交失敗，請稍後再試')
      return
    }

    onClose()
  }

  return (
    <div className="modal modal-open z-50">
      <div className="modal-box max-w-lg w-full">
        <div className="flex items-center justify-between pb-3 border-b border-base-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
            <h3 className="font-bold text-lg">
              {isEditingDone ? '編輯完成成果' : '提交完成成果'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-sm btn-circle"
            aria-label="關閉視窗"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-3 px-3 py-2 rounded-lg bg-base-200/70 border border-base-300/70">
          <p className="text-xs text-base-content/60">任務名稱</p>
          <p className="text-sm font-semibold text-base-content break-words">
            {task.title}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
          {formError && (
            <div className="alert alert-error text-sm py-2.5">
              <span>{formError}</span>
            </div>
          )}

          {/* 1. 完成說明 / 備註 */}
          <label className="form-control w-full">
            <div className="label py-1">
              <span className="label-text font-medium">完成說明 / 備註</span>
            </div>
            <textarea
              value={completionNote}
              onChange={(e) => setCompletionNote(e.target.value)}
              placeholder="請簡述完成內容、進度或檔案位置..."
              className="textarea textarea-bordered w-full min-h-[104px]"
              autoFocus
            />
          </label>

          {/* 2. 成果網址（URL） */}
          <label className="form-control w-full">
            <div className="label py-1">
              <span className="label-text font-medium inline-flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-base-content/70" />
                成果網址（URL）
              </span>
            </div>
            <input
              type="text"
              value={completionUrl}
              onChange={(e) => setCompletionUrl(e.target.value)}
              placeholder="例如：github.com/.../pull/1 或 https://hackmd.io/..."
              className="input input-bordered w-full"
            />
            <div className="label py-1">
              <span className="label-text-alt text-base-content/60">
                支援 GitHub PR、HackMD、Google Drive 等連結；若未填寫 https:// 將自動補齊
              </span>
            </div>
          </label>

          {isBothEmpty && (
            <p className="text-xs text-warning-content bg-warning/15 border border-warning/30 rounded-lg px-3 py-2">
              請至少填寫完成說明或附上成果網址
            </p>
          )}

          <div className="modal-action mt-1">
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
              className="btn btn-success text-white"
              disabled={submitting || isBothEmpty}
            >
              {submitting
                ? '儲存中...'
                : isEditingDone
                  ? '儲存成果'
                  : '確認完成並送出'}
            </button>
          </div>
        </form>
      </div>
      <div className="modal-backdrop bg-black/40" onClick={onClose} />
    </div>
  )
}
