import { useMemo, useState } from 'react'
import { CompletionModal } from './components/CompletionModal'
import { FilterBar, FilterValue } from './components/FilterBar'
import { KanbanColumn } from './components/KanbanColumn'
import { Navbar } from './components/Navbar'
import { TaskModal } from './components/TaskModal'
import {
  DISPATCHER_NAME,
  STATUS_COLUMNS,
  STORAGE_KEYS,
  isDispatcher,
  isValidTeamMember,
} from './constants/team'
import { useTasks } from './hooks/useTasks'
import {
  TaskCompletionInput,
  TaskFormInput,
  TaskItem,
  TaskStatus,
  TeamMember,
} from './types/task'

function getInitialUser(): TeamMember {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_USER)
    if (isValidTeamMember(saved)) {
      return saved
    }
  } catch {
    // Ignore storage errors
  }
  return DISPATCHER_NAME
}

export function App() {
  const [currentUser, setCurrentUser] = useState<TeamMember>(getInitialUser)
  const [filter, setFilter] = useState<FilterValue>('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null)
  const [completionTask, setCompletionTask] = useState<TaskItem | null>(null)
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null)

  const {
    tasks,
    loading,
    syncMode,
    errorMessage,
    createTask,
    updateTask,
    updateTaskStatus,
    completeTask,
    deleteTask,
  } = useTasks()

  const handleSelectUser = (member: TeamMember) => {
    setCurrentUser(member)
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, member)
    } catch {
      // Ignore storage errors
    }
  }

  const filteredTasks = useMemo(() => {
    const list = tasks.filter((task) => {
      if (filter === 'all') return true
      if (filter === 'mine') return task.assignee === currentUser
      return task.assignee === filter
    })
    return [...list].sort((a, b) => a.deadline.localeCompare(b.deadline))
  }, [tasks, filter, currentUser])

  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, TaskItem[]> = {
      todo: [],
      in_progress: [],
      done: [],
    }
    for (const task of filteredTasks) {
      grouped[task.status]?.push(task)
    }
    return grouped
  }, [filteredTasks])

  const canModifyTaskStatus = (taskId: string): boolean => {
    if (isDispatcher(currentUser)) return true
    const target = tasks.find((t) => t.id === taskId)
    return target?.assignee === currentUser
  }

  const handleStatusChange = async (taskId: string, nextStatus: TaskStatus) => {
    if (!canModifyTaskStatus(taskId)) return
    const target = tasks.find((t) => t.id === taskId)
    if (!target || target.status === nextStatus) return

    // Intercept moving into "done" to require completion note or URL
    if (nextStatus === 'done') {
      setCompletionTask(target)
      return
    }

    await updateTaskStatus(taskId, nextStatus)
  }

  const handleOpenEditCompletion = (task: TaskItem) => {
    if (!canModifyTaskStatus(task.id)) return
    setCompletionTask(task)
  }

  const handleSubmitCompletion = async (
    taskId: string,
    input: TaskCompletionInput,
  ) => {
    return completeTask(taskId, input)
  }

  const handleDropTask = async (taskId: string, targetStatus: TaskStatus) => {
    setDraggingTaskId(null)
    await handleStatusChange(taskId, targetStatus)
  }

  const handleOpenCreate = () => {
    if (!isDispatcher(currentUser)) return
    setEditingTask(null)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (task: TaskItem) => {
    if (!isDispatcher(currentUser)) return
    setEditingTask(task)
    setIsModalOpen(true)
  }

  const handleSubmitModal = async (input: TaskFormInput) => {
    if (editingTask) {
      return updateTask(editingTask.id, input)
    }
    return createTask(input)
  }

  const handleDeleteTask = async (taskId: string) => {
    if (!isDispatcher(currentUser)) return
    await deleteTask(taskId)
  }

  return (
    <div className="min-h-screen flex flex-col bg-base-200 text-base-content">
      <Navbar
        currentUser={currentUser}
        onSelectUser={handleSelectUser}
        onOpenCreateModal={handleOpenCreate}
        syncMode={syncMode}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 flex flex-col gap-4">
        {errorMessage && (
          <div className="alert alert-warning shadow-sm text-sm py-2.5">
            <span>{errorMessage}</span>
          </div>
        )}

        <FilterBar
          currentUser={currentUser}
          filter={filter}
          onChangeFilter={setFilter}
          totalCount={tasks.length}
          filteredCount={filteredTasks.length}
        />

        {loading ? (
          <div className="flex-1 flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3 text-base-content/60">
              <span className="loading loading-spinner loading-lg text-primary" />
              <span className="text-sm">載入任務看板中...</span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 items-start">
            {STATUS_COLUMNS.map((col) => (
              <KanbanColumn
                key={col.id}
                status={col.id}
                title={col.label}
                headerAccent={col.headerAccent}
                badgeClass={col.badgeClass}
                tasks={tasksByStatus[col.id]}
                currentUser={currentUser}
                draggingTaskId={draggingTaskId}
                onDropTask={handleDropTask}
                onStatusChange={handleStatusChange}
                onEditTask={handleOpenEdit}
                onEditCompletion={handleOpenEditCompletion}
                onDeleteTask={handleDeleteTask}
                onDragStart={setDraggingTaskId}
                onDragEnd={() => setDraggingTaskId(null)}
              />
            ))}
          </div>
        )}
      </main>

      <TaskModal
        isOpen={isModalOpen}
        editingTask={editingTask}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmitModal}
      />

      <CompletionModal
        isOpen={completionTask !== null}
        task={completionTask}
        onClose={() => setCompletionTask(null)}
        onSubmit={handleSubmitCompletion}
      />
    </div>
  )
}

export default App
