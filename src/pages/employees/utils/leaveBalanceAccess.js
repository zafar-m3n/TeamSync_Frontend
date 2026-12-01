// Mirrors the API's balance access: view_all, the viewer's own record, or their
// direct report (the limited employee shape is only returned for direct reports).
export function canViewLeaveBalance(user, can, employee, isLimited) {
  if (can('leave', 'view_all')) return true
  const isSelf = user?.employeeId != null && employee?.id === user.employeeId
  if (isSelf && can('leave', 'view_own')) return true
  const isReport =
    isLimited ||
    (user?.employeeId != null &&
      (employee?.managerId ?? employee?.manager?.id) === user.employeeId)
  return isReport && can('leave', 'view_team')
}
