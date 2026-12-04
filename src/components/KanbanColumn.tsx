import { useState } from 'react'
import { TaskItem, TaskStatus, TeamMember } from '../types/task'
import { TaskCard } from './TaskCard'

interface KanbanColumnProps {
  status: TaskStatus
  title: string
  headerAccent: string
  badgeClass: string
  tasks: TaskItem[]
  currentUser: TeamMember
  draggingTaskId: string | null
  onDropTask: (taskId: string, targetStatus: TaskStatus) => void
  onStatusChange: (taskId: string, nextStatus: TaskStatus) => void
  onEditTask: (task: TaskItem) => void
  onEditCompletion: (task: TaskItem) => void
  onDeleteTask: (taskId: string) => void
  onDragStart: (taskId: string) => void
  onDragEnd: () => void
}

export function KanbanColumn({
  status,
  title,
  headerAccent,
  badgeClass,
  tasks,
  currentUser,
  draggingTaskId,
  onDropTask,
  onStatusChange,
  onEditTask,
  onEditCompletion,
  onDeleteTask,
  onDragStart,
  onDragEnd,
}: KanbanColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false)

  return (
    <section
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
        if (!isDragOver) setIsDragOver(true)
      }}
      onDragLeave={(e) => {
        // Avoid flickering when moving over child elements
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setIsDragOver(false)
        }
      }}
      onDrop={(e) => {
        e.preventDefault()
        setIsDragOver(false)
        const droppedId = e.dataTransfer.getData('text/plain') || draggingTaskId
        if (droppedId) {
          onDropTask(droppedId, status)
        }
      }}
      className={`flex flex-col rounded-xl bg-base-100/80 border border-base-300 border-t-4 ${headerAccent} shadow-sm transition-colors min-h-[340px] lg:min-h-[540px] ${
        isDragOver ? 'ring-2 ring-primary bg-primary/5' : ''
      }`}
    >
      {/* Column Header */}
      <div className="px-4 py-3 border-b border-base-200 flex items-center justify-between">
        <h2 className="font-bold text-base text-base-content">{title}</h2>
        <span className={`badge ${badgeClass} font-semibold`}>
          {tasks.length}
        </span>
      </div>

      {/* Cards list */}
      <div className="p-3 flex flex-col gap-3 flex-1 kanban-scroll overflow-y-auto">
        {tasks.length === 0 ? (
          <div className="flex-1 flex items-center justify-center border-2 border-dashed border-base-300/70 rounded-lg p-6 text-center text-xs sm:text-sm text-base-content/45">
            目前沒有「{title}」任務
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              currentUser={currentUser}
              onStatusChange={onStatusChange}
              onEdit={onEditTask}
              onEditCompletion={onEditCompletion}
              onDelete={onDeleteTask}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              isDragging={draggingTaskId === task.id}
            />
          ))
        )}
      </div>
    </section>
  )
}
