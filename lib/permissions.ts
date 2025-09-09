export type UserRole = "admin" | "hr" | "instructor" | "support"

export interface Permission {
  resource: string
  actions: string[]
}

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    // Full system access - 73 endpoints
    { resource: "auth", actions: ["register", "login", "refresh", "logout"] },
    { resource: "users", actions: ["read", "create", "update", "delete", "restore", "block", "unblock", "report"] },
    { resource: "courses", actions: ["read", "create", "update", "delete", "restore"] },
    { resource: "lessons", actions: ["read", "create", "update", "delete", "restore", "permanent"] },
    { resource: "categories", actions: ["read", "create", "update", "delete", "restore", "permanent"] },
    { resource: "enrollments", actions: ["read", "create", "update", "progress"] },
    { resource: "support", actions: ["read", "create", "update"] },
    { resource: "roadmaps", actions: ["read", "create", "update", "enroll"] },
    { resource: "challenges", actions: ["read", "create", "update", "submit", "leaderboard"] },
    { resource: "exams", actions: ["read", "create", "submit", "certificates", "verify"] },
    { resource: "adaptive", actions: ["read", "create", "update", "analyze", "recommend", "adjust"] },
    { resource: "analytics", actions: ["read", "predict", "at-risk"] },
    { resource: "admin", actions: ["dashboard", "bin", "restore", "permanent", "hr", "assign", "health"] },
    { resource: "files", actions: ["upload", "delete"] },
  ],
  hr: [
    // Human Resources - 28 endpoints
    { resource: "auth", actions: ["register", "login", "refresh", "logout"] },
    { resource: "users", actions: ["read", "update", "block", "unblock", "report"] },
    { resource: "hr", actions: ["instructors", "assign"] },
    { resource: "enrollments", actions: ["read"] },
    { resource: "analytics", actions: ["predict", "at-risk", "dashboard"] },
    { resource: "support", actions: ["read", "create"] },
    { resource: "courses", actions: ["read"] },
    { resource: "roadmaps", actions: ["read"] },
    { resource: "files", actions: ["upload"] },
    { resource: "admin", actions: ["health"] },
  ],
  instructor: [
    // Teaching Staff - 35 endpoints
    { resource: "auth", actions: ["login", "refresh", "logout"] },
    { resource: "courses", actions: ["read", "create", "update", "delete"] },
    { resource: "lessons", actions: ["read", "create", "update", "delete", "restore", "permanent"] },
    { resource: "exams", actions: ["read", "create", "submit", "verify"] },
    { resource: "challenges", actions: ["read", "create", "update", "submit"] },
    { resource: "enrollments", actions: ["read", "progress"] },
    { resource: "roadmaps", actions: ["read", "create", "update"] },
    { resource: "analytics", actions: ["predict", "at-risk"] },
    { resource: "files", actions: ["upload", "delete"] },
    { resource: "users", actions: ["read"] }, // Only own profile
  ],
  support: [
    // Customer Support - 18 endpoints
    { resource: "auth", actions: ["register", "login", "refresh", "logout"] },
    { resource: "support", actions: ["read", "create"] },
    { resource: "users", actions: ["read", "update", "block", "unblock", "report"] }, // Limited fields
    { resource: "enrollments", actions: ["read"] },
    { resource: "courses", actions: ["read"] },
    { resource: "files", actions: ["upload"] },
    { resource: "admin", actions: ["health"] },
  ],
}

export const NAVIGATION_ITEMS = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: "LayoutDashboard",
    roles: ["admin", "hr", "instructor", "support"] as UserRole[],
  },
  {
    title: "Users",
    href: "/dashboard/users",
    icon: "Users",
    roles: ["admin", "hr", "support"] as UserRole[],
  },
  {
    title: "Courses",
    href: "/dashboard/courses",
    icon: "BookOpen",
    roles: ["admin", "instructor", "hr", "support"] as UserRole[],
  },
  {
    title: "Categories",
    href: "/dashboard/categories",
    icon: "FolderOpen",
    roles: ["admin"] as UserRole[],
  },
  {
    title: "Enrollments",
    href: "/dashboard/enrollments",
    icon: "UserCheck",
    roles: ["admin", "hr", "instructor", "support"] as UserRole[],
  },
  {
    title: "Roadmaps",
    href: "/dashboard/roadmaps",
    icon: "Map",
    roles: ["admin", "instructor", "hr"] as UserRole[],
  },
  {
    title: "Challenges",
    href: "/dashboard/challenges",
    icon: "Trophy",
    roles: ["admin", "instructor"] as UserRole[],
  },
  {
    title: "Exams",
    href: "/dashboard/exams",
    icon: "FileText",
    roles: ["admin", "instructor"] as UserRole[],
  },
  {
    title: "Analytics",
    href: "/dashboard/analytics",
    icon: "BarChart3",
    roles: ["admin", "hr", "instructor"] as UserRole[],
  },
  {
    title: "Support",
    href: "/dashboard/support",
    icon: "HelpCircle",
    roles: ["admin", "support"] as UserRole[],
  },
  {
    title: "HR Management",
    href: "/dashboard/hr",
    icon: "UserCog",
    roles: ["admin", "hr"] as UserRole[],
  },
  {
    title: "Recycle Bin",
    href: "/dashboard/bin",
    icon: "Trash2",
    roles: ["admin"] as UserRole[],
  },
  {
    title: "Settings",
    href: "/dashboard/settings",
    icon: "Settings",
    roles: ["admin", "hr", "instructor", "support"] as UserRole[],
  },
]

export function hasPermission(userRole: UserRole, resource: string, action: string): boolean {
  const rolePermissions = ROLE_PERMISSIONS[userRole]
  if (!rolePermissions) return false

  const resourcePermission = rolePermissions.find((p) => p.resource === resource)
  if (!resourcePermission) return false

  return resourcePermission.actions.includes(action)
}

export function canAccessRoute(userRole: UserRole, route: string): boolean {
  const navItem = NAVIGATION_ITEMS.find((item) => item.href === route)
  if (!navItem) return false

  return navItem.roles.includes(userRole)
}

export function getFilteredNavigation(userRole: UserRole) {
  return NAVIGATION_ITEMS.filter((item) => item.roles.includes(userRole))
}
