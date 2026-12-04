import { Cloud, CloudOff, HardDrive, Loader2, Plus, UserCheck } from 'lucide-react'
import { TEAM_MEMBERS, isDispatcher } from '../constants/team'
import { SyncMode, TeamMember } from '../types/task'

interface NavbarProps {
  currentUser: TeamMember
  onSelectUser: (member: TeamMember) => void
  onOpenCreateModal: () => void
  syncMode: SyncMode
}

function SyncStatusBadge({ syncMode }: { syncMode: SyncMode }) {
  if (syncMode === 'realtime') {
    return (
      <div className="badge badge-success badge-outline gap-1.5 py-3 px-3 font-medium">
        <Cloud className="w-3.5 h-3.5" />
        <span>雲端即時同步中</span>
      </div>
    )
  }

  if (syncMode === 'connecting') {
    return (
      <div className="badge badge-info badge-outline gap-1.5 py-3 px-3 font-medium">
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
        <span>雲端連線中</span>
      </div>
    )
  }

  if (syncMode === 'error') {
    return (
      <div className="badge badge-error badge-outline gap-1.5 py-3 px-3 font-medium">
        <CloudOff className="w-3.5 h-3.5" />
        <span>連線異常（本地模式）</span>
      </div>
    )
  }

  return (
    <div className="badge badge-warning badge-outline gap-1.5 py-3 px-3 font-medium">
      <HardDrive className="w-3.5 h-3.5" />
      <span>本地預覽模式</span>
    </div>
  )
}

export function Navbar({
  currentUser,
  onSelectUser,
  onOpenCreateModal,
  syncMode,
}: NavbarProps) {
  const userIsDispatcher = isDispatcher(currentUser)

  return (
    <header className="bg-base-100 border-b border-base-300 sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col gap-3">
        {/* Top row: Title + Sync Status + Create Button */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-base-content">
              專題五人團隊任務看板
            </h1>
            <SyncStatusBadge syncMode={syncMode} />
          </div>

          {userIsDispatcher && (
            <button
              type="button"
              onClick={onOpenCreateModal}
              className="btn btn-primary btn-sm sm:btn-md gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>派發新任務</span>
            </button>
          )}
        </div>

        {/* Bottom row: Perspective Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1 border-t border-base-200">
          <div className="flex items-center gap-1.5 text-xs font-medium text-base-content/70 shrink-0">
            <UserCheck className="w-3.5 h-3.5" />
            <span>目前操作視角：</span>
          </div>

          <div
            className="flex items-center gap-1.5 flex-wrap"
            role="group"
            aria-label="切換團隊成員視角"
          >
            {TEAM_MEMBERS.map((member) => {
              const active = currentUser === member
              const memberIsDispatcher = isDispatcher(member)
              return (
                <button
                  key={member}
                  type="button"
                  onClick={() => onSelectUser(member)}
                  className={`btn btn-xs sm:btn-sm gap-1.5 transition-all ${
                    active
                      ? 'btn-primary shadow-sm'
                      : 'btn-ghost bg-base-200/70 hover:bg-base-200 text-base-content'
                  }`}
                >
                  <span>{member}</span>
                  {memberIsDispatcher && (
                    <span
                      className={`badge badge-xs font-medium ${
                        active
                          ? 'bg-primary-content/20 text-primary-content border-0'
                          : 'badge-primary badge-outline'
                      }`}
                    >
                      派發者
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </header>
  )
}
