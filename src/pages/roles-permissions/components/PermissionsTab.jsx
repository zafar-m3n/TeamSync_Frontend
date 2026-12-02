import { Fragment, useMemo, useRef } from 'react'
import { Icon } from '@iconify/react'
import Card from '@/components/ui/Card'
import ErrorState from '@/components/ui/ErrorState'
import Skeleton, { LoadingRegion } from '@/components/ui/Skeleton'
import { useRoles } from '@/hooks/useRoles'
import { usePermissions } from '@/hooks/usePermissions'
import { useScrollFade } from '@/hooks/useScrollFade'

const ACTION_LABELS = {
  create: 'Create',
  edit: 'Edit',
  delete: 'Delete',
  view: 'View',
  view_own: 'View own',
  view_team: 'View team',
  view_all: 'View all',
  view_assigned: 'View assigned',
  view_own_uploads: 'View own uploads',
  manage: 'Manage',
  assign: 'Assign',
  override: 'Override',
  clock: 'Clock in/out',
  set_quota: 'Set quota',
  submit: 'Submit',
  approve: 'Approve',
  cancel_pending: 'Cancel pending',
  cancel_approved: 'Cancel approved',
  record_actual: 'Record actual',
  upload: 'Upload',
  remove_assignment: 'Remove assignment',
  reset_password: 'Reset password',
  update_status: 'Update status',
}

function humanize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1).replace(/_/g, ' ')
}

const actionLabel = (a) => ACTION_LABELS[a] ?? humanize(a)
const moduleLabel = (m) => humanize(m)

const MODULE_ICONS = {
  employees: 'lucide:users',
  users: 'lucide:user-cog',
  departments: 'lucide:building-2',
  shifts: 'lucide:clock',
  attendance: 'lucide:calendar-check',
  leave: 'lucide:calendar-days',
  leave_types: 'lucide:tags',
  holidays: 'lucide:party-popper',
  goals: 'lucide:target',
  training: 'lucide:library',
  training_categories: 'lucide:folder-tree',
  roles: 'lucide:shield',
  permissions: 'lucide:key-round',
}
const moduleIcon = (m) => MODULE_ICONS[m] ?? 'lucide:folder'

export default function PermissionsTab() {
  const rolesQuery = useRoles()
  const permsQuery = usePermissions()
  const scrollRef = useRef(null)
  const matrixReady = !rolesQuery.isLoading && !permsQuery.isLoading && !rolesQuery.isError && !permsQuery.isError
  const { style: fadeStyle } = useScrollFade(scrollRef, { axis: 'both', enabled: matrixReady })

  const roles = rolesQuery.data ?? []
  const permissions = permsQuery.data ?? []

  const { groups, byKey } = useMemo(() => {
    const byKey = new Map()
    const seen = new Set()
    const ordered = []
    for (const p of permissions) {
      byKey.set(`${p.module}|${p.action}|${p.role?.id}`, p)
      const rowKey = `${p.module}|${p.action}`
      if (!seen.has(rowKey)) {
        seen.add(rowKey)
        ordered.push({ module: p.module, action: p.action })
      }
    }
    const groups = []
    for (const row of ordered) {
      let last = groups[groups.length - 1]
      if (!last || last.module !== row.module) {
        last = { module: row.module, rows: [] }
        groups.push(last)
      }
      last.rows.push(row)
    }
    return { groups, byKey }
  }, [permissions])

  if (rolesQuery.isLoading || permsQuery.isLoading) {
    return (
      <LoadingRegion label="Loading permissions" className="overflow-hidden rounded-lg border border-line bg-surface shadow-sm">
        <div className="border-b border-line bg-surface-subtle px-4 py-3">
          <Skeleton className="h-3 w-64" />
        </div>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="flex items-center gap-8 border-b border-line px-4 py-3 last:border-0">
            <Skeleton className="h-3 w-32" />
            {Array.from({ length: 4 }, (_, j) => (
              <Skeleton key={j} className="h-4 w-4" />
            ))}
          </div>
        ))}
      </LoadingRegion>
    )
  }

  if (rolesQuery.isError || permsQuery.isError) {
    return (
      <Card>
        <ErrorState
          message="Could not load the permission matrix."
          onRetry={() => {
            rolesQuery.refetch()
            permsQuery.refetch()
          }}
        />
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <p className="text-cell text-fg-muted">
        What each role can do. Permissions are fixed in code, so this grid is view-only.
      </p>
      <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-sm">
        <div ref={scrollRef} style={fadeStyle} className="relative max-h-[calc(100vh-15rem)] overflow-auto">
        <table className="min-w-full border-separate border-spacing-0 text-sm">
          <caption className="sr-only">Permissions by role</caption>
          <thead>
            <tr>
              <th
                scope="col"
                className="sticky left-0 top-0 z-30 min-w-52 border-b border-r border-line bg-surface-subtle px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-fg-muted"
              >
                Permission
              </th>
              {roles.map((role) => (
                <th
                  key={role.id}
                  scope="col"
                  className="sticky top-0 z-20 whitespace-nowrap border-b border-line bg-surface-subtle px-4 py-3 text-center text-xs font-semibold text-fg"
                >
                  {role.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => (
              <Fragment key={group.module}>
                <tr>
                  <th
                    scope="colgroup"
                    colSpan={roles.length + 1}
                    className="border-b border-line bg-surface px-0 pb-2 pt-5 text-left"
                  >
                    <span className="sticky left-0 inline-flex items-center gap-2 px-4 text-sm font-semibold text-fg">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-50 text-brand-700">
                        <Icon icon={moduleIcon(group.module)} width="14" height="14" aria-hidden />
                      </span>
                      {moduleLabel(group.module)}
                      <span className="text-xs font-normal text-fg-subtle">{group.rows.length}</span>
                    </span>
                  </th>
                </tr>
                {group.rows.map((row) => (
                  <tr key={`${row.module}|${row.action}`} className="group">
                    <th
                      scope="row"
                      className="sticky left-0 z-10 min-w-52 border-b border-r border-line bg-surface px-4 py-1.5 text-left font-normal text-fg transition-colors duration-(--duration-fast) group-hover:bg-surface-subtle"
                    >
                      {actionLabel(row.action)}
                    </th>
                    {roles.map((role) => {
                      const allowed = Boolean(byKey.get(`${row.module}|${row.action}|${role.id}`)?.allowed)
                      return (
                        <td
                          key={role.id}
                          className="border-b border-line px-4 py-1.5 text-center transition-colors duration-(--duration-fast) group-hover:bg-surface-subtle"
                        >
                          <Icon
                            icon={allowed ? 'lucide:check' : 'lucide:minus'}
                            width="16"
                            height="16"
                            className={allowed ? 'inline text-brand-600' : 'inline text-fg-subtle'}
                            aria-hidden
                          />
                          <span className="sr-only">{allowed ? 'Allowed' : 'Not allowed'}</span>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  )
}
