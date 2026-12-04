import { Filter, Users } from 'lucide-react'
import { TEAM_MEMBERS } from '../constants/team'
import { TeamMember } from '../types/task'

export type FilterValue = 'all' | 'mine' | TeamMember

interface FilterBarProps {
  currentUser: TeamMember
  filter: FilterValue
  onChangeFilter: (value: FilterValue) => void
  totalCount: number
  filteredCount: number
}

export function FilterBar({
  currentUser,
  filter,
  onChangeFilter,
  totalCount,
  filteredCount,
}: FilterBarProps) {
  const isAll = filter === 'all'
  const isMine = filter === 'mine' || filter === currentUser

  return (
    <section className="bg-base-100 rounded-xl border border-base-300 p-3 sm:p-4 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {/* Quick toggle: All vs My tasks */}
        <div className="join">
          <button
            type="button"
            onClick={() => onChangeFilter('all')}
            className={`join-item btn btn-xs sm:btn-sm gap-1.5 ${
              isAll ? 'btn-neutral' : 'btn-outline border-base-300'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>全部成員</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeFilter('mine')}
            className={`join-item btn btn-xs sm:btn-sm ${
              isMine ? 'btn-neutral' : 'btn-outline border-base-300'
            }`}
          >
            只看我的任務
          </button>
        </div>

        <div className="divider divider-horizontal mx-0 hidden sm:flex" />

        {/* Per-member filter */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs text-base-content/60 flex items-center gap-1 mr-0.5">
            <Filter className="w-3 h-3" />
            依成員檢視：
          </span>
          {TEAM_MEMBERS.map((member) => {
            const active =
              filter === member || (filter === 'mine' && member === currentUser)
            return (
              <button
                key={member}
                type="button"
                onClick={() =>
                  onChangeFilter(filter === member ? 'all' : member)
                }
                className={`btn btn-xs rounded-full ${
                  active
                    ? 'btn-secondary'
                    : 'btn-ghost bg-base-200/60 hover:bg-base-200'
                }`}
              >
                {member}
              </button>
            )
          })}
        </div>
      </div>

      <div className="text-xs text-base-content/60 shrink-0">
        顯示 <span className="font-semibold text-base-content">{filteredCount}</span> /{' '}
        {totalCount} 項任務
      </div>
    </section>
  )
}
